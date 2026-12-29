import * as T from 'three';
import {isLand} from '../space/models.mjs';
import globeFragment from './globe.frag.glsl?raw';
import {rng,texture,panels,galaxy} from './surfaces.js';
export {rng,texture};

export const TAU=Math.PI*2;
export const {sin,cos,exp,sqrt,pow,abs,max,min}=Math;
export const clamp=x=>min(1,max(0,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export function step(a,b,x){
 const f=clamp((x-a)/(b-a));return f*f*(3-2*f);
}
export const pulse=(p,at,span=.04)=>exp(-(((p-at)/span)**2));
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const blue=0x69caff,amber=0xffab50,pearl=0xe0f5ff,teal=0x59eac7;
export const color=(tone,strength=1)=>new T.Color(tone).multiplyScalar(strength);
export function add(parent,item,x=0,y=0,z=0){
 item.position.set(x,y,z);parent.add(item);return item;
}
export const group=(root,...position)=>add(root,new T.Group(),...position);
export function lit(tone=0x415261,spec=0xb7d4ed,shine=35,light=0x000000){
 return new T.MeshPhongMaterial({color:tone,specular:spec,shininess:shine,emissive:light,side:T.DoubleSide});
}
export function plated(...args){
 const mat=lit(...args);
 mat.map=mat.specularMap=mat.bumpMap=panels();mat.bumpScale=.0015;
 return mat;
}
export function beam(tone=pearl,power=1,opacity=1){
 return new T.MeshBasicMaterial({color:color(tone,power),side:T.DoubleSide,depthWrite:opacity>=1,transparent:opacity<1,opacity,blending:opacity<1?T.AdditiveBlending:T.NormalBlending});
}
export const mesh=(root,geo,material,...pos)=>add(root,new T.Mesh(geo,typeof material==='number'?lit(material):material),...pos);
export const block=(parent,size,mat,...pos)=>mesh(parent,new T.BoxGeometry(...size),mat,...pos);
export const sphere=(parent,r,mat,...pos)=>mesh(parent,new T.SphereGeometry(r,36,24),mat,...pos);
export const pipe=(parent,top,bottom,h,mat,...pos)=>mesh(parent,new T.CylinderGeometry(top,bottom,h,24),mat,...pos);
export const hoop=(parent,r,thick,mat,...pos)=>mesh(parent,new T.TorusGeometry(r,thick,7,104),mat,...pos);
export function batches(parent,geo,mat,n,fill){
 const instanced=add(parent,new T.InstancedMesh(geo,mat,n));
 const dummy=new T.Object3D();
 for(let k=0;k<n;k++){
   dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);
   const hue=fill(dummy,k);
   dummy.updateMatrix();instanced.setMatrixAt(k,dummy.matrix);
   if(hue!=null)instanced.setColorAt(k,hue.isColor?hue:color(hue));
 }
 instanced.instanceMatrix.needsUpdate=true;
 return instanced;
}
export function line(root,coords,tone=blue,opacity=.6,loop=false){
 const geometry=new T.BufferGeometry().setFromPoints(coords.map(v=>v.isVector3?v:V(...v)));
 const material=new T.LineBasicMaterial({color:tone,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false});
 const item=add(root,loop?new T.LineLoop(geometry,material):new T.Line(geometry,material));
 item.frustumCulled=false;
 return item;
}
export function replaceLine(item,points){
 const positions=item.geometry.attributes.position;
 for(let i=0;i<points.length;i++)positions.setXYZ(i,...points[i]);
 positions.needsUpdate=true;
}
export function orbit(parent,r,tone=blue,opacity=.42,tilt=0){
 const object=line(parent,Array.from({length:150},(_,i)=>[r*cos(i*TAU/150),0,r*sin(i*TAU/150)]),tone,opacity,true);
 object.rotation.z=tilt;return object;
}
let glow,streak,mask;
function optics(horizontal){
 const cached=horizontal?streak:glow;
 if(cached)return cached;
 const map=texture((ctx,w,h)=>{
   ctx.translate(w*.5,h*.5);ctx.scale(w*.5,h*.5);
   const a=ctx.createRadialGradient(0,0,0,0,0,1);
   for(const [pos,v] of [[0,1],[.055,.84],[.12,.53],[.26,.24],[.5,.093],[.76,.03],[1,0]])a.addColorStop(pos,'rgba(255,255,255,'+v+')');
   ctx.fillStyle=a;ctx.fillRect(-1,-1,2,2);
 },horizontal?512:192,horizontal?48:192);
 map.userData.reused=true;
 if(horizontal)streak=map;else glow=map;return map;
}
export function halo(root,tone,diameter,power=.72,x=0,y=0,z=0,stretch=1){
 const sprite=add(root,new T.Sprite(new T.SpriteMaterial({map:optics(stretch!==1),color:color(tone,power),transparent:true,
   depthWrite:false,depthTest:true,blending:T.AdditiveBlending})),x,y,z);
 sprite.scale.set(diameter,diameter*stretch,1);
 return sprite;
}
export function glint(root,x,y,z,tone=amber,r=1){
 const g=group(root,x,y,z);
 halo(g,tone,5*r,.58);
 halo(g,pearl,.42*r,2.6);
 halo(g,tone,r*10,1.32,0,0,0,.022);
 halo(g,pearl,r*2.9,1.6,0,0,0,.012);
 return g;
}
function landMap(){
 if(mask)return mask;
 const pixels=new Uint8Array(720*360);
 for(let j=0;j<360;j++)for(let i=0;i<720;i++)pixels[j*720+i]=isLand(i*.5-180,j*.5-90)?255:0;
 mask=new T.DataTexture(pixels,720,360,T.RedFormat);
 mask.wrapS=T.RepeatWrapping;mask.magFilter=T.LinearFilter;mask.minFilter=T.LinearFilter;
 mask.needsUpdate=true;mask.userData.reused=true;return mask;
}
const globeVertex=`
 varying vec3 objectPoint;
 varying vec3 worldPoint;
 varying vec3 worldNormal;
 void main(){
   objectPoint=position;
   mat4 model=modelMatrix;
   #ifdef USE_INSTANCING
     model=model*instanceMatrix;
   #endif
   worldNormal=normalize(mat3(model)*normal);
   vec4 loc=model*vec4(position,1.);
   worldPoint=loc.xyz;
   gl_Position=projectionMatrix*viewMatrix*loc;
 }`;
export function planet(root,r,kind,tone,x=0,y=0,z=0,sun=[-.78,.55,.26]){
 const uniforms={tint:{value:color(tone)},moment:{value:0},exposure:{value:1},kind:{value:kind},
  geography:{value:landMap()},sunward:{value:V(...sun).normalize()}};
 const body=mesh(root,new T.SphereGeometry(r,88,64),new T.ShaderMaterial({
    vertexShader:globeVertex,fragmentShader:globeFragment,uniforms
 }),x,y,z);
 body.userData.uniforms=uniforms;
 return body;
}
// Solar prominences anchored to the photosphere. Fine strands share one draw.
function corona(globe,r,tone){
 const pos=[],hues=[],rand=rng(273+Math.floor(177*r));
 for(let i=0;i<62;i++){
   const n=V().setFromSphericalCoords(1,Math.acos(2*rand()-1),TAU*rand());
   const u=V(0,1,0).cross(n).normalize().applyAxisAngle(n,rand()*TAU);
   const v=n.clone().cross(u);
   const height=.016+.18*rand()**3,span=height*(.25+.68*rand());
   for(let k=0;k<8;k++){
     const tilt=(rand()-.5)*span*.36,scale=height*(1+rand()*.26);
     const c=color(tone,.35+1.2*rand());
     let last;
     for(let j=0;j<=20;j++){
       const a=Math.PI*j/20;
       const point=n.clone().multiplyScalar(.982+scale*sin(a))
        .addScaledVector(u,span*cos(a)+.29*height*sin(2*a))
        .addScaledVector(v,tilt+.02*span*sin(9*a+k)).multiplyScalar(r);
       if(last){pos.push(...last,...point.toArray());hues.push(c.r,c.g,c.b,c.r,c.g,c.b)}
       last=point.toArray();
     }
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(hues,3));
 add(globe,new T.LineSegments(geo,new T.LineBasicMaterial({
   vertexColors:true,transparent:true,opacity:.19,depthWrite:false,blending:T.AdditiveBlending
 })));
}
export function star(root,r,tone,x,y,z){
 const g=group(root,x,y,z);
 const globe=planet(g,r,0,tone);
 if(r>.53)corona(globe,r,tone);
 halo(g,tone,r*9,.56);halo(g,tone,r*3.61,.91);
 halo(g,tone,r*12,.24,0,0,0,.009);
 halo(g,pearl,r*7,.31,0,0,0,.005);
 g.userData.globe=globe;
 return g;
}
export function glass(tone=blue,opacity=.62,power=2.4){
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{tint:{value:color(tone)},fade:{value:opacity},power:{value:power}},
 vertexShader:globeVertex,
 fragmentShader:`
   varying vec3 worldPoint;
   varying vec3 worldNormal;
   uniform vec3 tint;
   uniform float fade;
   uniform float power;
   void main(){
     float a=pow(clamp(1.-abs(dot(normalize(cameraPosition-worldPoint),normalize(worldNormal))),0.,1.),power);
     gl_FragColor=vec4(tint*(a+.032),fade);
   }`});
}
export function cloud(root,n,fill,brightness=.8,size=.028){
 const vertices=new Float32Array(n*3),hues=new Float32Array(n*3);
 for(let k=0;k<n;k++){
   const [x,y,z,tone,power=1]=fill(k);
   vertices.set([x,y,z],k*3);
   color(tone,power).toArray(hues,k*3);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(vertices,3));
 geo.setAttribute('color',new T.BufferAttribute(hues,3));
 return add(root,new T.Points(geo,new T.PointsMaterial({size,transparent:true,opacity:brightness,
   depthWrite:false,vertexColors:true,blending:T.AdditiveBlending,map:optics(false)})));
}
export function sunscape(root,tone=blue,id='',stars=12500){
 const rand=rng(259868);
 const sky=group(root);
 // A perspective star volume, with a separate, tilted galactic dust band.
 const starsIn=cloud(sky,stars,()=>{
   const z=rand()*2-1,a=rand()*TAU,d=32+rand()*65;
   const r=sqrt(1-z*z);
   return [r*cos(a)*d,r*sin(a)*d,z*d,rand()<.6?pearl:rand()<.66?tone:amber,rand()**3*5+.41];
 },.93,.21);
 const dust=cloud(sky,stars,()=>{
   const a=rand()*TAU,r=28+rand()*48,j=(rand()+rand()+rand()-1.5);
   return [r*cos(a),r*.13*j,r*sin(a),rand()<.28?amber:tone,rand()**3*1.47];
 },.7,.43);
 const tilt=.48*Math.sin(id.charCodeAt(0)+id.length*4)+(id.length%2?.16:-.19);
 const band=mesh(sky,new T.SphereGeometry(118,80,24,0,TAU,1.17,.80),
  new T.MeshBasicMaterial({map:galaxy(),transparent:true,depthWrite:false,fog:false,
    side:T.BackSide,blending:T.AdditiveBlending,opacity:['suns','canal','city','computer'].includes(id)?.045:.37}));
 band.renderOrder=-2;
 dust.rotation.set(.12,(id.length+1)*.54,tilt,'ZXY');
 band.rotation.copy(dust.rotation);
 const spray=cloud(sky,780,()=>{
   const a=rand()*TAU,r=(.33+rand())*45;return [r*cos(a),r*(rand()-.5)*.22,r*sin(a),rand()<.3?amber:tone,rand()**4];
 },.017,8);
 spray.rotation.copy(dust.rotation);
 starsIn.rotation.z=-.12;
 halo(sky,tone,118,.026,26,2,-68);
 halo(sky,amber,95,.014,-16,-7,-57);
 return sky;
}
export function starsAbove(parent,count=94){
 const rand=rng(7482);
 batches(parent,new T.SphereGeometry(.014,6,4),beam(pearl,.92),count,o=>{
    o.position.set((rand()-.5)*34,rand()*8,-7-rand()*9);
    o.scale.setScalar(.33+rand());return rand()<.4?amber:pearl;
 });
}
export function ship(root,x=0,y=0,z=0,k=1,tone=blue){
 const g=group(root,x,y,z);
 const hull=plated(0xb1bdca,0xa2c1db,55),ink=plated(0x344758),exhaust=beam(tone,2.8);
 const spine=pipe(g,.064,.13,1.96,hull);spine.rotation.z=-Math.PI/2;
 const nose=pipe(g,.006,.068,.5,hull,1.22);nose.rotation.z=-Math.PI/2;
 for(const side of [-1,1]){
   block(g,[1.55,.09,.075],hull,-.16,0,side*.19);
   block(g,[.55,.138,.165],ink,-.7,0,side*.16);
   const engine=pipe(g,.083,.069,.46,hull,-.95,0,side*.17);engine.rotation.z=Math.PI*.5;
   block(g,[.026,.117,.134],exhaust,-1.19,0,side*.17);
   halo(g,tone,.72,1.42,-1.24,0,side*.17);
   halo(g,tone,1.14,.78,-1.39,0,side*.17,.08);
 }
 batches(g,new T.BoxGeometry(.075,.25,.36),ink,8,(o,i)=>{o.position.x=-.55+i*.128});
 batches(g,new T.BoxGeometry(.02,.027,.39),exhaust,5,(o,i)=>{o.position.set(i*.101+.23,.046,0)});
 batches(g,new T.BoxGeometry(.043,.028,.374),hull,13,(o,i)=>{
   o.position.set(-.81+i*.103,.11+.024*sin(i*2),0);o.rotation.y=i%2?.07:-.07;
 });
 batches(g,new T.BoxGeometry(.017,.008,.464),beam(amber,2.4),22,(o,i)=>{
   o.position.set(-.97+i*.069,-.019,0);
 });
 const rand=rng(408);
 batches(g,new T.BoxGeometry(),hull,162,(o,i)=>{
   const a=TAU*(i%9)/9,d=.14-.032*i/162;
   o.position.set(-.85+Math.floor(i/9)*.096,d*cos(a),d*sin(a));
   o.rotation.x=a;o.scale.set(.037+rand()*.05,.015+rand()*.044,.072);return i%8?0xd2d6df:0xb76539;
 });
 batches(g,new T.CylinderGeometry(.009,.062,.74,12),beam(tone,1.1,.38),2,(o,i)=>{
   o.position.set(-1.55,0,i?.17:-.17);o.rotation.z=TAU/4;
 });
 g.scale.setScalar(k);return g;
}
export function tear(root,x=0,y=0,z=0){
 const profile=Array.from({length:55},(_,i)=>{
    const a=i/54;
    return new T.Vector2(.77*sqrt(1-(2*a-1)**2)*pow(1-a,.92),a*2.03-.77);
 });
 const material=new T.ShaderMaterial({uniforms:{reflector:{value:null}},vertexShader:globeVertex,fragmentShader:`
   uniform samplerCube reflector;
   varying vec3 worldPoint;
   varying vec3 worldNormal;
   void main(){
     vec3 N=normalize(worldNormal);
     vec3 eye=normalize(worldPoint-cameraPosition);
     vec3 R=reflect(eye,N);
     float h=dot(R,normalize(vec3(.15,1.,-.17)))+.16;
     float grazing=pow(clamp(1.+dot(eye,N),0.,1.),3.);
     vec3 c=vec3(.006,.012,.024)+.13*vec3(.63,.81,1.)*smoothstep(.12,1.,R.y);
     c+=vec3(.18,.29,.48)*exp(-abs(h)*6.)*(1.-smoothstep(-.04,.004,h));
     c+=vec3(1.8,2.5,3.)*exp(-abs(h)*117.);
     c+=vec3(.52,.27,.12)*pow(max(0.,-R.y),5.);
     float sun=max(.0,dot(R,normalize(vec3(.38,.57,-.68))));
     c+=vec3(1.,.91,.7)*(.8*pow(sun,36.)+8.*pow(sun,490.));
     float strip=abs(R.y+.26*R.z+.11*sin(R.x*4.));
     c+=vec3(.94,1.25,1.44)*exp(-strip*230.);
     c+=vec3(.29,.36,.56)*exp(-strip*35.);
     c+=textureCube(reflector,R).rgb*1.38+grazing*vec3(.64,.82,1.);
     gl_FragColor=vec4(c,1.);
   }`});
 const body=mesh(root,new T.LatheGeometry(profile,112),material,x,y,z);
 body.rotation.z=Math.PI*.5;
 return body;
}
