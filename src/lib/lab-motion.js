// 三段演示只在读者操作时播放。切幕、改参数或离开页面时停下。
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function player(button,render,labels,duration,steps=[1]){
  let position=0,frame=0;
  const label=()=>button.querySelector('span').textContent=frame?'暂停':position===0?labels[0]:position===1?labels[1]:'继续';
  function stop(){
    cancelAnimationFrame(frame);
    frame=0;
    label();
  }
  function seek(value,step){
    position=value;stop();render(value,step);
  }
  button.onclick=()=>{
    if(frame)return stop();
    if(reduce.matches)return seek(steps.find(p=>p>position)??steps[0]);
    if(position===1)position=0;
    const start=performance.now()-duration*position;
    function play(now){
      position=Math.max(0,Math.min(1,(now-start)/duration));
      render(position);
      if(position<1)frame=requestAnimationFrame(play);
      else stop();
    }
    play(start+duration*position);
    label();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  return {stop,seek,reset(){position=0;stop()}};
}

export function radio(){
  const line=document.querySelector('.echo-line'),nodes=[...line.querySelectorAll('button')];
  const beam=document.querySelector('.beam'),ray=$('signal-path'),dot=beam.querySelector('.packet'),ring=beam.querySelector('.ripple');
  const start=ray.getPointAtLength(0),end=ray.getPointAtLength(ray.getTotalLength());
  const angle=Math.atan2(end.y-start.y,end.x-start.x)*180/Math.PI;
  let stories,parts,index;
  const movie=player($('launch'),(progress,step)=>{
    const next=step??(progress===1?3:progress>=parts[2]?2:progress>=parts[1]?1:0);
    if(index!==next){
      index=next;
      $('echo-story').replaceChildren(stories[index][0],document.createElement('br'),stories[index][1]);
      nodes.forEach((btn,i)=>{
        btn.setAttribute('aria-pressed',String(i===index));
        btn.classList.toggle('passed',i<index);
      });
    }
    const t=index<3?(progress-parts[index])/(parts[index+1]-parts[index]):0;
    const outbound=index===0;
    const frac=outbound?t:index===1?1:index===2?1-t:0;
    line.style.setProperty('--progress',((index+t)/3)*100+'%');
    const x=start.x+(end.x-start.x)*frac,y=start.y+(end.y-start.y)*frac;
    dot.setAttribute('transform','translate('+x+' '+y+') rotate('+(outbound?angle:angle+180)+')');
    dot.setAttribute('opacity',!progress||index===1||index===3?'0':'1');
    dot.style.color=outbound?'#ffe3b2':'#adf2ff';
    const center=index===0||index===3?start:end;
    ring.setAttribute('cx',center.x);ring.setAttribute('cy',center.y);
    ring.setAttribute('r',progress?8+110*t:0);
    ring.setAttribute('opacity',index===3 ? .92 : 1-t);
  },['发射信号','再次发射'],7400);
  nodes.forEach((node,i)=>node.onclick=()=>movie.seek(parts[i],i));
  function set(dates){
    const [origin,arrived,reply,home]=dates;
    const distance=arrived-origin,wait=reply-arrived;
    // 给立即回信也留一个可点读的瞬间。画面按情节分段，真实年份取自光程。
    const travel=wait?Math.max(.23,distance/(2*distance+wait)):.415;
    parts=[0,travel,1-travel,1];
    const away=distance===4?'四':distance;
    stories=[
      [origin+' 年，从红岸向'+away+'光年外发出一束电波。', (wait?'如果对方等 '+wait+' 年再回答':'如果对方立刻回答')+'，哪一年能收到回信？'],
      [arrived+' 年，电波抵达了另一颗星。',wait?'对方要等 '+wait+' 年才会回答。':'那里有人听见了。他决定立刻回信。'],
      [reply+' 年，回信从远方启程。','还要再等 '+distance+' 年，地球才能听见。'],
      [home+' 年，红岸收到了回信。','去程 '+distance+' 年，'+(wait?'等候 '+wait+' 年，':'')+'回程 '+distance+' 年。一共 '+(home-origin)+' 年。']
    ];
    nodes.forEach((node,i)=>node.querySelector('b').textContent=dates[i]);
    movie.seek(0);
  }
  return {set,stop:movie.stop};
}

export function blackDomain(){
  const stage=document.querySelector('.domain-stage');
  const photon=stage.querySelector('.photon');
  // 图上标出的边界也是光点停下的位置，换图时只需在 SVG 上校准一次。
  const ray=stage.querySelector('.escape line'),edge=stage.querySelector('.barrier');
  const x=ray.x1.baseVal.value,y=ray.y1.baseVal.value;
  const dx=ray.x2.baseVal.value-x,dy=ray.y2.baseVal.value-y;
  const limit=(edge.cx.baseVal.value-x)/dx;
  let trapped,ready,verdict;
  const movie=player($('escape-test'),t=>{
    const location=trapped?Math.min(1,t*1.8)*limit:t;
    photon.setAttribute('transform','translate('+(x+dx*location)+' '+(y+dy*location)+')');
    photon.style.color=trapped&&t>.55?'#ff9c53':'#aeecff';
    stage.classList.toggle('stopped',trapped&&t>.55);
    if(t===0||t===1)$('domain-story').textContent=t?verdict:ready;
  },['试着逃离','再试一次'],2200);
  return {
    set({seconds,trapped:blocked},speed,escape){
      trapped=blocked;
      const comparison=speed===escape?'刚好等于':trapped?'低于':'高于';
      ready='把一束光送向黑域边缘。这里的光速'+comparison+'逃逸速度，光能出去吗？';
      verdict=trapped?'光没能越过边界。连光都逃不出去，里面的文明也就无法远航。':'光越过了边界。此处的光速高于逃逸速度，这片空间还没有封闭。';
      stage.querySelector('.daylight').textContent='光走过日地间距约需 '+(seconds/86400).toFixed(1)+' 天';
      stage.classList.toggle('sealed',trapped);
      movie.seek(0);
    },
    stop:movie.stop
  };
}

// 三维截面由一组经纬线和表面采样点绘出。每次重绘都使用截面真实半径。
export function sphere(update){
  const canvas=$('cross-section'),ctx=canvas.getContext('2d');
  const position=document.querySelector('.slice-stage input');
  let offset=0,size=0;
  const tau=Math.PI*2;
  function paint(){
    if(!canvas.clientWidth||!size||!ctx)return;
    const side=Math.min(1550,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)));
    if(canvas.width!==side)canvas.width=canvas.height=side;
    const k=side/600;
    ctx.setTransform(k,0,0,k,side/2,side/2);
    ctx.clearRect(-300,-300,600,600);
    const radius=2.44*Math.sqrt(Math.max(0,size*size-offset*offset));
    const circle=(r,stroke,width=1)=>{
      ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
    };
    ctx.rotate(-.32);
    circle(2.44*size,'#c5e9ff78');
    ctx.setLineDash([1,5]);circle(2.44*size+7,'#f4e4bdad',2);ctx.setLineDash([]);
    if(Math.abs(offset)>size)return;
    if(radius===0){circle(2,'#fffedb',4);return}
    const halo=ctx.createRadialGradient(0,0,0,0,0,radius*1.26);
    for(const [n,color] of [[0,'#287dd94d'],[.51,'#0e284dab'],[.71,'#3398e977'],[.79,'#bcf7ffb8'],[.8,'#64bfff58'],[1,'#61c0ff00']])halo.addColorStop(n,color);
    ctx.fillStyle=halo;ctx.fillRect(-300,-300,600,600);
    ctx.lineWidth=.76;
    for(let i=-14;i<=14;i++){
      const a=i*Math.PI/30,flat=Math.cos(a);
      ctx.beginPath();
      ctx.ellipse(0,radius*Math.sin(a)*.94,radius*flat,radius*flat*.34,0,0,tau);
      ctx.strokeStyle=i?'#9ce4ff65':'#fff0c5';ctx.stroke();
    }
    const spin=offset*.022;
    for(let i=0;i<2400;i++){
      const y=1-2*(i+.5)/2400;
      const r=Math.sqrt(1-y*y),az=i*2.399963+spin;
      const x=Math.cos(az)*r,z=Math.sin(az)*r;
      ctx.fillStyle=z>.35?'#ffefc9':z>0?'#e1f8ffad':'#95ceff59';
      const d=i%23===0?2.7:1.25;
      ctx.fillRect(radius*x,radius*(y*.94+z*.34),d,d);
    }
    ctx.beginPath();ctx.ellipse(0,0,radius,radius*.34,0,0,Math.PI);
    ctx.shadowBlur=8*k;ctx.shadowColor='#ffbc58';ctx.lineWidth=2;ctx.strokeStyle='#fff2cf';ctx.stroke();
    ctx.shadowBlur=0;
    circle(radius,'#caf2ff',1.4);
  }
  const movie=player($('pass'),t=>{position.value=Math.round(t*200-100);update()},['穿过四维球','再看一次'],7000,[.25,.5,.75,1]);
  const resize=new ResizeObserver(paint);resize.observe(canvas);
  return {set(a,b){
    offset=a;size=b;
    $('radius').textContent=Math.abs(a)>b?'没有相交':Math.abs(a)===b?'相切于一点':'截面半径 '+Math.sqrt(b*b-a*a).toFixed(2);
    paint();
  },reset:movie.reset,stop:movie.stop};
}
