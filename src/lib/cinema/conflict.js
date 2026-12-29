import * as T from 'three';
import {V,add,group,mesh,block,pipe,hoop,beam,lit,plated,batches,orbit,halo,glint,planet,star,ship,tear,cloud,glass,
        TAU,blue,pearl,amber,teal,rng,step,pulse,mix,clamp,sin,cos,min,max,abs,sqrt,color,line,replaceLine} from './props.js';
import {cruiser,probeReflection,microLens} from './hull.js';
import {ridge,haze} from './landscape.js';
import {hypercube} from '../space/tableaux.js';
import {clearing,memorial,vault} from './aftermath.js';
import {atmosphere,grove} from './atmosphere.js';
import {curtainWall,windows,members} from './architecture.js';
import {grass,outcrop,lowMist} from './woodland.js';
import {stone,foliage} from './surfaces.js';

function forest({root:scene,sky}){
 const root=group(scene),ground=clearing(scene);
 const rand=rng(5062);
 const signal=star(root,.41,amber,.3,.1,0);
 const receivers=Array.from({length:17},(_,i)=>{
   const theta=i*2.399963,r=2.28+rand()*4.84;
   const end=V(.3+.13*rand(),.1,0),start=V(cos(theta)*r,r*(rand()-.5)*.78,sin(theta)*r);
   const trail=line(root,[start,end],i%4===0?amber:blue,.3);
   const light=glint(root,...start.toArray(),i%4?blue:amber,.39);
   const answer=halo(root,pearl,.432,2.6);
   return {trail,start,end,light,answer};
 });
 const envelope=mesh(root,new T.SphereGeometry(1,64,38),glass(blue,.8),.3,.1);
 const nova=glint(root,.3,.1,0,amber,1.14);
 const ocean=cloud(root,22700,()=>{
   const a=rand()*TAU,r=1.01+rand()**.75*12;
   return [r*cos(a),.82*(rand()+rand()-1),r*sin(a),rand()<.21?amber:blue,.16+rand()**6*3.62];
 },.58,.071);
 ocean.rotation.z=.14;
 const dust=cloud(root,31900,i=>{
   const r=.29+rand()**1.48*7.8,a=i%3*TAU/3+r*1.17+rand()*.49;
   const blur=(rand()+rand()-1)*r*.11;
   return [r*cos(a)+blur,(rand()+rand()-1)*.23,r*sin(a),i%3?blue:amber,.34+rand()**3*2.14];
 },.65,.087);
 dust.rotation.z=.149;
 return {animate(p,alt,aspect,quiet=false){
   const u=p;
   const frame=ground(p,alt,quiet);
   root.visible=!frame;
   sky.children[0].material.opacity=frame?.62:.18;
   if(frame){sky.rotation.y=.08*u;return frame}
   const glow=pulse(p,.77,.052),ending=step(.79,.96,p);
   dust.rotation.y=p*.32;dust.material.opacity=(.16+.58*step(.17,.34,p))*(1-.86*ending);
   ocean.material.opacity=.056+step(.17,.58,p)*.27*(1-ending);
   sky.visible=true;
   sky.children[0].material.opacity=.18+.24*(1-ending);
   signal.scale.setScalar(max(.001,1-glow*.31-ending));
   nova.scale.setScalar(.02+glow*3.56);
   receivers.forEach(({trail,start,end,light,answer},i)=>{
     const f=step(.08+i*.014,.41+i*.013,p);
     const back=step(.51+i*.003,.765,p);
     light.scale.setScalar(.04+f*.87*(1-.77*ending));
     trail.material.opacity=.0001+(.45+.28*sin(13*p+i))*f*(1-ending);
     answer.position.copy(start).lerp(end,back);answer.material.opacity=step(.55,.59,p)*(1-step(.73,.76,p))*(i%3===0?1:0);
   });
   envelope.scale.setScalar(.06+8.3*step(.04,.65,p));envelope.material.uniforms.fade.value=.5*(1-step(.29,.7,p));
   sky.rotation.y=.08*u;
   return alt?{from:[1.03,9.58,1],roll:.23+p,at:[0,0,0],fov:52}:
     {from:[sin(u*2)*3.3,1.2+3.35*u,6.2+2.5*u],at:[.12,0,0],roll:.08-.21*p,fov:49};
 }};
}
function city({root}){
 const rand=rng(5712);
 const town=group(root);
 root.fog=new T.FogExp2(0x11253c,.056);
 const rock=group(root);ridge(rock,0x70605a,1.39);
 const hazeLayer=haze(rock,amber,.06,.22);
 const sun=star(rock,.95,amber,1.05,2.14,-11);
 const air=atmosphere(rock,sun,0xcc8154,0x5f413b,.76);
 const earth=mesh(town,new T.PlaneGeometry(80,70),lit(0x152632),0,-4,-10);earth.rotation.x=-1.571;
 const metal=plated(0x476176,0x9ac4ea);
 const trees=Array.from({length:39},(_,i)=>{
   const x=i===0?1.54:(rand()-.5)*25,z=i===0?-.36:-1.6-rand()*22;
   return {position:V(x,-4,z),height:i===0?6.18:3.25+rand()*5.64};
 });
 const decks=trees.flatMap(({position,height})=>Array.from({length:4},(_,k)=>({
   x:position.x,y:position.y+height*(.44+.162*k),z:position.z,r:height*.18*(1-.073*k)
 })));
 const windowMat=windows(1.37);
 batches(town,new T.CylinderGeometry(.072,.32,1,14),metal,trees.length,(o,i)=>{
   const t=trees[i];o.position.copy(t.position);o.position.y+=t.height/2;o.scale.y=t.height;
 });
 batches(town,new T.CylinderGeometry(1,.27,.36,32),metal,decks.length,(o,i)=>{
   const {x,y,z,r}=decks[i];o.position.set(x,y,z);o.scale.set(r,1,r);
 });
 batches(town,curtainWall(new T.CylinderGeometry(.994,.99,.106,36,1,true),88,3),windowMat,decks.length,(o,i)=>{
   const {x,y,z,r}=decks[i];o.position.set(x,y+.227,z);o.scale.set(r,1,r);
 });
 batches(town,new T.RingGeometry(.974,1.031,42),beam(pearl,2.65),decks.length*2,(o,i)=>{
   const {x,y,z,r}=decks[i>>1];
   o.position.set(x,y+.179+(i%2)*.098,z);o.rotation.x=1.571;o.scale.setScalar(r);
   return (i>>1)%3?blue:amber;
 });
 const homes=decks.flatMap(({x,y,z,r},k)=>Array.from({length:8},(_,j)=>{
   const a=j*TAU/8+k*.23;
   return {x:x+.875*r*cos(a),y:y-.14,z:z+.875*r*sin(a),size:.081+rand()*.062};
 }));
 batches(town,curtainWall(new T.CylinderGeometry(.91,.69,2.53,10),18,5),windowMat,homes.length,(o,i)=>{
   const {x,y,z,size}=homes[i];o.position.set(x,y,z);o.scale.setScalar(size);
 });
 batches(town,new T.CylinderGeometry(.79,.24,.63,9),metal,homes.length,(o,i)=>{
   const {x,y,z,size}=homes[i];o.position.set(x,y-1.54*size,z);o.scale.setScalar(size);
 });
 // Suspended pods are tied back to the central trunk by structural branches.
 batches(town,new T.CylinderGeometry(.024,.052,1,5,1,true),metal,homes.length,(o,i)=>{
   const {x,y,z}=homes[i],center=trees[Math.floor(i/32)].position;
   const a=V(center.x,y-.69,center.z),end=V(x,y+.026,z);
   o.position.copy(a).lerp(end,.5);o.scale.y=end.distanceTo(a);
   o.quaternion.setFromUnitVectors(V(0,1,0),end.sub(a).normalize());
 });
 const traffic=batches(town,new T.BoxGeometry(.21,.019,.022),beam(pearl,2.37),570,(o,i)=>{
   const lane=i%8,x=rand()*39-20;
   o.position.set(x,-2+lane*.47+.37*cos(x*.44+lane),-3.2-lane*1.23);o.rotation.z=-.14*sin(x*.44+lane);
   return i%5?blue:amber;
 });
 batches(town,curtainWall(new T.BoxGeometry(),4,9),windowMat,decks.length*16,(d,i)=>{
   const {x,y,z,r}=decks[i>>4],a=TAU*i/16;
   const h=.064+rand()**2*.397;
   d.position.set(x+.63*r*cos(a),y+.179+h*.5,z+.63*r*sin(a));
   d.rotation.y=-a;d.scale.set(.13,h,.11+rand()*.074);
 });
 const walk=new T.CatmullRomCurve3([V(-8,-1,0),V(-3,-.51,.18),V(-1.47,-.19,.37),V(.47,-.01,.04),V(1.54,-.01,-.36)]);
 mesh(town,new T.TubeGeometry(walk,60,.061,10),metal);
 const rails=members(town,metal);
 for(let k=0;k<102;k++){
   const {x,y,z}=walk.getPoint(k/101);
   rails(x,y+.071,z+.053,.008,.071,.009);
 }
 rails.finish();
 for(const side of [-1,1]){
   const rail=mesh(town,new T.TubeGeometry(walk,60,.007,5),beam(side>0?amber:blue,2.46));
   rail.position.set(0,.107,side*.052);
 }
 const car=mesh(town,curtainWall(new T.BoxGeometry(.31,.064,.099),8,2),windowMat);
 const treesOnDeck=lit(0x8abb67,0x515130,8,0x0c2310);
 treesOnDeck.map=foliage();treesOnDeck.alphaTest=.37;
 batches(town,new T.PlaneGeometry(2.92,2.94),treesOnDeck,672,(o,i)=>{
   const {x,y,z,r}=decks[i%4],a=i*2.41,size=.026+rand()*.055;
   o.position.set(x+.861*r*cos(a),y+.308,z+.861*r*sin(a));
   o.rotation.set(rand()-.5,a,rand()*.61-.3);o.scale.set(size,size*(.58+rand()),size);return i%2?0xfcee85:0x80e5be;
 });
 for(let j=0;j<11;j++){
   const pts=Array.from({length:65},(_,k)=>{const x=(k/64-.5)*38;return [x,-2+j*.47+.37*cos(k*.27+j),-4-j*1.3+sin(x*.66)]});
   line(town,pts,j%2?amber:pearl,.54);
 }
 lowMist(town,0x529fc9,.28,-2.17,-1);
 const flood=haze(town,blue,-.16,.21);
 halo(town,0xffc873,11,.94,-1.79,3.46,-4,.63);
 halo(town,0x6bcfff,10,.67,4.72,.934,-3.8,.26);
 // A lattice of radial ribs, lift shafts and light wells under each platform.
 batches(town,new T.CylinderGeometry(.009,.021,1,5,1,true),metal,decks.length*12,(o,i)=>{
   const {x,y,z,r}=decks[Math.floor(i/12)],a=i*TAU/12;
   const p=V(x+.139*cos(a),y-.61,z+.139*sin(a)),q=V(x+r*.987*cos(a),y+.181,z+r*.987*sin(a));
   o.position.copy(p).lerp(q,.5);o.scale.y=q.distanceTo(p);o.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).normalize());
 });
 batches(town,new T.CylinderGeometry(.114,.18,.594,16,1,true),windows(.64),decks.length,(o,i)=>{
   const {x,y,z}=decks[i];o.position.set(x,y-.48,z);
 });
 batches(town,curtainWall(new T.BoxGeometry(),6,6),windows(.69),1806,(o,i)=>{
   const x=rand()*36-18,z=2-rand()*26,h=.09+rand()**3*.87;
   o.position.set(x,-4+h*.5,z);o.scale.set(.11+rand()*.22,h,.18+rand()*.19);
 });
 for(let k=0;k<4;k++){
   const {x,y,z,r}=decks[k];
   halo(town,k%2?0x65e9ff:amber,2.49,.51,x,y+.31,z+r,.22);
   const skylight=mesh(town,new T.SphereGeometry(r*.851,32,12,0,TAU,0,1.52),glass(0xffdea1,.38,2),x,y+.241,z);
   skylight.scale.y=.497;
   batches(town,new T.TorusGeometry(r*.851,.007,5,36,Math.PI),metal,7,(o,i)=>{
     o.position.set(x,y+.275,z);o.rotation.y=i*TAU/14;o.scale.y=.5;
   });
 }
 const roof=mesh(town,new T.PlaneGeometry(48,45),plated(0x243d57),0,5,-6);roof.rotation.x=1.57;
 cloud(town,8000,()=>{
   const x=rand()*30-15,z=-rand()*21;
   return [x,-3.91+.03*sin(x*2),z,rand()<.7?blue:amber,rand()**2*3];
 },.68,.08);
 const hang=cloud(town,6000,()=>[(rand()-.5)*35,4.5+rand()*.47,-rand()*22,pearl,rand()],.64,.057);
 return {animate(p,alt){
   const reveal=step(.04,.45,p);
   traffic.position.x=(p-.5)*11;air.time.value=p;
   rock.position.y=9*reveal;rock.visible=reveal<.96;
   rock.rotation.y=.2*p;
   sun.position.y=1.99+reveal*.96;hazeLayer.position.y=1.1;
   town.position.y=-7.39*(1-reveal);
   town.visible=reveal>.03;
   windowMat.emissiveIntensity=.31+1.13*reveal;
   flood.position.x=p*2.5;hang.rotation.y=p*.054;
   car.position.copy(walk.getPoint(.26+p*.66));car.position.y+=.094;
   car.quaternion.setFromUnitVectors(V(1,0,0),walk.getTangent(.26+p*.66));
   return alt?{from:[-6,1.64,3.27],at:[1.23,-.41,-2],roll:.03,fov:55}:
    {from:[mix(-1.41,.18,p),mix(.18,1.21,p),mix(7.77,3.29,p)],at:[.42,-.27,-2.79],roll:-.096+.15*p,fov:52};
 }};
}
// 40 × 50 艘实例分为八条可追踪的折返带。动画压缩了接触次数和航行时长。
function fleet({root,sky,key}){
 const rand=rng(245);
 const formations=[],formation=group(root),n=2000;
 // 单个矩形平面，二十列，每列一百艘。最后两艘单独绘制以保留逃逸航迹。
 const dummies=n-3; // 其余三艘由首舰特写和两艘幸存舰分别绘制
 const hull=plated(0xc8dae9,0xdee8ff,45);
 const skin=new T.CylinderGeometry(.025,.049,.252,8);
 const wall=batches(formation,skin,hull,dummies,(d,i)=>{
   const row=Math.floor((i+1)/100),col=(i+1)%100;
   const x=(col-49.5)*.153,y=0,z=-row*.482;
   const order=(row+(row%2?99-col:col)/100)/20;
   d.position.set(x,y,z);
   formations.push([x,y,z,.475+.437*order,rand(),rand()]);
 });
 const jets=batches(formation,new T.BoxGeometry(.065,.037,.071),beam(0x71b9ff,3),dummies,()=>{});
 const pod=batches(formation,new T.BoxGeometry(.109,.062,.084),lit(0x77828f),dummies,()=>{});
 const flash=cloud(formation,dummies*4,i=>{
   const [x,y,z]=formations[i%dummies];
   return [x,y,z,i<dummies?pearl:i<dummies*3?amber:0xff673e,1.3+rand()];
 },1,.29);
 flash.frustumCulled=false;
 const shards=batches(formation,new T.TetrahedronGeometry(.019),lit(0xaf9785),dummies,(d,i)=>{
   d.position.set(...formations[i].slice(0,3));
 });
 const flagship=cruiser(root);
 const vessel=flagship.hull;
 vessel.position.set(-.74,.02,2.37);vessel.rotation.set(-.14,-.29,-.11);
 const scope=microLens(root);
 const spear=tear(root),flare=glint(root,0,0,0,pearl,.54);
 const escape=[ship(root,0,0,0,.068,teal),ship(root,0,0,0,.068,teal)];
 const tails=escape.map(()=>line(root,[[0,0,0],[0,0,0]],teal,.88));
 const impact=glint(root,-1.42,.14,2.56,amber,1.36);
 const spill=add(root,new T.PointLight(0xff762c,0,8),-1.42,.06,2.83);
 const trail=Array.from({length:20},()=>line(root,[[0,0,0],[0,0,0]],blue,.78));
 // 舰阵位于外太阳系。冰巨星只作方位参照，视觉尺寸放大。
 const iceGiant=planet(root,2.28,9,0x7edcff,12.36,-5.46,-22,[-.95,.24,-.47]);
 iceGiant.rotation.z=1.72;
 for(const radius of [2.88,3.48,3.54,3.61,3.82,4.26]){
   const trace=orbit(root,radius,0x96ccff,radius===3.54?.31:.11);
   trace.position.copy(iceGiant.position);trace.rotation.set(.19,-.41,1.72,'ZXY');
 }
 star(root,.33,pearl,-4.65,4.4,-9);
 const wreck=group(root,-1.45,.05,2.37);
 const spray=cloud(wreck,6800,i=>{
   const a=i*2.4,r=.22+rand()**1.21*2.87,t=rand();
   return [-r*1.45,(.12+.48*t)*r*cos(a),(.19+.46*t)*r*sin(a),t<.42?0xff6130:amber,.57+rand()**5*5.6];
 },.97,.078);
 const parts=Array.from({length:774},()=>{
   const a=TAU*rand(),b=(rand()-.5)*2,r=1.08+rand()**2*5.78;
   return [V((rand()-.34)*4.17,rand()*.64-.32,rand()*.64-.32),V(r*sin(a),r*b,r*cos(a)),rand()**2];
 });
 const armor=batches(wreck,new T.BoxGeometry(),plated(0xabb0c1,0xb5c8d2,45),parts.length,(o,i)=>{
   o.position.copy(parts[i][0]);return i%5?pearl:amber;
 });
 armor.frustumCulled=false;
 const spark=cloud(wreck,9470,()=>{
   const r=.02+rand()**1.41*2.27,a=rand()*TAU;
   return [cos(a)*r,2*(rand()-.5)*r,sin(a)*r,rand()<.23?pearl:amber,.27+rand()**2*2.9];
 },1,.063);
 const dust=cloud(formation,14410,()=>{
   const [x,y,z]=formations[Math.floor(rand()*dummies)];
   return [x+rand()-.5,(rand()-.5)*2,z+rand()-.5,rand()<.49?amber:pearl,.27+1.34*rand()];
 },.3,.043);
 const dummy=new T.Object3D(),px=flash.geometry.attributes.position;
 const flarePts=batches(formation,new T.TetrahedronGeometry(1),beam(amber,2.4,.73),850,(o,i)=>{
   const a=TAU*rand(),s=.26*rand()**2;
   o.position.set((rand()-.5)*1.53,s*cos(a),s*sin(a));
   o.scale.set(.014+rand()**3*.11,.005,.006);o.rotation.y=.32*sin(i);
   return i%3?amber:pearl;
 });
 const hot=glint(formation,0,0,0,0xff6926,.47);
 const reflection=probeReflection(spear,[spear,flare],sky);
 return {...reflection,animate(p,alt,aspect){
   const inspection=scope.at(p);
   const reveal=step(.005,.126,p),close=step(.116,.243,p);
   const launch=step(.342,.422,p),fracture=step(.408,.473,p),begin=step(.404,.481,p);
   const f=clamp((p-.475)/.437)*20,row=min(19,Math.floor(f)),frac=f-row;
   const x=(row%2?1-frac:frac)*15.147-7.5735,z=-row*.482;
   const exit=step(.907,.988,p),glow=pulse(p,.424,.018);
   key.position.set(-3,5,2);key.intensity=2.08+glow*2;
   hot.visible=flarePts.visible=p>.474&&p<.914;
   hot.position.set(x,0,z);hot.scale.setScalar(1+.53*sin(236*p)**2);
   flarePts.position.set(x+(row%2?.52:-.52),.02,z);flarePts.rotation.x=19*p;
   if(p>=.248&&p<.341)return inspection;
   const chase=step(.435,.503,p);
   const early=step(.013,.104,p);
   spear.position.set(mix(.93-3.23*launch,x,chase)+exit*12,mix(.16,.023,chase)+exit*3,mix(4.13-2.84*launch,z,chase)+exit*2);
   const nearSize=.018+.208*early;
   spear.scale.setScalar(mix(nearSize,mix(.079,.143,alt?1:.3),begin));
   spear.rotation.z=chase>.5?(row%2?1:-1)*1.571:-1.57+.41*(1-launch);
   spear.rotation.y=chase>.5?0:-.62+.16*close;
   flare.position.copy(spear.position);flare.position.x+=chase>.5?(row%2?-.15:.15):.19;
   flare.scale.setScalar(.035+.22*launch+.077*chase);
   impact.scale.setScalar(.007+glow*2.27);spill.intensity=glow*26;
   iceGiant.rotation.y=-.25+p*.09;
   vessel.visible=fracture<.81;
   vessel.scale.setScalar(1-.82*fracture);
   vessel.rotation.z=-.11+.65*fracture;
   flagship.engines.visible=fracture<.37;
   wreck.visible=p>.405;
   if(wreck.visible){
     const age=(p-.405)*5.16;
     spray.scale.setScalar(.06+age*4.68);spray.material.opacity=.91*(1-step(.418,.507,p));
     parts.forEach(([start,v,size],i)=>{
       dummy.position.copy(start).addScaledVector(v,age);
       dummy.rotation.set(i*.69+age*2.43,i*.277+age*size,age+i);
       const s=(.011+.085*size)*(1-.87*step(.5,.77,p));
       dummy.scale.set(s*1.9,s*.23,s*.79);dummy.updateMatrix();armor.setMatrixAt(i,dummy.matrix);
     });
     armor.instanceMatrix.needsUpdate=true;
     spark.scale.setScalar(.012+age*2.5);spark.material.opacity=.92*(1-step(.419,.568,p));
   }
   for(let r=0;r<trail.length;r++){
     const zz=-r*.482,dir=r%2?-1:1;
     const part=clamp(f-r);
     replaceLine(trail[r],[[-dir*7.57,0,zz],[(part*2-1)*7.57*dir,0,zz]]);
     trail[r].material.opacity=max(0,.97-abs(f-r-.53)*.74);
   }
   const turn=step(.623,.86,p);
   escape.forEach((e,i)=>{
     const origin=[7.42+.153*i,0,-9.158];
     e.position.set(origin[0]-turn*5,turn*(2.48-i*.61),origin[2]-turn*(4.86+.62*i));
     e.rotation.z=1.57+.81*turn;e.rotation.y=1.3*turn;
     replaceLine(tails[i],[origin,e.position.toArray()]);
     tails[i].material.opacity=.66*(1-step(.82,.968,p));
   });
   dust.material.opacity=.45*step(.69,.968,p);dust.position.y=.35*turn;
   for(let i=0;i<dummies;i++){
     const [u,v,w,at,a,b]=formations[i],age=p-at;
     const k=1-step(0,.018,age);
     const fear=step(.551,.86,p)*(i>200?1:0);
     const jx=(a-.5)*.23*fear,jy=(b-.5)*1.46*fear;
     dummy.position.set(u+jx,v+jy,w);dummy.scale.setScalar(k);
     dummy.rotation.set(fear*(a-.53),0,fear*(b-.53));
     dummy.updateMatrix();wall.setMatrixAt(i,dummy.matrix);
     dummy.position.y-=.085*k;dummy.updateMatrix();pod.setMatrixAt(i,dummy.matrix);
     dummy.position.y-=.068*k;dummy.updateMatrix();jets.setMatrixAt(i,dummy.matrix);
     dummy.position.set(u+jx+(a-.5)*age*4,jy+age*(b-.5)*4.4,w+age*1.6*(a-1));
     dummy.scale.set(1-k,(1-k)*1.57,(1-k)*.6);
     dummy.rotation.set(p*9+i,p*11+b,i*.78);dummy.updateMatrix();shards.setMatrixAt(i,dummy.matrix);
     for(let j=0;j<4;j++){
       const ix=i+j*dummies;
       if(age<0||age>.053+.078*b)px.setXYZ(ix,2000,2000,2000);
       else{
         const angle=i*39.4+j*TAU/4,r=age*(j+2.4)*(1.26+a);
         px.setXYZ(ix,u+jx+cos(angle)*r,v+jy+sin(angle)*r,w+age*b*1.36);
       }
     }
   }
   px.needsUpdate=true;
   for(const obj of [wall,pod,jets,shards])obj.instanceMatrix.needsUpdate=true;
   // Let the flashes cross the deck without dragging the wide camera
   // back and forth through all twenty turns.
   const track=step(.442,.51,p)*(1-exit),cx=sin(8*p)*1.26*track;
   flash.material.size=alt?.084:p>.568&&p<.666?.11:.217;
   if(p<.248){
      // 舰阵、航母外壳、镜面。检视段为分级特写，舰间距离已压缩。
      const from=V(4.43,6.85,13.51).lerp(V(alt?-3.52:-1.95,alt?2.47:1.24,6.95),reveal)
        .lerp(V(alt?1.36:.84,.263,4.87),close);
      const at=V(0,.06,-2.56).lerp(V(aspect<1?.24:-.34,.21,2.64),reveal).lerp(spear.position,close);
      return {from:from.toArray(),at:at.toArray(),roll:-.14+.17*close,fov:44,offset:.06};
   }
   if(p<.458){
     return {from:alt?[.74,1.78,5.74]:[-3.41+launch*1.52,1.21,6.53],at:[-.76+1.64*(1-launch),.19,2.45+(1-launch)*1.21],fov:47,roll:-.16+launch*.18};
   }
   const shot=step(.458,.565,p);
   if(!alt&&p>.568&&p<.666){
     const front=-.482*f;
     return {from:[-2.11+p,.69,front+1.21],at:[.12,.03,front-.36],fov:53,roll:-.18,offset:.03};
   }
   if(alt&&p<.91){
     const follow=7.03*sin((f-.5)*Math.PI);
     return {from:[follow*.89+.31,1.05,z+2.31],at:[x*.92,.01,z-.26],fov:59,roll:-.04+sin(p*14)*.055,offset:.02};
   }
   return {from:[cx+mix(-8.95,1.96,shot),mix(2.47,9.06,shot)+exit*1.28,mix(3.17,7.95,shot)],at:[mix(-6.77,cx,shot),-.27,mix(-.2,-4.12,shot)],roll:-.07+p*.12,fov:51,offset:.017};
 }};
}

function battle({root:scene}){
 const root=group(scene),field=group(scene),after=memorial(field);
 const east=group(root,-1.31,.3,0);
 const ships=Array.from({length:5},(_,i)=>{
   const a=i*TAU/5;
   const g=ship(east,cos(a)*2.1,sin(a)*1.88,-sin(a*2)*1.41,.55,i===1?blue:amber);
   g.rotation.y=.68;return g;
 });
 const west=group(root,3.5,-.11,-1.22);
 ships.push(ship(west,-.43,.81,0,.55),ship(west,.43,-.96,.26,.56,amber));
 const blasts=[0,2,3,4,6].map((id,j)=>{
   const pos=ships[id].position;
   const anchor=id===6?west:east;
   const ring=mesh(anchor,new T.SphereGeometry(1,30,16),glass(j===3?blue:amber,.82),...pos.toArray());
   const light=glint(anchor,...pos.toArray(),j===3?blue:amber,.58);
   const sender=ships[[3,3,1,3,5][j]];
   const arc=line(anchor,[sender.position,pos],j===3?blue:amber,.5);
   return {id,ring,light,arc,at:[.31,.36,.63,.4,.54][j]};
 });
 const glow=halo(root,blue,21,.18,2,-2,-5);
 return {animate(p,alt){
   field.visible=p>=.774;root.visible=!field.visible;
   if(field.visible)return after(p,alt);
   for(const {id,light,ring,arc,at} of blasts){
     const age=p-at;
     ring.visible=age>=0&&age<.24;ring.scale.setScalar(.12+max(0,age)*6.2);
     ring.material.uniforms.fade.value=.91*(1-step(0,.24,age));
     light.scale.setScalar(.02+1.63*pulse(p,at,.042));arc.material.opacity=pulse(p,at-.035,.04);
     const k=step(at,at+.17,p);
     ships[id].rotation.z=k*.94;ships[id].scale.setScalar(.55-k*.46);
     for(const item of ships[id].children)if(item.isSprite)item.material.opacity=1-k;
   }
   glow.material.opacity=.34+.21*sin(4*p);east.rotation.y=p*.45-.14;west.rotation.y=.8-p;
   if(!alt&&p>=.262&&p<.484){
     return {from:[-2.61+p*4.46,1.22,5.87],at:[-1.09,.43,-.42],roll:.06-p*.33,fov:43,offset:.018};
   }
   if(!alt&&p>=.484&&p<.605){
     return {from:[6.81-1.2*p,.93,2.08],at:[3.36,-.18,-1.21],roll:-.11,fov:44,offset:.012};
   }
   return alt?{from:[5.1,3.6,6.26],at:[.69,.16,-.22],fov:56}:
     {from:[1.77-p*2.44,.64,8.53-p*1.45],at:[.18,0,.11],fov:45,roll:.14-.22*p};
 }};
}

function grave({root}){
 const rand=rng(7415);
 const field=group(root),system=group(root);
 const sign=block(field,[1.57,2.65,.41],lit(0x303642,0xc4d3ef,45),0,-.46,0);
 sign.rotation.y=-.16;
 sign.material.map=stone();sign.material.bumpMap=stone();sign.material.bumpScale=.015;
 block(field,[1.94,.35,.78],sign.material,0,-1.9,0).rotation.y=-.16;
 const mound=mesh(field,new T.SphereGeometry(1,48,18),lit(0x433735,0x23211c,7),.17,-2.24,1.13);
 mound.scale.set(.83,.47,1.63);mound.material.map=mound.material.bumpMap=stone();mound.material.bumpScale=.052;
 grass(field,486,r=>{
   const angle=r()*TAU,d=sqrt(r())*.987;
   return [.17+.83*d*cos(angle),-2.27+.47*sqrt(1-d*d),1.13+1.63*d*sin(angle),.037+r()*.166];
 },0x74613a);
 grove(field,127,(r,i)=>[(i%2?1:-1)*(3+r()*11),-2.36,-3-r()*9,1.84+2.41*r()],0x162336);
 const track=Array.from({length:161},(_,i)=>{
  const x=i/160,t=(x*3)%1;
  return [x*1.17-.59,.42*pulse(t,.44,.038)-.17*pulse(t,.5,.035)+.073*pulse(t,.72,.07)-.18,.251+x*.19];
 });
 line(field,track,teal,.95);
 const dot=glint(field,0,0,0,teal,.18);
 const moon=planet(field,1.47,4,0xd1cbbb,-4.6,2.23,-11);
 ridge(field,0x29374b,.6);
 haze(field,blue,-1.64,.16);
 const trim=lit(0x847e71,0xe2c398,38);
 for(const side of [-1,1]){
   block(sign,[.014,2.45,.014],trim,side*.683,0,.206);
   block(sign,[1.38,.014,.014],trim,0,side*1.224,.206);
 }
 block(sign,[1.75,.087,.59],sign.material,0,-1.247);
 block(sign,[1.73,.086,.53],sign.material,0,1.317);
 grass(field,2980,r=>{
   const x=r()*10-5,z=r()*8-5,h=.11+r()**2*.58;
   return [x,-2.36,z,abs(x)<.93&&z>-.4?h*.5:h,r()>.6?0xe4bb7a:0x8fb98c];
 },0x56877a);
 outcrop(field,270,r=>[(r()-.5)*11,-2.33,r()*8-5,.055+r()**3*.36],0x404451);
 lowMist(field,0x73abce,.26,-1.44,-1.38);
 const night=atmosphere(field,moon,0x507eaf,0x080e24,.32);
 const sol=star(system,1.2,amber,0,0,0);
 const earth=planet(system,.27,1,blue,3.93,.09,.09);
 const switches=group(system);
 // 分布图展示装置仍在等待，没有在威慑成立后引爆它们。
 const spots=Array.from({length:3614},(_,i)=>{
  const a=i*2.39996,r=1.76+2.13*rand(),z=rand()*2-1;
  return [r*sqrt(1-z*z)*cos(a),r*.69*z,r*sqrt(1-z*z)*sin(a)];
 });
 const lights=cloud(switches,spots.length,i=>[...spots[i],i%4?blue:teal,1.8+2*rand()],.88,.086);
 batches(switches,new T.OctahedronGeometry(.016),lit(0xbcc9df),spots.length,(o,i)=>{o.position.set(...spots[i])});
 const arcs=[];
 for(let i=0;i<6;i++){
   const ray=line(system,[[3.93,.09,.09],spots[19+i*71]],teal,.56);
   const ring=orbit(system,1.9+i*.32,blue,.23,i*.43);
   ring.rotation.x=i*.87;
   arcs.push(ray);
 }
 const beacon=glint(system,3.93,.09,.38,teal,.72);
 return {animate(p,alt){
   const move=p>=.31&&p<.912?1:0,beat=pulse(p*5%1,.44,.094);
   dot.position.set(...track[Math.floor(p*480)%160]);
   night.time.value=p;night.gain.value=.32*(1-move);
   field.visible=!move;
   system.visible=!!move;
   lights.material.opacity=.34+step(.33,.62,p)*.46+.2*beat;
   beacon.scale.setScalar(.48+beat);
   arcs.forEach((a,i)=>a.material.opacity=.08+pulse((p*3)%1,.04+i*.15,.08)*.7);
   sol.rotation.y=.46*p;moon.rotation.y=.1*p;earth.rotation.y=p;
   if(!move){
     const closing=p>.9;
     const closer=closing?step(.912,1,p):step(.093,.298,p);
     return {from:[(alt?2.64:-1.76)*(1-.73*closer),.24-.28*closer,5.86-3.44*closer],
       at:[0,-.28+.17*closer,.15],fov:44,roll:.051*closer,offset:.044};
   }
   return {from:[(alt?3.12:-1.69)+p*2,.27+p*1.89,5.62+move*5.21],at:[move*.37,0,0],fov:alt?54:42,roll:p*.05};
 }};
}

function handover({root:scene}){
 const root=group(scene),hall=group(scene),bunker=vault(hall);
 const globe=planet(root,2.47,1,blue,.48,-1.05,0,[-.57,.61,.4]);
 globe.rotation.y=-.72;
 const terminals=[
  [-3.63,1.8,.35],[-.82,.45,1.6],[.48,.84,1.61],[2.4,.15,1],[1.64,-.47,2.16],[-1.48,-.74,1.52]
 ];
 star(root,.35,amber,-5.26,2.57,-3.6);
 const nodes=terminals.map((end,i)=>{
   const from=[i?5.4-i*1.4:-5.7,4.8+i%2,2.21+sin(i)*2.4];
   const endV=V(...end),start=V(...from);
   const shell=tear(root);shell.scale.setScalar(.293);
   shell.quaternion.setFromUnitVectors(V(0,-1,0),endV.clone().sub(start).normalize());
   const path=line(root,[from,end],amber,.46);
   const trail=line(root,[from,from],pearl,.72);
   const power=glint(root,...end,blue,.46);
   const alarm=glint(root,...end,0xff5e31,.62);
   const bracket=hoop(root,.185,.008,beam(blue,1.85),...end);
   return {start,endV,shell,path,trail,power,alarm,bracket};
 });
 for(let k=0;k<3;k++){
   const r=orbit(root,2.62+k*.2,blue,.22,.48*k);
   r.position.copy(globe.position);r.rotation.x=.62-.22*k;
 }
 return {animate(p,alt){
   hall.visible=p<.245||(p>=.52&&p<.769);root.visible=!hall.visible;
   if(hall.visible)return bunker(p,alt);
   nodes.forEach(({start,endV,shell,path,trail,power,alarm,bracket},i)=>{
     const t=.784+i*.038,q=step(.03,t,p),gone=step(t-.008,t+.049,p);
     shell.position.copy(start).lerp(endV,q);shell.visible=gone<.91;
     power.scale.setScalar(1-gone);alarm.scale.setScalar(pulse(p,t,.032)*2.69);
     bracket.material.color.copy(color(gone>.55?0xf83d20:blue,1.78));bracket.rotation.z=p*2;
     path.material.opacity=.4-.31*gone;
     replaceLine(trail,[start.clone().lerp(endV,max(0,q-.27)).toArray(),shell.position.toArray()]);
     trail.material.opacity=.97*(1-gone);
   });
   return alt?{from:[-4.25,5.44,8.43],at:[-.33,.53,0],roll:.1*p}:
     {from:[.55-p*1.32,1.27-p*.64,12.03-3.5*p],at:[-.45,.79-.86*p,0],fov:43,roll:.06-p*.13};
 }};
}

function four({root,sky}){
 const rand=rng(503);
 const burial=group(root,.18,0,-.15);
 const passage=group(root);
 const shipLayer=cruiser(passage),shipOrigin=shipLayer.hull;
 shipOrigin.position.set(.05,.18,.07);
 const chamber=group(passage,-.16,.23,.67);
 const wallMaterial=plated(0x879fac,0xcccfd5,47);
 const cell=block(chamber,[1.54,1.17,1.21],wallMaterial);
 add(chamber,new T.LineSegments(new T.EdgesGeometry(cell.geometry),new T.LineBasicMaterial({color:blue})));
 const ribs=group(chamber);
 const seal=lit(0x293746,0xffcd7b,36),trim=lit(0x8595a5,0xffd798,49);
 for(const sign of [-1,1]){
   for(const plane of [-1,1]){
     block(ribs,[.075,1.23,.078],trim,.76*sign,0,.6*plane);
     block(ribs,[1.5,.064,.074],seal,0,.59*sign,.61*plane);
     block(ribs,[.042,.048,1.24],trim,.77*sign,.59*plane,0);
   }
   block(ribs,[1.27,.031,.032],beam(amber,2.17),0,.47*sign,.622);
   const lid=pipe(ribs,.41,.41,.048,seal,0,0,.614*sign);
   lid.rotation.x=1.57;
   hoop(ribs,.341,.029,trim,0,0,.635*sign);
   hoop(ribs,.256,.007,beam(blue,1.85),0,0,.642*sign);
   const core=pipe(ribs,.19,.19,.023,trim,0,0,.657*sign);
   core.rotation.x=1.57;
 }
 batches(ribs,new T.BoxGeometry(.057,.16,.985),seal,10,(o,i)=>{
   o.position.set(i*.147-.66,.539,0);
 });
 batches(ribs,new T.BoxGeometry(.046,.029,.91),beam(blue,1.5),16,(o,i)=>{
   o.position.set(i%2?.776:-.776,Math.floor(i/2)*.123-.412,0);
 });
 const glow=new T.MeshPhongMaterial({color:0xffd38d,emissive:0xc65819,shininess:60});
 const capsule=mesh(chamber,new T.OctahedronGeometry(.37,0),glow);
 hoop(chamber,.489,.022,beam(amber,1.75));
 const rim=hoop(chamber,.46,.014,beam(blue,2.37));rim.rotation.x=1.22;
 const probe=group(passage);
 const shell=tear(probe);
 const interior=batches(probe,new T.TorusGeometry(.348,.024,6,32),beam(amber,1.74),14,(o,i)=>{
   o.rotation.y=1.57;
   o.position.x=-.75+i*.095;
   o.scale.setScalar(.12+.91*sin((i+.5)*Math.PI/14)**.72);
 });
 const needle=glint(probe,0,.06,.24,blue,1.21);
 const paths=Array.from({length:7},(_,i)=>line(probe,[[.37,.11,0],[1.21,.8,.75]],teal,.81));
 const shellCut=new T.MeshBasicMaterial({color:blue,wireframe:true,transparent:true,opacity:.15,depthWrite:false});
 const xray=mesh(probe,shell.geometry,shellCut);xray.rotation.copy(shell.rotation);
 const metal=plated(0x516576,0xb2baed,24);
 hoop(burial,2.73,.29,metal);
 for(const side of [-1,1]){
   hoop(burial,2.49,.026,beam(teal,1.85),0,0,.15*side);
   hoop(burial,3.03,.014,beam(blue,1.66),0,0,.1*side);
   hoop(burial,2.87,.072,metal,0,0,.29*side);
 }
 batches(burial,new T.BoxGeometry(),metal,2630,(o,i)=>{
   const a=i*TAU/2630,r=2.49+rand()*.51;
   const h=.09+rand()**3*.58;
   o.position.set(cos(a)*r,sin(a)*r,(rand()-.5)*.6);
   o.rotation.z=a;o.scale.set(h,.018+rand()*.1,.14+rand()*.61);
 });
 batches(burial,new T.BoxGeometry(.23,.012,.047),beam(pearl,1.47),1330,(o,i)=>{
   const a=TAU*rand(),r=2.68+.41*rand();
   o.position.set(r*cos(a),r*sin(a),.31+rand()*.19);o.rotation.z=a;return i%8?teal:amber;
 });
 const ribs4=batches(burial,new T.TorusGeometry(.28,.027,5,30),plated(0x84aab8),452,(o,i)=>{
   const a=i*TAU/452;
   o.position.set(2.74*cos(a),2.74*sin(a),.39);o.rotation.set(0,a*.5,a,'ZXY');
 });
 const tunnels=batches(burial,new T.BoxGeometry(),metal,5300,(o,i)=>{
   const a=i*TAU/5300,r=2.78+.16*sin(a*31)+rand()*.64,z=rand()*1.41;
   o.position.set(r*cos(a),r*sin(a),-z);o.rotation.z=a-.27*z;
   o.scale.set(.11,.039,.42*rand()+.09);
 });
 const cube=group(root,.22,0,.18);
 const points=hypercube(0);
 const edges=[];
 points.forEach((pt,i)=>{
   for(const bit of [1,2,4,8])if(!(bit&i)){
    const link=line(cube,[pt,points[i^bit]],bit===8?amber:pearl,.84);
    edges.push({link,i,j:i^bit});
   }
 });
 const dots=points.map((pt,i)=>halo(cube,i<8?amber:teal,.37,2.7,...pt));
 const oasis=mesh(root,new T.SphereGeometry(.34,45,28),glass(teal,.95),-.82,-.44,1.93);
 cloud(oasis,810,()=>{
   const a=rand()*TAU,r=.28*rand();
   return [r*cos(a),r*sin(a),.24*rand()-.12,rand()>.5?teal:pearl,rand()*2];
 },.74,.023);
 const ruins=cloud(root,19300,()=>{
   const a=rand()*TAU,r=3.44+rand()**1.64*7;
   return [r*cos(a),r*sin(a),(rand()+rand()-1)*r*.41,rand()<.2?amber:blue,.33+rand()**4*2.5];
 },.74,.07);
 const craft=ship(root,-1,-1.9,1,.37);
 const lens=glint(burial,2.65,.7,.56,teal,.85);
 return {animate(p,alt){
   const unveil=step(.088,.209,p),reach=step(.23,.319,p),enter=step(.335,.514,p),ebb=step(.756,1,p);
   passage.visible=enter<.999;
   passage.scale.setScalar(1-.985*enter);
   passage.position.y=enter*3.43;
   passage.rotation.set(.19-.3*reach,-.57+.76*unveil,-.08-.26*reach);
   shipLayer.section(.98*unveil*(1-step(.26,.32,p)));
   shipOrigin.position.set(-.13-2.01*reach,-.17+.56*reach,-.13-1.14*reach);
   shipOrigin.rotation.set(.16,.17+.59*reach,.16);
   chamber.position.z=1.15-.51*reach;
   ribs.visible=unveil<.41;
   chamber.rotation.set(.15+.35*p,.34+1.48*p,.09);
   chamber.scale.setScalar(.81-.52*unveil-.28*reach);
   cell.material.transparent=true;cell.material.opacity=1-.94*unveil;cell.material.depthWrite=p<.125;
   capsule.rotation.set(p*11,1.82*p,p*8);
   probe.position.set(2.78-reach*2.26,-.38,1.88);
   probe.scale.setScalar(.012+reach*1.04);probe.visible=reach>.04;
   shell.visible=p<.298;xray.visible=p>=.298;
   const penetrate=step(.266,.353,p);
   interior.visible=penetrate>.31;
   interior.position.x=1.14*step(.317,.405,p);
   needle.position.set(.32,.12+1.15*penetrate,.32+1.09*penetrate);
   needle.scale.setScalar(.02+.93*pulse(p,.323,.035));
   paths.forEach((l,i)=>{
     const a=TAU*i/7;
     l.material.opacity=.89*pulse(p,.321,.042);
     replaceLine(l,[[.21,.2*cos(a),.16*sin(a)],needle.position.toArray()]);
   });
   const q=hypercube(p*4.72);
   edges.forEach(({link,i,j})=>replaceLine(link,[q[i],q[j]]));
   dots.forEach((dot,i)=>dot.position.set(...q[i]));cube.scale.setScalar((1.57-.39*p)*(.0001+step(.373,.498,p))*(1-.97*step(.58,.77,p)));
   const shrink=1-.968*ebb;
   burial.scale.setScalar((.02+step(.381,.602,p))*shrink);
   burial.visible=p>.378;cube.visible=p>.366&&p<.871;
   cube.rotation.set(.28,.49-.52*p,-.15+.57*p);
   tunnels.rotation.z=-.43*p;ribs4.rotation.z=.76*p;
   burial.rotation.set(.15*sin(3*p),-.62+.61*p,.32*p);
   ruins.visible=p>.368;
   ruins.scale.x=ruins.scale.y=1-.82*ebb;
   ruins.rotation.y=-.38+p*.52;ruins.rotation.z=.24*p;
   ruins.scale.z=1-.975*step(.66,.99,p);ruins.material.opacity=.78*(1-.62*step(.72,1,p));
   craft.visible=p>.407;craft.position.x=-2.87+p*3.9;craft.rotation.z=.23;
   craft.scale.setScalar(.37*enter*(1-.89*ebb));
   oasis.position.set(-.41+p*2.7,-1.39+.61*p,1.33-p);
   oasis.scale.setScalar(.01+step(.643,.744,p)*(1-.98*ebb));
   lens.scale.setScalar(.55+.88*sin(6*p)**2);sky.rotation.z=-.27*p;
   const out=step(.045,.203,p),distance=4.47+1.86*out-1.23*reach+3.96*enter;
   if(!alt&&p>.615&&p<.852)return {from:[2.59-p,1.23,4.21],at:[.99,-.68,.14],fov:55,roll:-.09};
   return alt?{from:[3.11+enter,2.6,4.31+2.52*enter],at:[.17,-.14,.61*(1-enter)],fov:51,roll:.34*p}:
     {from:[.52-p*1.32,.96-1.41*out+.84*enter,distance],at:[-.4+.57*out,.14-.19*out,.87*(1-enter)],roll:.12-p*.26,fov:45};
 }};
}

function strike({root}){
 const rand=rng(470);
 const target=star(root,1.28,amber,.69,.45,-1.2);
 star(root,.49,0xff7849,-5,2.26,-10);star(root,.31,pearl,5.39,1.51,-8);
 const world=planet(root,.91,5,0xc89163,-1.93,-.84,1.3,[.74,.53,-.29]);
 const storm=glint(root,.69,.45,-1.2,0xffad58,2.62);
 const impact=glint(root,0,0,0,pearl,.46);
 const trail=line(root,[[6,4,-1],[6,4,-1]],pearl,.9);
 const shell=mesh(root,new T.SphereGeometry(1,76,45),glass(0xff8761,.54),.69,.45,-1.2);
 const shock=group(root,.69,.45,-1.2);
 shock.rotation.x=1.23;
 // Radiating filaments have no solid cross section, even when the
 // second camera passes through the leading edge of the shock.
 const rays=[],heat=[];
 for(let i=0;i<5800;i++){
   const a=i*2.4,r=.91+rand()*.08+.032*sin(13*a)+rand()**3*.07;
   const z=.031*sin(a*4.5)+rand()*.041;
   const c=color(i%5?amber:pearl,.36+rand()*.88);
   const d=r-.004-rand()**3*.118;
   rays.push(d*cos(a),d*sin(a),z,r*cos(a+.001),r*sin(a+.001),z+.001);
   heat.push(.016,.002,.001,c.r,c.g,c.b);
 }
 const front=new T.BufferGeometry();
 front.setAttribute('position',new T.Float32BufferAttribute(rays,3));
 front.setAttribute('color',new T.Float32BufferAttribute(heat,3));
 const shockfront=add(shock,new T.LineSegments(front,new T.LineBasicMaterial({
   transparent:true,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending
 })));
 const ejecta=cloud(root,27860,()=>{
   const a=rand()*TAU,s=rand()*2-1,r=sqrt(1-s*s),d=.32+rand()**.7*.81;
   return [cos(a)*d*r,s*d,sin(a)*d*r,rand()<.54?0xff6f35:amber,.54+rand()**4*4.8];
 },.88,.089);
 ejecta.position.copy(target.position);
 // The luminous plume emerges opposite the incoming particle, then disperses.
 const plume=cloud(root,18400,()=>{
   const d=rand()**1.4,a=rand()*TAU,r=(.18+rand()*.82)*(.14+d*1.34);
   const v=d*5.7;
   return [-v,cos(a)*r-.51*v+.21*sin(d*11.),r*sin(a),rand()<.55?0xff5326:amber,.52+rand()**3*3.24];
 },.97,.098);
 plume.position.copy(target.position);
 const jet=batches(root,new T.ConeGeometry(1,1,5),beam(0xff7329,1.52,.22),728,(o,i)=>{
   const d=rand()**1.66,a=rand()*TAU,r=d*rand()*.94,t=.007+.037*rand();
   o.position.set(-d*5.6,-d*2.83+r*sin(a),r*cos(a));
   o.rotation.set(.25*cos(a),0,2.026+.27*sin(a));o.scale.set(t,.08+rand()*.71,t);
   return i%5?0xff9045:pearl;
 });
 jet.position.copy(target.position);
 const fire=halo(root,0xff491d,7,.89,-1.93,-.84,1.28);
 return {animate(p,alt){
   const q=step(.05,.385,p),burst=step(.38,.91,p),flash=pulse(p,.393,.05),spent=step(.79,.99,p);
   impact.position.set(6.4-q*5.62,3.77-q*3.18,-1.1);
   replaceLine(trail,[[6.4,3.77,-1.12],impact.position.toArray()]);trail.material.opacity=(1-step(.38,.44,p))*.66;
   impact.scale.setScalar(.92*(1-burst));storm.scale.setScalar(.06+flash*1.21+burst*.32);
   plume.visible=p>.38&&p<.85;
   plume.scale.setScalar(.01+1.34*step(.365,.521,p));
   plume.material.opacity=1-step(.493,.85,p);
   jet.visible=plume.visible;jet.scale.copy(plume.scale);jet.material.opacity=.23*plume.material.opacity;
   world.scale.setScalar(1-.93*step(.63,.91,p));
   target.scale.setScalar(1-.83*burst+.13*flash);world.rotation.y=p*.79;
   world.userData.uniforms.exposure.value=.73+step(.55,.64,p)*1.59-spent*2.17;
   const r=.042+burst*7.55;
   shell.scale.setScalar(r);shock.scale.setScalar(r*1.28);ejecta.scale.setScalar(r);
   shell.material.uniforms.fade.value=.54*(1-spent);
   shock.rotation.z=p*.8;shockfront.material.opacity=.49*(1-step(.69,.906,p));fire.material.opacity=pulse(p,.7,.17);
   ejecta.material.opacity=.88-.63*spent;
   if(!alt&&p>.273&&p<.563){
     const pass=step(.273,.527,p);
     return {from:[2.89-2.21*pass,-.71+2.36*pass,3.36+pass*1.08],at:[1.33-pass,.55,-1.22],roll:.126-.19*pass,fov:46,offset:.04};
   }
   return alt?{from:[-4.17,3.4+burst*1.17,8.66+burst*3.12],at:[.32,0,0],roll:.24}:
    {from:[.56+p*2.4,.27,7.41+p*4.25],at:[.06,0,0],fov:45,roll:-.062+.15*p};
 }};
}
export const conflict={forest,city,fleet,battle,grave,handover,four,strike};
