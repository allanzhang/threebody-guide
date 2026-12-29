import * as T from 'three';
import {mesh,group,lit,beam,batches,hoop,sphere,halo,step,sin,cos,rng,TAU,pearl,amber,blue,teal,V,line,replaceLine} from './props.js';

// Before the reflector forms, facets close into a single iris.
export function eye(parent){
 const ring=group(parent,0,.13,1.16),rand=rng(527);
 const pupil=sphere(ring,1,lit(0x01040b,0x192647,74));
 pupil.scale.set(2.32,2.32,.46);
 const blades=batches(ring,new T.OctahedronGeometry(1),lit(0x85cee2,pearl,47,0x092e32),2800,(o,i)=>{
   const a=rand()*TAU,r=.88+rand()**1.3*1.43;
   o.position.set(r*cos(a),r*sin(a),.39+.17*rand()-.036*r);
   o.rotation.set(.17*sin(37*a),.29*sin(i),a+.11);
   o.scale.set(.18+.26*rand(),.014+rand()*.038,.02+.14*rand());
   return i%7?i%4?teal:blue:amber;
 });
 const lid=hoop(ring,.72,.011,beam(teal,3.7),0,0,.54);
 halo(ring,pearl,.56,1.83,-.39,.37,.66);
 halo(ring,blue,1.71,.83,-.37,.38,.61,.053);
 return (p,f)=>{
   ring.visible=f>.01;ring.scale.setScalar(.003+f);ring.rotation.set(.09,(p-.28)*4,.11);
   blades.rotation.z=p*2.2;blades.scale.setScalar(.99+.1*sin(47*p));
   lid.scale.setScalar(blades.scale.x);
 };
}

// Shared rim positions keep the tethers on the deforming membrane while seeking.
export function parachute(sail){
 const n=144,m=31;
 const geo=new T.RingGeometry(.009,2.33,n,m);
 const face=lit(0xe2a04b,0xffedd6,29,0x2e1504);
 const film=mesh(sail,geo,face);
 const strands=Array.from({length:24},()=>line(sail,[[0,0,0],[0,0,0],[0,0,0]],pearl,.71));
 const pos=geo.attributes.position;
 const seam=geo.attributes.uv;
 const colors=[];
 for(let i=0;i<pos.count;i++){
   const j=i%(n+1),v=j%6===0?.45:j%12<6?.97:.74;
   colors.push(v,v,.84*v);
   seam.setXY(i,j/n,Math.floor(i/(n+1))/m);
 }
 face.vertexColors=true;
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const end=V(0,0,2.6);
 film.frustumCulled=false;
 return (p,swing)=>{
   const wave=.5+.5*sin(87*p);
   for(let k=0;k<=n;k++){
     const a=TAU*k/n,jitter=sin(a*24)*.009+sin(a*12)*.043;
     const tear=step(.72,.845,p)*step(-.3,.83,cos(a));
     for(let j=0;j<=m;j++){
       const t=j/m,d=t*2.33+.009,i=j*(n+1)+k;
       const u=t*t*tear;
       const r=d*(1-.66*u);
       const z=(.49+.29*wave)*(1-t*t)+jitter*t+u*1.38+sin(t*23-p*71)*.038*t;
       pos.setXYZ(i,r*cos(a),r*sin(a),z);
       if(j===m&&k%6===0&&k<n){
         const v=V().fromBufferAttribute(pos,i),tip=end.clone();
         if(k===0||k===6||k===138)tip.lerp(v,swing*.59).add(V(swing,0,-swing));
         const mid=v.clone().lerp(tip,.5);mid.y+=tear*.53;
         replaceLine(strands[k/6],[v.toArray(),mid.toArray(),tip.toArray()]);
       }
     }
   }
   pos.needsUpdate=true;geo.computeVertexNormals();
   face.emissive.setRGB(.17+.43*wave,.063+.17*wave,.014);
 };
}
