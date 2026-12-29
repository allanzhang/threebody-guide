import * as T from 'three';
import {add,group,mesh,block,pipe,hoop,beam,lit,plated,batches,halo,glint,star,ship,cloud,glass,sphere,
        TAU,blue,pearl,amber,rng,step,pulse,sin,cos,color} from './props.js';
import {grove,atmosphere} from './atmosphere.js';
import {members} from './architecture.js';
import {stone} from './surfaces.js';
import {trunks} from './woodland.js';
import {ridge,haze} from './landscape.js';

export function clearing(parent){
 const root=group(parent),rand=rng(267);
 const starLight=star(root,.28,pearl,.16,3.18,-22);
 const sky=atmosphere(root,starLight,0x305278,0x050b17,.68);
 const layer=haze(root,0x5086b2,-.7,.21);
 ridge(root,0x0d1824,1.36);
 grove(root,363,(r,i)=>[(i%2?1:-1)*(2.78+r()*14),-2.72,2.2-r()*20,3.6+r()*7.91],0x101721);
 trunks(root);
 const lamp=group(root,.11,-1.37,1.33);
 pipe(lamp,.085,.085,1,0x121826,0,-.54);
 pipe(lamp,.115,.15,.074,0x4f4432);
 const brass=plated(0xa26936,0xecbe78,32);
 pipe(lamp,.097,.17,.19,brass,0,-.87);
 batches(lamp,new T.CylinderGeometry(.106,.114,.022,18),brass,7,(o,i)=>{
   o.position.y=[-.87,-.81,-.22,-.12,-.04,.038,.307][i];
 });
 const glasswork=pipe(lamp,.09,.11,.26,beam(0xffae46,3.8),0,.18);
 pipe(lamp,.047,.16,.123,0x3a261b,0,.36);
 hoop(lamp,.076,.013,0x523a25,0,.46);
 batches(lamp,new T.BoxGeometry(.014,.33,.014),lit(0x533421),6,(o,i)=>{
   o.position.set(.098*cos(i*TAU/6),.17,.098*sin(i*TAU/6));
 });
 const glow=halo(lamp,amber,3.3,2.8,0,.18,.12);
 const flame=add(lamp,new T.PointLight(0xff8734,0,6),.09,.35,.34);
 const motes=cloud(root,5700,()=>{
   const x=rand()*11-5.5,y=rand()*7-2.25,z=rand()*10-6;
   return [x,y,z,x*x+(y+1)**2+(z-1)**2<2?amber:blue,rand()**7];
 },.74,.048);
 return (p,alt,quiet)=>{
   root.visible=quiet||p<.194||p>=.851;
   if(!root.visible)return null;
   const lit=quiet?0:.039+.961*step(.034,.152,p)*(1-step(.851,.923,p));
   const t=quiet?p:p<.194?p*5.1:(p-.851)*6.71;
   sky.time.value=p;
   starLight.visible=p<.851||quiet;
   layer.position.x=3*t;
   flame.intensity=lit*(6.3+.32*sin(101*p));
   glow.material.opacity=quiet?0:lit+.084;glasswork.material.color.copy(color(amber,.012+lit*4));
   motes.position.x=t*.25;motes.position.y=.29*sin(t*3);
   return {from:alt?[1.7,-.22,4.2]:[-.93+t*.74,-1.48+t*.62,4.7-t*.79],at:[.12,-.64,.08],fov:54,offset:.027};
 };
}

export function memorial(parent){
 const rand=rng(511);
 const metal=plated(0x6c7781,0xf3ddc0,29),carbon=plated(0x252832);
 const gate=group(parent);
 // Three broken hulls, each divided into standing sections and lintels.
 const spans=9;
 for(let i=0;i<spans;i++){
   const a=i*TAU/spans;
   const wall=group(gate,2.61*sin(a),0,2.61*cos(a));wall.rotation.y=a;
   for(let j=0;j<3;j++){
     const top=j===2;
     const piece=group(wall,top?0:j?.56:-.56,top?1.09:0,0);
     piece.rotation.z=(top?1.571:0)+(rand()-.5)*.083;
     const d=top?1.61:1.89;
     const shell=mesh(piece,new T.CylinderGeometry(.241,.239,d,12,1,true,.27*i,5.41),metal);
     shell.rotation.y=i;
     pipe(piece,.168,.168,d+.044,carbon);
     batches(piece,new T.CylinderGeometry(.256,.256,.066,12),carbon,9,(o,k)=>{
       o.position.y=(k/8-.5)*d;
     });
     batches(piece,new T.BoxGeometry(),metal,42,(o,k)=>{
       const f=TAU*rand();
       o.position.set(.246*cos(f),k%2?d*.45:-d*.48,.246*sin(f));
       o.rotation.y=-f;o.scale.set(.023+rand()*.06,.05+rand()*.34,.068);
     });
     batches(piece,new T.BoxGeometry(.057,.021,.019),beam(amber,1.6),11,(o,k)=>{
       o.position.set(.167*sin(k),(.21-.54*rand())*d,.241*cos(k));
     });
   }
 }
 const specks=cloud(parent,9200,()=>{
   const r=2.64+(rand()+rand()-1)*2.4,a=TAU*rand();
   return [r*sin(a),rand()*3-1.41,r*cos(a),rand()>.36?blue:amber,rand()**3*2.7];
 },.94,.046);
 const scraps=batches(parent,new T.BoxGeometry(),metal,1300,(o,i)=>{
   const a=TAU*rand(),r=1.87+2.72*rand();
   o.position.set(r*sin(a),rand()*3.4-1.7,r*cos(a));o.rotation.set(i,rand()*TAU,i*3);
   o.scale.set(.014+.092*rand(),.011,.037);
 });
 const survivor=ship(parent,0,0,0,.31);
 const light=glint(survivor,-1.2,0,0,blue,1.66);
 star(parent,.39,amber,-7,1.42,-16);
 return (p,alt)=>{
   const u=(p-.774)/.226;
   gate.rotation.set(.21,.07+.36*u,-.18);
   specks.rotation.y=.34*u;scraps.rotation.x=.18*u;
   survivor.position.set(1.8+3.72*u,1.6+1.9*u,-1.2-11*u);survivor.rotation.y=1.09;
   light.scale.setScalar(1+u*1.8);
   return alt?{from:[3.42,5.64,4.47],fov:56,roll:.29}:
     {from:[-2.4+u*3.7,.34+u*2.34,6.34+u*2.2],at:[.07,.38,0],roll:-.14+.19*u,fov:49,offset:.039};
 };
}

export function vault(parent){
 const dark=plated(0x17212b,0x536274),rail=plated(0x536273,0x798388),white=lit(0xbcc4cc,0xaeb9ca,19,0x313e51);
 const strip=beam(0xe8f6ff,2.3);
 white.map=white.bumpMap=stone();white.bumpScale=.0019;
 const room=group(parent,0,-1.46,0);
 block(room,[16,.16,28],white,0,-.08,-4);
 block(room,[16,6,.23],white,0,3,-17);
 const ceiling=block(room,[16,.16,28],white,0,6,-4);
 ceiling.userData.ceiling=true;
 const door=group(room,0,2.12,-16.68);
 block(door,[5,4.24,.38],rail);
 for(const side of [-1,1]){
   block(door,[2.11,3.73,.25],dark,side*1.07,-.23,.21);
   block(room,[.28,6,28],white,side*7.51,3,-4);
   block(room,[.069,.02,26],strip,side*2.51,.011,-4);
   block(room,[.038,.021,26],rail,side*2.37,.01,-4);
 }
 batches(room,new T.BoxGeometry(),rail,64,(o,i)=>{
   const n=i%4;
   o.position.set(n<2?0:n===2?-7.38:7.38,n===0?.002:n===1?5.92:3,8-i*.39+n*.39);
   o.scale.set(n<2?15:.32,n<2?.014:6,.023);
 });
 batches(room,new T.BoxGeometry(),strip,54,(o,i)=>{
   const n=i%3;
   o.position.set(n===0?0:n===1?-7.19:7.19,n===0?5.82:3.4,8-(i-n)*.45);
   o.scale.set(n===0?12:.064,n===0?.08:4.9,.19);
 });
 const seams=members(room,rail);
 for(let k=-6;k<=6;k++)seams(k*1.13,.002,-4,.006,.006,27.9);
 for(const side of [-1,1]){
   for(let i=0;i<24;i++)seams(side*2.211,.006,8.13-i*1.044,.134,.014,.036);
   seams(2.44*side,2.13,-16.16,.062,4.24,.027);
 }
 seams.finish();
 const stand=group(parent,0,-.22,0);
 pipe(stand,.39,.47,.072,rail,0,-1.191);
 pipe(stand,.321,.35,.059,dark,0,-1.143);
 batches(stand,new T.CylinderGeometry(.019,.019,.032,6),dark,16,(o,i)=>{
   const a=TAU*i/16;o.position.set(.388*cos(a),-1.153,.388*sin(a));
 });
 pipe(stand,.17,.26,1.01,dark,0,-.73);
 pipe(stand,.45,.31,.09,rail,0,-.21);
 const control=group(stand,0,0,.04);control.rotation.x=.24;
 block(control,[.54,.25,1.12],dark);
 block(control,[.51,.029,1.08],rail,0,.136);
 block(control,[.47,.03,1.03],lit(0x17212b,0x283a47,19),0,.16);
 for(const side of [-1,1]){
   pipe(control,.039,.039,1.03,rail,.261*side,0,0).rotation.x=1.571;
   batches(control,new T.BoxGeometry(.022,.12,.019),lit(0x15191c),17,(o,i)=>{
     o.position.set(side*.262,-.046,.025+i*.029);
   });
 }
 const bevel=members(control,rail);
 for(const side of [-1,1]){
   bevel(side*.229,.176,0,.012,.011,1.032);
   bevel(0,.177,.489*side,.456,.012,.007);
   for(let j=0;j<15;j++)bevel(.185*side,.1765,.188+.014*j,j%5?.03:.046,.004,.004);
   bevel(.13*side,.216,-.375,.034,.062,.029);
 }
 bevel.finish();
 batches(control,new T.CylinderGeometry(.012,.013,.005,6),rail,8,(o,i)=>{
   o.position.set(i%2?.208:-.208,.177,-.456+.304*Math.floor(i/2));
 });
 const mount=group(control,0,.19,-.177);
 pipe(mount,.185,.195,.043,rail);
 batches(mount,new T.BoxGeometry(.006,.006,.015),dark,48,(o,i)=>{
   const a=i*TAU/48;
   o.position.set(.175*sin(a),.023,.175*cos(a));o.rotation.y=a;
 });
 hoop(mount,.159,.014,beam(0xff6139,1.16),0,.031).rotation.x=1.571;
 const button=sphere(mount,.137,lit(0xb80704,0xffdfb3,87,0x700501),0,.041);button.scale.y=.56;
 const lid=group(mount,0,.031,-.194);
 pipe(lid,.176,.194,.085,glass(0x8abac6,.46,1.7),0,.04,.19);
 hoop(lid,.188,.008,rail,0,.035,.19).rotation.x=1.571;
 block(control,[.33,.003,.158],lit(0x030511,0x172025,21),0,.178,.268);
 const alarm=batches(control,new T.BoxGeometry(.013,.008,.063),beam(blue,1.35),12,(o,i)=>{
   o.position.set(-.136+i*.024,.181,.269);
 });
 const alert=add(parent,new T.PointLight(0xff421f,0,2.83),.18,.44,-.32);
 const lamps=halo(room,pearl,7.6,.52,0,4.53,-16.1,.126);
 return (p,alt)=>{
   const close=step(.52,.757,p),armed=step(.205,.43,p);
   lid.rotation.x=-1.87-.32*armed;
   control.rotation.y=-.17+sin(p*7)*.09;
   alert.intensity=(.019+.11*pulse(p%.069,.037,.021))*armed;
   alarm.material.color.copy(color(armed?0xff300c:blue,1.8));alarm.count=12-Math.floor(close*11);
   lamps.material.opacity=1-.26*armed;
   if(alt)return {from:[-1.49,.78,1.53],at:[0,.04,0],fov:43};
   if(p>=.52)return {from:[.49-.62*close,.87,.94-.24*close],at:[0,.07,-.06],fov:39,roll:-.048};
   const u=step(.017,.24,p);
   return {from:[.7-.47*u,.62,3.42-2.26*u],at:[0,.32-.29*u,-.32],fov:44,offset:.04};
 };
}
