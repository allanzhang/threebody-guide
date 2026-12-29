import * as T from 'three';
import {mesh,group,block,pipe,hoop,halo,lit,plated,beam,batches,cloud,star,TAU,sin,cos,rng,amber,blue,pearl,step,color} from './props.js';
import {weather,pine,bark} from './surfaces.js';
import {station} from './architecture.js';
import {outcrop,lowMist} from './woodland.js';
import {ridge,haze} from './landscape.js';

// The cloud layer is sampled along the viewing ray, never in screen coordinates.
export function atmosphere(root,light,horizon,zenith,gain=1){
 const uniforms={shade:{value:1},sky:{value:color(zenith)},low:{value:color(horizon)},air:{value:weather()},
   gain:{value:gain},time:{value:0},sun:{value:light.position}};
 const dome=mesh(root,new T.SphereGeometry(130,40,20),new T.ShaderMaterial({
   uniforms,side:T.BackSide,depthWrite:false,
   vertexShader:`varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
   fragmentShader:`varying vec3 ray;
    uniform sampler2D air;
    uniform vec3 sky,low,sun;
    uniform float time,gain,shade;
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
      vec3 col=mix(ambient+backlit*exp(-y*3.6*shade),cloud,dust*.88*exp(-y*1.6));
      float cloudLine=smoothstep(.12,.44,dot(a.grb,vec3(.32,.66,.16))+.24*b.g);
      vec3 cover=mix(sky*.18,sky*.55+low*.18*(1.-cloudLine),light);
      col=mix(col,cover,smoothstep(.035,.61,y)*cloudLine*.78*shade);
      gl_FragColor=vec4(gain*col,1.);
    }`
 }));
 dome.renderOrder=-10;
 return uniforms;
}

export function grove(parent,count,place,tone=0x233433){
 const rand=rng(8917);
 const trees=Array.from({length:count},(_,i)=>place(rand,i));
 const trunk=lit(0x49392c,0x090812);trunk.map=bark();
 batches(parent,new T.CylinderGeometry(.006,.024,1,5,1,true),trunk,count,(o,i)=>{
   const [x,y,z,h]=trees[i];o.position.set(x,y+h*.49,z);o.scale.setScalar(h);
 });
 // Classify once against the camera's path. No LOD pop on a reverse seek.
 const stands=[[],[],[]];
 for(const tree of trees){
   const [x,,z]=tree,d=Math.hypot(x,z-2);
   stands[d<6?0:d<11?1:2].push(tree);
 }
 const needles=lit(tone,0x18191c,14);needles.vertexColors=true;needles.map=pine();needles.alphaTest=.31;
 stands.forEach((stand,band)=>{
   if(!stand.length)return;
   const sprays=[98,55,26][band],vertices=[],hues=[],texcoords=[];
   for(let i=0;i<sprays;i++){
     const a=2.4*i+.42*rand(),u=i/sprays;
     const h=.14+.88*u,r=(.031+.21*(1-u)**.77)*(.62+.44*rand());
     const dx=cos(a)*r,dz=sin(a)*r,w=.33+.11*band;
     const shade=.27+.51*u+.43*rand(),drop=.034+r*(.18+.19*rand());
     const start=[0,h,0],tip=[dx,h-drop,dz];
     const left=[dx*.61-dz*w,h-drop*1.37,dz*.61+dx*w];
     const right=[dx*.61+dz*w,h-drop*1.16,dz*.61-dx*w];
     vertices.push(...start,...left,...tip,...start,...tip,...right);
     texcoords.push(0,.5,.56,0,1,.5,0,.5,1,.5,.56,1);
     for(const light of [.36,.81,1.55,.36,1.55,.97])hues.push(shade*light,shade*light,shade*light);
   }
   const branches=new T.BufferGeometry();
   branches.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   branches.setAttribute('color',new T.Float32BufferAttribute(hues,3));
   branches.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2));
   branches.computeVertexNormals();
   const crowns=batches(parent,branches,needles,stand.length,(o,i)=>{
     const [x,y,z,h]=stand[i];
     o.position.set(x,y,z);o.scale.setScalar(h);o.rotation.y=rand()*TAU;
     return color(0xffffff,.53+.88*rand());
   });
   crowns.userData.noShadow=band>0;
 });
}

export function coast(parent,radio){
 const sun=star(parent,1.37,0xff8035,1.85,2.45,-23);
 const sky=atmosphere(parent,sun,0xf48252,0x1c314c);
 ridge(parent,0x94a1b5,2.42);
 halo(sun,0xff8139,18,1.23,0,0,1.62,.119);
 halo(sun,0xffb967,5.6,3.1,0,0,1.48);
 sky.shade.value=1.21;
 const dish=radio(parent,0,-2.18,0,1.37);
 const base=plated(0x34333a);
 const mist=haze(parent,0xfca274,-.23,.19);
 station(parent);
 const veil=lowMist(parent,0xffb991,.35,-.72,-2);
 outcrop(parent,358,(r,i)=>{
   const x=(i%2?1:-1)*(1.98+r()*6),z=r()*9-4;
   return [x,-2.34,z,.053+r()**3*.38];
 },0x9eb3ca);
 for(const x of [-2.56,3.9]){
   const mast=group(parent,x,-2.36,-2.53);
   batches(mast,new T.BoxGeometry(.028,4.7,.028),base,4,(o,i)=>{o.position.set((i%2-.5)*.18,2.3,(i>>1)*.18)});
   batches(mast,new T.BoxGeometry(.016,.39,.016),base,30,(o,i)=>{
     o.position.set(0,.16+.31*Math.floor(i/2),0);o.rotation.z=i%2?.54:-.54;
   });
   for(const sign of [-1,1]){
     const wire=block(mast,[.009,4.64,.009],base,.81*sign,2.13,.32);
     wire.rotation.set(-.138,0,sign*.353);
   }
   halo(mast,0xff3514,.71,3,0,4.78);
 }
 grove(parent,330,(r,i)=>[(i%2?1:-1)*(3+r()*10),-2.37,-9+r()*12,.66+r()*2.43]);
 const rand=rng(61);
 const snow=cloud(parent,7200,()=>[rand()*21-10,rand()*11-4,rand()*13-8,pearl,rand()**3],.8,.047);
 const wave=batches(dish,new T.TorusGeometry(1,.004,5,100),beam(blue,1.32,.51),9,()=>{});
 const dummy=new T.Object3D();
 return (p,alt,aspect)=>{
   const back=p>.5,t=back?(1-p)/.06:p/.18;
   sun.position.x=aspect<.94?4.89:1.85;
   dish.rotation.set(.127,.02,-.716-.204*t);
   wave.material.color.copy(color(back?amber:blue,1.78));
   for(let i=0;i<wave.count;i++){
     const s=(9*t+i)%9;
     dummy.rotation.x=TAU/4;dummy.position.y=1.53+s*.83;
     dummy.scale.setScalar(.07+s*.36);dummy.updateMatrix();wave.setMatrixAt(i,dummy.matrix);
   }
   wave.instanceMatrix.needsUpdate=true;wave.frustumCulled=false;
   veil.material.uniforms.tint.value.copy(color(back?0x719ee3:0xffb991,back?.21:.35));
   sky.low.value.copy(color(back?0x7392ce:0xf48252));
   sky.gain.value=back?.28:.88;sky.time.value=t;mist.visible=!back;sun.visible=!back;
   snow.position.set(t,-2*t,1);
   return {from:alt?[4.8,1.11,4.2]:[-2.5+2.34*t,-.61+.94*t,5.81+t*1.08],at:[aspect<.94?.22:-.17,-.11,0],fov:aspect<.94?52:46,offset:.043};
 };
}

// Nested brass axes open separately to expose the imperfect clockwork.
export function armillary(root){
 const frame=group(root,-1.46,-1.22,1.46),gold=plated(0xb97f46,0xffd8a1,38,0x28150a);
 pipe(frame,.18,.4,1.11,gold,0,-.54);
 pipe(frame,.46,.39,.12,gold,0,.05);
 batches(frame,new T.TorusGeometry(1,.056,6,48),gold,9,(o,i)=>{
   const y=-1.02+.108*i;
   o.position.y=y;o.rotation.x=1.571;o.scale.setScalar(.181-.209*y);
 });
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
