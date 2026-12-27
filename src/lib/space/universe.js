import { link } from './program.js';
import starsVertex from './stars.vert.glsl?raw';
import starsFragment from './stars.frag.glsl?raw';
import bodyVertex from './body.vert.glsl?raw';
import bodyFragment from './body.frag.glsl?raw';

const TAU=Math.PI*2;
function makeSky(count) {
  // 固定种子让视角复位后回到同一片星空。每个光点存 xyz、大小、线性色调和亮度。
  let state=575744;
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const normal=()=>Math.sqrt(-2*Math.log(1-rand()))*Math.cos(TAU*rand());
  const field=5200;
  const buffer=new Float32Array((field+count)*8);
  for (let i=0;i<field;i++) {
    const hot=rand();
    buffer.set([(rand()-.5)*12,(rand()-.5)*7,5.5*rand(),1.1+Math.pow(rand(),3)*3.7,
      .6+hot*.52,.8,1.12-hot*.43,.25+rand()*.85],i*8);
  }
  for(let i=0;i<count;i++) {
    const core=i<count*.24,cloud=i%9===0;
    const r=core?Math.pow(rand(),2.35)*.31:Math.pow(rand(),.83);
    const theta=core?rand()*TAU:Math.floor(rand()*4)*TAU/4+3.8*Math.log(r+.091)+normal()*(.088+.035/(r+.1));
    const width=core?.035:.034*(1.08-r);
    const x=r*Math.cos(theta)+width*normal(), y=r*Math.sin(theta)+width*normal();
    const z=(.015+(.032+(core?.029:0))*(1.-r))*normal();
    const warm=core||rand()<.24;
    const size=cloud?17+rand()*39:1.1+Math.pow(rand(),6)*4.2;
    const brightness=(cloud?.013+rand()*.017:.09+rand()*.56)*(1.-r*r)*(core?.46:1.);
    buffer.set([x,y,z,size,warm?1.18:.38,warm?.77:.71,warm?.47:1.22,brightness],(field+i)*8);
  }
  return {buffer,field};
}

// 从真实的三维点集投影旋臂与前景星。天体大小、排列及镜头推进采用艺术比例。
export function makeRenderer(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
  if (!gl) return null;
  const sky=link(gl,starsVertex,starsFragment);
  const bodies=link(gl,bodyVertex,bodyFragment);
  const count=matchMedia('(max-width:760px)').matches?49000:97000;
  const {buffer,field}=makeSky(count);
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  const vbo=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  gl.bufferData(gl.ARRAY_BUFFER,buffer,gl.STATIC_DRAW);
  for (let i=0;i<2;i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);
  }
  gl.bindVertexArray(null);
  gl.enable(gl.BLEND);
  gl.clearColor(.007,.017,.036,1);
  let aspect,compact,px;
  function resize() {
    const {width,height}=canvas.getBoundingClientRect();
    px=Math.min(devicePixelRatio||1,2,Math.sqrt(3200000/(width*height)));
    canvas.width=Math.max(1,Math.round(width*px));
    canvas.height=Math.max(1,Math.round(height*px));
    aspect=canvas.width/canvas.height;
    compact=width<=760;
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  resize();
  function paint({id,yaw,pitch,zoom,position,time,still}) {
    gl.clear(gl.COLOR_BUFFER_BIT);
    const t=still?0:time;
    const fly=position<1 && !still;
    const x=compact?.5:.695;
    const y=compact?.51:.538;
    const spread=compact?Math.min(aspect*.79,.9):Math.min(1,aspect*.62);
    const progress=fly?position:1;
    const movement=fly?Math.sin(Math.PI*progress):0;
    // 匀速航段压缩为短镜头。接近目的地时视直径增大，保留最小可见面积。
    const approach=1/(1+8*(1-progress)**1.5);
    const size=spread*zoom*approach;
    const a=yaw+.035*Math.sin(.12*t);
    gl.blendFunc(gl.ONE,gl.ONE);
    gl.useProgram(sky.prog);
    gl.bindVertexArray(vao);
    const u=sky.loc;
    gl.uniform4f(u.uView,aspect,2*x-1,2*y-1,px);
    gl.uniform4f(u.uTurn,a*.36,0,pitch,1);
    gl.uniform4f(u.uFlight,fly?progress*14:0,movement,1,0);
    gl.drawArrays(gl.POINTS,0,field);
    const milky=id==='milky-way', andromeda=id==='andromeda';
    const galaxy=milky||andromeda;
    const disc=galaxy?(milky?2.23:1.12)*size:2.75*zoom;
    const angle=galaxy?(milky?1.37:1.02):1.455;
    gl.uniform4f(u.uView,aspect,2*x-1,2*y-1+(galaxy?0:.15),px);
    gl.uniform4f(u.uTurn,.22+a+t*.002,angle+pitch,galaxy?.405:.59,disc);
    gl.uniform4f(u.uFlight,0,0,galaxy?Math.min(1,.34+approach):(compact?.135:.205),1);
    gl.drawArrays(gl.POINTS,field,count);
    gl.bindVertexArray(null);
    gl.useProgram(bodies.prog);
    const b=bodies.loc;
    gl.uniform1f(b.uAspect,aspect);
    function sphere(type,h,v,r,tint) {
      gl.blendFunc(gl.ONE,type===0?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform4f(b.uBox,x+h/aspect,y+v,r,type===0?7:1.25);
      gl.uniform4f(b.uSpin,yaw+t*.018,pitch,t,Math.min(.3,1/(r*canvas.height)));
      gl.uniform3fv(b.uTint,tint);
      gl.uniform1i(b.uType,type);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    }
    const blue=[.28,.61,1.12], orange=[1.28,.62,.19];
    if (id==='trisolaris') {
      const stars=[[-.215,.109,-.124,.055,[.48,.79,1.16]],[.24,.163,.081,.033,[1.65,.31,.09]],[.065,-.024,.018,.122,orange]];
      const ordered=stars.map(([h,v,z,r,c])=>{
        const vr=v*Math.cos(pitch)-z*Math.sin(pitch);
        const depth=v*Math.sin(pitch)+z*Math.cos(pitch);
        const z2=depth*Math.cos(a)-h*Math.sin(a);
        const f=size/(1+z2);
        return [(h*Math.cos(a)+depth*Math.sin(a))*f,vr*f,r*f,c,z2];
      }).sort((a,b)=>b[4]-a[4]);
      for(const [h,v,r,tint] of ordered) sphere(0,h,v,r,tint);
      if (progress>.64) sphere(3,.47*spread,-1.128-(1-progress)*1.42,.967,blue);
    } else if(id==='moon') sphere(1,0,.008,.223*size,[.58,.68,.81]);
    else if(id==='neptune') sphere(2,0,.007,.236*size,blue);
    else if(!galaxy) {
      const red=id==='proxima';
      sphere(0,0,.012,size*(red?.145:.19),red?[1.37,.24,.09]:orange);
    }
    if (progress<.23) sphere(3,-.49*spread,-.94-progress*1.88,.884,blue);
  }
  return {resize,paint};
}
