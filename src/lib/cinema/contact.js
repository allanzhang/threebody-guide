import * as T from 'three';
import {V,add,mesh,group,pipe,hoop,beam,lit,plated,batches,line,orbit,halo,glint,planet,star,ship,cloud,
        TAU,blue,pearl,amber,teal,rng,step,pulse,mix,sin,cos,min,max,abs,sqrt,color} from './props.js';
import {alignment,rend} from './tides.js';
import {canal} from './canal.js';
import {ridge,haze,ziggurat} from './landscape.js';
import {relief,members} from './architecture.js';
import {lowMist} from './woodland.js';
import {stone,circuits as circuitry} from './surfaces.js';

import {atmosphere,armillary,coast} from './atmosphere.js';
import {eye,parachute} from './membrane.js';

function radio(parent,x,y,z,scale){
 const mount=group(parent,x,y,z),base=plated(0x3e4956),metal=plated(0xc7d6e2);
 pipe(mount,.4,1.1,.34,base,0,.13);
 pipe(mount,.18,.48,.94,metal,0,.59);
 const dish=group(mount,0,1.14);
 const frame=members(mount,base);
 for(let k=0;k<34;k++){
   const a=TAU*k/34;
   frame(.814*cos(a),.371,.814*sin(a),.018,.204,.018);
 }
 for(let k=0;k<11;k++)frame(.427-.024*k,.308+.067*k,.09,.074,.012,.174);
 for(const z of [0,.18])frame(.31,.65,z,.021,.79,.021,0,0,.357);
 frame.finish();
 for(const y of [.273,.465])hoop(mount,.814,.013,base,0,y).rotation.x=1.571;
 const profile=Array.from({length:20},(_,i)=>new T.Vector2(i/19*1.44,(i/19)**2*.48));
 mesh(dish,new T.LatheGeometry(profile,80),metal);
 // Parabolic backing, with radial members following the surface, open trusses
 // underneath and a receiver suspended on four struts.
 const truss=members(dish,base);
 for(let k=0;k<40;k++){
   const a=TAU*k/40;
   for(let j=0;j<5;j++){
     const r=.288*(j+.5),slope=.463*r;
     truss(r*sin(a),.2315*r*r-.036,r*cos(a),.012,.071,.298*Math.hypot(1,slope),-Math.atan(slope),a);
     if(k%2===0&&j<4)truss(r*sin(a),.35*r-.135,r*cos(a),.011,.016,.348,j%2?-.81:.22,a);
   }
   if(k%2===0)truss(.713*sin(a),.106,.713*cos(a),.014,.025,1.533,-.36,a);
 }
 for(let k=0;k<4;k++){
   const a=k*TAU/4;
   truss(.644*sin(a),.86,.644*cos(a),.023,.026,1.596,.611,a);
 }
 truss.finish();
 for(const r of [.36,.73,1.08,1.44]){
   const rim=new T.TorusGeometry(r,r===1.44?.026:.016,5,80);
   mesh(dish,rim,base,0,.2315*r*r-.017).rotation.x=1.571;
 }
 batches(mount,new T.BoxGeometry(.061,.8,.061),base,12,(o,i)=>{
   const a=TAU*i/12;
   o.position.set(.55*sin(a),.65,.55*cos(a));o.rotation.set(-.56,a,0,'YXZ');
 });

 pipe(dish,.055,.12,.29,base,0,1.31);halo(dish,amber,.73,1.12,0,1.49);
 mount.scale.setScalar(scale);return dish;
}
function echo({root:scene,key}){
 const root=group(scene),site=group(scene),ground=coast(site,radio);
 add(site,new T.DirectionalLight(0x9bc3f1,.77),-3,1,4);
 const world=planet(root,3.1,1,blue,-2.24,-2.3,-.58,[1,.5,-.22]);
 const air=mesh(root,new T.SphereGeometry(3.154,90,58),glassLimb(blue),-2.24,-2.3,-.58);
 const near=star(root,.3,amber,4.44,2.06,-2.6);
 star(root,.139,pearl,5.15,1.56,-2.4);star(root,.089,amber,3.77,1.45,-2.2);
 const a=V(-1.35,.92,.7),b=near.position.clone(),path=line(root,[a,b],blue,.74);
 const ray=glint(root,0,0,0,blue,.74);
 const rings=Array.from({length:10},(_,i)=>hoop(root,1,.004,beam(i%2?pearl:blue,1.2,.54)));
 const antenna=radio(root,-1.6,.56,.7,.233);
 const particles=cloud(root,3400,((rand)=>(n)=>{
   const v=a.clone().lerp(b,rand()),amp=.044*rand();
   return [v.x+amp*cos(n),v.y+amp*sin(n),v.z,rand()>.4?pearl:blue,rand()];
 })(rng(918)),.78,.044);
 return {animate(p,alt,aspect){
   site.visible=p<.18||p>=.942;root.visible=!site.visible;
   key.position.set(6,3,-7);key.color.setHex(p>.94?0xa6cff9:0xffc894);
   if(site.visible)return ground(p,alt,aspect);
   world.rotation.y=-.64+.53*p;world.rotation.z=-.17;
   const back=p>=.5,f=back?p*2-1:p*2,src=back?b:a,end=back?a:b;
   const dir=end.clone().sub(src).normalize();
   ray.position.copy(src).lerp(end,p>=1?1:f);ray.scale.setScalar(.62+pulse(p,.5,.063)*2.3+.72*pulse(p,.99,.06));
   antenna.rotation.set(-.18,0,-1.24+.047*sin(p*6));
   rings.forEach((g,j)=>{
     const d=f-j*.036;
     g.visible=d>=0;
     g.position.copy(src).lerp(end,max(0,d));g.quaternion.setFromUnitVectors(V(0,0,1),dir);
     g.scale.setScalar(.12+max(0,d)*1.42+j*.049);
     g.material.color.copy(color(back?amber:blue,1.12));g.material.opacity=(1-j*.092)*.69;
   });
   path.material.opacity=.29+.25*sin(9*p)**2;particles.rotation.z=.0008*sin(68*p);
   air.rotation.y=.03*p;
   return alt?{from:[-5.4+p*2.5,2.12,6.12],at:[1,.3,-1],fov:54}:{from:[mix(-.64,1.18,p),mix(1.69,.56,p),mix(7.2,10,step(0,.66,p))],at:[mix(-.76,.71,step(0,.63,p)),.65,-.38],fov:46};
 }};
}
function glassLimb(tone){
 return new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   uniforms:{tint:{value:color(tone)}},
   vertexShader:`varying float v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=max(0.,dot(normalize(-p.xyz),normalize(normalMatrix*normal)));gl_Position=projectionMatrix*p;}`,
   fragmentShader:`varying float v;uniform vec3 tint;void main(){gl_FragColor=vec4(tint*1.6,pow(1.-v,4.));}`});
}
function sunrise({root,key},cycles){
 const rand=rng(9177);
 root.fog=new T.FogExp2(0x130e15,.035);
 ridge(root,cycles?0x405167:0x4e3231,2.22);
 const mist=haze(root,amber,-.39,.31);
 const cyan=haze(root,blue,1.2,.085);
 const big=star(root,4.16,amber,2.78,1,-11.92),second=star(root,1.14,pearl,-4.41,3.26,-14.6),third=star(root,.74,0xff6429,-6.24,.3,-10.14);
 const air=atmosphere(root,big,0xff873f,0x302133);
 const clock=armillary(root);
 const city=ziggurat(root,-.19,-1.52,.94);
 const dawn=add(root,new T.DirectionalLight(0xff8850,.8));
 const white=add(root,new T.DirectionalLight(0xdef3ff,.8));
 const embers=cloud(root,6200,()=>{
   const x=(rand()-.5)*17,z=-2.2-rand()*7;
   return [x,-1.84+rand()**3*3,z,rand()<.43?amber:0xff471c,rand()**2*3];
 },.62,.064);
 const fires=Array.from({length:33},()=>halo(root,0xff5a1a,.7+rand()*1.84,1.64,rand()*17-8.5,-1.83+rand()*.42,-2.18-rand()*6));
 const spire=group(root,1.81,-2.18,1.23);
 const bronze=lit(0x9c673e,0xffe1c4,22);
 pipe(spire,.063,.176,1.73,bronze,0,.82);
 pipe(spire,.003,.081,.66,bronze,0,2.01);
 for(let k=0;k<4;k++)pipe(spire,.11,.11,.042,beam(amber,1.63),0,1.12+.117*k);
 const shadows=[big,second,third].map(obj=>{
   const shade=mesh(spire,new T.PlaneGeometry(.215,1),new T.MeshBasicMaterial({color:0x050510,transparent:true,opacity:.63,depthWrite:false,side:T.DoubleSide}));
   return {obj,shade};
 });
 const masonry=relief(0xb29b83);
 const terrace=members(root,masonry);
 terrace(0,-2.216,1.23,5.38,.19,1.86);
 for(let i=0;i<8;i++){
   const x=(i%2?1:-1)*(.87+Math.floor(i/2)*.485);
   terrace(x,-1.983,.46,.462,.36,.236);
   terrace(x,-1.774,.46,.501,.066,.283);
 }
 terrace.finish();
 lowMist(root,cycles?0x83b6ef:0xff8d4a,.32,-1.55,-1.76);
 const buildings=batches(root,new T.BoxGeometry(),masonry,1530,(d,i)=>{
   const x=(rand()-.5)*25,z=-2.9-rand()*8.2,height=.14+rand()**5*1.43;
   d.scale.set(.095+rand()*.31,height,.11+rand()*.24);
   d.position.set(x,-2.2+height*.5,z);d.rotation.y=rand()*.28;
   return i%2?0xb6b2a1:0x8a8775;
 });
 const roofs=batches(root,new T.ConeGeometry(1,1,4),masonry,1530,(o,i)=>{
   const m=buildings.instanceMatrix.array,j=16*i;
   const height=.046+m[j+5]**2*.19;
   o.position.set(m[j+12],m[j+13]+m[j+5]*.5+height*.46,m[j+14]);
   o.scale.set(.79*m[j],height,.79*m[j+10]);o.rotation.y=.785+Math.atan2(m[j+8],m[j]);
   return i%3?0x806650:0x48444d;
 });
 const alleys=cloud(root,7100,i=>{
   const m=buildings.instanceMatrix.array,j=(i%1530)*16;
   return [m[j+12]+m[j]*(rand()-.5),m[j+13]+m[j+5]*(rand()-.5)*.8,m[j+14]+m[j+10]*.52,amber,.7+rand()*3];
 },.72,.054);
 const lights=cloud(root,3200,()=>{
   const x=(rand()-.5)*25,z=-2-rand()*9;
   return [x,-2.04+rand()*.62,z,rand()>.38?amber:blue,rand()*3];
 },.9,.072);
 const wind=cloud(root,3850,()=>[(rand()-.5)*24,(rand()-.5)*6,-3+(rand()-.5)*15,cycles?pearl:amber,rand()**3],.36,.068);
 return {animate(p,alt,aspect){
   const narrow=aspect<.94;
   const dusk=cycles?sin(p*Math.PI)**2:0;
   clock(cycles?p:p*.62);
   air.time.value=p;air.low.value.copy(color(0xff8c47)).lerp(color(0x477ba8,.73),dusk);
   air.sky.value.copy(color(0x281728)).lerp(color(0x091e30),dusk);
   air.gain.value=cycles?.79:step(0,.91,p)*1.23+.23;
   const rise=cycles?1-dusk:step(.18,.76,p);
   const arrival=cycles?1:step(.013,.546,p);
   big.position.set(4.36-1.06*p,cycles?2.24-dusk*10.2:1.22-1.81*arrival+3.1*rise,-12);
   second.position.y=cycles?3.2-10*step(0,.48,p):3.24+p*.72;
   second.position.x=cycles?-4.41:-4.09+1.5*p;
   third.position.y=cycles?-7+10*step(.65,1,p):-1.23+4.34*step(.26,.76,p);
   third.position.x=-6.82+.46*p;
   if(narrow){
     big.position.x=2.74-.47*p;big.scale.setScalar(.77);
     second.position.x=-1.78+.23*p;second.scale.setScalar(.83);
     third.position.x=-3.51+.22*p;third.position.y+=.37;third.scale.setScalar(.82);
   }else for(const star of [big,second,third])star.scale.setScalar(1);
   big.scale.multiplyScalar(.037+.963*arrival);
   dawn.position.copy(third.position);dawn.intensity=step(-.7,2.16,third.position.y)*1.67;
   white.position.copy(second.position);white.intensity=step(-.5,2.2,second.position.y)*1.13;
   for(const {obj,shade} of shadows){
     const v=spire.position.clone().sub(obj.position);v.y=0;v.normalize();
     const l=Math.min(4.31,11.5/(.42+Math.max(.61,obj.position.y+1)));
     shade.position.copy(v.multiplyScalar(l*.5));shade.position.y=.028;
     shade.rotation.set(-1.571,0,Math.atan2(v.x,v.z));shade.scale.y=l;
     shade.material.opacity=.57*step(-.6,2.31,obj.position.y);
   }
   big.userData.globe.rotation.y=p*.72;
   const fire=cycles?rise:step(.47,1,p);
   const burning=cycles?0:step(.54,.968,p);
   embers.material.opacity=.88*burning;embers.position.set(.92*p,burning*.72,0);
   fires.forEach((f,i)=>{f.visible=burning>0;f.material.opacity=burning*(.74+.7*sin(66*p+i)**2)});
   key.position.copy(big.position);key.intensity=1.3+fire*4.3;
   root.fog.color.copy(color(0x180f13)).lerp(color(0x92c7e8,.23),dusk).lerp(color(0xff8c35,.34),fire);
   root.fog.density=.031+fire*.027;
   mist.visible=rise>.06;mist.position.y=-.48+rise*.94;
   cyan.visible=cycles;cyan.position.y=1.2-dusk;
   lights.material.opacity=.43+dusk*.53;
   city.lamps.material.color.copy(color(cycles?blue:amber,1.4+dusk*1.6));
   roofs.position.y=alleys.position.y=buildings.position.y=cycles?-.51*dusk:0;
   wind.position.x=(p-.5)*4;
   wind.position.y=cycles?-p*2.1:.47*sin(p*5);
   wind.material.opacity=.49+dusk*.48;
   if(cycles&&!alt&&p>.693){
     const s=step(.693,.971,p);
     return {from:[mix(.402,-1.93,s),mix(.94,.09,s),mix(5.956,4.17,s)],at:[mix(narrow?.69:.83,-.91,s),mix(.09,-.42,s),mix(-5.38,1.46,s)],fov:49};
   }
   return alt?{from:[narrow?2.86:4.15,2.46,6.72],at:[.49,-.49,-3.15],fov:56,roll:.055}:{from:[mix(-1.35,1.18,p),mix(.36,1.19,p),mix(6.49,5.72,p)],at:[narrow?.69:.83,.09,-5.38],fov:narrow?53:49,offset:.039};
 }};
}
function computer({root:universe,key}){
 const rand=rng(437),root=group(universe),lineUp=alignment(universe);
 const fog=new T.FogExp2(0x463837,.051);
 const soil=lit(0x594a35,0x856d54,9);soil.map=stone();
 mesh(root,new T.PlaneGeometry(91,122),soil,0,-.02,0).rotation.x=-Math.PI*.5;
 const hills=ridge(root,0x765749,3.46);hills.position.z=-13;
 const sun=star(root,2.87,amber,8.02,4.57,-24);haze(root,0xff7042,1,.25);
 ziggurat(root,0,-10.3,2.7);
 const sky=atmosphere(root,sun,0xff9957,0x6e4041,.92);
 const cols=100,rows=100,total=cols*rows;
 const positions=new Float32Array(total*2),guardCount=400;
 // Armor plates are only resolved in the nearest ranks.
 const armor=plated(0x604130,0x906840,31);
 add(root,new T.DirectionalLight(0xffcb86,1.76),4,3,5);
 batches(root,new T.CylinderGeometry(.024,.032,.109,4,1,true),lit(0x57453a,0x996645,14),total,(o,i)=>{
   const col=i%cols,row=Math.floor(i/cols);
   const x=(col-49.5)*.117+(Math.floor(col/10)-4.5)*.42,z=(row-49.5)*.14+(Math.floor(row/10)-4.5)*.39;
   positions.set([x,z],2*i);o.position.set(x,.077,z);
   if(i<total-guardCount){o.scale.y=1.42;o.position.y=.056}
 });
 batches(root,new T.OctahedronGeometry(.023),lit(0x775743,0xd6ae72),total,(o,i)=>{
   o.position.set(positions[2*i],.146,positions[2*i+1]);
 });
 batches(root,new T.PlaneGeometry(.043,.154),beam(0x241917),total,(o,i)=>{
   o.position.set(positions[2*i]+.021,-.016,positions[2*i+1]+.068);o.rotation.set(-1.571,0,.24);
 });
 batches(root,new T.PlaneGeometry(.005,.269),lit(0x664533),total,(d,i)=>{
   d.position.set(positions[2*i]-.014,.143,positions[2*i+1]);
 });
 batches(root,new T.BoxGeometry(),lit(0x601709),180,(o,i)=>{
   const flag=i%3===0;
   o.position.set((i%2?1:-1)*8.19,flag?.91:.49,-8+Math.floor(i/6)*.55);
   o.scale.set(flag?.38:.022,flag?.22:1,.014);
 });
 const legs=lit(0x2f2320,0x6b4c39,11);
 batches(root,new T.CylinderGeometry(.011,.009,.061,5,1,true),legs,guardCount*2,(o,i)=>{
   const idx=(Math.floor(i/2)+total-guardCount)*2,d=i%2?1:-1;
   o.position.set(positions[idx]+d*.013,.012,positions[idx+1]);o.rotation.z=.079*d;
 });
 batches(root,new T.CylinderGeometry(.012,.014,.067,5,1,true),armor,guardCount*2,(o,i)=>{
   const idx=(Math.floor(i/2)+total-guardCount)*2,d=i%2?1:-1;
   o.position.set(positions[idx]+d*.032,.102,positions[idx+1]);o.rotation.z=d*.106;
 });
 batches(root,new T.CylinderGeometry(.034,.027,.068,9),armor,guardCount,(o,i)=>{
   const idx=(i+total-guardCount)*2;
   o.position.set(positions[idx],.113,positions[idx+1]);o.scale.z=.73;
 });
 batches(root,new T.CylinderGeometry(.012,.023,.026,8),armor,guardCount,(o,i)=>{
   const idx=(i+total-guardCount)*2;
   o.position.set(positions[idx],.16,positions[idx+1]);
 });
 batches(root,new T.BoxGeometry(.011,.073,.016),armor,guardCount,(o,i)=>{
   const idx=(i+total-guardCount)*2;
   o.position.set(positions[idx]-.025,.142,positions[idx+1]);o.rotation.z=-.35;
 });
 // Pack the row and the two flag states once. A single uniform moves
 // the instruction through the ranks, including when the reader seeks.
 const front={value:0},cloth=lit(0xf4dcc1,0x49362a,12);
 cloth.onBeforeCompile=s=>{
   s.uniforms.front=front;
   s.vertexShader='uniform float front;\n'+s.vertexShader
     .replace('#include <color_vertex>',`
       #include <color_vertex>
       float offset=front-instanceColor.x;
       float state=mix(instanceColor.y,instanceColor.z,step(0.,offset));
       vColor.xyz=mix(vec3(.009,.01,.016),vec3(.91,.82,.71),state);
       vColor.xyz+=vec3(2.9,2.5,2.1)*(1.-smoothstep(.008,.019,abs(offset)));
     `)
     .replace('#include <begin_vertex>',`
       vec3 transformed=position;
       float a=front*97.+instanceMatrix[3].x*5.+instanceMatrix[3].z;
       transformed.z+=.01*uv.x*sin(a+uv.y*1.6);
       transformed.y+=.004*uv.x*cos(a*.37);
     `);
 };
 const flags=batches(root,new T.PlaneGeometry(.069,.058),cloth,total,(d,i)=>{
   d.position.set(positions[2*i]+.019,.249,positions[2*i+1]);d.rotation.x=-.52+.066*sin(i*.56);d.rotation.y=.21*sin(i*2.41);
   const col=i%cols,row=Math.floor(i/cols);
   return new T.Color(row/rows,((col>>2)+(row>>2))%2,((col>>1)^(row>>1)^(col>>3))%2);
 });
 flags.userData.noShadow=true;
 const dust=cloud(root,4600,()=>[(rand()-.5)*21,rand()**4*1.78,(rand()-.58)*20,amber,rand()**3*2.6],.61,.051);
 const glow=glint(root,0,.66,0,amber,1.36);
 key.position.set(-1,4,-4);
 return {animate(p,alt){
   const frame=lineUp((p-.655)/.345,alt);
   root.visible=!frame;universe.fog=frame?null:fog;
   if(frame)return frame;
   p/=.655;sky.time.value=p;
   const pos=1.24*p-.1;
   dust.position.set(p-1,.19,p*.69);
   fog.density=alt?.012:.029;
   front.value=pos;
   glow.position.set(0,.51,mix(-8,8,pos));
   glow.scale.setScalar(.5+sin(Math.PI*p));

   if(p<.245&&!alt)return {from:[1.36-p*3,.31+p*.85,9.34-1.71*p],at:[1.02-p*5,.42,6.85],fov:43+40*p};
   return alt?{from:[.3,18,.99],at:[0,0,0],roll:.1+p*.4,fov:59}:{from:[mix(2.7,-1.6,p),mix(1.57,7.65,step(0,.94,p)),mix(8.64,11,p)],at:[0,1.43,-1.66+p*3.2],roll:-.095+.1*p,fov:51};
 }};
}
function departure({root}){
 const rand=rng(388);
 const body=planet(root,5.4,5,amber,-4.79,-2.8,-5.34,[-.1,.91,-.48]);
 star(root,.8,amber,-2.26,2.71,-7.4);
 star(root,.38,0x95dcff,1.68,3.68,-11);
 star(root,.17,0xff6941,3.18,2.98,-7.94);
 const convoy=group(root),flagship=ship(convoy,.96,-.34,1,1.32);
 const n=999;
 const fleet=group(convoy);
 batches(fleet,new T.CylinderGeometry(.013,.053,.57,5),lit(0x8e9ba9),n,(o,i)=>{
   const k=i%16,row=Math.floor(i/16);
   o.position.set((k-7.5)*.94+rand()*.19,rand()*2.35-1.48,-.28*row-1.13);
   o.rotation.z=-1.57;
 });
 cloud(fleet,n,i=>{
   const matrix=fleet.children[0].instanceMatrix.array;
   return [matrix[i*16+12]-.32,matrix[i*16+13],matrix[i*16+14],blue,4];
 },1,.215);
 const streaks=batches(fleet,new T.BoxGeometry(.23,.019,.025),beam(blue,1.85,.8),n,(o,i)=>{
   const m=fleet.children[0].instanceMatrix.array;o.position.set(m[i*16+12]-.42,m[i*16+13],m[i*16+14]);
 });
 batches(fleet,new T.CylinderGeometry(.014,.038,.54,6),beam(blue,1.78,.33),n,(o,i)=>{
   const m=fleet.children[0].instanceMatrix.array;o.position.set(m[i*16+12]-.56,m[i*16+13],m[i*16+14]);o.rotation.z=1.57;
 });
 fleet.rotation.z=.14;
 return {animate(p,alt){
   body.rotation.y=.38+p*.23;flagship.rotation.z=.12;flagship.rotation.y=.27;
   convoy.position.x=-2.6+4.1*p;convoy.position.y=-.43+.77*p;
   streaks.material.opacity=.68+.23*sin(13*p);
   return alt?{from:[8.3,3.4,1.1],at:[-.63,-.5,-2.2],roll:-.14,fov:54}:
    {from:[-2.1+2.6*p,1.53-.84*p,6.73-2.27*p],at:[convoy.position.x*.63,0,-1.43],roll:-.09,fov:51};
 }};
}
function sophon({root}){
 const sphere=planet(root,1.76,4,blue,0,0,0,[-.37,.58,-.21]);
 const lattice=group(root);
 const shell=mesh(lattice,new T.IcosahedronGeometry(2.55,5),beam(blue,.98,.51));
 shell.material.wireframe=true;
 const grid=mesh(lattice,new T.SphereGeometry(2.44,68,38),glassLimb(blue));
 const web=group(lattice);
 const rand=rng(127);
 for(let k=0;k<37;k++){
   const a=rand()*TAU;
   const points=Array.from({length:45},(_,i)=>{
     const f=i/44,x=2.5*sin(f*Math.PI)*cos(a),y=2.5*cos(f*Math.PI),z=2.5*sin(f*Math.PI)*sin(a);
     return [x,y,z];
   });
   line(web,points,k%3===0?amber:pearl,.45);
 }
 const tracks=mesh(web,new T.SphereGeometry(2.566,96,64),beam(0xffd589,2.35,.82));
 tracks.material.map=circuitry();
 tracks.material.side=T.DoubleSide;tracks.material.forceSinglePass=true;
 const circuits=batches(web,new T.BoxGeometry(.024,.024,.041),beam(amber,1.95),990,(o,i)=>{
   const a=TAU*rand(),v=rand()*2-1,r=sqrt(1-v*v);
   o.position.set(2.56*r*cos(a),2.56*v,2.56*r*sin(a));o.rotation.y=-a;o.rotation.z=rand();
 });
 const spark=glint(root,0,0,0,blue,1.1);
 const tiny=group(root);
 for(let i=0;i<3;i++){
   const a=i*TAU/3;
   star(tiny,.24,i===1?amber:blue,.4*cos(a),.4*sin(a),0);
   orbit(tiny,.9,i===1?amber:blue,.84,a).rotation.x=1.1;
 }
 const thread=group(root);
 for(let i=0;i<37;i++){
   const a=TAU*i/37;
   const points=Array.from({length:53},(_,n)=>{
     const t=n/52,x=(t-.5)*17.3;
     return [x,.64*sin(x*1.117+a)+cos(x*.28+a*4)*1.35,.47*cos(x*1.234+a)+.6*sin(x*2.67+a*2)];
   });
   line(thread,points,i%4?blue:amber,.61);
 }
 const watch=eye(root);
 const mirror=group(root,.07,.9,.82);
 const objects=Array.from({length:63},(_,i)=>{
   const a=i*2.4,r=Math.sqrt((i+.3)/63);
   const x=r*cos(a),y=r*sin(a);
   const dish=mesh(mirror,new T.CircleGeometry(.38,6),lit(i%3?0xa9d6dd:0xb4d9f9,0xffffff,41,0x1b506e),2.26*x,1.75*y,-.58+1.2*r*r);
   dish.lookAt(0,-1.8,2.86);
   const path=line(mirror,[[dish.position.x,dish.position.y,dish.position.z],[.03,-2.28,1.04]],amber,.74);
   return {x,y,a,r,dish,path};
 });
 const focus=glint(root,.07,-1.38,1.89,amber,1.33);
 const home=planet(root,1.28,1,blue,4.71,.14,-1.44,[-.81,.53,.21]);
 const beamPath=line(root,[[0,0,1.85],[4.71,.14,-1.44]],teal,.48);
 const pair=glint(root,0,0,0,amber,.97);
 const moving=glint(root,0,0,0,blue,1.26);
 return {animate(p,alt){
   const open=step(.428,.577,p)*(1-step(.74,.893,p));
   const fly=step(.848,1,p),fold=step(.739,.876,p);
   const spin=step(.05,.168,p),swirl=step(.109,.19,p)*(1-step(.212,.29,p));
   const eyes=step(.19,.233,p)*(1-step(.315,.384,p));
   const assemble=step(.289,.383,p),shatter=step(.394,.469,p);
   sphere.position.z=-2.81*(1-open);sphere.rotation.y=.4+.72*p;
   tiny.position.z=1.85;tiny.rotation.z=p*4;
   tiny.scale.setScalar(.005+.89*(1-spin)+.16*fold);
   thread.visible=swirl>.009;
   thread.position.y=-3*step(.182,.26,p);
   thread.position.z=1.88;thread.rotation.set(p*1.74,.11,.392);
   thread.scale.set(1,swirl*1.26,swirl);
   watch(p,eyes);mirror.visible=assemble>.018&&shatter<1;
   for(const [i,{x,y,a,r,dish,path}] of objects.entries()){
     dish.position.set(x*(2.26+4*shatter),y*(1.75+2*shatter),-.58+1.2*r*r+3*shatter*sin(i));
     dish.rotation.z=a+shatter*5;dish.scale.setScalar(assemble*(1-shatter));
     path.material.opacity=.68*step(.34,.38,p)*(1-step(.391,.41,p));
   }
   focus.scale.setScalar(.002+2.07*pulse(p,.394,.024));
   lattice.scale.setScalar(.016+open*.98);lattice.rotation.set(p*.53,p*1.74,.32);
   grid.material.uniforms.tint.value.copy(color(blue,1.52));
   shell.material.opacity=.12*open;
   tracks.material.opacity=.74*step(.507,.685,p);
   web.scale.setScalar(.96+.05*step(.564,.721,p));
   circuits.count=Math.round(990*step(.514,.712,p));
   circuits.material.color.copy(color(amber,.58+step(.551,.69,p)*2.68));
   spark.position.set(.34,1.78*open,1.86);spark.scale.setScalar(.07+2.1*pulse(p,.48,.042)+1.71*pulse(p,.828,.034));
   home.visible=fold>.21;home.rotation.y=1.2;
   pair.position.set(0,0,1.85);pair.scale.setScalar(.001+.68*fold);
   moving.position.set(fly*4.71,fly*.14,1.85-3.29*fly);moving.scale.setScalar(.001+fold);
   beamPath.material.opacity=.46*fold;
   const cx=2.48*step(.797,.955,p);
   if(!alt&&p>.655&&p<.726){
     const t=step(.655,.726,p);
     return {from:[.35+t*.48,1.91,.44],at:[.21,2.38,-.22],roll:p*.62,fov:93};
   }
   return alt?{from:[5.6-cx*1.56,1.15,5.18+cx*1.1],at:[cx,0,0],fov:55}:
     {from:[sin(p*3)*1.44+cx,.83,7.81+.5*open+fly*1.24],at:[cx,.14,.09],roll:p*.13,fov:49};
 }};
}

function stair({root}){
 const sail=group(root);
 const unfurl=parachute(sail);
 const payload=pipe(sail,.14,.23,.55,plated(0xa1b2c5),0,0,2.57);payload.rotation.x=1.571;
 halo(sail,blue,.76,1.57,0,0,2.83);
 const sun=star(root,.7,amber,-5.4,3.2,-13);
 const pulses=Array.from({length:10},(_,i)=>{
   const g=group(root,0,0,-3-i*2.14);
   glint(g,0,0,0,amber,.96);
   hoop(g,1,.024,beam(amber,2,.58));
   return g;
 });
 return {animate(p,alt){
   const swing=step(.71,.95,p);
   sail.position.set(1.7*swing,.86*swing,-1.22+2.02*p);
   sail.rotation.set(-.28-swing,1.09-.91*p+.94*swing,.42+p*.99);
   sail.scale.setScalar(.54+.46*step(0,.22,p));unfurl(p,swing);
   pulses.forEach((g,i)=>{
     const f=step(.072*i,.072*i+.132,p),size=pulse(p,.072*i+.047,.039);
     g.scale.setScalar(.035+f*4.8);
     g.children[0].scale.setScalar(.001+size*3);
     g.children[1].material.opacity=.64*(1-f);
   });
   sun.position.y=3.2-p;
   return alt?{from:[7.1,1.44,4.05],at:[.42,.2,-1.23],fov:46}:
    {from:[-3.3+p*4,1.6-p,6.41+2.6*p],at:[.42,.12,.25],roll:-.28+.21*p,fov:46};
 }};
}
export const contact={echo,cycles:ctx=>sunrise(ctx,true),suns:ctx=>sunrise(ctx,false),computer,rend,departure,sophon,canal,stair};
