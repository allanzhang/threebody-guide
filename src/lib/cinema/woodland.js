import * as T from 'three';
import {batches,lit,TAU,rng,sin,cos,color,abs} from './props.js';
import {stone,bark,weather,foliage} from './surfaces.js';

// Triangular blades share a single root and bend at their tips. The wind
// samples world position, so a clump sways together even while scrubbing.
export function grass(parent,count,place,tint,seed=632){
 const rand=rng(seed),v=[],colors=[];
 for(let k=0;k<6;k++){
   const a=2.4*k,lean=.24+rand()*.34,h=.47+.62*rand(),dx=cos(a),dz=sin(a);
   const w=.044;
   const a0=[-dz*w,0,dx*w],a1=[dz*w,0,-dx*w];
   const b0=[lean*dx*.32-dz*w*.67,h*.61,lean*dz*.32+dx*w*.67];
   const b1=[lean*dx*.32+dz*w*.67,h*.61,lean*dz*.32-dx*w*.67];
   v.push(...a0,...a1,...b1,...a0,...b1,...b0,...b0,...b1,lean*dx,h,lean*dz);
   for(const c of [.26,.36,.84,.26,.84,.76,.76,.84,1.62])colors.push(c,c,c);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const material=lit(tint,0x221d13,16);material.vertexColors=true;
 const wind={value:0};
 material.onBeforeCompile=s=>{
   s.uniforms.wind=wind;
   s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     vec3 transformed=position;
     vec2 site=instanceMatrix[3].xz;
     transformed.x+=position.y*position.y*.14*sin(dot(site,vec2(3.1,2.7))+wind*46.);
   `);
 };
 const tuft=batches(parent,geo,material,count,(o,i)=>{
   const [x,y,z,h,tone]=place(rand,i);
   o.position.set(x,y,z);o.rotation.y=TAU*rand();o.scale.set(h,h,h);
   return color(tone??0xffffff,.68+rand()*.64);
 });
 tuft.userData.noShadow=true;tuft.userData.uniforms={moment:wind};
 return tuft;
}

// Broken ridges and strata share a rough mineral surface. Irregular scales
// and individual orientations prevent repeated round stones at the waterline.
export function outcrop(parent,n,place,base,seed=408){
 const geo=new T.IcosahedronGeometry(1,0),v=geo.attributes.position,rand=rng(seed);
 for(let i=0;i<v.count;i++){
   const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
   const f=1+.28*sin(13*x+7*y+5*z);
   v.setXYZ(i,f*x,.75*y+.18*x+z*.27,f*z);
 }
 geo.computeVertexNormals();
 const normal=geo.attributes.normal;
 for(let i=0;i<v.count;i++){
   const n=new T.Vector3().fromBufferAttribute(normal,i);
   n.lerp(new T.Vector3().fromBufferAttribute(v,i).normalize(),.57).normalize();
   normal.setXYZ(i,n.x,n.y,n.z);
 }
 const rock=lit(base,0x292a2b,14);
 rock.map=rock.bumpMap=stone();rock.bumpScale=.026;
 return batches(parent,geo,rock,n,(o,i)=>{
   const [x,y,z,s,shade]=place(rand,i);
   o.position.set(x,y,z);o.scale.set(s*(1+rand()*.41),s*(.53+.72*rand()),s*(.96+rand()));
   o.rotation.set(rand()*.46,rand()*TAU,rand()*.38-.19);
   return color(shade??0xffffff,.53+rand()*.61);
 });
}

export function lowMist(parent,tone,opacity,level,depth=0){
 const clock={value:0};
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
   uniforms:{pattern:{value:weather()},tint:{value:color(tone,opacity)},clock},
   vertexShader:`varying vec2 v;varying float layer;
   void main(){
     v=uv;layer=instanceMatrix[3].z;
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying vec2 v;varying float layer;uniform sampler2D pattern;
   uniform vec3 tint;uniform float clock;
   void main(){
     vec2 uv=v*vec2(3.,.63)+layer*.178;
     vec3 a=texture2D(pattern,uv+vec2(.21*clock,0.)).rgb;
     float b=texture2D(pattern,uv*1.84+.27*a.rg-vec2(.12*clock,0.)).b;
     float fade=sin(3.14159*v.x)*sin(3.14159*v.y);
     gl_FragColor=vec4(tint,fade*fade*(a.r+.31*b));
   }`
 });
 mat.forceSinglePass=true;
 const sheet=batches(parent,new T.PlaneGeometry(),mat,5,(o,i)=>{
   o.position.set(0,level+i*.18,depth-2.41*i);o.scale.set(22+i*5,2.87+i*.65,1);
 });
 sheet.userData.uniforms={moment:clock};return sheet;
}

export function trunks(parent){
 const trunk=lit(0x564538,0x191923,8);
 trunk.map=trunk.bumpMap=bark();trunk.bumpScale=.07;
 const sites=[[-1.56,1.53,.35],[1.78,1.31,.44],[-2.63,-1.42,.61],[2.47,-2.23,.58],[-1.04,-3.48,.26],[1.48,-6.27,.39]];
 const rand=rng(975);
 for(let i=0;i<66;i++)sites.push([(rand()-.5)*27,-6-rand()*15,.19+rand()*.52]);
 const geo=new T.CylinderGeometry(.41,1,12,12,6,true);
 const pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i);
   const f=1+.11*sin(31*x+17*z)+.42*Math.exp(-2*(y+6));
   pos.setXYZ(i,x*f+.15*sin(.7*y),y,z*f);
 }
 geo.computeVertexNormals();
 batches(parent,geo,trunk,sites.length,(o,i)=>{
   const [x,z,r]=sites[i];o.position.set(x,3.41,z);o.scale.set(r,1,r);
   o.rotation.y=rand()*TAU;return color(0xffffff,.45+rand()*.44);
 });
 const rootGeo=new T.CylinderGeometry(1,.11,1,6,3,true);
 batches(parent,rootGeo,trunk,65,(o,i)=>{
   const [x,z,r]=sites[i%6],a=i*2.4,d=r*(1.2+rand());
   o.position.set(x+.72*d*cos(a),-2.29,z+.72*d*sin(a));o.scale.set(.58*r,1.84*d,.52*r);
   o.rotation.set(0,-a,1.18,'YXZ');
 });
 grass(parent,2650,r=>{
   const x=(r()-.5)*10,z=r()*7-4;
   return [x,-2.38,z,.08+r()*.39*(abs(x)<.45?.32:1),r()>.3?0xcabd82:0x77ad79];
 },0x4d6437);
 outcrop(parent,290,(r,i)=>{
   const x=(i%2?1:-1)*(.51+r()*4.15);
   return [x,-2.35,r()*7-4,.06+r()**3*.34,0x759364];
 },0x4f524b);
 lowMist(parent,0x709dcb,.18,-1.27);
}

// Twisting branches and folded leaves share the same skeleton. Larger
// plants carry an extra tuft at the crown to break up the horizon.
export function orchard(parent,sites,alien=false){
 const rand=rng(alien?734:247);
 const trunk=lit(alien?0x763955:0x845337,0x241926,11);
 trunk.map=trunk.bumpMap=bark();trunk.bumpScale=.012;
 const branches=[],buds=[];
 for(const [x,y,z,h] of sites){
   const a=rand()*TAU;
   branches.push([x,y+.39*h,z,h,0,0]);
   for(let k=0;k<5;k++){
     const angle=a+k*2.4,s=.21+.087*rand(),rise=.49+k*.091;
     const X=x+h*cos(angle)*s,Z=z+h*sin(angle)*s;
     branches.push([(x+X)*.5,y+h*(rise-.127),(z+Z)*.5,h,angle,-Math.atan2(s,.254)]);
     buds.push([X,y+h*rise,Z,h*(.121+.119*rand()),angle]);
   }
 }
 batches(parent,new T.CylinderGeometry(.016,.059,.82,6,1,true),trunk,branches.length,(o,i)=>{
   const [x,y,z,h,a,tilt]=branches[i];
   o.position.set(x,y,z);o.rotation.set(0,-a,tilt,'YXZ');
   o.scale.setScalar(h);if(tilt)o.scale.multiplyScalar(.441);
 });
 const leafColor=alien?0xcf66bc:0x769241;
 const crown=new T.MeshLambertMaterial({map:foliage(),side:T.DoubleSide,alphaTest:.34,color:leafColor,
   emissive:alien?0x170521:0x050900,emissiveMap:foliage()});
 // Three intersecting, bowed boughs at each tip. They keep their depth
 // viewed from above as well as along the path through the trees.
 const branch=new T.PlaneGeometry(1,1,2,2),points=branch.attributes.position;
 for(let i=0;i<points.count;i++)points.setZ(i,.13-.42*(points.getX(i)**2+points.getY(i)**2));
 branch.computeVertexNormals();
 batches(parent,branch,crown,buds.length*3,(o,i)=>{
   const [x,y,z,r,a]=buds[Math.floor(i/3)];
   o.position.set(x,y,z);o.rotation.set(i%3===0?-1.34:rand()*.68-.47,a+i*2.27,rand()-.5);
   o.scale.set(3.46*r,2.79*r,2*r);
   return color(alien?(i%4?0xbc79f3:0xf79cbe):0xdcda78,.71+rand()*.84);
 });
 const leaves=lit(leafColor,alien?0x7a4561:0x587a24,12,alien?0x130621:0x091905);
 // Fold the leaf along its midrib to catch the moving rim light.
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute([
    0,0,0,.45,-.09,.31,.6,.14,0, .6,.14,0,.45,-.09,.31,1,-.08,0,
    0,0,0,.6,.14,0,.45,-.1,-.31, .6,.14,0,1,-.08,0,.45,-.1,-.31
 ],3));
 shape.computeVertexNormals();
 const n=alien?6:54;
 batches(parent,shape,leaves,buds.length*n,(o,i)=>{
   const [x,y,z,r]=buds[Math.floor(i/n)],a=i*2.4;
   const d=r*(alien?.93:.84),s=r*(alien?.11+.22*rand():.14+.27*rand());
   o.position.set(x+d*cos(a),y+r*(rand()-.46),z+d*sin(a));
   o.rotation.set(rand()-.5,-a,rand()*1.56-.58,'YXZ');
   o.scale.set(s,s,s);
   return color(alien?(i%5?0xe9b3ff:0xffaf7e):(i%3?0xd4ec7e:0x91a441),.6+rand());
 }).userData.noShadow=true;
}
