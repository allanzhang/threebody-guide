export function handheld({width,height,touch}){
 return Math.min(width,height)<=540 || (!!touch&&Math.min(width,height)<=900);
}

// Ignore single stalls (switching shots, shader compilation, resuming a tab).
// Keep a phone's last running tier while paused, but render the still at full detail.
export function resolution() {
  let previous, slow=0, fast=0, level=0, wasPlaying=false, recent=0;
  return (id, frame, limit) => {
    const {width,height,pixelRatio,dpr,running,dt,ultra}=frame;
    const small=handheld(frame), playing=running&&!ultra;
    if(previous!==id||!playing||!wasPlaying){
      slow=fast=recent=0;
      if(previous!==id||!small)level=0;
    }else{
      // Mobile GPUs can alternate a long frame with a short one.
      recent=recent*.72+.28*Math.min(.08,dt);
      slow=(small?recent>.032:dt>.042)?slow+1:Math.max(0,slow-2);
      fast=dt<.024?fast+1:0;
      if(slow>=(small?9:18)&&level<2){level++;slow=recent=0}
      if(fast>=120&&level>0){level--;fast=recent=0}
    }
    previous=id;wasPlaying=playing;
    const native=pixelRatio||dpr||1;
    const budgets=small?[1120000,720000,430000]:[3600000,2520000,1760000];
    const pixels=ultra?(small?3100000:8294400):playing?budgets[level]:small?2050000:5100000;
    const active=small?Math.min(native,[1.8,1.38,1.06][level]):Math.max(.92,Math.min(2,native)*[1,.86,.73][level]);
    const scale=ultra?Math.max(1.6,Math.min(3,native)):playing?active:Math.min(2.6,Math.max(1.25,native));
    const density=Math.min(scale,Math.sqrt(pixels/(width*height)),limit/Math.max(width,height));
    return [Math.max(1,Math.round(width*density)),Math.max(1,Math.round(height*density))];
  };
}
