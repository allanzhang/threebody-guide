import * as T from 'three';
import {V,add,group,mesh,beam,plated,batches,glint,star,planet,ship,cloud,glass,sphere,line,
        TAU,blue,pearl,amber,teal,rng,step,sin,cos,color,mix} from './props.js';

// A density network independent of the diagram of the extra spatial axis.
// All positions are in world units, so the top and side views show the same front.
export function web(root){
 const sheet=group(root),rand=rng(17165);
 const nodes=Array.from({length:102},(_,i)=>V(rand()*19-9.5,rand()*6.48-3.24,rand()*13-8));
 const segments=[],hues=[],points=[];
 for(const [i,a] of nodes.entries()){
   const nearest=nodes.slice().sort((x,y)=>a.distanceToSquared(x)-a.distanceToSquared(y));
   for(const b of nearest.slice(1,5)){
     if(nodes.indexOf(b)<i)continue;
     const bend=V(rand()-.5,rand()-.5,rand()-.5);
     for(let j=0;j<5;j++){
       let prev=a;
       const tint=color(i%4?blue:amber,.51+rand()*.84);
       for(let k=1;k<=25;k++){
         const t=k/25;
         const v=a.clone().lerp(b,t).addScaledVector(bend,(.61+.23*j)*sin(t*Math.PI));
         v.y+=.043*sin(t*8+j);
         segments.push(...prev.toArray(),...v.toArray());hues.push(...tint.toArray(),...tint.toArray());
         points.push(v);prev=v;
       }
     }
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(segments,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(hues,3));
 const fibers=add(sheet,new T.LineSegments(geo,new T.LineBasicMaterial({
   vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.23
 })));
 const haloLayer=cloud(sheet,nodes.length,i=>[...nodes[i].toArray(),i%4?blue:amber,1.52],.72,1.73);
 const galaxies=cloud(sheet,54800,i=>{
   const c=nodes[i%nodes.length],r=rand()**1.76*(.18+.24*sin(i*12.47)**2),a=8.73*r+i%2*Math.PI+rand()*.48;
   const tilt=c.x*3;
   return [c.x+r*cos(a),c.y+r*sin(a)*sin(tilt),c.z+r*sin(a)*cos(tilt),r<.047?pearl:i%4?blue:amber,.73+rand()**5*3.42];
 },.87,.059);
 const dust=cloud(sheet,31000,()=>{
   const v=points[Math.floor(rand()*points.length)],r=.026+rand()**3*.29;
   return [v.x+r*(rand()-.5),v.y+r*(rand()-.5),v.z+r*(rand()-.5),rand()<.46?amber:blue,1.32*rand()];
 },.87,.051);
 const front={value:-12};
 for(const obj of [fibers,haloLayer,galaxies,dust]){
   obj.material.onBeforeCompile=shader=>{
     shader.uniforms.front=front;
     shader.vertexShader='uniform float front;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       float loss=smoothstep(-1.8,1.8,front-position.x);
       vec3 transformed=position;
       transformed.y*=1.-.999*loss;
       transformed.z+=.39*loss*sin(position.x*.61);
     `);
   };
 }
 const plane=mesh(sheet,new T.PlaneGeometry(21,15),new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,uniforms:{front},
   vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float front;varying vec3 v;void main(){
     float d=front-v.x;
     float a=exp(-4.*abs(d))*(1.+.24*sin(11.*v.y+v.x))+.009*smoothstep(0.,3.,d);
     a*=1.-smoothstep(2.6,7.3,abs(v.y));
     gl_FragColor=vec4(vec3(1.,.51,.15)*a,1.);
   }`
 }));
 plane.rotation.x=-TAU/4;
 return (p,alt)=>{
   const q=step(.136,.919,p);
   front.value=-12.5+25*q;
   fibers.material.opacity=.16-.079*q;
   sheet.rotation.y=-.14+p*.34;
   sheet.rotation.z=-.096+.085*q;
   const approach=step(.42,.95,p);
   return alt?{from:[6.61,8.43,4.19],at:[0,0,0],roll:-.21+.61*p,fov:60}:
     {from:[-3.47+5.27*p,2.44-1.75*approach,10.81-2.31*p],at:[.52*sin(6*p),0,-1.09],roll:.17-.29*p,fov:56,offset:.03};
 };
}

export function darkDomain({root,sky}){
 const rand=rng(613);
 const system=group(root,1.16,.09,0);
 const sol=star(system,.68,amber,0,0,0);
 const planetSide=planet(system,.34,3,teal,.81,.21,1.04);
 const boundary=sphere(system,2.19,beam(0x000000));
 const faint=mesh(system,new T.SphereGeometry(2.207,94,62),glass(0x7294b5,.29,12));
 const center=t=>V(-5.56+9.72*t,-1.09+1.97*t+.61*sin(t*TAU),1.76+cos(t*TAU)*.67);
 const craft=ship(root,0,0,0,.54);
 const drive=glint(craft,-1.26,0,.05,pearl,.84);
 const flow=group(root);
 const strands=Array.from({length:43},(_,k)=>{
   const a=rand()*TAU,r=rand()**1.23*.48;
   const trail=line(flow,Array.from({length:140},(_,i)=>{
     const t=i/139,v=center(t);
     const twist=a+t*4+sin(11*t),d=(.96+.32*sin(21*t+a))*r;
     return [v.x,v.y+cos(twist)*d,v.z+sin(twist)*d];
   }),k%5?blue:pearl,.15);
   return trail;
 });
 const sparks=cloud(flow,13860,i=>{
   const t=i/13860,a=rand()*TAU,d=.71*rand()**2;
   const v=center(t);return [v.x,v.y+d*cos(a),v.z+d*sin(a),rand()>.49?teal:pearl,.28+.86*rand()];
 },.56,.047);
 const outer=cloud(root,34720,()=>{
   const r=rand()*18-9;
   return [r,r*.46+(rand()+rand()-1)*3.8,rand()*5-9,rand()>.37?pearl:amber,.24+rand()**5*3.27];
 },.83,.091);
 // Increased density beyond the boundary makes the occultation legible.
 sky.children[2].material.opacity=.79;
 return {animate(p,alt){
   const q=step(-.11,.686,p),seal=step(.485,.836,p);
   craft.position.copy(center(q));craft.quaternion.setFromUnitVectors(V(1,0,0),center(q+.01).sub(center(q)).normalize());
   craft.position.x-=seal*2.21;craft.position.y-=seal*.71;
   craft.position.z+=seal*.74;
   craft.scale.setScalar(.54-.398*seal);
   drive.scale.setScalar(.3+.89*seal);
   sparks.geometry.setDrawRange(0,Math.round(sparks.geometry.attributes.position.count*q));
   sparks.material.opacity=.62*(1-seal);
   for(const [i,l] of strands.entries()){
     l.geometry.setDrawRange(0,Math.floor(q*140));l.material.opacity=(1-seal)*(.107+.081*sin(i+p*18));
   }
   system.rotation.y=.38*p;outer.rotation.z=p*.18;
   sol.visible=seal<.39;planetSide.visible=seal<.76;
   boundary.scale.setScalar(.004+seal*.996);faint.scale.copy(boundary.scale);
   faint.material.uniforms.fade.value=.19*seal;
   sky.rotation.z=.28*p;
   return alt?{from:[5.67,4.61,6.74],at:[.36,0,0],roll:.22,fov:53}:
    {from:[-3.86+p*5.33,1.07-p*1.94,7.95+.56*seal],at:[mix(craft.position.x*.79,.99,step(.04,.47,p)),.15,0],fov:46,roll:-.14*p,offset:.027};
 }};
}

export function instrument(parent){
 const metal=plated(0x314156,0xdb9e68,26);
 const device=group(parent);
 batches(device,new T.BoxGeometry(),metal,1400,(o,i)=>{
   const a=i*TAU/1400,r=3.95+.27*sin(23*a)+.19*cos(12*a);
   o.position.set(r*cos(a),r*sin(a),.19+.23*sin(12*a));
   o.rotation.set(.07,.38,a+.31,'ZXY');o.scale.set(1.1+.76*sin(183*a)**2,.044,.15+sin(17*a)**2);
   return i%9?0x8c9198:0xeba451;
 });
 for(let i=0;i<17;i++){
   const a=TAU*i/17;
   const curve=new T.CatmullRomCurve3(Array.from({length:27},(_,k)=>{
     const t=k/26,r=3.04+2.37*t+.29*sin(t*4+i),b=a+.84*t;
     return V(r*cos(b),r*sin(b),.87-.92*t+.26*sin(t*15));
   }));
   mesh(device,new T.TubeGeometry(curve,48,.076,7,false),metal);
 }
 const prop=mesh(parent,new T.PlaneGeometry(1.33,.828),beam(0xcdefff,.9,.17),-.84,.22,2.65);
 const border=line(prop,[[-.665,-.414,0],[.665,-.414,0],[.665,.414,0],[-.665,.414,0]],pearl,.96,true);
 const gleam=glint(prop,.65,.39,0,blue,.33);
 return (p,claim)=>{
   device.rotation.z=-p*.36;
   prop.position.set(-.98+.19*claim,-.21+claim*.57,3.75+.76*claim);
   prop.rotation.set(.37,-.64+.53*claim,-.33+p*.5);
   prop.scale.setScalar(.001+claim);
   gleam.scale.setScalar(.7+.39*sin(28*p));
   border.material.opacity=.75+.22*sin(17*p);
 };
}
