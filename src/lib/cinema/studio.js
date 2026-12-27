import * as T from 'three';
import {V,add,sunscape,clamp,blue} from './props.js';
import {contact} from './contact.js';
import {conflict} from './conflict.js';
import {collapse} from './collapse.js';

const makers={...contact,...conflict,...collapse};
const quadVertex='varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const fragments={
 bloom:`
 varying vec2 v;
 uniform sampler2D image;
 uniform vec2 px;
 void main(){
   vec3 light=vec3(0.);
   for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
     vec3 rgb=texture2D(image,v+vec2(float(i),float(j))*px*1.46).rgb;
     light+=rgb*smoothstep(.21,1.,max(rgb.b,max(rgb.r,rgb.g)));
   }
   gl_FragColor=vec4(light/9.,1.);
 }`,
 finish:`
 varying vec2 v;
 uniform sampler2D image;
 uniform sampler2D glow;
 uniform vec2 px;
 uniform float salt;
 void main(){
   vec3 scene=texture2D(image,v).rgb;
   vec3 spill=vec3(0.),bloom=vec3(0.);
   for(int i=0;i<8;i++){
     float a=float(i)*2.4;
     vec2 dir=vec2(cos(a),sin(a))*px;
     bloom+=texture2D(glow,v+dir*float(i+1)*1.82).rgb;
     spill+=texture2D(glow,v+dir*float(i+2)*5.2).rgb;
   }
   vec3 col=scene+.049*bloom+.036*spill;
   vec2 q=2.*v-1.;
   float shadow=clamp(1.055-.24*dot(q,q),.48,1.);
   col*=shadow;
   col=vec3(1.)-exp(-1.19*col);
   col=mix(col,vec3(dot(col,vec3(.28,.62,.1))),.048);
   float grain=fract(sin(dot(gl_FragCoord.xy,vec2(14.16,78.51))+salt)*42261.);
   gl_FragColor=vec4(max(col,vec3(.00006)),1.);
   #include <colorspace_fragment>
   gl_FragColor.rgb+=(grain-.5)*.022;
 }`
};
function postProcess(renderer){
 const clampBright=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType;
 const beauty=new T.WebGLRenderTarget(1,1,{type:clampBright,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true});
 const glow=new T.WebGLRenderTarget(1,1,{type:clampBright,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false});
 const context=renderer.getContext();
 // Cover subpixel wires on capable hardware. Keep the resolve off on software renderers.
 const ext=context.getExtension('WEBGL_debug_renderer_info');
 const graphics=ext?context.getParameter(ext.UNMASKED_RENDERER_WEBGL):'';
 if(!/SwiftShader|llvmpipe|software|mali|adreno/i.test(graphics)){
   beauty.samples=Math.min(2,renderer.capabilities.maxSamples);
 }
 const px=new T.Vector2();
 const uniforms={image:{value:beauty.texture},glow:{value:glow.texture},px:{value:px},salt:{value:0}};
 const plane=new T.PlaneGeometry(2,2);
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const pass=name=>new T.Mesh(plane,new T.ShaderMaterial({uniforms,vertexShader:quadVertex,fragmentShader:fragments[name],depthTest:false,depthWrite:false}));
 const down=pass('bloom'),final=pass('finish');
 return {
   resize(w,h){beauty.setSize(w,h);glow.setSize(Math.ceil(w/4),Math.ceil(h/4));px.set(1/w,1/h)},
   render(scene,view,salt){
     uniforms.salt.value=salt;
     renderer.setRenderTarget(beauty);renderer.render(scene,view);
     renderer.setRenderTarget(glow);renderer.render(down,camera);
     renderer.setRenderTarget(null);renderer.render(final,camera);
   },
   release(){beauty.dispose();glow.dispose();plane.dispose();down.material.dispose();final.material.dispose()}
 };
}
function free(scene){
 const objects=new Set();
 scene.traverse(child=>{
   if(child.geometry&&!child.isSprite)objects.add(child.geometry);
   if(child.isInstancedMesh)objects.add(child);
   for(const material of (Array.isArray(child.material)?child.material:[child.material])){
     if(!material)continue;
     objects.add(material);
     if(material.map&&!material.map.userData.reused)objects.add(material.map);
   }
 });
 objects.forEach(item=>item.dispose());scene.clear();
}
// 每一幕独立构建场景。输入进度直接求位置，不依赖上帧状态，可向后拖动，也可确定性重放。
export function director(canvas){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
 if(!gl)throw Error('no WebGL2');
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false,alpha:false});
 const camera=new T.PerspectiveCamera(43,1,.034,230);
 const finish=postProcess(renderer);
 let shot,scene,act,sky,source,globes=[];
 let width=0,height=0,quality=1,slow=0;
 let failed=false;
 renderer.debug.onShaderError=(gl,program,vs,fs)=>{
   failed=true;console.warn('3D',gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs));
 };
 const pick=(id)=>{
   if(id===shot)return;
   if(!makers[id])throw Error('missing scene '+id);
   if(scene){source?.dispose?.();free(scene)}
   shot=id;scene=new T.Scene();scene.background=new T.Color(0x03070f);
   const key=add(scene,new T.DirectionalLight(0xffe1bd,2.9),-3,6,1);
   add(scene,new T.DirectionalLight(0x9acdff,2),5,2,-3);
   add(scene,new T.HemisphereLight(0xbad9ff,0x352333,.79));
   const cool=['forest','four','wake','miss','end','layers','sophon','cleaner'].includes(id);
   sky=sunscape(scene,cool?blue:0xa8c5f1);
   source=makers[id]({root:scene,key,sky});
   act=source.animate;
   globes=[];
   scene.traverse(n=>{if(n.userData.uniforms?.moment)globes.push(n.userData.uniforms.moment)});
   canvas.dataset.shot=id;
 };
 return {
   render(id,p,alt,frame){
     const {width:w,height:h,yaw,pitch,dpr,dt,static:fixed}=frame;
     if(!w||!h)return;
     if(!fixed&&dt>.046)slow++;else slow=Math.max(0,slow-1);
     if(slow>16&&quality>.66){quality*=.84;slow=0}
     const density=Math.min(dpr,1.65,Math.sqrt(1880000/(w*h)))*quality;
     const W=Math.max(1,Math.round(w*density)),H=Math.max(1,Math.round(h*density));
     if(width!==W||height!==H){
       width=W;height=H;renderer.setSize(W,H,false);finish.resize(W,H);
     }
     pick(id);
     const time=clamp(p);
     globes.forEach(slot=>slot.value=time);
     const {at=[0,0,0],from=[0,1,9],fov=42,roll=0,zoom=1,offset=.09}=act(time,alt,w/h,frame.silent);
     const target=V(...at);
     const arm=V(...from).sub(target);
     const spherical=new T.Spherical().setFromVector3(arm);
     spherical.theta+=yaw;spherical.phi=Math.max(.06,Math.min(Math.PI-.06,spherical.phi-pitch));
     const compact=w/h<1.01;
     const adjust=compact?Math.min(1.91,1.08*Math.pow(h/w,.69)):1;
     spherical.radius*=adjust/zoom;
     camera.position.copy(target).add(V().setFromSpherical(spherical));
     if(['suns','cycles','computer','canal','fable'].includes(id)){
       camera.position.y=Math.max(id==='computer'?.31:.16,camera.position.y);
     }
     camera.up.set(0,1,0);camera.lookAt(target);camera.rotateZ(roll);
     camera.fov=fov;
     camera.setViewOffset(W,H,-W*(compact?0:offset),H*(compact?.111:.044),W,H);
     camera.updateProjectionMatrix();
     source.prepare?.(renderer,scene,time);
     sky.position.copy(camera.position);
     finish.render(scene,camera,Math.floor(time*260));
     if(failed)throw Error('scene shader failed');
   },
   release(){source?.dispose?.();if(scene)free(scene);finish.release();renderer.dispose()}
 };
}
