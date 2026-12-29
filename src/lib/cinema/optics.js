import * as T from 'three';

const vertexShader = 'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const prefilter = `
  varying vec2 v;
  uniform sampler2D image;
  uniform vec2 px;
  vec3 highlight(vec2 uv){
    vec3 c=texture2D(image,uv).rgb;
    float y=max(c.r,max(c.g,c.b));
    return c*smoothstep(.54,1.67,y)*min(1.,5./max(.001,y));
  }
  void main(){
    vec2 d=px*vec2(1.,-1.);
    gl_FragColor=vec4(.25*(highlight(v+px)+highlight(v-px)+highlight(v+d)+highlight(v-d)),1.);
  }`;
const diffuse = `
  varying vec2 v;
  uniform sampler2D image;
  uniform vec2 axis;
  void main(){
    // 九点高斯核，利用线性采样合并相邻两点。
    vec3 c=texture2D(image,v).rgb*.227027;
    c+=(texture2D(image,v+axis*1.384615).rgb+texture2D(image,v-axis*1.384615).rgb)*.316216;
    c+=(texture2D(image,v+axis*3.230769).rgb+texture2D(image,v-axis*3.230769).rgb)*.070270;
    gl_FragColor=vec4(c,1.);
  }`;
const grade = `
  varying vec2 v;
  uniform sampler2D image, glow, veil, depth;
  float relativeDepth(vec2 uv, float z){
    // Projection has a 0.034 near plane and a 230 unit far plane.
    float other=1.000148-texture2D(depth,uv).r;
    float delta=1.-z/other;
    return smoothstep(.002,.035,delta)*(1.-smoothstep(.046,.23,delta));
  }
  uniform vec2 px;
  uniform float amount;
  uniform int taps;
  void main(){
    vec3 c=texture2D(image,v).rgb;
    vec2 d=px*vec2(1.,-1.);
    vec3 local=.25*(texture2D(image,v+px).rgb+texture2D(image,v-px).rgb+
                     texture2D(image,v+d).rgb+texture2D(image,v-d).rgb);
    float z=1.000148-texture2D(depth,v).r;
    float occlusion=0.;
    if(z>.00016){
      for(int i=0;i<5;i++){
        if(i>=taps)break;
        float a=6.28318531*float(i)/float(taps);
        vec2 dir=vec2(cos(a),sin(a))*px*mix(3.,14.,smoothstep(.001,.011,z));
        float near=relativeDepth(v+dir,z),far=relativeDepth(v-dir,z);
        occlusion+=.21*min(near,far)+.038*(near+far);
      }
    }
    c*=1.-min(.49,occlusion*5./float(taps));
    // In the single-sample mobile pass, soften just high-contrast
    // subpixel edges (thin rails and foliage) using the existing taps.
    vec3 delta=c-local;
    float contrast=dot(abs(delta),vec3(.24,.63,.13));
    float edge=taps<5?smoothstep(.12,.54,contrast):0.;
    c+=clamp(delta*.136,-.084*c,.11*c)*(1.-edge);
    c-=edge*.132*clamp(delta,-.56,.56);
    c+=amount*(texture2D(glow,v).rgb*.158+texture2D(veil,v).rgb*.092);
    vec2 q=2.*v-1.;
    c*=1.06-.195*dot(q,q);
    // Linear light to a soft shoulder. Keep warm solar detail as the highlights roll off.
    c=max(c,vec3(.0001));
    c=(c*(1.54*c+.117))/(c*(1.49*c+.67)+.148);
    c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.076);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    gl_FragColor.rgb+=(grain-.5)*.005;
  }`;

// 只对提取出来的高光做扩散。细节层始终采用画布的真实像素。
export function optics(renderer) {
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  const gl=renderer.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
  const msaa=!/SwiftShader|llvmpipe|software|mali|adreno/i.test(gpu);
  const buffer=depthBuffer=>new T.WebGLRenderTarget(1,1,{
    depthBuffer, type:hdr ? T.HalfFloatType : T.UnsignedByteType,
    minFilter:T.LinearFilter,magFilter:T.LinearFilter
  });
  const image=buffer(true), glow=buffer(false), bufferX=buffer(false), hazeX=buffer(false), veil=buffer(false);
  image.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
  const plane=new T.PlaneGeometry(2,2);
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const px=new T.Vector2(), axis=new T.Vector2();
  const uniforms={taps:{value:5},depth:{value:image.depthTexture},image:{value:image.texture},glow:{value:glow.texture},veil:{value:veil.texture},
    px:{value:px},axis:{value:axis},amount:{value:hdr?1:1.68}};
  const pass=fragmentShader=>new T.Mesh(plane,new T.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false
  }));
  const cut=pass(prefilter),spread=pass(diffuse),finish=pass(grade);
  function draw(quad,source,target){
    uniforms.image.value=source.texture;
    quad.material.uniformsNeedUpdate=true;
    renderer.setRenderTarget(target);
    renderer.render(quad,camera);
  }
  return {
    resize(w,h,small){
      uniforms.taps.value=small?3:5;
      const samples=!small && msaa && w*h<3000000 ? Math.min(2,renderer.capabilities.maxSamples) : 0;
      if(samples!==image.samples&&image.width===w&&image.height===h)image.dispose();
      image.samples=samples;
      image.setSize(w,h);px.set(1/w,1/h);
      for(const t of [glow,bufferX])t.setSize(Math.ceil(w/4),Math.ceil(h/4));
      for(const t of [hazeX,veil])t.setSize(Math.ceil(w/12),Math.ceil(h/12));
    },
    render(scene,view){
      renderer.setRenderTarget(image);renderer.render(scene,view);
      draw(cut,image,glow);
      axis.set(1/glow.width,0);draw(spread,glow,bufferX);
      axis.set(0,1/glow.height);draw(spread,bufferX,glow);
      axis.set(1/veil.width,0);draw(spread,glow,hazeX);
      axis.set(0,1/veil.height);draw(spread,hazeX,veil);
      draw(finish,image,null);
    },
    release(){
      for(const target of [image,glow,bufferX,hazeX,veil])target.dispose();
      plane.dispose();
      for(const quad of [cut,spread,finish])quad.material.dispose();
    }
  };
}
