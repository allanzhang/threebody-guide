async page=>{
 const base=await page.locator('#mast .brand').evaluate(n=>n.href);
 if(!base.startsWith('http://127.0.0.1:')&&!base.startsWith('http://localhost:')) throw Error('请使用本机的构建预览');
 const urls=await page.evaluate(async base=>{const xml=await (await fetch(base+'sitemap.xml')).text(); return Array.from(new DOMParser().parseFromString(xml,'application/xml').querySelectorAll('loc'),n=>new URL(new URL(n.textContent).pathname,base).href)},base);
 if(!urls.length||urls.some(url=>!url.startsWith(base)))throw Error('须使用本机站点');
 const errors=[];
 const onerror=e=>errors.push(e.message);
 const onbad=r=>{if(r.status()>=400) errors.push([r.url(),r.status()])};
 page.on('pageerror',onerror);page.on('response',onbad);
 const sizes=[[320,600],[390,844],[768,1024],[925,750],[1121,800],[1440,900],[1920,1080]];
 let reads=0;
 await page.emulateMedia({reducedMotion:'reduce'});
 try{
 for(const url of urls) {
  await page.goto(url,{waitUntil:"load"});
  const path=url.substring(base.length);
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(x=>x.src).map(img=>{img.loading='eager';return img.decode().catch(()=>{})}))});
  const primary=path.split('/').length<3||/ye-wenjie|ge-zhe|yamamoto-keiko|quantum-entanglement|three-body-problem|sophon-project|after-desertion|the-handover|the-calendar|voyage|books\//.test(path);
  const select=primary?sizes:sizes.filter((_,i)=>i===0||i===5);
  for(const [width,height] of select){
    await page.setViewportSize({width,height});reads++;
    const issues=await page.evaluate(()=>{
      const list=[];
      if(document.documentElement.scrollWidth>innerWidth+1)list.push('body '+document.documentElement.scrollWidth);
      if(!document.querySelector('h1')?.textContent.trim())list.push("h1 missing");
      const visible=n=>n.offsetWidth&&n.offsetHeight&&getComputedStyle(n).visibility!=='hidden';
      const groups=['#mast .mast-inner','#primary','.steps','.viewport-bar','.intro-actions','.depart','.kg-tools','.kg-title','.section-head','.clocks','.tools-line','.throttle label','.timeline-tools','.mission-head p','.expedition .flight-info','.measure-heading','.stage-line','.compare-controls','.read-filters','.timebar','.depth','.flight-top','.tabs','.dates','.intro-note','.progress .wrap','.synopsis .key','.turn','.view-links','.net-scrub','.net-hud','.net-head','.net-policies','.macro-paths','.cinema-clips','.eon-type nav','.dual-time','.eon-axis','#eon-cuts','.lens-tools','.film-tools','.deck','#marks','.reel-head','.log-intro nav','.paths','.totals','.volume-part nav','.sim-setup','#moves','#part-threads','.sun-controls','#seasons','.phases','.sun-tabs','.day-links'];
      for(const name of groups)for(const container of document.querySelectorAll(name)){
        if(!visible(container))continue;
        const children=Array.from(container.children).filter(visible);
        for(let n=0;n<children.length;n++){
         const a=children[n].getBoundingClientRect();
         if(a.x< -1||a.right>innerWidth+1)list.push(name+' clipped '+children[n].textContent.slice(0,20));
         for(let m=n+1;m<children.length;m++){
           const b=children[m].getBoundingClientRect();
           if(Math.min(a.right,b.right)-Math.max(a.x,b.x)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)list.push(name+' overlap '+n+' '+m);
         }
        }
      }
      for(const img of document.images)if(img.currentSrc&&img.complete&&!img.naturalWidth)list.push("image "+img.currentSrc);
      return list;
    });
    if(issues.length)errors.push([path,width,...issues]);
  }
 }
 return {urls:urls.length,reads,errors:errors.length,sample:errors.slice(0,24)};
 } finally {page.off('pageerror',onerror);page.off('response',onbad);await page.emulateMedia({reducedMotion:"no-preference"})}
}
