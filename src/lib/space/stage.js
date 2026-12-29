// 使用和点云相同的偏航、俯仰、透视投影，让标记与物体同步移动。
export const tau=Math.PI*2;
export const ice='#78caff',gold='#ffb060';
export function stage(canvas,draw,wheel,manual=false){
 const c=canvas.getContext('2d'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let moved=false,width,height,dpr,yaw=0,pitch=0,drag,raf,last=0,time=0,running=false;
 const frame=(now)=>{
   raf=0;
   if(document.hidden)return;
   const dt=Math.min(.06,(now-last)/1000);last=now;
   if(!reduce.matches||running)time+=dt;
   c.clearRect(0,0,width,height);
   const unit=Math.min(width,height)*.415;
   const A=Math.cos(yaw),B=Math.sin(yaw),C=Math.cos(pitch),D=Math.sin(pitch);
   function project([x,y,z=0],s=1){
     const k=z*A-x*B, v=y*C-k*D, depth=k*C+y*D, r=unit*s/(1-.11*depth);
     return [width/2+(x*A+z*B)*r,height/2-v*r,depth];
   }
   function line(points,color,w=1){
     c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
     c.strokeStyle=color;c.lineWidth=w;c.stroke();
   }
   function star([x,y],r,hue=ice,a=1,core=true){
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.max(0,Math.min(1,a));
     const g=c.createRadialGradient(x,y,0,x,y,r);
     g.addColorStop(0,core?'#fff':hue);g.addColorStop(.09,hue+'db');g.addColorStop(.32,hue+'4a');g.addColorStop(1,hue+'00');
     c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
   }
   function ring(pos,r,hue,squash=1,angle=0){
     c.beginPath();c.ellipse(pos[0],pos[1],r,Math.max(.2,r*squash),angle,0,tau);c.strokeStyle=hue;c.lineWidth=1;c.stroke();
   }
   draw({width,height,dpr,pixelRatio:devicePixelRatio,running,unit,c,project,line,star,ring,time,dt,yaw,pitch,static:reduce.matches});
   if((!manual&&!reduce.matches)||running)request();
 };
 function request(){if(!raf)raf=requestAnimationFrame(frame)}
 function resize(){
   width=canvas.clientWidth;height=canvas.clientHeight;
   dpr=Math.min(devicePixelRatio,2,Math.sqrt(2000000/Math.max(1,width*height)));
   canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);c.scale(dpr,dpr);
   request();
 }
 function orient(x=0,y=0){yaw=x;pitch=Math.max(-1.5,Math.min(1.5,y));request()}
 const fingers=new Map();
 let span=0;
 const apart=()=>{
   const [[x,y],[u,v]]=[...fingers.values()];
   return Math.max(1,Math.hypot(x-u,y-v));
 };
 canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId);
   fingers.set(e.pointerId,[e.clientX,e.clientY]);
   if(fingers.size===1){moved=false;drag=[e.clientX,e.clientY,yaw,pitch]}
   else{moved=true;drag=null;span=apart()}
 };
 canvas.onpointermove=e=>{
   if(!fingers.has(e.pointerId))return;
   fingers.set(e.pointerId,[e.clientX,e.clientY]);
   if(fingers.size>1){
     const size=apart();
     if(wheel&&Math.abs(Math.log(size/span))>.24){wheel(size>span?1:-1);span=size}
     return;
   }
   if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>5)moved=true;
   if(drag)orient(drag[2]+(e.clientX-drag[0])*.007,drag[3]+(e.clientY-drag[1])*.007);
 };
 canvas.onlostpointercapture=e=>{
   fingers.delete(e.pointerId);drag=null;
   if(fingers.size===1)drag=[...[...fingers.values()][0],yaw,pitch];
   if(fingers.size>=2)span=apart();
 };
 canvas.onkeydown=e=>{
   if(e.key.startsWith('Arrow')){
     orient(yaw+(e.key==='ArrowRight'?.19:e.key==='ArrowLeft'?-.19:0),pitch+(e.key==='ArrowDown'?.15:e.key==='ArrowUp'?-.15:0));e.preventDefault();
   }
 };
 if(wheel){let at=-Infinity;canvas.addEventListener('wheel',e=>{
   if(e.ctrlKey||!e.deltaY)return;
   e.preventDefault();if(e.timeStamp-at>530){at=e.timeStamp;wheel(e.deltaY<0?1:-1)}
 },{passive:false})}
 document.addEventListener('visibilitychange',request);reduce.addEventListener('change',request);
 new ResizeObserver(resize).observe(canvas);resize();
 return {orient,request,moved:()=>moved,run(value){running=value;request()}};
}
