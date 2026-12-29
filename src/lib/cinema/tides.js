import * as T from 'three';
import {V,group,mesh,batches,beam,lit,cloud,star,planet,glint,halo,blue,pearl,amber,
        color,rng,mix,step,pulse,sin,cos,TAU} from './props.js';

// A second camera can look down the line of the stars. The atmosphere comes away in a plume.
export function alignment(root){
 const rand=rng(2003),set=group(root);
 const world=planet(set,1.26,3,blue,-3.67,-.46,0,[1,.19,.17]);
 const stars=[0,1,2].map(i=>star(set,[1.07,.7,.57][i],[amber,pearl,0xff662e][i]));
 const streams=group(set,-2.84,-.37);
 const air=cloud(streams,6900,()=>{
   const q=rand(),theta=rand()*TAU,r=(.64+rand()*.31)*(1-.86*q);
   return [q*2.88,r*cos(theta),r*sin(theta),rand()>.46?blue:pearl,rand()**3*2.51];
 },.72,.054);
 const arcs=batches(streams,new T.BoxGeometry(.038,.008,.008),beam(0x88eaff,1.5,.74),1130,(d,i)=>{
   const t=rand(),r=(.84+rand()*.17)*(1-.86*t);
   d.position.set(t*2.87,r*cos(i),r*sin(i));d.rotation.z=-.22*cos(i);
 });
 return (p,alt)=>{
   set.visible=p>=0;
   if(!set.visible)return;
   const focus=step(.023,.65,p),lift=step(.445,.899,p);
   world.rotation.y=p*.36;
   for(const [i,obj] of stars.entries()){
     obj.position.set(-.08+2.47*i,-.46+.127*(3.59+2.47*i)+(1-focus)*[1.24,-1.62,1.77][i],
       (1-focus)*[.22,1.94,-.78][i]);
     obj.userData.globe.rotation.z=i+p*.46;
   }
   streams.rotation.set(p*1.97,0,.126);
   streams.scale.x=.01+.86*lift;
   air.material.opacity=.92*lift;arcs.material.opacity=.57*lift;
   return alt?{from:[-7.32,1.25+p*.6,3.27-1.18*p],at:[-1.81,-.05,0],fov:48,roll:.16}:
      {from:[-.74+1.6*p,2.55-1.34*p,13.7-3.45*p],at:[.26-.93*p,-.38,0],roll:-.055,fov:48,offset:.041};
 };
}

// Three stellar passes open a fissure. A molten bridge cools into an unstable ring.
// All geometry follows normalized shot time so both cameras and reverse scrubbing stay in sync.
export function rend({root,key}){
 const rand=rng(191192);
 const pair=group(root),rock=planet(pair,1.74,7,0xffcb99),moon=planet(pair,1.175,8,0xdac6b0);
 const suns=[0,1,2].map(i=>star(root,[.79,1.16,1.85][i],[0xffbd61,0xc8e6ff,0xff6629][i]));
 const bridge=group(pair);
 const filaments=[];
 for(let i=0;i<26;i++){
   const angle=TAU*i/26;
   const spline=new T.CatmullRomCurve3(Array.from({length:21},(_,j)=>{
     const x=j/20,phase=angle+x*5.7,r=(.17+.84*(2*x-1)**2)*(.55+rand()*.34);
     return V(x,r*cos(phase),r*sin(phase));
   }));
   const radius=i%4===0?.082:.024;
   const ribbon=mesh(bridge,new T.TubeGeometry(spline,52,radius,6,false),beam(i%5?0xff6c21:0xffde99,2.3,.9));
   filaments.push(ribbon);
 }
 const splash=cloud(bridge,5500,i=>{
   const x=rand(),r=(rand()**2+.045)*(.42+(2*x-1)**2);
   return [x,r*cos(i),r*sin(i),i%4?amber:pearl,rand()**2*3.4];
 },.88,.061);
 const ejecta=batches(bridge,new T.DodecahedronGeometry(1),lit(0x562813,0xff9a32,28,0x5f1c09),1560,(o,i)=>{
   const t=rand(),a=i*2.4,r=.17+rand()**3*(.6+.51*sin(t*3));
   o.position.set(t,r*cos(a),r*sin(a));
   const d=.007+rand()**5*.048;o.scale.set(d*.62,d*.57,d);o.rotation.set(a,i*4,i);
 });
 const magma=glint(bridge,.52,0,0,0xff6224,.82);
 const ring=group(pair);
 ring.rotation.set(.04,.23,-.24);
 const debris=group(ring);
 const rubble=batches(debris,new T.IcosahedronGeometry(1,0),lit(0x9e8e85,0x91705f,15,0x28120b),4300,(d,i)=>{
   const a=i*2.4,r=2.26+(rand()+rand())*.68;
   d.position.set(cos(a)*r,(rand()-.5)*(.096+.25*rand()**4),sin(a)*r);
   d.rotation.set(a,i,i*.5);const k=.011+rand()**5*.042;d.scale.set(k,k*.58,k*1.4);
   return i%4?0x846f6a:0xffc688;
 });
 const dust=cloud(debris,12500,i=>{
   const a=i*2.4,r=2+(rand()+rand()+rand())*.72;
   return [cos(a)*r,(rand()-.5)*.16,sin(a)*r,i%7?amber:pearl,rand()**3*2];
 },.76,.061);
 const meteors=batches(ring,new T.BoxGeometry(1,.009,.008),beam(amber,1.89,.77),760,(d,i)=>{
   const r=1.51+rand()*1.36,a=TAU*rand();
   d.position.set(r*cos(a),(rand()-.5)*1.67,r*sin(a));
   d.scale.x=.045+.22*rand();d.rotation.order='YXZ';d.rotation.y=-a-.42;d.rotation.z=.28*d.position.y;
 });
 const fire=halo(pair,0xff6533,6,1.1,.75,0,-.64);
 return {animate(p,alt){
   const breakUp=step(.414,.681,p),separate=step(.395,.515,p),fade=step(.681,.898,p);
   const dist=.458+2.53*separate+1.06*breakUp+.91*fade;
   const stress=pulse(p,.455,.101),molten=step(.409,.487,p)*(1-step(.623,.713,p));
   pair.rotation.z=.106+.133*p;
   pair.rotation.y=-.116+.32*breakUp-.91*fade;
   rock.position.x=-dist*.32;moon.position.x=dist*.68;
   rock.scale.set(1+stress*.166,1-stress*.097,1-stress*.064);
   moon.scale.set(1+stress*.19,1-stress*.28,1-stress*.25);
   rock.rotation.y=-.47+.56*p+.74*fade;moon.rotation.y=2.96+.31*p+fade;
   const pass=[.172,.331,.457];
   suns.forEach((s,i)=>{
     const t=pass[i],near=pulse(p,t,.062),sweep=step(t-.081,t+.11,p);
     s.position.set([3.44,-3.77,4.72][i]+sweep*(i===1?15:-19),[2.06,1.82,1.96][i]-.83*near,-6.49-12*sweep);
     s.scale.setScalar(.047+.73*step(t-.102,t-.018,p)+.86*near);
     s.visible=p<t+.148;s.userData.globe.rotation.y=p+i;
   });
   const a=p<.24?0:p<.389?1:2;
   const glintPower=pass.reduce((n,t)=>n+pulse(p,t,.05),0);
   const light=V(.79,.6,-.34).lerp(suns[a].position.clone().normalize(),glintPower*.65);
   key.position.copy(light);key.intensity=3+glintPower*3;
   for(const globe of [rock,moon]){
     const u=globe.userData.uniforms;u.sunward.value.copy(light);u.exposure.value=.98+glintPower*.7;
   }
   bridge.visible=molten>.002;bridge.position.x=rock.position.x+1.11;
   bridge.scale.set(Math.max(.1,dist-1.79),molten,molten);
   bridge.rotation.x=p*11;splash.rotation.x=p*5;
   ejecta.rotation.x=-p*15;ejecta.scale.y=ejecta.scale.z=.42+2.2*step(.46,.68,p);
   magma.scale.setScalar(.56+.096*sin(p*110));
   filaments.forEach((g,i)=>{g.material.opacity=molten*(.72+.27*sin(49*p+i))});
   fire.material.opacity=.18*stress+.24*molten;
   const ejection=step(.456,.719,p),sink=step(.72,.895,p);
   ring.position.copy(rock.position);ring.visible=p>.46&&p<.91;
   debris.rotation.y=-3*p;debris.scale.setScalar(.39+.91*ejection-.92*sink);
   dust.material.opacity=.81*ejection*(1-sink);rubble.rotation.y=.45*p;
   meteors.rotation.y=-4.7*p;meteors.material.opacity=.84*pulse(p,.796,.055);
   if(!alt&&p>.726&&p<.865)return {from:[-1.2+rock.position.x,1.27,3.4],at:[rock.position.x,.66,0],fov:54,roll:-.24};
   return alt?{from:[2.85+1.64*p,5.91,6.41+dist*.63],at:[.15,0,0],roll:-.24+.51*p,fov:46,offset:.053}:
    {from:[-1.17+1.77*p,1.02+.71*breakUp,6.8-.86*stress+3.42*breakUp],at:[.17,0,.03],fov:47,offset:.076};
 }};
}
