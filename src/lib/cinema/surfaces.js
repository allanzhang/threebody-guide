import * as T from 'three';

export function rng(seed=32567){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function texture(paint,w=256,h=w){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');paint(ctx,w,h);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
}

// Maps are shared by all instances of a material, including after a cut.
function cached(paint,w,h=w,repeat=1){
 let map;
 return ()=>{
   if(!map){
     map=texture(paint,w,h);
     map.userData.reused=true;
     map.wrapS=map.wrapT=T.RepeatWrapping;
     map.repeat.setScalar(repeat);
     map.anisotropy=4;
   }
   return map;
 };
}

export const panels=cached((ctx,w,h)=>{
 const rand=rng(612);
 ctx.fillStyle='#3a4651';ctx.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=32){
   for(let x=0;x<w;){
     const size=Math.min(w-x,32*(1+Math.floor(rand()*4)));
     const v=175+Math.floor(79*rand());
     ctx.fillStyle='rgb('+v+','+v+','+v+')';ctx.fillRect(x+1,y+1,size-2,30);
     ctx.fillStyle='#fff9';ctx.fillRect(x+1,y+1,size-2,1);
     ctx.fillStyle='#24334488';ctx.fillRect(x+1,y+29,size-2,2);
     ctx.fillStyle='#293546';
     if(rand()<.35)for(let j=0;j<5;j++)ctx.fillRect(x+6,y+7+4*j,size*.38,2);
     if(rand()<.18){ctx.fillStyle='#f19a37';ctx.fillRect(x+size-11,y+2,5,26)}
     for(const p of [x+3,x+size-5])for(const q of [y+3,y+26]){
       ctx.fillStyle='#fff';ctx.fillRect(p,q,2,3);
       ctx.fillStyle='#434e59';ctx.fillRect(p,q,2,2);
     }
     x+=size;
   }
 }
 for(let i=0;i<8500;i++){
   ctx.fillStyle=rand()<.5?'#0c1f3214':'#fff2';
   ctx.fillRect(rand()*w,rand()*h,1+rand()*39,.52);
 }
},1024,512);

// Combine seeded grains at different spatial frequencies, wrapping both axes.
function noiseField(w,h,seed,persistence){
 const dest=new Float32Array(w*h),rand=rng(seed);
 for(let size=64,gain=1;size>=1;size/=2,gain*=persistence){
   const cols=w/size, rows=h/size;
   const grid=Float32Array.from({length:cols*rows},()=>rand()-.5);
   for(let y=0;y<h;y++){
     const a=Math.floor(y/size)*cols,b=(a+cols)%grid.length;
     const v=y%size/size;
     for(let x=0;x<w;x++){
       const i=Math.floor(x/size),j=(i+1)%cols,u=x%size/size;
       dest[y*w+x]+=gain*((1-v)*(grid[a+i]*(1-u)+grid[a+j]*u)+v*(grid[b+i]*(1-u)+grid[b+j]*u));
     }
   }
 }
 return dest;
}
export const stone=cached((ctx,w,h)=>{
 const f=noiseField(w,h,318,.82),pixels=ctx.createImageData(w,h);
 for(let i=0;i<f.length;i++){
   const grain=218+64*f[i]+37*(f[i]-f[(i+w)%f.length]);
   pixels.data.set([grain,grain,grain,255],i*4);
 }
 ctx.putImageData(pixels,0,0);
},512,512,9);

// Transparency fades out before the sphere's latitude boundaries. Dust lanes
// interrupt the central band instead of laying a uniform grey veil over space.
export const galaxy=cached((ctx,w,h)=>{
 const f=noiseField(w,h,501,.73),rand=rng(872);
 const pixels=ctx.createImageData(w,h),data=pixels.data;
 for(let i=0;i<f.length;i++){
   const x=i%w*2*Math.PI/w,y=2*Math.floor(i/w)/h-1;
   const n=f[i], center=y+.13*Math.sin(4*x)+n*.32;
   const core=.55+.45*Math.cos(3*x-.3);
   const lane=1-.95*Math.exp(-center*center*94);
   const density=lane*Math.exp(-12*y*y)*Math.max(0,.42+n)*(.24+1.46*core);
   data[i*4]=density*(123+50*core);
   data[i*4+1]=density*147;
   data[i*4+2]=density*(235-87*core);
   data[i*4+3]=255;
 }
 ctx.putImageData(pixels,0,0);
 for(let i=0;i<68000;i++){
   const x=w*rand(),y=h*(.5+.31*(rand()+rand()+rand()-1.5));
   ctx.fillStyle=rand()<.72?'#b2d4ff':'#ffd8a0';
   ctx.globalAlpha=.07+rand()**4*.73;
   const r=.18+rand()**5*.91;
   ctx.fillRect(x,y,r,r);
 }
},4096,384);

export const weather=cached((ctx,w,h)=>{
 const f=noiseField(w,h,197,.64),g=noiseField(w,h,604,.73);
 const pixels=ctx.createImageData(w,h);
 for(let i=0;i<f.length;i++)pixels.data.set([132+151*f[i],136+137*g[i],132+85*(f[i]-g[i]),255],i*4);
 ctx.putImageData(pixels,0,0);
},768,512);

export const pine=cached((ctx,w,h)=>{
 const rand=rng(673);
 ctx.strokeStyle='#fff';ctx.lineCap='round';
 function twig(x,y,u,v,width){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=width;ctx.stroke();
 }
 twig(0,h/2,w,h/2,8);
 for(let j=0;j<85;j++){
   const x=rand()*w,d=j%2?1:-1;
   const dx=rand()*52+24,dy=d*(.41+rand()*.59)*h*.46;
   twig(x,h/2,x+dx,h/2+dy,4);
   for(let i=0;i<29;i++){
     const u=i/29,sign=i%2?1:-1;
     twig(x+dx*u,h/2+dy*u,x+dx*u+sign*(5+rand()*11),h/2+dy*u+d*(6+rand()*12),1.82);
   }
 }
},256,128);

export const scrollMap=cached((ctx,w,h)=>{
 const rand=rng(6481);
 ctx.fillStyle='#f7e6c2';ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#b53c21';ctx.beginPath();ctx.arc(343,232,71,0,Math.PI*2);ctx.fill();
 for(let n=0;n<5;n++){
   ctx.fillStyle=['#c7ad88','#a08b6d','#887457','#51453b','#302f32'][n];
   for(let x=0;x<w;x++){
     const ridge=361+n*54-102*Math.abs(Math.sin(x*.011+n))-21*Math.sin(x*.043+n)+rand()*13;
     ctx.fillRect(x,ridge,1,589-ridge);
   }
 }
 ctx.fillStyle='#302f32';
 for(let j=0;j<4;j++){
   const y=324-j*47,s=68-j*9;
   ctx.fillRect(178-s*.52,y,s,51);ctx.beginPath();
   ctx.moveTo(178-s,y+8);ctx.lineTo(178,y-36);ctx.lineTo(178+s,y+8);ctx.fill();
 }
 for(let i=0;i<420;i++)ctx.fillRect(rand()*w,586+rand()*87,1+rand()*53,rand()*3);
 for(let i=0;i<37000;i++){
   ctx.fillStyle=rand()>.5?'#c7a76f2a':'#fdf7f22b';ctx.fillRect(rand()*w,rand()*h,rand()*13,.91);
 }
},512,704);

export const circuits=cached((ctx,w,h)=>{
 const rand=rng(7218);
 ctx.lineWidth=1.6;
 for(let i=0;i<132;i++){
   let x=8*Math.floor(rand()*w/8),y=8*Math.floor(rand()*h/8);
   const tracks=1+Math.floor(rand()*4);
   for(let j=0;j<tracks;j++){
     const u=x+j*5,v=y-j*5;
     ctx.strokeStyle=j?'#ffb655':'#fff4c2';
     ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+52,v);ctx.lineTo(u+80,v+28);
     ctx.lineTo(u+89,v+28);ctx.lineTo(u+89,v+83);ctx.stroke();
     ctx.beginPath();ctx.arc(u+89,v+83,2.9,0,Math.PI*2);ctx.stroke();
   }
 }
},1024,512);
