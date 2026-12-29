import * as T from 'three';
import {V,add,group,mesh,block,pipe,lit,plated,beam,batches,line,halo,glint,star,texture,cloud,
  TAU,amber,pearl,rng,step,pulse,mix,sin,cos,abs,min,max} from './props.js';
import {ridge,haze} from './landscape.js';
import {outcrop,grass,lowMist} from './woodland.js';
import {relief} from './architecture.js';
import {bark,pine,foliage} from './surfaces.js';
import {atmosphere} from './atmosphere.js';

const waterline=-1.03;
const length=3.58;
const profile=(t,v=1)=>{
 const stem=max(0,t-.48)/.52,stern=max(0,-t-.72)/.28;
 return .635*(1-.982*stem**2.47-.36*stern**2)*(.87+v*.13);
};
function plating(i,count){
 // 每条横带都封闭上下两个断面。船首外飘、艉部收窄，水线下保留一段完整底壳。
 const positions=[],colors=[],uv=[],hues=[0x1f2934,0x121e28,0x1c2730,0x182431];
 const paint=new T.Color(i===0?0x8d3620:i===count-1?0xbaa783:hues[Math.floor(i/4)%4]);
 const edge=new T.Color(i===count-1?0x663526:0x8994a2);
 const vert=(point,cap)=>{
   positions.push(...point);
   const c=cap?edge:paint;colors.push(c.r,c.g,c.b);uv.push(point[2]/(2*length)+.5,point[1]/.54);
 };
 const quad=(a,b,c,d,cap)=>{for(const v of [a,b,c,a,c,d])vert(v,cap)};
 const ring=t=>{
   const point=(v,sign)=>[sign*profile(t,v),v*.54+.104*max(0,t)**5,t*length+max(0,t)**3*v*.16];
   const bottom=i===0?-.48:i/count,top=(i+1)/count;
   return [point(bottom,-1),point(top,-1),point(top,1),point(bottom,1)];
 };
 let left=ring(-1);
 quad(...left,true);
 for(let n=1;n<=64;n++){
   const right=ring(n/32-1);
   for(let s=0;s<4;s++){
     const next=(s+1)%4;
     quad(left[s],right[s],right[next],left[next],s%2===1);
   }
   left=right;
 }
 quad(...left.reverse(),true);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.computeVertexNormals();return geo;
}

function channel(root){
 const uniforms={boat:{value:new T.Vector4()},time:{value:0}};
 const shader=new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:`
   varying vec3 pos;
   uniform float time;
   void main(){
     pos=(modelMatrix*vec4(position,1.)).xyz;
     pos.y+=.007*sin(pos.x*6.-time*18.)+.009*cos(pos.z*4.+pos.x*2.+time*11.);
     gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
   }`,fragmentShader:`
   varying vec3 pos;
   uniform float time;
   uniform vec4 boat;
   float hash(vec2 p){return fract(sin(dot(p,vec2(37.61,187.32)))*37137.28);}
   float wave(vec2 p){
     vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
   }
   void main(){
     vec2 water=pos.xz;
     vec2 u=water*vec2(3.9,14.7);
     float r=.47*wave(u+time*14.)+.34*wave(u*2.69-time*11.)+.19*wave(u*6.39);
     vec2 s=mat2(cos(boat.z),sin(boat.z),-sin(boat.z),cos(boat.z))*(water-boat.xy);
     float aft=3.52-s.y;
     float beam=abs(s.x);
     float crest=beam-min(.62,.47*aft)+.18*(r-.45);
     float fall=1.-smoothstep(2.,9.,aft);
     float wake=exp(-abs(crest-.05*aft)*10.)*fall*(1.-smoothstep(3.42,3.71,s.y));
     float screw=exp(-abs(beam)*1.93)*smoothstep(6.6,7.9,aft)*(1.-smoothstep(7.,14.,aft));
     vec3 n=normalize(vec3(.21*(r-.48),1.,.64*(r-.476)+.08*wake));
     vec3 eye=normalize(cameraPosition-pos);
     vec3 ref=reflect(-eye,n);
     float shine=max(dot(ref,normalize(vec3(.24,.16,-1.))),0.);
     float trees=smoothstep(1.65,3.7,abs(water.x)+.42*r);
     vec3 col=mix(vec3(.012,.066,.079),vec3(.24,.29,.32),pow(1.-abs(dot(eye,n)),2.5));
     col=mix(col,vec3(.034,.084,.061),trees)*(.46+r*.83);
     col+=vec3(1.,.56,.23)*(2.4*pow(shine,381.)+.62*pow(shine,29.));
     col*=1.-.84*(1.-smoothstep(.32,1.18,crest+r*.45))*(1.-smoothstep(2.94,3.76,abs(s.y)));
     col+=vec3(.85,.95,1.)*(wake+screw)*pow(r+.19,4.)*(1.-boat.w)*2.21;
     float haze=1.-exp(-.002*dot(pos-cameraPosition,pos-cameraPosition));
     gl_FragColor=vec4(mix(col,vec3(.38,.26,.175),haze),1.);
   }`});
 const geo=new T.PlaneGeometry(90,82,146,218);
 geo.rotateX(-Math.PI*.5);mesh(root,geo,shader,0,waterline,-8);
 return (t,x,z,yaw,loss)=>{uniforms.time.value=t;uniforms.boat.value.set(x,z,yaw,loss)};
}

function structures(plates,rand){
 const steel=plated(0x717f90,0x96b8bb,37);
 const enamel=lit(0xdde2db,0x797775,18,0x171714);
 const ochre=lit(0xc28349,0x8a7761,18);
 const red=lit(0xa23923),glass=lit(0x192f43,0xbad8df,74,0x15161d);
 const white=beam(0xf5f2cc,.67);
 const salt=texture((ctx,w,h)=>{
   ctx.fillStyle='#e2e7e9';ctx.fillRect(0,0,w,h);
   for(let i=0;i<3450;i++){
     ctx.fillStyle=i%3?'rgba(56,53,41,.06)':'rgba(112,44,12,.127)';
     ctx.fillRect(w*rand(),h*rand(),.5+rand()*6,h*rand()*.75);
   }
   for(let j=0;j<33;j++){ctx.fillStyle='#20202552';ctx.fillRect(j*w/33,0,1,h)}
 },1024,128);
 const metal=lit(0xffffff,0x4c5e69,27);
 metal.vertexColors=true;metal.map=salt;
 for(let i=0;i<18;i++)mesh(plates[i],plating(i,18),metal);
 const deck=plates[17],gear=plates[19];
 // 舷栏、舱口、系缆桩、输油管和引桥。保留改装前的油轮骨架。
 for(const side of [-1,1]){
   for(const h of [.6,.66]){
     const coords=Array.from({length:76},(_,j)=>{
       const u=j/37.5-1;
       return [side*profile(u)*.988,h+.104*max(0,u)**5,u*length+max(0,u)**3*.16];
     });
     line(deck,coords,0xe7e3d0,.73);
   }
   batches(deck,new T.CylinderGeometry(.005,.007,.131,5),enamel,65,(d,j)=>{
     const u=j/32-1;
     d.position.set(side*profile(u)*.988,.605+.104*max(0,u)**5,u*length+max(0,u)**3*.16);
   });
   batches(deck,new T.CylinderGeometry(.039,.038,.124,12),steel,13,(d,i)=>{
     d.position.set(side*.474,.588,-2.74+i*.413);
   });
   batches(gear,new T.BoxGeometry(.022,.077,.89),steel,9,(d,i)=>{d.position.set(side*.383,.574,-1+i*.42)});
   batches(deck,new T.CylinderGeometry(.123,.119,.049,20),red,6,(d,i)=>{d.position.set(side*.285,.579,-.93+i*.62)});
   for(const z of [-3.045,2.64]){
     const winch=group(gear,side*.246,.68,z);
     pipe(winch,.076,.076,.193,steel).rotation.z=1.571;
     for(const cap of [-.092,.092])pipe(winch,.093,.093,.016,ochre,cap,0,0).rotation.z=1.571;
     block(winch,[.236,.072,.204],steel,0,-.082,0);
   }
   for(const z of [-2.41,-1.79]){
     const boat=mesh(plates[23],new T.SphereGeometry(.105,12,7),red,.558*side,.84,z);
     boat.scale.set(.84,.73,2.1);
     block(plates[22],[.16,.037,.53],enamel,side*.539,.764,z);
   }
 }
 batches(plates[20],new T.CylinderGeometry(.017,.017,4.5,10),steel,8,(d,i)=>{
   d.position.set((i-3.5)*.039,.64,.66);d.rotation.x=1.571;return i%2?0x9e9e9e:0xffe5ac;
 });
 batches(plates[18],new T.BoxGeometry(.426,.096,.035),ochre,16,(d,i)=>{d.position.set(0,.594,-1.28+i*.26)});
 for(const z of [-.86,1.76]){
   pipe(plates[21],.071,.082,.24,ochre,0,.68,z);
   const arm=block(plates[22],[.041,.07,.628],ochre,.054,.815,z+.265);
   arm.rotation.set(-.15,.24,0);
   line(plates[24],[[0,.762,z],[0,1.02,z],[.126,.865,z+.536]],pearl,.42);
   pipe(plates[23],.015,.021,.275,steel,0,.885,z);
 }
 const back=-2.09;
 for(let i=18;i<36;i++){
   const belt=(i-18)%4,high=i>=31;
   const w=high?1.21:1.075,h=.039,y=.54+(i-17.5)*h;
   block(plates[i],[w,h,high?.88:1.316],high&&(i===32||i===33)?glass:enamel,0,y,back);
   if(belt===0||i===35)block(plates[i],[w+.064,.012,high?.964:1.377],enamel,0,y+.019,back);
   if(!high&&belt===2){
     batches(plates[i],new T.BoxGeometry(.056,.049,.014),glass,9,(d,n)=>{d.position.set(.112*(n-4),y,back+.663)});
     for(const side of [-1,1]){
       batches(plates[i],new T.BoxGeometry(.012,.049,.067),glass,10,(d,n)=>{
         d.position.set(side*.542,y,back+(n-4.5)*.127);
       });
     }
   }
 }
 const bridge=plates[33];
 batches(bridge,new T.BoxGeometry(.014,.085,.022),enamel,19,(d,n)=>{d.position.set((n-9)*.066,1.125,back+.442)});
 for(const side of [-1,1]){
   pipe(plates[35],.102,.122,.43,enamel,side*.31,1.29,back-.508);
   pipe(plates[37],.103,.112,.123,red,side*.31,1.464,back-.508);
   pipe(plates[38],.105,.106,.058,steel,side*.31,1.55,back-.508);
   block(bridge,[.018,.087,.034],white,side*.611,1.142,back+.357);
   line(plates[39],[[.592*side,1.247,back],[0,1.959,back],[.29*side,1.37,back-.46]],pearl,.49);
   line(plates[39],[[0,1.82,back],[0,1.04,2.855]],pearl,.29);
 }
 for(const [y,w]of [[1.56,.67],[1.753,.39],[1.91,.29]])block(plates[40],[w,.031,.035],enamel,0,y,back);
 pipe(plates[39],.018,.035,.752,enamel,0,1.614,back);
 pipe(plates[27],.012,.021,.47,enamel,0,.867,2.86);
 halo(plates[41],amber,.47,2.25,0,2.013,back);
 halo(plates[27],pearl,.29,1.94,0,1.101,2.86);
}

function banks(root,rand,small){
 const leaves=new T.MeshLambertMaterial({map:foliage(),side:T.DoubleSide,alphaTest:.39});
 ridge(root,0x495547,1.55,true);
 lowMist(root,0xfcd19d,.18,.07,-4);
 const palm=relief(0x7f5a3c,bark);
 const frond=lit(0x7c9140,0x698236,8);frond.map=pine();frond.alphaTest=.36;
 for(const side of [-1,1]){
   const bank=block(root,[4.9,1.2,65],lit(0x504733,0x272820,9),5.6*side,-.78,-9);
   bank.rotation.z=side*.345;
   outcrop(root,836,(r,i)=>{
     const k=r(),z=-22+r()*36,size=.064+r()**3*.23;
     return [side*(3.04+k*.71),-.91+k*.45,z,size,[0x6e624d,0x554e45,0x8a7756,0x514f43][i%4]];
   },0xffffff,side+63);
   grass(root,918,r=>{
     const k=r();
     return [side*(3.14+.335*k),-.878+.24*k,r()*24-14,.117+r()*.43,0xb4c060];
   },0xb8b458,side+662);
   const palms=Array.from({length:23},()=>[side*(3.61+rand()*.56),rand()*24-18,.85+rand()*1.35]);
   batches(root,new T.CylinderGeometry(.029,.084,1,7,1,true),palm,palms.length,(o,i)=>{
     const [x,z,h]=palms[i];o.position.set(x,-.76+h/2,z);o.scale.y=h;
   });
   const blade=new T.PlaneGeometry(1,.32,8,2),pos=blade.attributes.position;
   for(let i=0;i<pos.count;i++){
     const t=pos.getX(i)+.5,w=pos.getY(i);
     pos.setXYZ(i,t,.211*sin(t*3.8)-abs(w)*.57,w*sin(t*3.14));
   }
   blade.computeVertexNormals();
   batches(root,blade,frond,palms.length*15,(o,i)=>{
     const [x,z,h]=palms[Math.floor(i/15)];o.position.set(x,h-.79,z);
     o.rotation.set(0,i*2.41,rand()*.96-.62,'YXZ');o.scale.setScalar(.41+rand()*.62);
     return i%2?0xe9b551:0x93b26a;
   });
   const trees=Array.from({length:small?810:1322},()=>{
      const k=rand(),size=.174+k*.39+.184*rand(),z=-28+rand()*44;
      const y=-.51+k*.74+k*rand()*1.48+.21*k*sin(z*2.41);
      return {x:side*(3.57+k*6.6),y,z,size,hue:[0x586945,0x6a6b34,0x567252,0x867336,0x495a44,0x43543b][Math.floor(rand()*6)]};
   });
   batches(root,new T.IcosahedronGeometry(1,0),lit(0xffffff,0x131917,4),trees.length,(d,i)=>{
     const {x,y,z,size}=trees[i];d.position.set(x,y,z);d.scale.setScalar(size*.83);d.rotation.set(i,.88*i,.11*i);
     return 0x26352b;
   });
   batches(root,new T.PlaneGeometry(1,1),leaves,trees.length*3,(d,i)=>{
     const {x,y,z,size,hue}=trees[Math.floor(i/3)];
     d.position.set(x,y+size*.46,z);d.scale.set(2.85*size,3.38*size,1);
     d.rotation.set(i%3===0?1.34:rand()*.68,(i%3)*1.57+rand()*.59,rand()*.79);
     return hue;
   });
   pipe(root,.028,.049,3.14,0x62778b,side*3.23,.53,0);
   block(root,[.218,.225,.223],0x555657,side*3.23,-.647,0);
 }
 const strings=new T.BufferGeometry();
 const positions=[];
 for(let i=0;i<42;i++)positions.push(-3.22,-.968+i*.064,.0,3.22,-.968+i*.064,0);
 strings.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 const sheen=new T.LineBasicMaterial({color:pearl,transparent:true,opacity:.096,depthWrite:false,blending:T.AdditiveBlending});
 add(root,new T.LineSegments(strings,sheen));
 return sheen;
}
export function canal({root,key,sky,small}){
 const rand=rng(811);
 sky.visible=false;
 root.background=new T.Color(0x745e4d);
 root.fog=new T.FogExp2(0x886653,.049);
 const water=channel(root),sheen=banks(root,rng(811),small);
 const sun=star(root,1.22,amber,5.39,3.57,-27);
 const air=atmosphere(root,sun,0xffb878,0x5a7f93,.62);
 halo(root,0xffb467,46,1.3,5.39,3.49,-26);
 haze(root,0xf9ad6d,.63,.328,68);
 key.position.set(5.3,5.7,-16);key.intensity=2.41;
 add(root,new T.DirectionalLight(0xd9f1ff,1.13),-5,2.8,3);
 const ship=group(root);
 const plates=Array.from({length:42},()=>group(ship));
 structures(plates,rand);
 const silver=glint(root,.03,-.21,.06,pearl,.77);
 const spray=cloud(ship,3200,()=>{
   const side=rand()>.5?1:-1,t=rand(),x=side*(.092+Math.pow(t,.47)*.87);
   return [x,rand()**2*.23*(1-t),3.415-t*1.97,pearl,rand()**2];
 },.56,.062);
 const wake=cloud(ship,8300,()=>{
   const t=rand(),x=(rand()<.5?1:-1)*(.69+.43*t+t*t*rand()*.82);
   return [x,.036+rand()**5*.087,1.89-t*8.14,pearl,rand()**2];
 },.64,.051);
 const debris=cloud(root,3450,()=>{
   const r=rand(),f=TAU*rand();
   return [r*cos(f),r*rand()*1.47,r*sin(f),rand()<.41?amber:pearl,rand()*.64];
 },.81,.088);
 const smoke=batches(root,new T.IcosahedronGeometry(1,1),lit(0x302c29,0x3e3734,5),115,(d,i)=>{
   const v=i/115,a=i*2.399,r=(.22+1.04*v)*rand();
   d.position.set(cos(a)*r*.75+v*v*1.244,v*3.56,-v*5.55+sin(a)*r);
   d.scale.setScalar(.106+v*(.61+.36*rand()));d.rotation.set(i*.3,i*.6,i*.74);
 });
 smoke.material.transparent=true;smoke.material.depthWrite=false;smoke.material.opacity=.093;
 const detail=glint(root,0,0,0,amber,.05);
 return {animate(p,alt,aspect){
   // 艏、艉依次越过钢柱。继续直行一小段，转向撞岸之后各层才大幅滑移。
   const yaw=step(.62,.807,p),crash=step(.771,.971,p);
   const z=-5.93+16.44*min(.792,p)+.27*crash;
   const x=-.674+2.478*yaw;
   const tilt=.435*yaw;
   ship.position.set(x,waterline+.05*crash,z);
   ship.rotation.y=tilt;ship.rotation.x=.009*sin(17*p)-crash*.049;ship.rotation.z=.027*yaw;
   for(const [i,layer]of plates.entries()){
     const v=i/41,h=step(.771,.88+.112*v,p);
     layer.position.set((.84*v-.35+.073*sin(i*.75))*h,-h*(.31*v+.061),h*(v*2.37+.098*cos(i*.75)));
     layer.rotation.set((.83-v)*h*.16,(v-.16)*h*.29,h*(v-.5)*.25);
   }
   sheen.opacity=.019+pulse(p,.327,.136)*.23;
   silver.position.x=-.68+sin(p*17)*.57;silver.scale.setScalar(.007+.53*pulse(p,.323,.168));
   air.time.value=p;
   wake.material.opacity=.62*(1-crash);wake.position.z=.58*sin(p*32);
   spray.material.opacity=.81*(1-crash);
   const plume=step(.588,.926,p);
   smoke.position.set(x-.42-2*sin(tilt),-.77,z-2.24);
   smoke.scale.setScalar(.013+plume*.94);smoke.visible=p>.59;
   debris.position.set(3.25,-.76,10.16);debris.scale.setScalar(.024+crash*1.83);
   debris.material.opacity=.88*pulse(p,.85,.081);
   detail.position.set(2.81,-.51,9.9);detail.scale.setScalar(.01+pulse(p,.8,.021)*.48);
   water(p,x,z,tilt,crash);
   const aerial=step(.536,.876,p),skim=pulse(p,.31,.21),near=aspect<1?0:.86;
   if(alt)return {from:[x+5.61-4.66*aerial,6.82+1.32*aerial,z+.96-4.74*aerial],at:[x,-.71,z+.12+.46*crash],fov:52,zoom:aspect<.7?.78:1,roll:.058,offset:.043};
   if(p>.842){
     const t=step(.842,1,p);
     return {from:[-2.31-t,1.29+t*1.7,z+4.48],at:[x+.62,-.68,z+2.43-t],fov:42+6*t,roll:-.087+.1*t,offset:.038};
   }
   const from=V(-2.43+.486*skim,.69-1.14*skim,z+5.85+near).lerp(V(-4.1,3.54,z+5.6),aerial);
   return {from:from.toArray(),at:[x-.008,-.336,z+.57+.45*skim+crash*.47],fov:43.8,offset:.056,roll:-.021*skim+.034*aerial};
 }};
}
