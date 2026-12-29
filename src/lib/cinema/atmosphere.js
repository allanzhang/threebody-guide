import * as T from 'three';
import {mesh,group,block,pipe,hoop,halo,lit,plated,beam,batches,cloud,star,TAU,sin,cos,rng,amber,blue,pearl,step,color} from './props.js';
import {weather,pine} from './surfaces.js';
import {ridge,haze} from './landscape.js';

// The cloud layer is sampled along the viewing ray, never in screen coordinates.
export function atmosphere(root,light,horizon,zenith,gain=1){
 const uniforms={sky:{value:color(zenith)},low:{value:color(horizon)},air:{value:weather()},
   gain:{value:gain},time:{value:0},sun:{value:light.position}};
 const dome=mesh(root,new T.SphereGeometry(130,40,20),new T.ShaderMaterial({
   uniforms,side:T.BackSide,depthWrite:false,
   vertexShader:`varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
   fragmentShader:`varying vec3 ray;
    uniform sampler2D air;
    uniform vec3 sky,low,sun;
    uniform float time,gain;
    void main(){
      vec3 d=normalize(ray);
      float y=max(.0,d.y);
      vec2 uv=d.xz/(.12+y)*.095+vec2(time*.084,.3);
      vec3 a=texture2D(air,uv).rgb;
      vec3 b=texture2D(air,uv*3.1+.19*a.rg+time*.03).rgb;
      float dust=smoothstep(.16,.48,dot(vec3(a.r,b.g,a.b),vec3(.48,.32,.2)));
      float light=pow(max(0.,dot(normalize(sun),d)),8.);
      float mist=exp(-abs(d.y+.025)*6.);
      vec3 ambient=mix(sky,low,mist*(.47+light*.53));
      vec3 backlit=low*(light*(1.1+2.6*mist));
      vec3 cloud=mix(sky*.46+low*.035,low*1.3,light*(1.-dust));
      vec3 col=mix(ambient+backlit,cloud,dust*.85*exp(-y*1.6));
      gl_FragColor=vec4(gain*col,1.);
    }`
 }));
 dome.renderOrder=-10;
 return uniforms;
}

export function grove(parent,count,place,tone=0x233433){
 const rand=rng(8917);
 const trees=Array.from({length:count},(_,i)=>place(rand,i));
 const trunk=lit(0x332727,0x090812);
 batches(parent,new T.CylinderGeometry(.011,.027,1,5),trunk,count,(o,i)=>{
   const [x,y,z,h]=trees[i];o.position.set(x,y+h*.48,z);o.scale.setScalar(h);
 });
 // A single fir mesh carries staggered sprays. Instance entire trees to
 // keep the canopy dense without hundreds of individual draw calls.
 const vertices=[],hues=[],texcoords=[];
 for(let i=0;i<65;i++){
   const a=2.4*i+.18*rand(),u=i/65;
   const h=.19+.79*u,r=(.073+.17*(1-u))*(.34+.54*rand());
   const dx=cos(a)*r,dz=sin(a)*r;
   const value=.28+.37*u+.35*rand();
   for(let j=0;j<3;j++){
     const f=j/3,width=.42-.084*j;
     vertices.push(dx*f,h-.041*f,dz*f,
       dx*(f+.21)-dz*width,h-.069-.048*f,dz*(f+.21)+dx*width,
       dx*(f+.48),h-.103-.043*f,dz*(f+.48),
       dx*f,h-.041*f,dz*f,
       dx*(f+.48),h-.103-.043*f,dz*(f+.48),
       dx*(f+.19)+dz*width,h-.073-.052*f,dz*(f+.19)-dx*width);
     texcoords.push(0,.5,.46,0,1,.5,0,.5,1,.5,.46,1);
     for(const light of [.42,.83,1.23,.42,1.23,.87])hues.push(value*light,value*light,value*light);
   }
 }
 const branches=new T.BufferGeometry();
 branches.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 branches.setAttribute('color',new T.Float32BufferAttribute(hues,3));
 branches.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2));
 branches.computeVertexNormals();
 const needles=lit(tone,0x0a111b,14);needles.vertexColors=true;needles.map=pine();needles.alphaTest=.43;
 batches(parent,branches,needles,count,(o,i)=>{
   const [x,y,z,h]=trees[i];
   o.position.set(x,y,z);o.scale.setScalar(h);o.rotation.y=rand()*TAU;
   return color(0xffffff,.67+.61*rand());
 });
}

export function coast(parent,radio){
 const sun=star(parent,1.53,0xff7844,8,1.8,-24);
 const sky=atmosphere(parent,sun,0xf48252,0x1c314c);
 ridge(parent,0x94a1b5,2.42);
 const dish=radio(parent,0,-2.18,0,1.44);
 const base=plated(0x34333a),windows=beam(0xffb872,2.7);
 const mist=haze(parent,0xfca274,-.23,.19);
 for(const x of [-3.37,2.67]){
   block(parent,[1.7,.83,1.22],base,x,-1.97,-.76);
   block(parent,[1.86,.054,1.31],0xc4c9d2,x,-1.54,-.76);
   batches(parent,new T.BoxGeometry(.089,.097,.018),windows,16,(o,i)=>{
     o.position.set(x+((i%8)-3.5)*.2,-1.73-.21*Math.floor(i/8),-.144);
   });
 }
 for(const x of [-2.56,3.9]){
   const mast=group(parent,x,-2.36,-2.53);
   batches(mast,new T.BoxGeometry(.028,4.7,.028),base,4,(o,i)=>{o.position.set((i%2-.5)*.18,2.3,(i>>1)*.18)});
   batches(mast,new T.BoxGeometry(.016,.39,.016),base,30,(o,i)=>{
     o.position.set(0,.16+.31*Math.floor(i/2),0);o.rotation.z=i%2?.54:-.54;
   });
   halo(mast,0xff3514,.71,3,0,4.78);
 }
 grove(parent,330,(r,i)=>[(i%2?1:-1)*(3+r()*10),-2.37,-9+r()*12,.66+r()*2.43]);
 const rand=rng(61);
 const snow=cloud(parent,7200,()=>[rand()*21-10,rand()*11-4,rand()*13-8,pearl,rand()**3],.8,.047);
 const wave=batches(dish,new T.TorusGeometry(1,.004,5,100),beam(blue,1.32,.51),9,()=>{});
 const dummy=new T.Object3D();
 return (p,alt)=>{
   const back=p>.5,t=back?(1-p)/.06:p/.18;
   dish.rotation.set(-.41,.09,-.76-.21*t);
   wave.material.color.copy(color(back?amber:blue,1.78));
   for(let i=0;i<wave.count;i++){
     const s=(9*t+i)%9;
     dummy.rotation.x=TAU/4;dummy.position.y=1.53+s*.83;
     dummy.scale.setScalar(.07+s*.36);dummy.updateMatrix();wave.setMatrixAt(i,dummy.matrix);
   }
   wave.instanceMatrix.needsUpdate=true;wave.frustumCulled=false;
   sky.gain.value=back?.28:.88;sky.time.value=t;mist.visible=!back;sun.visible=!back;
   snow.position.set(t,-2*t,1);
   return {from:alt?[4.8,1.11,4.2]:[-2.5+2.34*t,-.66+.94*t,5.37+t*1.08],at:[.15,-.11,0],fov:48,offset:.04};
 };
}

// Nested brass axes open separately to expose the imperfect clockwork.
export function armillary(root){
 const frame=group(root,-1.46,-1.22,1.46),gold=lit(0xb97f46,0xffd8a1,38,0x28150a);
 pipe(frame,.18,.4,1.11,gold,0,-.54);
 pipe(frame,.46,.39,.12,gold,0,.05);
 const mount=group(frame,0,.81,0);
 const bands=Array.from({length:4},(_,i)=>{
   const r=.69-i*.113,band=hoop(mount,r,.022,gold);
   batches(band,new T.BoxGeometry(.015,.047,.021),gold,72,(o,k)=>{
     const a=k*TAU/72;o.position.set(-r*sin(a),r*cos(a),0);o.rotation.z=a;
     o.scale.y=k%6?1:2;
   });
   mesh(band,new T.SphereGeometry(.063,15,12),beam(i%2?amber:blue,1.6),0,r);
   return band;
 });
 mesh(mount,new T.SphereGeometry(.164,25,20),gold);
 return p=>{
   const open=step(.8,.97,p);
   bands.forEach((b,i)=>{b.rotation.set(i*.85+.4,p*(i%2?-4:3)+i,.81);
     b.position.x=open*(i-1.53)*.59});
   frame.position.x=-1.46+.57*open;
 };
}
