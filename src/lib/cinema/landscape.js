import * as T from 'three';
import {relief,members} from './architecture.js';
import {stone as rockMap} from './surfaces.js';
import {rng,color,mesh,halo,sin,cos,exp,min,max,abs,TAU,lit,batches,beam,block,group,amber,pearl} from './props.js';

function noise(x,z){
 const a=sin(61.1*x+105.72*z)*35213.4;
 return a-Math.floor(a);
}
function interp(x,z){
 const a=Math.floor(x),b=Math.floor(z);
 let u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
 return (1-v)*(noise(a,b)*(1-u)+noise(a+1,b)*u)+v*(noise(a,b+1)*(1-u)+noise(a+1,b+1)*u);
}
export function ridge(root,tone=0x4e4140,crest=1,river=false){
 const geo=new T.PlaneGeometry(60,55,216,110);
 geo.rotateX(-Math.PI*.5);geo.translate(0,0,-14);
 const p=geo.attributes.position,colors=[];
 for(let n=0;n<p.count;n++){
   const x=p.getX(n),z=p.getZ(n);
   let gain=1,h=0,f=.24;
   for(let octave=0;octave<6;octave++){
     h+=(1-abs(interp(x*f,z*f)*2-1))*gain;
     f*=2.07;gain*=.49;
   }
   const border=river?Math.max(0,Math.min(1,(abs(x)-3.2)*.94)):Math.min(1,(max(0,-z-4.2)+max(0,abs(x)-2.8)*.81)/8.73);
   const height=-2.27+(h-.26+.084*noise(x,z))*crest*border**2*min(1,(z+41.5)*.22)-.14*abs(sin(x*1.4+z*.23));
   p.setY(n,height);
   const hue=color(tone,.27+.42*h+.21*noise(x,z));
   if(height>1.67)hue.lerp(color(0xb5b9b4),min(.62,(height-1.67)*.43));
   colors.push(...hue.toArray());
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();
 const mat=lit(0xffffff,0x252a32,14);mat.vertexColors=true;
 mat.map=mat.bumpMap=rockMap();mat.bumpScale=.09;
 return mesh(root,geo,mat);
}
export function haze(root,shade,y=-1.39,density=.28,width=61){
 const g=group(root,0,y,-15);
 const rand=rng(305);
 for(let k=0;k<16;k++){
   halo(g,shade,width*(.27+rand()*.83),density*(.3+.43*rand()),(rand()-.5)*32,(rand()-.5)*1.5,-rand()*8,.07+rand()*.12);
 }
 return g;
}
export function ziggurat(parent,x,z,k=1,bright=amber){
 const g=group(parent,x,-2.2,z),stone=relief(0x988272);
 const steps=members(g,stone);
 for(let i=0;i<48;i++){
   const d=1.333-i*.0226;
   steps(0,i*.04,d,.257,.055,.219);
   for(const side of [-1,1])steps(side*.163,i*.04+.048,d,.061,.121,.155);
 }
 for(let k=0;k<4;k++){
   for(let i=0;i<12;i++){
     const u=(i-5.5)*.204;
     steps(k%2?(k-2)*1.178:u,.125,k%2?u:(k-1)*1.178,.089,.198,.089);
   }
 }
 steps.finish();
 const levels=16;
 batches(g,new T.BoxGeometry(1,1,1),stone,levels,(d,i)=>{
   const edge=.29+2.15*(1-i/levels);d.scale.set(edge,.129,edge);
   d.position.y=i*.12;
 });
 block(g,[.43,.45,.43],stone,0,1.99);
 block(g,[.48,.05,.48],beam(bright,.84),0,1.8);
 block(g,[.24,.51,.21],stone,0,2.22);
 block(g,[.034,1,.034],stone,0,2.9);
 const lamps=batches(g,new T.BoxGeometry(.049,.035,.035),beam(amber,1.65),54,(d,i)=>{
   const row=Math.floor(i/18);
   const r=1.23-row*.268;
   d.position.set((i%18-8.5)*r*.103,.12+row*.48,r-.057);if(i%18===8||i%18===9)d.scale.setScalar(0);
 });
 g.scale.setScalar(k);return {g,lamps};
}
// 远近波纹在同一套世界坐标中求值，镜头和水面可独立运动。
export function sea(root,height,tone=0x092a43,sunset=0xffaa50){
 const uniforms={clock:{value:0},deep:{value:color(tone)},fire:{value:color(sunset)},wake:{value:0}};
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
   varying vec3 vPoint;
   uniform float clock;
   void main(){
     vec3 p=position;
     p.y+=.026*sin(4.*p.x+clock*7.)+.043*sin(3.*p.z+.28*p.x+clock*19.);
     vPoint=(modelMatrix*vec4(p,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(vPoint,1.);
   }`,fragmentShader:`
   uniform float clock;
   uniform float wake;
   uniform vec3 deep;
   uniform vec3 fire;
   varying vec3 vPoint;
   float hash(vec2 p){return fract(sin(dot(p,vec2(79.14,53.33)))*26355.724);}
   float ripple(vec2 p){
     vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
   }
   void main(){
    vec2 p=vPoint.xz;
    vec2 u=vec2(p.x*1.46,p.y*5.31);
    float r=ripple(u+clock*6.)*.48+.3*ripple(2.72*u-7.*clock)+.15*ripple(7.04*u);
    float chop=ripple(13.*u+1.3*r+clock*3.)-.5;
    vec3 n=normalize(vec3(.12*(r-.45)+.08*chop,1.,.61*(r-.42)+.21*chop));
    vec3 eye=normalize(cameraPosition-vPoint);
    vec3 ref=reflect(-eye,n);
    float shine=max(dot(ref,normalize(vec3(.28,.21,-1.))),0.);
    float angle=1.-abs(dot(eye,n));
    float path=abs(p.x-wake);
    float foam=pow(max(0.,.64+r-path*.57),7.);
    vec3 col=mix(deep,vec3(.052,.116,.17),angle)*(.22+1.32*r+.23*chop);
    col+=fire*(2.75*pow(shine,390.)+.21*pow(shine,12.));
    col+=.38*foam*vec3(.56,.83,1.)+.05*vec3(r);
    gl_FragColor=vec4(col,1.);
   }`});
 const geo=new T.PlaneGeometry(90,86,170,146);
 geo.rotateX(-Math.PI*.5);
 const water=mesh(root,geo,material,0,height,-15);
 return (p,wake=100)=>{uniforms.clock.value=p;uniforms.wake.value=wake;return water};
}
