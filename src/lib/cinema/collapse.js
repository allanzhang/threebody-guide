import * as T from 'three';
import {V,add,group,mesh,block,sphere,pipe,hoop,beam,lit,plated,batches,orbit,halo,glint,planet,star,ship,cloud,glass,
 TAU,blue,pearl,amber,teal,rng,step,pulse,mix,sin,cos,min,max,abs,sqrt,color,line,replaceLine} from './props.js';
import {ridge,haze,sea} from './landscape.js';
import {stone} from './surfaces.js';
import {hypercube} from '../space/tableaux.js';

function fable({root,key}){
 const rand=rng(51);
 key.position.set(-1,4,5);key.intensity=3.12;
 const coast=ridge(root,0x334860,3);coast.position.z=-19;
 haze(root,teal,.44,.28);
 const water=sea(root,-1.19,0x09485b,0xffda99);
 const moon=planet(root,2.37,4,0xffedc5,3.43,3.67,-14,[.31,.77,.61]);
 halo(root,0xffda98,12,.65,3.43,3.67,-14);
 const boat=group(root,0,-1.23,0);
 const wood=lit(0x925132,0xe3be85,12);
 const hull=pipe(boat,1.15,.89,.46,wood,0,.14);hull.scale.z=.37;
 const deck=pipe(boat,1.16,1.17,.054,lit(0xe2b476),0,.37);deck.scale.z=.37;
 for(let i=0;i<3;i++){
   const beamSide=hoop(boat,.93+i*.092,.014,lit(0xffcb76),0,.006+i*.15);beamSide.rotation.x=1.571;
   beamSide.scale.y=.381;
 }
 pipe(boat,.019,.043,2.27,wood,.22,1.46);
 const sailGeo=new T.PlaneGeometry(1,1,18,24),pos=sailGeo.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)+.5,y=pos.getY(i)+.5;
   pos.setXYZ(i,.17-x*1.36*(1-.89*y)+.08*y,.64+y*1.93,.31*sin(x*Math.PI)*sin(y*2.29+1.04));
 }
 sailGeo.computeVertexNormals();
 const sail=mesh(boat,sailGeo,lit(0xf2dea0,0xe2c492,22,0x4d310b));
 line(boat,[[-1.17,.46,0],[.225,2.62,0],[1.08,.38,0]],amber,.75);
 const lamp=glint(boat,-.57,.59,.37,amber,.43);
 const parasol=group(boat,.72,.45,.02);
 pipe(parasol,.014,.014,1.2,wood,0,.6);
 const cap=group(parasol,0,1.23);cap.rotation.z=-.23;
 const silk=lit(0x17283e,0xedb760,45);
 const canopy=mesh(cap,new T.ConeGeometry(.74,.28,12,1,true),silk);
 for(let k=0;k<12;k++){
   const a=TAU*k/12;
   line(cap,[[0,.15,0],[.75*sin(a),-.145,.75*cos(a)]],0xffcf6f,.99);
   sphere(cap,.039,beam(amber,1.45),.75*sin(a),-.145,.75*cos(a));
 }
 const bubbles=Array.from({length:24},(_,i)=>{
   const g=group(root);const r=.048+rand()**2*.39;
   const bubble=mesh(g,new T.SphereGeometry(r,30,20),glass(i%2?teal:0xf6b0ed,.68,1.2));
   halo(g,pearl,r*.63,1.25,-r*.64,r*.47,r*.62);
   return {g,anchor:[(rand()-.5)*11,-2+rand()*5,(rand()-.62)*6]};
 });
 const paper=group(root);
 const scroll=mesh(paper,new T.PlaneGeometry(1.94,2.52,8,15),lit(0xffedae,0xeac887,16,0x52390d));
 for(const side of [-1,1])pipe(paper,.125,.125,2.64,lit(0xf1d492),side*.96);
 const ink=lit(0x373645);
 batches(paper,new T.BoxGeometry(.88,.012,.016),ink,49,(o,i)=>{
   o.position.set(.18*cos(i)*rand(),-.98+i*.039,.012);
   o.scale.x=.47+rand();o.rotation.z=.23*sin(i*.28);
 });
 return {animate(p,alt){
   const q=step(.03,.38,p),x=-1.21+2.6*p;
   paper.position.set(-.66-5*q,.2+4*q,3.12);
   paper.rotation.set(.12,-.57,p*1.67-.23);
   boat.position.set(x,-1.18+.046*sin(p*21),-.35-.61*p);
   boat.rotation.set(.012*sin(p*19),-.26+.4*p,.058*sin(p*19));
   cap.rotation.y=p*21;lamp.scale.setScalar(.74+.26*sin(47*p));
   sail.rotation.y=.17*sin(12*p);
   bubbles.forEach(({g,anchor:[a,b,c]},i)=>{
    g.position.set(a+sin(1.7*p+i),b+p*2.2,c);g.scale.setScalar(.25+.75*step(.12,.54,p));
   });
   water(p,x-.7);moon.rotation.y=.02*p;
   return alt?{from:[4.62,3.32,5.54],at:[x,-.39,0],fov:46}:
     {from:[-1.31+3.57*p,.13+.41*p,8.1-2.37*p],at:[x*.75,.28,-.34],fov:43,roll:.038*sin(4*p)};
 }};
}

function shelter({root,key}){
 const rand=rng(235);
 const giant=planet(root,8.4,2,0xffba6e,-5.16,-1.24,-11.6,[.79,.55,.18]);
 giant.rotation.z=.25;
 halo(root,amber,21,.48,-1.1,3.74,-11.31);
 const sun=glint(root,1.15,4.4,-11.4,amber,1.92);
 key.position.set(1,3,-2);
 const colony=group(root,1.21,.12,0);
 const skin=plated(0x576e85,0xe8c283,35);
 const shell=mesh(colony,new T.CylinderGeometry(2.32,2.32,8.8,96,1,true),skin);
 shell.rotation.x=1.571;
 for(let i=0;i<=10;i++){
   const z=i*.88-4.4;
   hoop(colony,2.31,.079,skin,0,0,z);
   hoop(colony,2.39,.016,beam(i%4===1?amber:blue,1.81),0,0,z);
   hoop(colony,2.04,.009,beam(0xffdfaa,1.67),0,0,z);
 }
 for(let i=0;i<24;i++){
   const a=i/24*TAU;
   const rail=block(colony,[.079,.085,8.93],skin,2.32*cos(a),2.32*sin(a));rail.rotation.z=a;
   const shaft=block(colony,[.113,.032,8.7],lit(i%2?0x1a3d47:0x17606b),2.18*cos(a),2.18*sin(a));shaft.rotation.z=a;
 }
 const axis=pipe(colony,.045,.045,8.81,beam(0xffecc4,3.4));axis.rotation.x=1.571;
 glint(colony,0,0,-4.36,amber,.86);
 const core=group(colony,0,0,4.43);
 hoop(core,2.27,.132,skin);
 hoop(core,2.14,.021,beam(amber,2.86));
 hoop(core,.45,.073,skin);
 for(let k=0;k<4;k++){
   const spoke=block(core,[1.83,.068,.087],skin,1.33*cos(k*1.571),1.33*sin(k*1.571));spoke.rotation.z=k*1.571;
 }
 const placements=Array.from({length:4610},()=>{
   const a=rand()*TAU,z=(rand()-.5)*8.71,h=.067+rand()**3*.43;
   return [a,z,h];
 });
 batches(colony,new T.BoxGeometry(),plated(0x95aec2),placements.length,(o,i)=>{
   const [a,z,h]=placements[i];
   o.rotation.z=a;o.position.set((2.28-h/2)*cos(a),(2.28-h/2)*sin(a),z);
   o.scale.set(h,.043+rand()*.081,.062+rand()*.116);
   return i%4?0x98bdd9:0xffcb8b;
 });
 batches(colony,new T.BoxGeometry(.017,.023,.047),beam(pearl,1.81),placements.length*3,(o,i)=>{
   const [a,z,h]=placements[i%placements.length];
   const r=2.27-h;
   o.rotation.z=a;o.position.set(r*cos(a),r*sin(a),z+.039*(Math.floor(i/placements.length)-1));
   return i%3?amber:blue;
 });
 const ferry=ship(colony,-.77,-.33,4.92,.28);ferry.rotation.y=1.571;
 return {animate(p,alt){
   const q=step(.28,.86,p);
   colony.rotation.set(.05+.04*p,-.21+.21*q,p*.6-.14);
   giant.rotation.y=-.16+p*.09;
   ferry.position.z=5.86-8.2*p;
   sun.scale.setScalar(1-.71*q);
   return alt?{from:[-5.1,3.82,9.75-p*2.65],at:[.42,0,0],roll:-.12+p*.08,fov:53}:
     {from:[mix(-5.1,1.82,q),mix(2.61,-.73,q),mix(11.84,2.42,q)],at:[mix(.57,1.23,q),mix(.2,.41,q),mix(.4,-3.2,q)],fov:46+q*27,roll:p*.38,offset:.062*(1-q)};
 }};
}

// A local density field. Its geometry is illustrative and contains no asserted astronomical coordinates.
function strands(root,n,seed=63){
 const rand=rng(seed),net=group(root);
 const knots=Array.from({length:53},()=>V((rand()-.5)*27,(rand()-.5)*11,(rand()-.5)*24));
 const edges=[];
 for(const a of knots)for(const b of knots.slice().sort((x,y)=>x.distanceToSquared(a)-y.distanceToSquared(a)).slice(1,4)){
   edges.push({a,b,curve:rand()*1.45-.73});
 }
 const dust=cloud(net,n,i=>{
   const {a,b,curve}=edges[i%edges.length],t=rand(),w=sin(t*Math.PI),v=a.clone().lerp(b,t);
   const d=(rand()+rand()-1)*(.42+rand()*.71);
   return [v.x+d,v.y+w*curve+rand()*.46-.23,v.z+cos(w)*d,rand()<.56?blue:amber,.23+rand()**6*2.98];
 },.72,.063);
 const haloLayer=cloud(net,knots.length,i=>[...knots[i].toArray(),i%3?blue:amber,1.09],.72,.91);
 return net;
}

function cleaner({root}){
 const rand=rng(905);
 const chart=strands(root,21860);
 const screen=group(root);
 const bronze=plated(0x745d4e,0xf0a36d,42);
 for(let i=0;i<7;i++){
   const r=3.56+.085*i;
   const base=hoop(screen,r,i%3===0?.079:.019,i%2?bronze:beam(amber,1.08));
   base.rotation.x=.14+.012*i;
 }
 batches(screen,new T.BoxGeometry(.067,.015,.17),beam(0xffd384,1.13),482,(o,i)=>{
    const a=i/482*TAU,r=i%7===0?3.29:3.63;
    o.position.set(r*cos(a),r*sin(a),.07);
    o.rotation.z=a;o.scale.x=i%7===0?4:.72;
 });
 const lens=mesh(screen,new T.SphereGeometry(3.33,84,38),glass(0xff9f45,.37,3.6));
 lens.scale.z=.39;
 const sol=star(root,.41,amber,1.24,.38,0);
 const dead=glint(root,-1.79,-.36,.02,blue,.66);
 const atlas=group(root,1.24,.38,0);atlas.rotation.set(.37,.09,.25);
 const planets=[];
 for(let k=0;k<6;k++){
   const radius=.57+.18*k;
   orbit(atlas,radius,pearl,.36);
   const body=planet(atlas,k>3?.19:.056,k===4?2:4,k===5?blue:amber);
   planets.push({radius,body});
 }
 const wires=[[-1.79,-.36,.02],[1.24,.38,0]];
 const waves=Array.from({length:3},(_,i)=>{
   const ball=halo(root,i===0?blue:amber,.31,1.74);
   const ray=line(root,wires,i===0?blue:amber,.54);
   return {ball,ray};
 });
 const cursor=group(screen);
 hoop(cursor,.84,.018,beam(teal,2.49));
 for(let k=0;k<4;k++){
   const a=k*1.571;
   line(cursor,[[.66*cos(a),.66*sin(a),0],[1.07*cos(a),1.07*sin(a),0]],teal,.96);
 }
 const tool=mesh(root,new T.PlaneGeometry(.63,.98),beam(pearl,2.6,.88),-1.41,.17,1.87);
 const gleam=glint(root,-1.42,.17,1.89,blue,.85);
 return {animate(p,alt){
   const q=step(.26,.72,p),claim=step(.69,.84,p);
   waves.forEach(({ray,ball},i)=>{
     const f=step(i*.11,.32+i*.11,p),k=i%2?1-f:f;
     ball.position.copy(V(...wires[0])).lerp(V(...wires[1]),k);
     ray.material.opacity=.21*(1-.83*q);ball.material.opacity=1-q;
   });
   planets.forEach(({radius,body},i)=>{
     const a=i*2.14+p*(2-.16*i);
     body.position.set(radius*cos(a),0,radius*sin(a));
   });
   screen.rotation.z=.16*p;
   cursor.position.set(-1.79+3.02*q,-.32+.53*q,.51);
   cursor.scale.setScalar(.87+q);cursor.rotation.z=1.31*p;
   chart.rotation.y=.26*p;dead.scale.setScalar(.9-q*.61);sol.rotation.z=p;
   tool.scale.setScalar(.001+claim);tool.rotation.set(.21,.71-.43*claim,-.36);gleam.scale.setScalar(claim);
   return alt?{from:[-4.73,3.8,7.34],at:[.4,0,0],roll:p*.18,fov:48}:
    {from:[1.68-2.4*p,1.69-1.43*p,11.83-p*3.63],at:[q*.43,0,0],roll:.04,offset:.055};
 }};
}

function imprint(parent,r,tone,kind){
 // Show interior rings on a newly exposed sheet, instead of scaling a photograph of the surface.
 const ink=new T.ShaderMaterial({
  uniforms:{tint:{value:color(tone)},ocean:{value:+(kind===1)},body:{value:kind}},side:T.DoubleSide,
  vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   uniform vec3 tint;
   uniform float ocean,body;
   varying vec2 uv0;
   float peak(float x,float k){return exp(-abs(x)*k);}
   void main(){
     vec2 p=(uv0-.5)*2.;
     float a=atan(p.y,p.x);
     float d=length(p);
     float turbulence=sin(39.*a+74.*d+cos(16.*a))+sin(257.*d+17.*a);
     float t=d+.01*sin(13.*a+52.*d)+.014*sin(5.*a+27.*d)+.003*turbulence;
     float band=.13+.28*pow(.5+.5*cos(85.*t),2.)+.32*pow(.5+.5*cos(165.*t),6.);
     float coral=pow(.5+.5*cos(6.*a+cos(a*24.)*.31),4.);
     float r=.82+.17*coral+.052*sin(a*36.)+.037*sin(a*108.);
     float bound=mix(.96,r,ocean);
     if(d>bound)discard;
     vec3 c=mix(vec3(2.,1.04,.21),vec3(.55,.13,.043),smoothstep(.12,.45,t));
     c=mix(c,tint*band,smoothstep(.28,.6,t));
     c+=vec3(.95,.62,.28)*band*peak(t-.46,18.);
     c+=tint*(band+.89*peak(d-bound,67.)+.32*peak(t-.77,31.));
     if(ocean>.5){
       float oceanBand=smoothstep(.51,.85,t);
       float surf=pow(.5+.5*sin(67.*a+81.*t+turbulence),5.);
       c*=.69+.14*turbulence+.11*sin(t*379.);
       c+=vec3(.24,.57,.86)*oceanBand*(coral+.39+band)+vec3(.81,.93,1.)*surf*oceanBand;
       c+=vec3(2.1,.47,.061)*peak(t-.38,29.)*(1.+.31*turbulence);
     }
     if(body<.5){
       float jet=sin(77.*a+1.9*cos(9.*a)+32.*d+sin(7.*d+19.*a));
       float conv=pow(.5+.5*sin(49.*t+.92*jet+11.*cos(6.*a)),3.);
       c+=vec3(1.,.293,.028)*(.53+.44*jet)*conv*smoothstep(.32,.71,t);
       c+=vec3(3.42,1.87,.42)*(1.-smoothstep(.16,.43,t));
       c+=vec3(1.5,.53,.04)*pow(.5+.5*jet,4.)*smoothstep(.73,.95,d);
     }else if(abs(body-2.)<.2){
       float swirl=length((p-vec2(.46,.43))*vec2(1.,1.62));
       float wind=sin(80.*d+4.*sin(a*6.+d*4.)+3.*sin(13.*a)*exp(-swirl*6.));
       c=mix(c,vec3(.32,.097,.038)+vec3(.71,.56,.43)*(.5+.43*wind),.73*smoothstep(.4,.63,d));
       c=mix(c,vec3(.9,.24,.061)*(.8+.44*sin(99.*swirl)),1.-smoothstep(.092,.17,swirl));
     }else if(body>3.5){
       c*=.28+.66*(.5+.5*sin(17.*a+2.7*sin(42.*t)));
       c+=vec3(.48,.57,.65)*smoothstep(.64,.9,d);
     }
     gl_FragColor=vec4(c,1.);
   }`
 });
 const disc=mesh(parent,new T.PlaneGeometry(r*3.1,r*3.1),ink);
 disc.rotation.x=-1.571;
 return disc;
}

function foil({root}){
 const rand=rng(2717),system=group(root);
 const sheet=group(system,.57,-.33,.42);
 // The viewing angle exposes the edge of a zero-thickness, translucent film.
 const card=mesh(system,new T.PlaneGeometry(1.56,.97),new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`
     varying vec2 coord;
     void main(){
       coord=uv;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec2 coord;
     void main(){
       vec2 dist=min(coord,1.-coord)*vec2(1.61,1.);
       float d=min(dist.x,dist.y);
       float edge=1.-smoothstep(.002,.002+fwidth(d)*1.5,d);
       float shine=pow(max(0.,1.-abs(coord.x-coord.y*.72-.21)),9.);
       vec3 c=mix(vec3(.52,.72,1.),vec3(1.1,1.32,1.48),shine);
       gl_FragColor=vec4(c+edge,clamp(.14+.11*shine+.75*edge+.31*exp(-39.*d),0.,1.));
     }`
 }),.57,-.23,.42);
 const gleam=glint(system,.57,-.31,.42,blue,1.25);
 const bodies=[
  [-.44,1.08,1.42,.92,1,blue,.24],
  [2.4,.63,-1.12,.95,2,amber,.51],
  [-3.47,.34,-.46,.61,2,0xffd08a,.64],
  [-1.16,.28,-3.57,1.11,0,amber,.73],
  [3.71,.22,2.04,.45,4,0xbad1d3,.84],
  [-1.82,.89,2.59,.21,4,pearl,.33],
 ].map(([x,y,z,r,kind,tone,at])=>{
   const globe=kind?planet(system,r,kind,tone,x,y,z):star(system,r,tone,x,y,z);
   const disc=imprint(system,r,tone,kind);disc.position.set(x,-.29,z);
   const rim=hoop(system,1,.011,beam(tone,1.81,.84),x,-.32,z);rim.rotation.x=-1.57;
   return {globe,disc,rim,at,y,r,kind};
 });
 const waves=[];
 for(let i=0;i<18;i++){
   const l=orbit(sheet,1,i%4===0?amber:blue,.49);waves.push(l);
 }
 const tide=cloud(sheet,35500,()=>{
   const a=rand()*TAU,r=rand()**.63,y=(rand()+rand()-1)*.009;
   return [r*cos(a),y,r*sin(a),rand()<.46?blue:pearl,.18+rand()**3*1.85];
 },.73,.047);
 const horizon=mesh(sheet,new T.CircleGeometry(1,180),beam(0x436ab0,.53,.41));horizon.rotation.x=-1.571;
 const saturn=group(system,-3.47,.34,-.46);
 for(let j=0;j<28;j++){
   const r=.824+j*.0175+(j>19?.044:0);
   const band=mesh(saturn,new T.RingGeometry(r,r+.013,172),beam(j%6?0xffcf88:0x89b9d8,.77+rand()*.63,.22+rand()*.62));
   band.rotation.x=-1.571;
 }
 const belt=cloud(saturn,11960,i=>{
   const r=.82+rand()*.55,a=rand()*TAU;
   return [cos(a)*r,rand()*.026,sin(a)*r,i%5?amber:pearl,.29+rand()**4*2.81];
 },.74,.039);
 const cities=group(system,1.99,.72,1.79);
 const blueprints=group(system,1.99,-.247,1.79);
 const cladding=plated(0x8d99a6,0xe0d2be,47);
 const torus=pipe(cities,.32,.32,1.47,cladding);
 torus.rotation.z=1.571;
 const stations=group(blueprints);
 for(let i=0;i<10;i++){
   const x=i*.156-.71;
   const band=hoop(cities,.326,i%3?.009:.029,beam(i%2?pearl:amber,1.74),x);
   band.rotation.y=1.57;
   block(stations,[.006,.012,.786],beam(blue,.92),x,.01);
   for(let j=0;j<3;j++)block(stations,[.126,.013,.01],beam(j%2?amber:blue,1.51),x+.013,.026,(j-1)*.39);
 }
 batches(blueprints,new T.BoxGeometry(),beam(pearl,1.65),850,(o,i)=>{
   const x=(rand()-.5)*1.45,z=(rand()-.5)*.71;
   o.position.set(x,.019,z);
   o.scale.set(.006+rand()*.018,.005,.01+rand()*.038);return i%5?teal:amber;
 });
 const liner=ship(cities,.16,.29,.54,.42);
 const frame=group(blueprints,.04,.014,.91);
 for(let s=0;s<4;s++){
   const z=(s-1.5)*.112;
   block(frame,[1.02,.011,.008],beam(pearl,1.41),0,0,z);
   for(let h=0;h<12;h++)block(frame,[.06,.009,.087],beam(h%2?0xb8793f:0x437b8d,1.52),h*.083-.48,.001,z);
 }
 const monument=group(system,3.74,.69,2.19);
 block(monument,[.47,.21,.28],cladding);
 for(let k=0;k<12;k++){
   block(monument,[.054,.226,.048],beam(k%3?pearl:amber,1.99),(k%6-2.5)*.082,.14,k<6?.16:-.16);
 }
 const trails=Array.from({length:9},(_,i)=>{
   const ring=orbit(system,.81+i*.58,i%2?blue:amber,.13,.0);
   ring.position.y=-.306;return ring;
 });
 const ark=ship(system,0,0,0,.24);
 const glimmer=glint(ark,-1.24,0,.06,pearl,2.59);
 return {animate(p,alt){
   const q=step(.11,.95,p),expand=.018+q*8.4;
   const approach=1-step(.048,.192,p);
   card.position.set(.57+1.11*approach,-.23+.94*approach,.42+4.49*approach);
   card.rotation.set(.16+p*1.3,.21-p*1.68,.04+.21*approach);
   card.scale.setScalar(max(.001,1-step(.14,.23,p)));
   gleam.scale.setScalar(.13*approach+(1-approach)*(.61*(1-step(.25,.49,p))+pulse(p,.19,.037)));
   tide.scale.setScalar(expand);horizon.scale.setScalar(expand);
   waves.forEach((l,i)=>{l.scale.setScalar(expand*(1-.014*i));l.material.opacity=.62*(1-i/18)});
   bodies.forEach(({globe,disc,rim,y,r,at,kind})=>{
     const f=step(at,at+.152,p);
     globe.rotation.y=p*.83;globe.position.y=mix(y,-.33,f);globe.scale.set(1+.32*f,max(.0001,1-f),1+.32*f);
     globe.visible=f<.777;disc.visible=f>.02;
     disc.scale.setScalar(Math.pow(f,.59));rim.scale.setScalar((.02+f*1.43)*r);
     rim.material.opacity=sin(Math.PI*f)*.91;
   });
   const flatten=step(.638,.81,p),sector=step(.383,.534,p),pluto=step(.853,.984,p);
   saturn.rotation.set(.41*(1-flatten),p*.28,.38*(1-flatten));
   saturn.scale.set(1+.33*flatten,1-.997*flatten,1+.33*flatten);
   saturn.position.y=.34-.627*flatten;belt.rotation.y=p*1.31;
   cities.rotation.set(.16*(1-sector),-.36*(1-sector),.21*(1-sector));
   cities.position.y=.72-.969*sector;cities.scale.y=max(.003,1-sector);
   cities.visible=sector<.979;blueprints.visible=sector>.03;
   blueprints.scale.set(1.06,.09,sector*1.18);
   monument.position.y=.69-.96*pluto;monument.scale.set(1+.92*pluto,1-.983*pluto,1+.57*pluto);
   const escape=step(.76,.977,p);
   ark.position.set(3.42-escape*5.81,.8+escape*3.94,2.12+escape*1.82);
   ark.rotation.set(.07,-.36,2.64);
   glimmer.scale.setScalar(.09+.69*pulse(p,.862,.066));
   trails.forEach((l,k)=>l.material.opacity=.17*step(.2+.05*k,.35+.04*k,p));
   const close=pulse(p,.369,.087),district=pulse(p,.487,.046),jovian=pulse(p,.596,.056);
   const tight=max(close,.87*district,.63*jovian);
   const rx=-.45*close+1.91*district+2.09*jovian,rz=1.29*close+1.75*district-1.23*jovian;
   if(alt)return {from:[.9,12.89,.93],at:[0,0,0],roll:.019+p*.24,fov:49,offset:.027};
   const over=step(.801,.985,p);
   return {from:[2.4-3.2*p+rx-2.06*over,1.24+8.27*q-tight*.74,7.74-p*.72-tight*3.39],
     at:[rx+.06,-.12,rz],fov:46+6*p-tight*5,roll:-.13+.28*p+.18*over,offset:.04};
 }};
}

function wake({root,sky}){
 const rand=rng(613);
 const system=group(root,1.16,.09,0);
 star(system,.68,amber,0,0,0);
 planet(system,.34,3,teal,.81,.21,1.04);
 const boundary=sphere(system,2.19,beam(0x01020a,.51));
 const lens=mesh(system,new T.SphereGeometry(2.23,94,62),glass(blue,.99,4.1));
 const flow=group(root);
 const center=t=>V(-6.3+10.14*t,-1.09+1.97*t+.48*sin(t*TAU),1.76+cos(t*TAU)*1.13);
 const craft=ship(flow,0,0,0,.46);
 const rings=Array.from({length:115},(_,k)=>{
   const rim=hoop(flow,.46,.0061,beam(k%7===0?amber:blue,1.2,.4));
   const t=k/115;
   rim.position.copy(center(t));rim.lookAt(center(t+.01));return rim;
 });
 const sparks=cloud(flow,12760,i=>{
   const t=i/12760,a=rand()*TAU,d=.36*(1+rand()**4);
   const v=center(t);return [v.x,v.y+d*cos(a),v.z+d*sin(a),rand()>.49?teal:pearl,.28+.86*rand()];
 },.56,.039);
 const rim=hoop(system,2.29,.011,beam(teal,2.54));
 return {animate(p,alt){
   const q=step(.025,.69,p),seal=step(.46,.88,p);
   craft.position.copy(center(q));craft.quaternion.setFromUnitVectors(V(1,0,0),center(q+.01).sub(center(q)).normalize());
   sparks.geometry.setDrawRange(0,Math.round(sparks.geometry.attributes.position.count*q));
   sparks.material.opacity=.31*(1-seal);
   flow.position.y=seal*6.52;
   rings.forEach((ring,i)=>{
     const k=q-i/rings.length;
     ring.visible=k>0;
     ring.scale.setScalar(.74+.56*sin(k*21)**2+.71*k);
     ring.material.opacity=(1-seal)*(.28+.51*pulse(k,.09,.07));
   });
   system.rotation.y=.38*p;
   lens.scale.setScalar(.59+.41*seal);lens.material.uniforms.fade.value=.28+.67*seal;
   boundary.scale.setScalar(.015+seal*.985);
   rim.visible=seal>.51;rim.rotation.y=-.58*p;
   sky.rotation.z=.28*p;
   return alt?{from:[5.67,4.61,6.74],at:[.36,0,0],roll:.22,fov:53}:
    {from:[-2.77+p*4.73,2.18-p*2.91,10.48-3.85*seal],at:[-.46+1.62*seal,.15,0],fov:45,roll:-.14*p};
 }};
}

function layers({root,sky}){
 const rand=rng(6358);
 const structure=group(root);
 const net=strands(structure,33426,185);
 const cubes=Array.from({length:5},(_,i)=>{
   const g=group(structure,(i-2)*2.61,.51*cos(i),-i*.82);
   const links=[];
   const points=hypercube(.4);
   points.forEach((v,n)=>{
     for(const b of [1,2,4,8])if(!(b&n))links.push([line(g,[v,points[n^b]],b===8?amber:blue,.76),n,n^b]);
   });
   return {links,g};
 });
 const dust=cloud(structure,42060,()=>{
   const r=rand()**1.44*5.53,a=rand()*TAU,d=rand()*1.63+.22;
   return [r*cos(a),d*(rand()+rand()-1),r*sin(a),rand()<.32?amber:blue,.18+rand()**2*1.88];
 },.79,.054);
 const shells=[];
 for(let i=0;i<10;i++){
   const g=group(structure);
   const dome=mesh(g,new T.SphereGeometry(1.33+i*.23,55,44),glass(i%3?blue:amber,.097));
   const edge=orbit(g,1.36+i*.23,i%3?blue:amber,.38);
   shells.push(g);
 }
 const core=glint(structure,0,0,0,amber,1.09);
 return {animate(p,alt){
   const q=step(.1,.53,p),flat=step(.57,.94,p);
   cubes.forEach(({g,links},i)=>{
     const pts=hypercube(p*3.4+i);
     for(const [l,a,b] of links)replaceLine(l,[pts[a],pts[b]]);
     g.scale.setScalar(.002+(i===2?2.69:1.08)*(1-q));g.rotation.set(.36,.43*p,.45);
   });
   structure.rotation.set(.42+.71*p,-.87*p,.39-.54*p);
   structure.scale.y=1-.985*flat;
   shells.forEach((s,i)=>{
     s.rotation.x=.32*sin(i*.84+2.61*p)*(1-flat);s.scale.setScalar(.37+q*.63);
   });
   net.rotation.y=.23*p;
   dust.rotation.y=p;dust.material.opacity=.11+q*.29;
   core.scale.setScalar(.67+pulse(p,.52,.12));
   sky.rotation.x=-.36*p;
   return alt?{from:[4.39,-.18,11.3],at:[0,0,0],roll:.12+p*.43,fov:52}:
    {from:[-1.43+p*2.77,2.1-4.46*p,10.13-1.55*p],at:[0,0,0],fov:46,roll:.27-.56*p};
 }};
}

function miss({root,sky,key}){
 const rand=rng(21317);
 key.position.set(-5,4,2);
 const planetSide=group(root),ground=group(root);
 const world=planet(planetSide,3.13,6,0x83cffe,1.03,-.34,-1.26,[-.71,.57,.52]);
 const pilot=ship(planetSide,-2.67,.37,1.13,.52);
 glint(planetSide,-1.21,1.63,-4.82,amber,1.26);
 const chasms=Array.from({length:5},(_,i)=>{
   const route=new T.CatmullRomCurve3(Array.from({length:17},(_,j)=>V(-9+j*1.13,2.4*sin(j*.16+.73*i)+.35*i-.8,.08*i+.79+cos(.17*j))));
   const g=group(planetSide);
   const radius=.034+i*.009;
   mesh(g,new T.TubeGeometry(route,128,radius,12,false),beam(0x000002));
   mesh(g,new T.TubeGeometry(route,128,radius+.013,12,false),glass(blue,.64,2.7));
   return g;
 });
 const trails=batches(planetSide,new T.BoxGeometry(.008,.008,1),beam(pearl,2.52,.78),470,(o,i)=>{
   const a=rand()*TAU,d=2.6+rand()*5.3;
   o.position.set(cos(a)*d,sin(a)*d,.7+rand()*2.93);
   o.scale.z=.3+rand()*4.3;
   return i%4?blue:amber;
 });
 ridge(ground,0x483449,2.87);
 haze(ground,0xeb85b5,.29,.31);
 star(ground,1.11,0xffb363,1.46,1.45,-9.73);
 const forest=[-1,1].map(side=>{
   const grove=group(ground);
   const bases=Array.from({length:343},()=>{
     const x=rand()*10,z=1.27-rand()*10;
     const h=.43+rand()**2*2.42;
     return [side*x,-2.42+h/2+.36*max(0,-z-6),z,h];
   });
   batches(grove,new T.CylinderGeometry(.026,.081,1,5),lit(0x462842),bases.length,(o,i)=>{
     const [x,y,z,h]=bases[i];
     o.position.set(x,y,z);o.scale.y=h;o.rotation.z=.12*sin(i);
   });
   batches(grove,new T.IcosahedronGeometry(1,1),lit(0xb790ea,0xdaa1f6,12,0x220c31),bases.length*4,(o,i)=>{
     const [x,y,z,h]=bases[i>>2];
     const a=1.57*i;
     o.position.set(x+.19*cos(a),y+h*.47+.13*sin(i*4.8),z+.17*sin(a));
     o.scale.set(.12+h*.077,.47+h*.16,.18+h*.07);
     o.rotation.z=.38*cos(a);
     return i%5?0x8e46c2:0xffabd9;
   });
   return {grove,side};
 });
 const light=add(ground,new T.PointLight(0xffc978,12,7),0,-.65,1);
 const soil=group(root,0,-10,0);
 const strata=batches(soil,new T.DodecahedronGeometry(1,0),lit(0x90705a,0xe1c197,10),490,(o,i)=>{
   const y=(i%21-10)*.41,x=(Math.floor(i/21)-11)*.61;
   o.position.set(x,y+.23*sin(.81*x+.28*y),-1.12-.3*rand());
   o.rotation.set(rand()*.17,.63*rand(),-.14+.17*sin(.78*x+.11*y));
   o.scale.set(.84+rand()*.37,.35+.32*rand(),.71+.22*rand());
   return i%21<12?0x907450:0xb89a77;
 });
 const arch=group(soil,.04,-.12,.21);
 const relief=new T.BoxGeometry(4.1,2.41,.62,65,38,2);
 const position=relief.attributes.position;
 for(let i=0;i<position.count;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
   position.setXYZ(i,x+sin(y*16.1)*.038,y+cos(x*5.31)*.062,
     z-.13*(x*x+y*y)*(.26+.64*rand())+.028*sin(11*y+2*x));
 }
 relief.computeVertexNormals();
 const face=mesh(arch,relief,lit(0x736359,0x988473,45));
 face.material.flatShading=true;
 const marks=batches(arch,new T.BoxGeometry(.013,.108,.018),beam(amber,1.72),232,(o,i)=>{
   const row=Math.floor(i/58),col=Math.floor(i%58/4);
   const x=col*.176-1.21+.043*(i%4);
   o.position.set(x,.51-row*.331+.032*sin(i),.339-.023*x*x);
   o.rotation.z=i%4===0?1.45:(rand()-.5)*.66;o.scale.y=.22+rand()*.93;
   if((col+row*13)%7===1)o.scale.setScalar(.03);
 });
 const scan=block(arch,[.017,1.68,.018],beam(teal,2.18,.74));
 const dust=cloud(soil,2670,()=>[rand()*11-5.5,rand()*7-3.5,rand()*3.4,rand()<.7?amber:pearl,.36+rand()**3*1.37],.36,.04);
 return {animate(p,alt){
   const fall=step(.67,.773,p),dive=step(.823,.931,p),read=step(.908,.993,p);
   sky.rotation.z=-.13*p;
   pilot.position.set(-3.44+4*p,.22+.36*p,2.17-.18*p);pilot.rotation.set(.22*p,-.56*p,.25);
   world.rotation.y=.38*p+step(.394,.594,p)*6.28;
   world.scale.setScalar(1+.24*step(.46,.67,p));
   planetSide.visible=fall<.99;planetSide.position.y=fall*10;
   const warp=pulse(p,.48,.068);
   trails.scale.z=.014+warp;trails.visible=warp>.011;
   chasms.forEach((g,i)=>{
     const f=step(.149+i*.047,.441+i*.018,p);
     g.scale.setScalar(.002+f*1.23);
     g.position.set(-7*(1-f),3.28*(1-f)-12*step(.447,.595,p),.14+f*.54);
     g.rotation.z=.54+i*.06;
   });
   ground.visible=fall>.003&&dive<.864;ground.position.y=-.1-(1-fall)*8+9*dive;
   const open=step(.731,.843,p);
   for(const {grove,side} of forest)grove.position.x=side*2.47*open;
   light.intensity=4+21*pulse(p,.783,.029);
   soil.visible=dive>.001;soil.position.y=-.11-(1-dive)*9;
   dust.rotation.y=.36*p;arch.rotation.y=.25-.42*read;
   marks.count=Math.floor(232*read);scan.visible=read>0&&read<1;
   scan.position.set(2.91*read-1.41,-.037,.45);
   return alt?{from:[4.27-2.91*dive,2.31-1.34*dive,7.68-1.73*dive],at:[.51,-.49*fall,0],roll:.21*(1-fall),fov:52}:
    {from:[-1.59+p*2.39,1.11-.84*p,9.5-3.69*fall-.86*dive],at:[.12,-.53*fall,0],roll:(1-fall)*.14,fov:43,offset:.08-.053*dive};
 }};
}

function end({root,sky,key}){
 const rand=rng(648);
 const cosmos=strands(root,41604);
 key.position.set(-2,4,-1);
 const points=Array.from({length:36},(_,i)=>{
    const r=1.88+rand()**.85*11,a=i*2.399;
    return [r*cos(a),(rand()-.5)*7,r*sin(a),.19+rand()*.92,rand()*1.37];
 });
 const groups=cloud(root,28700,i=>{
   const [x,y,z,r,tilt]=points[i%points.length];
   const distance=rand()**1.22*r;
   const theta=rand()*.53+distance*7+i%2*Math.PI;
   const u=distance*cos(theta),v=distance*sin(theta);
   return [x+u,y+v*.67+u*tilt*.46,z+v*.67,rand()<.42?amber:blue,.24+rand()**3*3.31];
 },.69,.096);
 const suns=points.slice(0,16).map(([x,y,z,r],i)=>halo(root,i%3?blue:amber,r*3.21,.55,x,y,z));
 const baseline=sky.children.map(o=>o.material.opacity);
 const field=group(root,0,-.38);
 const turf=lit(0x526c33,0xbd8235,9);turf.map=stone();
 block(field,[5.63,.14,4.34],turf,0,-.81);
 const furrows=batches(field,new T.ConeGeometry(.051,.063,4),lit(0xb7bf68,0xffcf71,18,0x18210c),12420,(o,i)=>{
   const x=rand()*5.46-2.73,z=rand()*4.19-2.1;
   const growth=.24+rand()*.69;
   o.position.set(x,-.672,z);
   o.scale.y=growth*7.46;o.rotation.z=.31*sin(x*7.+z*1.31);
   return x<-.41?0x91d279:x>.73&&z>.05?0xc3ab65:0xf3dd83;
 });
 for(let r=0;r<=8;r++)block(field,[5.51,.029,.055],lit(0x916c3a),0,-.531,r*.49-1.96);
 block(field,[.093,.042,4.25],beam(0x6fb6d5,.83),-.41,-.536,0);
 const house=group(field,.84,-.491,-.73);
 block(house,[1.17,.55,.78],lit(0xe6c993,0xc99c56,22,0x533b24),0,.24);
 for(const sign of [-1,1]){
   const pitch=block(house,[1.31,.085,.57],lit(0xad6639),0,.68,.221*sign);
   pitch.rotation.x=.66*sign;
   block(house,[.188,.21,.022],beam(0xffcb7e,2.65),.32*sign,.29,.402);
 }
 block(house,[.212,.417,.021],lit(0x461f0b),0,.179,.402);
 halo(house,amber,2.87,1.15,0,.29,.42);
 const gate=group(field,-1.76,.38,.53);gate.rotation.y=.56;
 for(const side of [-1,1]){
   block(gate,[.018,1.8,.027],beam(pearl,3),side*.397);
   block(gate,[.82,.016,.025],beam(pearl,3),0,side*.891);
 }
 const bands=Array.from({length:10},(_,i)=>{
   const r=orbit(field,1, i%3?teal:amber,.54);
   r.position.y=.39;return r;
 });
 const grains=cloud(field,5300,()=>{
   const x=rand()*5.56-2.78,z=rand()*4.19-2.1;
   return [x,rand()*3.5-.46,z,rand()>.31?amber:teal,.32+rand()**4*2.53];
 },.91,.054);
 const archive=group(root,-2.81,.06,-1.23);
 mesh(archive,new T.CylinderGeometry(.24,.23,.86,40),glass(blue,.78,2.81));
 for(const s of [-1,1]){
   pipe(archive,.233,.233,.063,lit(0x9c835e),0,.44*s);
   hoop(archive,.241,.011,beam(pearl,1.68),0,.36*s).rotation.x=1.57;
 }
 for(let k=0;k<5;k++)pipe(archive,.108,.108,.038,beam(amber,1.39),0,.083*k-.16);
 const stars=cloud(root,22000,()=>{
    const r=.16+rand()**1.12*6.2,a=TAU*(rand()*.11+rand()*.013+r*.157)+Math.floor(rand()*4)*1.571;
    const t=rand()>.36?blue:amber;
    return [r*cos(a),(.13+r*.042)*(rand()+rand()-1),r*sin(a),t,.31+rand()**3*2.89];
 },.87,.054);
 stars.rotation.x=.74;stars.rotation.z=.24;
 const sun=glint(root,0,0,0,amber,1.96);
 const seed=group(root);
 const dome=mesh(seed,new T.SphereGeometry(2.12,101,75),glass(0xb4dbff,.76,6.57));
 const water=mesh(seed,new T.SphereGeometry(2.063,76,62,0,TAU,1.09,2.05),glass(0x36ccbe,.21,2.21));
 const top=mesh(seed,new T.CircleGeometry(1.83,92),beam(0x70eed5,.47,.17),0,.95,0);top.rotation.x=-1.571;
 const tide=orbit(seed,1.831,0x96ffe9,.99);tide.position.y=.95;
 const shine=glint(seed,1.24,1.62,.63,0xffdc8b,.87);
 const moss=group(seed);
 const leaves=[];
 for(let i=0;i<86;i++){
   const radius=.86*sqrt(rand()),theta=rand()*TAU;
   const base=V(cos(theta)*radius,-1.93+radius*.19,sin(theta)*radius);
   const h=.35+rand()*2.17,lean=.17+rand()*.76;
   const geo=new T.PlaneGeometry(.15,1,2,18),pos=geo.attributes.position;
   const hue=rand()<.39?0xa9dd4a:0x279456;
   for(let k=0;k<pos.count;k++){
     const u=pos.getY(k)+.5;
     const x=pos.getX(k)*sin(u*3.14)+u*u*lean+.13*sin(5.1*u);
     pos.setXYZ(k,x,u*h,.07*sin(9*u)+.17*pos.getX(k));
   }
   geo.computeVertexNormals();
   const leaf=mesh(moss,geo,lit(hue,0xa8edbf,21,0x0c2316),...base.toArray());
   leaf.rotation.y=-theta;leaves.push(leaf);
 }
 const gravel=batches(seed,new T.DodecahedronGeometry(.089,0),lit(0x95a17c),725,(o,i)=>{
   const r=rand()**.5*1.23,a=rand()*TAU;
   o.position.set(r*cos(a),-sqrt(4.04-r*r)+.09+rand()*.23,r*sin(a));
   o.rotation.y=rand()*TAU;o.scale.setScalar(.58+rand()*.95);return rand()<.5?0x9d7654:0xbbc6ac;
 });
 const lights=cloud(seed,1680,()=>{
    const a=rand()*TAU,y=rand()*2.76-1.86,r=sqrt(4.11-y*y)*sqrt(rand());
    return [r*cos(a),y,r*sin(a),rand()>.3?teal:amber,.21+rand()**4*2];
 },.93,.051);
 const visitors=Array.from({length:3},(_,i)=>{
   const g=group(seed);
   const shell=lit(i===2?0xf2b359:0xe78039,0xffd284,58,0x79391c);
   for(let j=0;j<8;j++){
     const part=sphere(g,.036*(1-j*.057),shell,.113-j*.032,-.003*(j-2)**2,0);
     part.scale.x=1.28;
   }
   line(g,[[.12,.01,0],[.23,.051,0],[.31,.079,.06]],amber,.88);
   line(g,[[.12,.01,0],[.21,.042,.02],[.27,.07,-.03]],amber,.8);
   sphere(g,.013,beam(pearl,1.99),.129,.016,.027);return g;
 });
 return {animate(p,alt){
   const ret=step(.724,.829,p),reveal=step(.746,.943,p);
   const back=step(0,.216,p),grouping=step(.067,.17,p)*(1-step(.223,.341,p));
   const web=step(.149,.298,p)*(1-step(.347,.496,p));
   const home=step(.473,.566,p)*(1-ret);
   const dark=step(.282,.483,p);
   sky.children.forEach((o,i)=>o.material.opacity=baseline[i]*(1-.993*dark+.086*reveal));
   sky.rotation.y=.19*p;cosmos.rotation.y=.96*p;
   cosmos.scale.setScalar(.62+.42*(1-back));cosmos.position.z=-1.68-8.4*step(.26,.425,p);
   cosmos.visible=web>.001;cosmos.children[0].material.opacity=.89*web;
   cosmos.children[1].material.opacity=web;
   groups.visible=grouping>.008;groups.material.opacity=grouping*.83;
   groups.rotation.y=.23*p;groups.scale.setScalar(1-.74*step(.159,.345,p));
   suns.forEach((obj,i)=>{
     obj.material.opacity=(.42+.6*pulse(p,.3+.007*i,.014))*step(.103,.171,p)*(1-step(.294+.009*i,.317+.01*i,p));
     obj.position.copy(V(...points[i].slice(0,3))).applyAxisAngle(V(0,1,0),.23*p).multiplyScalar(groups.scale.x);
   });
   stars.rotation.y=p*.74;stars.scale.setScalar(1-.962*back);
   stars.material.opacity=.9*(1-step(.085,.259,p));
   sun.scale.setScalar(.74*(1-step(.07,.336,p)));
   field.visible=home>.001;field.rotation.y=-.86+.83*p;
   field.rotation.x=.26+.047*cos(p*8);
   field.scale.setScalar(.0002+home*1.17);
   gate.rotation.y=.32+p*.36;
   const message=step(.597,.652,p)*(1-step(.719,.778,p));
   bands.forEach((o,i)=>{
     const a=(p*3.86+i*.094)%1;
     o.scale.setScalar(.31+5.11*a);o.position.y=a*2.61-.26;
     o.material.opacity=message*(1-a*.44)*.68;
   });
   grains.material.opacity=.14+.62*step(.661,.791,p);grains.position.y=ret*2.47;
   seed.visible=reveal>.001;
   seed.scale.setScalar(.001+.999*reveal);seed.rotation.y=.58*p-.39;
   archive.visible=p>.79;archive.scale.setScalar(reveal*.88);archive.rotation.z=.26+p*1.67;
   archive.position.set(-2.39-.84*reveal,.71+.46*reveal,-1.76-.84*reveal);
   lights.rotation.y=-.43*p;lights.rotation.z=.12*sin(p*8);
   leaves.forEach((leaf,i)=>leaf.rotation.z=.087*sin(11*p+i*.47));
   visitors.forEach((g,i)=>{
      const a=p*(i+3.4)+2.15*i;
      g.position.set(cos(a)*1.17,.23-i*.33+.13*sin(5*a),sin(a)*1.06);
      g.rotation.y=-a-1.571;g.rotation.z=.29*cos(a*2);
   });
   return alt?{from:[3.21+home*1.24,2.3+home*1.91,5.32+home*1.5],at:[0,-.45,.24],roll:.1*p,fov:46}:
    {from:[.81-.92*p,2.06-1.95*reveal,10.16-p*3.51+.98*home],at:[.01,-.19*home,0],roll:.15*(1-home)*(1-reveal),fov:43,offset:.059};
 }};
}
export const collapse={fable,shelter,cleaner,foil,wake,layers,miss,end};
