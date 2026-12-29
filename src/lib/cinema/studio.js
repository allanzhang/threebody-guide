import * as T from 'three';
import {V,add,sunscape,clamp,blue} from './props.js';
import {contact} from './contact.js';
import {conflict} from './conflict.js';
import {collapse} from './collapse.js';

import { optics } from './optics.js';
import { resolution,handheld } from './quality.mjs';

const makers={...contact,...conflict,...collapse};
function free(scene){
 const objects=new Set();
 scene.traverse(child=>{
   if(child.isLight&&child.shadow)objects.add(child.shadow);
   if(child.geometry&&!child.isSprite)objects.add(child.geometry);
   if(child.isInstancedMesh)objects.add(child);
   for(const material of (Array.isArray(child.material)?child.material:[child.material])){
     if(!material)continue;
     objects.add(material);
     if(material.map&&!material.map.userData.reused)objects.add(material.map);
   }
 });
 objects.forEach(item=>item.dispose());scene.clear();
}
// 每一幕独立构建场景。输入进度直接求位置，不依赖上帧状态，可向后拖动，也可确定性重放。
export function director(canvas){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
 if(!gl)throw Error('no WebGL2');
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false,alpha:false});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 const camera=new T.PerspectiveCamera(43,1,.034,230);
 const finish=optics(renderer), size=resolution();
 const limit=Math.min(renderer.capabilities.maxTextureSize,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
 let shot,scene,act,sky,source,key,globes=[];
 let width=0,height=0,lightPass=false;
 let failed=false;
 renderer.debug.onShaderError=(gl,program,vs,fs)=>{
   failed=true;console.warn('3D',gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs));
 };
 const pick=(id,small)=>{
   if(id===shot)return;
   if(!makers[id])throw Error('missing scene '+id);
   if(scene){source?.dispose?.();free(scene);source=null;act=null}
   failed=false;
   shot=id;scene=new T.Scene();scene.background=new T.Color(0x01030a);
   key=add(scene,new T.DirectionalLight(0xffe5c6,3.25),-3,6,1);
   add(scene,new T.DirectionalLight(0x91c4ff,1.56),5,2,-3);
   add(scene,new T.HemisphereLight(0xbad9ff,0x352333,.52));
   const cool=['forest','four','wake','miss','end','layers','sophon','cleaner'].includes(id);
   const landscape=['echo','suns','cycles','computer','canal','forest','city','grave','handover','fable','miss','end'].includes(id);
   sky=sunscape(scene,cool?blue:0xa8c5f1,id,small&&landscape?6800:12500);
   source=makers[id]({root:scene,key,sky,small});
   act=source.animate;
   // Only finite, ground-level sets have a shared shadow volume. Planets
   // integrate their own lighting, and do not enter this extra render pass.
   const extent={echo:6,suns:8,cycles:8,computer:10,forest:7,grave:6,handover:4,fable:5,miss:7,end:4}[id];
   if(extent){
     key.castShadow=true;
     const shadow=key.shadow;
     Object.assign(shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:.08,far:54});
     shadow.camera.updateProjectionMatrix();
     shadow.mapSize.setScalar(small?768:1024);shadow.normalBias=.0024*extent;shadow.bias=-.00036;shadow.radius=1.36;
     scene.traverse(o=>{
       if(!o.isMesh||!o.material?.isMeshPhongMaterial||o.material.transparent)return;
       o.receiveShadow=true;
       o.castShadow=!o.userData.ceiling&&!o.userData.noShadow&&!(small&&o.isInstancedMesh&&o.count>480)&&(o.geometry.type!=='PlaneGeometry'||o.geometry.attributes.position.count<2500);
     });
   }
   globes=[];
   scene.traverse(n=>{if(n.userData.uniforms?.moment)globes.push(n.userData.uniforms.moment)});
   canvas.dataset.shot=id;
 };
 return {
   render(id,p,alt,frame){
     const {width:w,height:h,yaw,pitch}=frame;
     if(!w||!h)return;
     const profile={...frame,touch:navigator.maxTouchPoints>0};
     const small=handheld(profile);
     const [W,H]=size(id,profile,limit);
     const compactPass=small&&!frame.ultra;
     if(width!==W||height!==H||lightPass!==compactPass){
       width=W;height=H;lightPass=compactPass;
       renderer.setSize(W,H,false);finish.resize(W,H,compactPass);
     }
     pick(id,small);
     const time=clamp(p);
     globes.forEach(slot=>slot.value=time);
     const {at=[0,0,0],from=[0,1,9],fov=42,roll=0,zoom=1,offset=.09}=act(time,alt,w/h,frame.silent);
     if(key.castShadow)key.position.setLength(24);
     const target=V(...at);
     const arm=V(...from).sub(target);
     const spherical=new T.Spherical().setFromVector3(arm);
     spherical.theta+=yaw;spherical.phi=Math.max(.06,Math.min(Math.PI-.06,spherical.phi-pitch));
     const compact=w/h<1.01;
     const adjust=compact?Math.min(1.85,1.065*Math.pow(h/w,.66)):1;
     // A slight curved dolly for the orbital cameras. Ground-level sets use
     // their own tracks so the lens cannot move through a foreground object.
     if(!['echo','suns','cycles','computer','canal','fable','grave','handover','end'].includes(id)){
       spherical.theta+=.056*Math.sin(time*5.2);
       spherical.phi+=.022*Math.sin(time*7.3);
       spherical.radius*=1-.055*Math.sin(time*Math.PI);
     }
     spherical.radius*=adjust/zoom;
     camera.position.copy(target).add(V().setFromSpherical(spherical));
     if(['suns','cycles','computer','canal','fable'].includes(id)){
       camera.position.y=Math.max(id==='computer'?.31:.16,camera.position.y);
     }
     camera.up.set(0,1,0);camera.lookAt(target);camera.rotateZ(roll);
     camera.fov=fov;
     camera.setViewOffset(W,H,-W*(frame.clean||compact?0:offset),H*(frame.clean?0:compact?.111:.044),W,H);
     camera.updateProjectionMatrix();
     source.prepare?.(renderer,scene,time);
     sky.position.copy(camera.position);
     finish.render(scene,camera);
     if(failed)throw Error('scene shader failed');
   },
   release(){source?.dispose?.();if(scene)free(scene);finish.release();renderer.dispose()}
 };
}
