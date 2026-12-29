import * as T from 'three';
import {V,add,group,mesh,block,pipe,hoop,beam,lit,plated,batches,halo,glint,blue,amber,pearl,TAU,sin,cos,rng,step,pulse,clamp} from './props.js';

function cylinder(parent,r1,r2,length,m,x,y=0,z=0,sides=16){
 const tube=mesh(parent,new T.CylinderGeometry(r1,r2,length,sides),m,x,y,z);
 tube.rotation.z=-Math.PI/2;return tube;
}
// 艇首沿 X 轴。外侧分段装甲和内部骨架可以独立观察。
export function cruiser(root){
 const rand=rng(4508);
 const hull=group(root),outer=group(hull),inside=group(hull),engines=group(hull);
 const steel=plated(0x607487,0xe1dcce,33),panels=plated(0xb2c5d3,0xd4e6f0,54);
 const seam=lit(0x212633,0xffbf7c,32),copper=lit(0xc3834a,0xffe0a8,51);
 const cerulean=beam(0x75cdf9,2.12),light=beam(0xffc679,2.43);
 // 不同口径的舱段、隔热环、观察窗与散热片。
 cylinder(outer,.076,.217,.87,panels,1.731);
 cylinder(outer,.024,.081,.44,steel,2.36);
 cylinder(outer,.23,.29,.91,steel,.88);
 cylinder(outer,.31,.369,1.96,seam,-.54);
 cylinder(outer,.425,.43,.34,steel,-1.672);
 const girders=batches(outer,new T.BoxGeometry(),panels,16*28,(o,i)=>{
   const j=i%28,a=Math.floor(i/28)*TAU/16,x=j*.104-1.43,r=.36-.039*(x+1.43)-.011*rand();
   o.position.set(x,r*cos(a),r*sin(a));
   o.rotation.x=a;o.scale.set(.099,.028+rand()*.042,.33*r);
   return j%10===2?0xcc8343:i%3?0x96a4bc:0x5b7381;
 });
 batches(outer,new T.BoxGeometry(.031,.027,.81),seam,37,(o,i)=>{
   o.position.set(-1.58+.057*i,.08+.08*sin(.17*i),0);
 });
 batches(outer,new T.BoxGeometry(.022,.023,.865),light,74,(o,i)=>{
   o.position.set(-1.55+.057*(i%37),.086+.069*(i%2),0);
   return i%6?pearl:amber;
 });
 const ringProfile=new T.TorusGeometry(.37,.019,6,42);
 batches(outer,ringProfile,copper,13,(o,i)=>{
   o.position.set(-1.62+i*.229,0,0);
   o.rotation.y=1.571;o.scale.setScalar(1.08-i*.023);
 });
 for(const side of [-1,1]){
   block(outer,[2.1,.085,.079],panels,-.24,-.129,.39*side);
   block(outer,[1.61,.064,.05],steel,-.67,-.061,.398*side);
   block(outer,[.91,.02,.019],cerulean,-.79,-.135,.434*side);
   block(outer,[1.47,.027,.13],steel,-.21,.34*side,0);
   block(outer,[.55,.14,.136],panels,1.12,.225*side,0);
   cylinder(outer,.012,.034,.87,steel,1.72,.216*side);
   cylinder(outer,.017,.017,.42,cerulean,1.57,.216*side);
 }
 const bridge=group(outer,.13,.332,0);
 block(bridge,[.55,.14,.382],steel);
 block(bridge,[.39,.032,.423],light,0,.057);
 block(bridge,[.436,.049,.439],panels,0,.095);
 block(bridge,[.298,.06,.19],steel,-.07,.142);
 for(let i=0;i<6;i++)pipe(bridge,.004,.014,.19+.17*rand(),panels,-.18+.055*i,.181,.032*(i%2));
 for(let j=0;j<6;j++){
   const a=j*TAU/6,y=.297*cos(a),z=.297*sin(a);
   cylinder(engines,.138,.152,.64,steel,-1.876,y,z);
   cylinder(engines,.141,.164,.12,seam,-2.17,y,z);
   cylinder(engines,.132,.131,.035,cerulean,-2.239,y,z);
   cylinder(engines,.102,.039,.44,beam(blue,1.98,.47),-2.42,y,z);
   halo(engines,blue,1.78,1.83,-2.3,y,z);
 }
 cylinder(inside,.086,.086,3.52,copper,.14);
 batches(inside,new T.BoxGeometry(.166,.143,.208),lit(0xcaaa77,0xd5cdb2,24,0x231609),96,(o,i)=>{
   const a=i%6*TAU/6;
   o.position.set(-1.42+Math.floor(i/6)*.176,.148*cos(a),.148*sin(a));o.rotation.x=a;
   return i%9>3?0xe79d56:0x77c0cc;
 });
 batches(inside,new T.BoxGeometry(.026,.56,.44),light,16,(o,i)=>{
   o.position.x=-1.501+i*.176;
 });
 const echo=mesh(hull,new T.CylinderGeometry(.21,.42,3.59,8,13,true),beam(blue,1.1,.21));
 echo.material.wireframe=true;echo.rotation.z=-1.571;echo.visible=false;
 const section=value=>{
    echo.visible=value>.012;outer.visible=value<.98;
    outer.traverse(o=>{
      if(!o.material)return;
      o.material.transparent=value>0;o.material.opacity=1-value*.89;o.material.depthWrite=value<.37;
    });
 };
 return {hull,inside,outer,engines,section};
}

// 将同一个三维场景从水滴处渲染到六张纹理。定格在检视段的一次取景，不对整个舰阵每帧重画六次。
export function probeReflection(probe,group,sky){
 const cube=new T.WebGLCubeRenderTarget(512,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const reflection=new T.CubeCamera(.009,165,cube);
 let saved=false;
 probe.material.uniforms.reflector.value=cube.texture;
 return {
   prepare(renderer,scene,time){
     if(saved||time<.081||time>.361||time>=.248&&time<.341)return;
     reflection.position.copy(probe.position);sky.position.copy(reflection.position);
     const hidden=group.map(o=>o.visible);
     group.forEach(o=>o.visible=false);
     try{reflection.update(renderer,scene);saved=true}
     finally{group.forEach((o,i)=>o.visible=hidden[i])}
   },
   dispose(){cube.dispose()}
 };
}

export function microLens(root){
 const rand=rng(7673);
 const g=group(root,0,31,0);
 const border=group(g);
 const base=lit(0x405973,0xcbdbed,58);
 const left=mesh(g,new T.PlaneGeometry(3.37,4,80,55),base,-1.69);
 const pos=left.geometry.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i);
   pos.setZ(i,.132*sin(6.14*x+1.08*y)+.123*sin(4.9*y)+.063*sin(x*31+cos(y*8))+.21*rand());
 }
 left.geometry.computeVertexNormals();base.flatShading=true;
 const right=mesh(g,new T.PlaneGeometry(3.37,4),new T.ShaderMaterial({
   uniforms:{pan:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 v;uniform float pan;
   void main(){float t=(v.x*.63+v.y*.57-.35-pan*.12);
     vec3 metal=mix(vec3(.015,.035,.07),vec3(.53,.79,1.),smoothstep(.045,.092,t));
     metal=mix(metal,vec3(.025,.09,.16),smoothstep(.08,.46,t));
     metal+=vec3(1.)*exp(-abs(t-.087)*78.);
     gl_FragColor=vec4(metal,1.);
   }`
 }),1.69);
 block(border,[.013,3.97,.025],beam(blue,1.42),0,0,.51);
 const ring=hoop(border,1.57,.006,beam(pearl,2.03,.97),0,0,.53);
 batches(border,new T.BoxGeometry(.009,.045,.02),beam(amber,1.37),108,(o,i)=>{
   const a=TAU*i/108;
   o.position.set(1.47*cos(a),1.47*sin(a),.54);o.rotation.z=a+1.57;o.scale.y=i%9===0?4:1;
 });
 const focus=glint(border,.057,1.56,.56,pearl,.27);
 return {at(p){
   const k=clamp((p-.248)/.093);
   g.visible=p>=.248&&p<.341;
   right.material.uniforms.pan.value=k;
   border.rotation.z=k*.42;ring.scale.setScalar(1-.395*k);
   return {from:[.078,31,5.14-.76*k],at:[.007,31,0],fov:44,offset:0};
 }};
}
