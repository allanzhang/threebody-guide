import {ice,gold,tau} from './stage.js';
const {sin,cos,sqrt,max,min,exp}=Math;
let seed=715;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const stars=Array.from({length:1450},()=>[(rand()-.5)*2.28,(rand()-.5)*1.65,(rand()-.5)*2,rand()]);
const dust=Array.from({length:5300},()=>[rand()*tau,rand(),rand(),rand()]);
const clamp=v=>min(1,max(0,v));
const smooth=v=>clamp(v)**2*(3-2*clamp(v));
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const fleet=Array.from({length:2000},(_,i)=>{
 const j=Math.floor(i/100),k=(j%2?99-i%100:i%100);
 return [(k-49.5)*.021,(j-9.5)*.052,(j-9.5)*.04];
});
export function hypercube(angle){
 // 先在 xw、yz 平面旋转，然后从第四维进行透视投影。
 return Array.from({length:16},(_,i)=>{
   const [x,y,z,w]=[1,2,4,8].map(b=>i&b?.52:-.52);
   const d=1.6/(1.8-w*cos(angle)-x*sin(angle)),a=angle*.4;
   return [(x*cos(angle)-w*sin(angle))*d,(y*cos(a)-z*sin(a))*d,(y*sin(a)+z*cos(a))*d];
 });
}
export function tableau(kind,p,frame,alternate=false){
 const {project:P,unit:r,star,ring,c,line,time:t}=frame;
 const dot=([x,y],s,color)=>{c.fillStyle=color;c.fillRect(x-s/2,y-s/2,s,s)};
 const origin=P([0,0]);
 const world=(pt,radius,color)=>{
   const [x,y]=pt;
   star(pt,radius*1.9,color,.5,false);
   const g=c.createRadialGradient(x-radius*.51,y-radius*.48,radius*.07,x,y,radius);
   g.addColorStop(0,'#fff8e8');g.addColorStop(.29,color);g.addColorStop(.86,'#091323');g.addColorStop(1,'#162537');
   c.fillStyle=g;c.beginPath();c.arc(x,y,radius,0,tau);c.fill();
   ring(pt,radius,color+'91');
 };
 if(kind==='echo'){
   const a=P([-.75,-.28,.15]),b=P([.75,.28,-.15]);
   const back=p>=.5,from=back?b:a,to=back?a:b,f=back?p*2-1:p*2;
   world(a,.068*r,ice);star(a,.38*r,ice,.33);
   for(const k of [0,1,2])star([b[0]+cos(k*2.1)*r*.126,b[1]+sin(k*2.1)*r*.126],.19*r,k===1?ice:gold);
   const hue=back?gold:ice;
   line([a,b],'#fff7');line([from,lerp(from,to,f)],hue,2);
   const radius=Math.hypot(a[0]-b[0],a[1]-b[1])*f;
   for(let j=0;j<23;j++){
     const dist=radius-j*r*.044;
     if(dist>0)ring(from,dist,hue+Math.floor(210*(1-j/23)**3+12).toString(16).padStart(2,'0'));
   }
   star(lerp(from,to,f),r*.17,hue);
   c.fillStyle='#fff';c.font='14px system-ui';c.textAlign='center';
   c.fillText(Math.floor(1971+8*p)+' 年',origin[0],origin[1]-.54*r);
   c.fillText('约 4 光年',origin[0],origin[1]+.54*r);
 }else if(kind==='fleet'){
   const n=p<.475?smooth((p-.404)/.064):1+1999*clamp((p-.475)/.437);
   const tip=fleet[min(1999,Math.floor(n))];
   const camera=pt=>alternate?P(pt.map((v,j)=>v-tip[j]),2.75):P(pt);
   const trail=[];
   for(let i=0;i<fleet.length;i++){
     if(i===1900||i===1901){
       const f=smooth((p-.623)/.24),[x,y,z]=fleet[i];
       const point=camera([x-.51*f,y+(.42-.12*(i-1900))*f,z-.46*f]);
       star(point,r*.063,ice);
       if(f>0)line([camera(fleet[i]),point],'#a5e8ffab',1.5);
       continue;
     }
     const pt=camera(fleet[i]),[x,y,z]=pt;
     const age=(n-i)/2000;
     if(age>0){
       if(age<.085)trail.push(pt);
       const u=exp(-age*24);
       if(age<.06)star(pt,(.032+u*.044)*r,i%4?gold:ice,u*.68);
       const theta=i*2.4;
       dot([x+cos(theta)*r*age*.13,y+sin(theta)*r*age*.13],1.6,age<.12?'#ffab66':'#ff9b6355');
     }else{
       const len=max(1.4,r*(alternate?.037:.014)*(1+.24*z));
       c.fillStyle='#6998bd';c.fillRect(x-len,y,len*1.7,max(1,len*.32));
       dot([x-len,y],len*.48,'#91e7ff');dot([x+.5*len,y],len*.45,'#fff');
     }
   }
   line(trail,'#fdfcdbbd',1.2);
   if(p>=.248&&p<.341){
     for(const side of [-1,1]){
       const pt=P([side*.41,.09]);
       world(pt,.326*r,side>0?'#dfedff':'#aec3df');
       if(side===-1){
         for(const [rho,u,v] of dust.slice(0,1300)){
           dot([pt[0]+.32*r*sqrt(u)*cos(rho),pt[1]+.32*r*sqrt(u)*sin(rho)],v>.72?2:1,'#16253ae5');
         }
       }
       c.fillStyle='#effaff';c.font='13px system-ui';c.textAlign='center';
       c.fillText(side>0?'× 10,000,000':'× 1,000',pt[0],pt[1]+r*.42);
     }
     return;
   }
   if(p>=.934)return;
   const q=camera(tip);star(q,r*.23,'#cdefff');
   line([[q[0]-r*.3,q[1]],q,[q[0]+r*.3,q[1]]],'#d8faffad');
   if(alternate)world(q,r*.027,'#deedff');
 }else if(kind==='four'){
   const points=hypercube(p*Math.PI).map(v=>P(v));
   for(const bit of [8,4,2,1])for(let j=0;j<16;j++){
     if(j&bit)continue;
     const a=points[j],b=points[j|bit],hue=bit===8?'#f5f7ff':j&8?gold:ice;
     line([a,b],hue+'1a',8);line([a,b],hue+'d9',1.3);
     for(let m=0;m<16;m++)dot(lerp(a,b,(m+t%1)/16),1.35,hue);
   }
   points.forEach((q,i)=>star(q,r*.09,i&8?gold:ice));
   for(const [a,u,v] of dust){
     const s=.97+.043*sin(17*a)+.05*u;
     dot(P([cos(a)*s,sin(a)*s,(v-.5)*.3]),1,u>.8?'#ffd7a860':'#7aa1f545');
   }
 }else if(kind==='foil'){
   const squash=rad=>1-smooth((p-(rad<.02?.638:rad*.69+.011))/.152);
   const project=(x,y,z)=>P([x,y*squash(Math.hypot(x,z)),z]);
   for(let j=1;j<9;j++){
     const a=j*4.1+p*.56/j,rad=j*.128;
     const loop=Array.from({length:121},(_,i)=>project(rad*cos(i*tau/120),.035*sin(i*tau/120),rad*sin(i*tau/120)));
     line(loop,'#b0ceff6e');
     const pt=project(rad*cos(a),0,rad*sin(a));
     if(squash(rad)>.8)world(pt,j===5?r*.061:r*.029,j%2?ice:gold);
   }
   const edge=1.65*smooth((p-.115)/.835);
   for(const [a,u,v,k] of dust){
     const j=Math.floor(k*9),size=j===0?.123:j===5?.069:.034;
     const phi=j*4.1+p*.56/max(1,j),rad=j*.128;
     const h=v*2-1,s=size*sqrt(1-h*h);
     const x=rad*cos(phi)+s*cos(a),z=rad*sin(phi)+s*sin(a);
     const fall=1-squash(rad);
     const q=project(x+fall*v*.071,h*size,z+fall*u*.08);
     dot(q,1+u,j===0?'#ffe5a2cc':j%2?'#a5d9ff8c':'#f9b67cbb');
     if(u<edge)dot(P([u*cos(a),0,u*sin(a)]),1.4,'#9bcaff55');
   }
   line(Array.from({length:160},(_,j)=>P([edge*cos(tau*j/159),0,edge*sin(tau*j/159)])),'#ffd292',1.7);
   star(origin,r*.34,gold,.85-p*.44);
 }else{
   const end=kind==='end';
   const q=P([.29,.12,-.1]);
   for(const [x,y,z,k] of stars){
     if(end&&p>k)continue;
     const pt=P([x,y,z]);
     if(k>.975)star(pt,r*.045,k>.99?gold:ice,.8);
     else dot(pt,1+k,(k<.76?'#639bcb70':'#edf9ffbd'));
     if(!end&&k>.991&&p>.25&&p<.8){
       const a=clamp((p-.25)*2.3);
       line([pt,lerp(pt,q,a)],'#ffb6704d');star(lerp(pt,q,a),8,gold);
     }
   }
   if(end){
     if(p<.494)return;
     if(p<.77){
       const q=smooth((p-.49)/.2);
       for(let i=-4;i<=4;i++){
         line([P([i*.18,-.46,-.58]),P([i*.18,-.46,.67])],'#89dc8077',1.5);
         line([P([-.69,-.46,i*.18]),P([.69,-.46,i*.18])],'#9fbd75a1');
       }
       const door=[[-.19,-.44],[.19,-.44],[.19,.38],[-.19,.38],[-.19,-.44]];
       line(door.map(a=>P(a)),'#ffc284',2);
       star(origin,r*.63,gold,.65*q);
       if(p>.61)for(let k=0;k<8;k++)ring(origin,r*(p-.61)*k,'#aedcff93');
       return;
     }
     const rad=r*(.12+.44*smooth((p-.77)/.18));
     star(origin,rad*1.55,'#5bd5c6',.48);
     ring(origin,rad,'#aefffaa3');
     for(const [a,u,v] of dust){
       const k=u*2-1,d=sqrt(1-k*k);
       const x=d*cos(a+t*.12),z=d*sin(a+t*.12);
       if((k<-.35&&v<.8)||Math.abs(z)<.15||v<.032)
         dot(P([x,k,z],rad/r),1+v,k<-.35?'#76e5c3c4':'#ccfcff94');
     }
     star([origin[0]-rad*.65,origin[1]-rad*.73],rad*.34,'#dcffff');
   }else{
     for(let k=0;k<6;k++)ring(q,r*((p*.95+.17*k)%1),'#86ceff4d');
     star(q,r*(.1+.87*exp(-(((p-.73)*14)**2))),p>.56?gold:ice,p>.88?.16:1);
   }
 }
}
