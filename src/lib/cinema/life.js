import * as T from 'three';
import {group,mesh,block,hoop,beam,lit,plated,batches,halo,cloud,sphere,glass,
        TAU,pearl,amber,teal,rng,step,sin,cos,sqrt,mix} from './props.js';
import {weather} from './surfaces.js';

export function surge(root){
 const g=group(root,-1,-1.27,-2.39);
 const rand=rng(5111);
 const geo=new T.PlaneGeometry(1,1,167,62),pos=geo.attributes.position;
 const colors=[];
 function breaker(x,t){
   const a=t*3.89,h=.49+1.81*Math.exp(-.26*(x+1.5)**2)+.4*sin(x*1.54)**2;
   return [x,(1-cos(a))*h*.69+.04*sin(17*x+7*t),-sin(a)*1.04+.39*cos(x*1.81)-2*(1-t)**4];
 }
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)*11,t=pos.getY(i)+.5;
   pos.setXYZ(i,...breaker(x,t));
   const foam=step(.58,.97,t+rand()*.057)*(rand()*.52+.38);
   colors.push(.014+.47*foam,.17+.57*foam,.23+.56*foam);
 }
 geo.computeVertexNormals();geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const surf=lit(0xffffff,0xf2f8ff,64,0x01202d);surf.vertexColors=true;
 surf.bumpMap=weather();surf.bumpScale=.063;
 mesh(g,geo,surf);
 const white=cloud(g,13280,()=>{
   const [x,y,z]=breaker(rand()*10-5,.56+rand()*.44);
   return [x,y+rand()**4*.58,z+.34*rand(),pearl,rand()**2*1.72];
 },.88,.064);
 const bow=cloud(root,3820,()=>{
   const u=rand(),r=.13+sqrt(u)*.42;
   return [1.08-u*2.84,rand()**4*.18,((rand()<.5?-1:1)*r)+rand()*.19,pearl,rand()**2];
 },.73,.043);
 return (p,boat)=>{
   const rise=step(.24,.51,p)*(1-step(.648,.883,p));
   g.scale.set(1,.07+rise,.96);g.position.x=-1.68+1.71*p;g.position.z=-3.56+p*2.16;
   white.position.y=.1*sin(92*p);white.position.z=.08*sin(p*43);
   bow.position.copy(boat.position);bow.position.y+=.052;
   bow.material.opacity=.56+.14*sin(p*43);
 };
}

export function gravityGarden(seed){
 const rand=rng(3676);
 // Independent spherical water masses drift inside the transparent enclosure.
 const bubbles=[[-.68,-.67,.08,1.08],[.81,.59,.12,.89],[-.61,1.14,-.23,.47],[.94,-.8,.06,.56]];
 const spheres=bubbles.map(([x,y,z,r])=>{
   const g=group(seed,x,y,z);
   const ball=mesh(g,new T.SphereGeometry(r,58,40),glass(0x4ceacb,.39,2.19));
   const skin=new T.ShaderMaterial({
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`varying vec3 N;varying vec3 eye;void main(){
       vec4 v=modelViewMatrix*vec4(position,1.);
       N=normalMatrix*normal;eye=-v.xyz;gl_Position=projectionMatrix*v;}`,
     fragmentShader:`varying vec3 N;varying vec3 eye;void main(){
       vec3 n=normalize(N);
       vec3 r=reflect(-normalize(eye),n);
       float gleam=pow(max(0.,dot(r,normalize(vec3(-.5,.6,-.12)))),39.);
       float arc=exp(-abs(r.y-.56-.14*sin(4.*r.x))*29.);
       float caustic=exp(-abs(r.y+.76-.13*sin(r.x*5.))*34.);
       vec3 c=vec3(.18,.63,.64)*(.083+.41*caustic*caustic)+vec3(.7,.92,1.)*(gleam+.27*arc);
       gl_FragColor=vec4(c,1.);}`
   });
   mesh(g,ball.geometry,skin);
   halo(g,teal,2*r,.21);
   return g;
 });
 const suspended=batches(seed,new T.IcosahedronGeometry(1,1),glass(0xa5f4e9,.59,1.4),132,(o,i)=>{
   const a=TAU*rand(),z=rand()-.5,r=.34+rand()*1.47;
   o.position.set(r*cos(a),r*sin(a),z);o.scale.setScalar(.007+.052*rand()**3);
 });
 const fish=group(seed);
 const shell=lit(0xff8324,0xffebbf,48,0x67200d);
 const body=sphere(fish,.134,shell);body.scale.set(1.86,.86,.54);
 const tail=group(fish,-.19,0,0);
 for(const sign of [-1,1]){
   const fin=mesh(tail,new T.ConeGeometry(.091,.21,8),shell,-.077,sign*.029);
   fin.rotation.z=-1.57+sign*.25;fin.scale.z=.18;
   sphere(fish,.019,beam(0x1a120d),.158,.024,sign*.053);
   sphere(fish,.006,beam(pearl,1.8),.159,.028,sign*.071);
 }
 batches(fish,new T.BoxGeometry(.013,.018,.001),beam(amber,1.04,.83),118,(o,i)=>{
   const a=rand()*TAU;
   o.position.set(.223*cos(a),.094*sin(a),rand()*.108-.062);
 });
 return p=>{
   const t=step(.834,.981,p);
   spheres.forEach((s,i)=>{
     const [x,y,z]=bubbles[i];
     s.position.set(x+.067*sin(23*p+i),y+.084*cos(32*p+2*i),z);
     s.scale.set(1+.037*sin(40*p+i),1-.034*sin(40*p+i),1);
   });
   suspended.rotation.y=1.2*p;
   fish.position.set(mix(-.86,.91,t),-.59+1.19*t+.33*sin(Math.PI*t),.61+.14*sin(28*p));
   fish.rotation.z=.37+.52*cos(t*Math.PI);fish.rotation.y=.2*sin(p*72);
   tail.rotation.y=.67*sin(141*p);
 };
}

export function chronometer(parent){
 const clock=group(parent,0,.06,3.34);
 const bronze=plated(0x4c6273);
 hoop(clock,2.18,.078,bronze);
 hoop(clock,2.06,.014,beam(0xa3d7ff,1,.77));
 batches(clock,new T.BoxGeometry(.012,.082,.013),beam(pearl,1.48,.69),120,(o,i)=>{
   const a=i*TAU/120;
   o.position.set(1.96*cos(a),1.96*sin(a),0);o.rotation.z=a-1.57;o.scale.y=i%10?1:2.17;
 });
 const hands=[.92,1.58].map(r=>{
   const g=group(clock);
   block(g,[.021,r,.01],beam(amber,1.36,.77),0,r*.5,.02);return g;
 });
 return p=>{
   clock.visible=p>.407&&p<.683;
   clock.scale.setScalar(1.18+.26*cos(p*21));
   hands[0].rotation.z=-p*7;hands[1].rotation.z=-p*84;
 };
}
