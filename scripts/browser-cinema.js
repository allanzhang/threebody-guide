async page => {
  // 默认使用浏览器 WebGL2。启动参数 --disable-webgl 时同样验证 25 幕的轻量投影。
  const base=await page.locator('#mast .brand').evaluate(a=>a.href);
  if(!/^http:\/\/(127\.0\.0\.1|localhost):/.test(base))throw Error('请打开本机预览站点');
  const errors=[],results=[];
  const fail=e=>errors.push(e.message);
  const response=r=>{if(r.status()>=400)errors.push(r.url())};
  page.on('pageerror',fail);page.on('response',response);
  page.setDefaultTimeout(30000);
  const check=(value,label)=>{if(!value)throw Error(label+' '+page.url());results.push(label)};
  const go=path=>page.goto(base+path,{waitUntil:'load'});
  const at=s=>page.locator(s),click=s=>at(s).click(),on=s=>at(s).waitFor({state:'visible'});
  try{
    // 延迟播放器脚本，验证读者能在播放器还未就绪时连续改选，并保留最后一次选择。
    await page.setViewportSize({width:390,height:844});
    let release;
    const delayed=new Promise(resolve=>{release=resolve});
    const player=/\/(?:scenes\.astro_astro_type_script[^/]*|theater)\.js(?:\?.*)?$/;
    const holdPlayer=async route=>{await delayed;await route.continue()};
    await page.route(player,holdPlayer);
    try{
      await page.goto(base+'scenes/?scene=end&t=983&angle=2',{waitUntil:'commit'});
      await click('#open-reel');
      await on('#reel-menu[open]');
      check(await at('[data-film][value=end]').getAttribute('aria-pressed')==='true'&&await at('#angle').isDisabled(),'慢网首次选幕能识别原场次');
      await click('[data-film][value=fleet]');
      await click('#open-reel');
      await click('[data-film][value=foil]');
      check(!await at('#reel-menu').isVisible()&&await at('[data-film][value=foil]').getAttribute('aria-pressed')==='true','加载期间第二次选择生效');
    }finally{
      release();
      try{await page.waitForLoadState('load')}
      finally{await page.unroute(player,holdPlayer)}
    }
    await on('#theater[data-film="foil"]');
    check(await at('#angle').isEnabled()&&await at('#angle').getAttribute('aria-pressed')==='false'&&await at('#scrub').inputValue()!=='983','启动后保持新场次并重置旧机位和进度');
    await page.setViewportSize({width:1120,height:762});
    await go('scenes/?scene=fleet&t=235');
    await on('#theater[data-film="fleet"]');
    const mode=await at('#theater').getAttribute('data-projection');
    check(mode==='3D'||mode==='diagram','场景初始化 '+mode);
    await click('#angle');await page.reload();await on('#theater[data-film="fleet"]');
    check(await at('#angle').getAttribute('aria-pressed')==='true'&&await at('#scrub').inputValue()==='235','深链接恢复第二机位与进度');
    if(mode==='3D'){
      const original=await at('#film-surface').evaluate(c=>c.width);
      await click('#ultra');
      await page.waitForFunction(w=>document.querySelector('#film-surface').width>w,original);
      check(await at('#ultra').getAttribute('aria-pressed')==='true','超清模式增加实际渲染像素');
      await click('#ultra');
    }else check(!await at('#ultra').isVisible(),'轻量投影隐藏超清');
    await click('#poster');await page.reload();await on('#theater.still');
    check(await at('#keyframe').evaluate(async img=>{await img.decode();return img.naturalWidth>=1600&&img.src.endsWith('/cinema/fleet.webp')}),'刷新恢复本幕宽幅剧照');
    check((await at('.brief:not([hidden]) p').innerText()).includes('3.5 米'),'静帧说明水滴的实际尺度');
    await click('#next-film');await on('#theater.still[data-film="battle"]');
    check(await at('#keyframe').evaluate(async img=>{await img.decode();return img.src.endsWith('/cinema/battle.webp')}),'剧照连续切幕');
    await go('scenes/?scene=fleet&t=235&angle=2&poster=1');await on('#theater.still');
    await click('#poster');await on('#theater:not(.still) #scrub');
    check(await at('#angle').getAttribute('aria-pressed')==='true'&&await at('#scrub').inputValue()==='235','返回场景保留机位和进度');
    await click('#full');await on('#full[aria-pressed="true"]');await click('#clean');
    check(!await at('#open-reel').isVisible()&&!await at('#run').isVisible(),'全屏纯净观影');
    await click('#restore');await click('#full');await on('#full[aria-pressed="false"]');
    await click('#optic');await page.keyboard.press('Space');
    await page.waitForFunction(()=>+document.getElementById('scrub').value>235);
    await page.keyboard.press('Space');
    check(await at('#run').getAttribute('aria-pressed')==='false','键盘播放暂停');
    const names=await page.locator('[data-frames]').evaluateAll(all=>all.map(n=>n.dataset.frames));
    check(new Set(names).size===25,'25 幕均有镜头索引');
    let count=0,events=0;
    for(let i=0;i<names.length;i++){
      await click('#open-reel');await click('[data-film="'+i+'"]');
      await page.waitForFunction(name=>new URLSearchParams(location.search).get('scene')===name&&document.getElementById('theater').dataset.film===name,names[i]);
      const row=await page.evaluate(async()=>{
        const frame=()=>new Promise(r=>requestAnimationFrame(r));
        const $=s=>document.querySelector(s);
        const stage=$('#theater'),surface=$('#film-surface'),seek=$('#scrub');
        const id=new URLSearchParams(location.search).get('scene');
        const cuts=[...document.querySelectorAll('[data-frames="'+id+'"] [data-cut]')];
        const captions=new Set(),views=new Set();
        for(const [i,b] of cuts.entries()){
          if(i===Math.floor(cuts.length/2))$('#angle').click();
          b.click();
          await frame();await frame();
          if(stage.dataset.film!==id||b.getAttribute('aria-current')!=='true')throw Error('镜头错位 '+id+' '+i);
          if(+seek.value!==Math.min(+b.dataset.cut+16,1000))throw Error('时间错位 '+id+' '+i);
          if(stage.dataset.projection==='3D'&&(surface.hidden||surface.dataset.shot!==id))throw Error('投影中断 '+id);
          if(stage.dataset.projection==='diagram'&&!surface.hidden)throw Error('降级叠画 '+id);
          captions.add($('.brief:not([hidden]) p').textContent);views.add($('#angle').getAttribute('aria-pressed'));
        }
        const part=document.querySelector('.film-notes article:not([hidden])'),clips=[...part.querySelectorAll('[data-clip]')];
        const brief=document.querySelector('.brief:not([hidden])');
        for(const link of clips){
          seek.value=link.dataset.entry;seek.dispatchEvent(new Event('input'));
          const {clip,title,chapter}=link.dataset;
          const episode=brief.querySelector('[data-episode]'),star=brief.querySelector('[data-location]');
          if(episode.hash!=='#'+clip||new URL(star.href).searchParams.get('event')!==clip)throw Error('返回事件错位 '+clip);
          if(part.querySelector('h2').textContent!==title||part.querySelector('[data-book-link]').search!=='?part='+chapter||link.getAttribute('aria-current')!=='step')throw Error('回读导读错位 '+clip);
        }
        seek.value=1000;seek.dispatchEvent(new Event('input'));
        await frame();await frame();
        return {id,events:clips.length,mode:stage.dataset.projection,filled:captions.size===cuts.length,n:cuts.length,
           end:$('#phase').textContent==='100%',dual:views.size===2,ready:$('#projecting').hidden};
      });
      check(row.n>=4&&row.filled&&row.mode===mode&&row.end&&row.dual&&row.ready,'完整分镜与双机位 '+row.id);
      count+=row.n;events+=row.events;
    }
    if(mode==='3D'){
      // Simulate one failed draw, leaving the context available for the next set.
      const fallback=await page.evaluate(async()=>{
        const canvas=document.querySelector('#film-surface'),gl=canvas.getContext('webgl2');
        const clear=gl.clear,stage=document.querySelector('#theater');
        try{
          gl.clear=()=>{throw Error('模拟单幕绘制失败')};
          document.querySelector('#angle').click();
          for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
          return stage.dataset.projection==='diagram'&&canvas.hidden;
        }finally{gl.clear=clear}
      });
      check(fallback,'单幕异常可切换至轻量星图');
      await click('#prev-film');await on('#theater[data-film="miss"][data-projection="3D"]');
      check(await at('#film-surface').isVisible()&&await at('#ultra').isVisible(),'下一幕恢复三维和超清');
      await click('#next-film');await on('#theater[data-film="end"][data-projection="3D"]');
    }
    check(events===85,'85 个事件回读位置');
    check(count===144,'逐一拖到 144 个镜头');
    await at('#scrub').evaluate(input=>{
      for(let i=0;i<=421;i++){input.value=i;input.dispatchEvent(new Event('input'))}
    });
    await page.waitForFunction(()=>new URLSearchParams(location.search).get('t')==='421');
    await page.reload();await on('#theater[data-film="end"]');
    check(await at('#scrub').inputValue()==='421','连续 422 次拖动后链接保留最后一帧');
    await page.setViewportSize({width:375,height:812});
    await go('scenes/?scene=wake&poster=1');await on('#theater.still');
    check(await at('#keyframe').evaluate(async im=>{
      await im.decode();
      const {width,height}=im.getBoundingClientRect();
      return width/height >= .6*im.naturalWidth/im.naturalHeight;
    }),'竖屏保留黑域边界与周围的星空');
    await go('scenes/');await on('#theater.still');
    await click('#run');await page.waitForFunction(()=>+document.querySelector('#scrub').value>0);
    check(!await at('#keyframe').isVisible()&&await at('#run').getAttribute('aria-pressed')==='true','竖屏从剧照进入播放');
    await on('#theater:not(.priming):not(.reveal)');
    check(await at('#theater').getAttribute('data-projection')===mode,'剧照退出后首帧已就绪');
    await go('scenes/?scene=forest&t=149');await on('[data-film="forest"]');
    await click('#silent-film');await click('#run');await at('#scrub').press('End');
    await page.reload();await on('[data-film="forest"]');
    check(!await at('#cue-sheet').isVisible()&&await at('#silent-film').getAttribute('aria-pressed')==='true','静默分支保留');
    await click('#call-film');await at('#scrub').press('End');
    check(await at('#cue-sheet').isVisible()&&!page.url().includes('quiet'),'广播分支恢复');
    await go('scenes/?scene=foil&t=292');await on('#theater[data-film="foil"]');
    await click('#sequence');await at('#scrub').press('End');await click('#run');
    await page.waitForFunction(()=>+document.getElementById('scrub').value>0);
    await click('#run');
    check(!await page.evaluate(()=>document.body.scrollWidth>innerWidth),'窄屏控制条不溢出');
    if(errors.length)throw Error(errors.join(', '));
    return results;
  }finally{page.off('pageerror',fail);page.off('response',response)}
}
