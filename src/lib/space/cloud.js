import { makeModel } from './models.mjs';
import { link } from './program.js';
import vertex from './cloud.vert.glsl?raw';
import fragment from './cloud.frag.glsl?raw';

// 旧浏览器使用相同坐标投影到二维画布。只在发生交互和尺寸变化时重绘。
function software(canvas) {
  const ctx=canvas.getContext('2d');
  if (!ctx) return null;
  let model, points, previous;
  const recent=new Map();
  return {
    accelerated:false,
    paint({id,yaw,pitch,opacity,scale,overlay=false}) {
      if (model!==id) {
        model=id;
        if(!recent.has(id)){
          if(recent.size>=3)recent.delete(recent.keys().next().value);
          recent.set(id,makeModel(id,15000));
        }
        points=recent.get(id);
      }
      const {width:w,height:h}=canvas;
      const signature=[id,w,h,yaw,pitch,opacity,scale].join(':');
      if(previous===signature&&!overlay)return;
      previous=signature;
      if(!overlay)ctx.clearRect(0,0,w,h);
      const r=Math.min(w,h)*.412*scale;
      const a=Math.cos(yaw), b=Math.sin(yaw), c=Math.cos(pitch), d=Math.sin(pitch);
      const px=Math.max(1,Math.min(w,h)/320);
      ctx.globalCompositeOperation='lighter';
      for (let i=0;i<points.length;i+=8) {
        const x=points[i], y=points[i+1], z=points[i+2];
        const depth=z*a-x*b;
        const near=y*d+depth*c;
        const s=r/(1-near*.11);
        const u=w/2+(x*a+z*b)*s;
        const v=h/2-(y*c-depth*d)*s;
        const size=points[i+3]*px*.68;
        ctx.fillStyle='rgb('+Math.round(255*points[i+4])+','+Math.round(255*points[i+5])+','+Math.round(255*points[i+6])+')';
        ctx.globalAlpha=Math.min(1,points[i+7]*opacity*(near<0?(id==='earth'?.04:.32):1.2));
        ctx.fillRect(u-size/2,v-size/2,size,size);
      }
    }
  };
}

export function cloudRenderer(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});
  if (!gl) return software(canvas);
  const {prog,loc}=link(gl,vertex,fragment);
  const count=matchMedia('(max-width:760px)').matches?45000:97000;
  for(let i=0;i<2;i++) gl.enableVertexAttribArray(i);
  gl.useProgram(prog);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE);
  gl.clearColor(0,0,0,0);
  const recent = new Map();
  let model;
  function paint({id,yaw,pitch,opacity,scale,time,dpr,overlay=false}) {
    if(model!==id) {
      // 在两层星云间连续穿行时复用显存。驱逐旧层也要释放对应的 GL 缓冲区。
      if(!recent.has(id)) {
        if(recent.size>=3){
          const key=recent.keys().next().value;
          gl.deleteBuffer(recent.get(key));
          recent.delete(key);
        }
        const buffer=gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.bufferData(gl.ARRAY_BUFFER,makeModel(id,count),gl.STATIC_DRAW);
        recent.set(id,buffer);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,recent.get(id));
      for(let i=0;i<2;i++) gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);
      model=id;
    }
    const {width:w,height:h}=canvas;
    const edge=Math.min(w,h);
    const extent=.83*edge*scale;
    const px=Math.max(.92*dpr,edge/560)*Math.sqrt(97000/count);
    gl.viewport(0,0,w,h);
    if(!overlay)gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(loc.uAngle,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch));
    gl.uniform4f(loc.uStage,extent/w,extent/h,px*Math.min(1.5,Math.sqrt(scale)),
      opacity*Math.min(1.9,edge/(520*px)*Math.sqrt(97000/count))*Math.min(1,scale*1.7));
    gl.uniform2f(loc.uTime,time,id==='earth'?1:0);
    gl.drawArrays(gl.POINTS,0,count);
  }
  return { paint, accelerated:true };
}
