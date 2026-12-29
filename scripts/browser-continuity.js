async page => {
  const base=await page.locator('#mast .brand').evaluate(n=>n.href);
  if(!/^http:\/\/(127\.0\.0\.1|localhost):/.test(base))throw Error('请使用本机预览站点');
  const checks=[],errors=[];
  const error=e=>errors.push(e.message);
  page.on('pageerror',error);
  const find=s=>page.locator(s).first();
  const click=s=>find(s).click();
  const see=s=>find(s).waitFor({state:'visible'});
  const decoded=async s=>find(s).evaluate(async img=>{img.loading='eager';await img.decode();return img.naturalWidth>0});
  const go=path=>page.goto(base+path,{waitUntil:'domcontentloaded'});
  const check=(ok,message)=>{
    if(!ok)throw Error(message+' '+page.url());
    checks.push(message);
  };
  page.setDefaultTimeout(10000);
  try {
    await page.setViewportSize({width:390,height:844});
    await go('');
    await find('#line-pick').selectOption('cleaner_home-front');
    await see('#route-note h2');
    check(page.url().includes('timeline/?line=cleaner_home-front') && /66 年.+67 年/.test(await find('#route-note p').innerText()),'首页选读问题，分开两件事的纪年');
    check(await page.locator('#route-note ol img').count()===5 && await decoded('#route-note a[href="#outer-paper"] img'),'讲解图包含薄片与歌者');
    await click('#route-note a[href="#outer-paper"]');
    await see('#outer-paper[open] .line-turn');
    check(await find('#route-note a[href="#outer-paper"]').getAttribute('aria-current')==='step','选中图片后定位到对应事件');
    await click('#outer-paper .line-turn a[href="#paper-test"]');
    await see('#paper-test[open] .line-turn');
    await page.reload({waitUntil:'domcontentloaded'});
    await see('#paper-test[open] .line-turn');
    check((await find('#line-pick').inputValue())==='cleaner_home-front','顺着讲解读下一条，刷新保留问题与展开位置');
    await click('#paper-test .line-turn a[href="#questions"]');
    await page.waitForFunction(()=>{
      const top=document.querySelector('#questions').getBoundingClientRect().top;
      return location.hash==='#questions' && top>=0 && top<innerHeight/2;
    });
    check(await find('#route-note h2').evaluate(el=>el.getBoundingClientRect().bottom<innerHeight),'回到问题后标题位于当前窗口');
    await click('#leave-line');
    await find('#route-note').waitFor({state:'hidden'});
    check(await page.locator('.event:not([hidden])').count()===220 && !await find('#route-note').isVisible(),'退出问题恢复 220 个事件');
    await page.goBack({waitUntil:'domcontentloaded'});
    await see('#route-note h2');
    check(await page.locator('.event:not([hidden])').count()===5,'后退恢复问题筛选');
    for(const width of [390,320]){
      if(width===320){
        await page.setViewportSize({width,height:700});
        await page.reload({waitUntil:'domcontentloaded'});
        await see('#route-note h2');
      }
      const walk=await page.evaluate(()=>{
      const picker=document.getElementById('line-pick');
      const lines=JSON.parse(document.getElementById('path-data').textContent);
      const union=new Set();
      for(const l of lines){
        picker.value=l.key;
        picker.dispatchEvent(new Event('change'));
        const ids=[...document.querySelectorAll('.event:not([hidden])')].map(el=>el.id);
        const sequence=[...document.querySelectorAll('#route-note li a')].map(a=>a.hash.slice(1));
        const epochs=[...document.querySelectorAll('.epoch:not([hidden])')].map(el=>el.id);
        const labels=[...document.querySelectorAll('.epoch-index nav a:not([hidden])')].map(el=>el.hash.slice(1));
        if(ids.length!==l.ids.length || !l.ids.every(id=>ids.includes(id)) || String(l.ids)!==String(sequence) ||
           String(labels)!==String(epochs)||document.querySelectorAll('.line-turn').length!==l.ids.length ||
           document.documentElement.scrollWidth>innerWidth+1)throw Error('筛选范围或排版错误 '+l.key+' '+JSON.stringify({
             ids,sequence,labels,epochs,links:document.querySelectorAll('.line-turn').length,
             width:document.documentElement.scrollWidth,screen:innerWidth,
             overflow:[...document.querySelectorAll('body *')].filter(n=>n.getBoundingClientRect().right>innerWidth+1)
              .slice(0,8).map(n=>[n.tagName,n.className,n.id,n.offsetWidth])
           }));
        ids.forEach(id=>union.add(id));
      }
      return [lines.length,union.size];
    });
      check(walk.join() === '39,220',width+' 像素下切换全部 39 问，纪元、图序、下一条和正文同步');
    }
    await page.setViewportSize({width:390,height:844});
    await go('archives/tang/');
    await see('.path-topic');
    check((await find('.path-topic').innerText()).includes('海军') && await decoded('.plate img'),'唐号从船坞图接到两人转入太空军');
    await go('archives/blue/');
    await see('.bearings');
    const places=await page.locator('.bearings a').evaluateAll(nodes=>nodes.map(a=>a.pathname.split('/').at(-2)));
    check(places.join()==='dx,gray' && await decoded('.bearings img'),'蓝星能对照所属星系与邻近的灰星');
    await click('.bearings a[href$="/gray/"]');
    await see('.bearings a[href$="/black-dx/"]');
    check(page.url().endsWith('/archives/gray/'),'从灰星接到死线扩散后的同一星系');
    await go('story/#shelter');
    const foil='#shelter [data-heading="二向箔"]';
    await click(foil);
    await see('#quick-view[open]');
    check(await decoded('#quick-view img') && (await find('#quick-heading').innerText())==='二向箔' &&
          (await find('#quick-view a').getAttribute('href')).includes('concepts/two-dimensional-foil/'),'在原句看二向箔近景、图注和详细条目');
    await page.keyboard.press('Escape');
    await find('#quick-view').waitFor({state:'hidden'});
    await page.waitForFunction(s=>document.activeElement===document.querySelector(s),foil);
    check(await find(foil).evaluate(a=>document.activeElement===a) && page.url().endsWith('#shelter'),'关闭图解回到原句');
    await go('reader/?part=1');
    await see('#see-part img');
    await click('#forward');
    await click('#see-part');
    await see('#quick-view[open]');
    check(await decoded('#quick-view img') && !await find('#quick-view a').isVisible() &&
      (await find('#quick-note').innerText())===(await find('#part-note').innerText()),'防剧透只显示本段图和看图提示');
    await click('#quick-view .actions button');
    await click('#part-story a');
    await see('#permit[open]');
    await click('#cancel');
    check(page.url().endsWith('reader/?part=2'),'取消剧透跳转留在已读位置');
    await page.setViewportSize({width:1280,height:820});
    await go('cosmos/?event=outer-paper');
    await see('#map-visual img');
    check(await decoded('#map-visual img') && (await find('#map-story').getAttribute('href')).includes('/story/#'),'星图有本事件画面与主线');
    await find('#eye').selectOption({index:1});
    check(!await find('#map-visual').isVisible() && !await page.locator('#map-visual img,#map-visual[data-zoom],#map-story[href]').count(),'观察者模式清除全知画面和跳转');
    check(!errors.length,'无页面异常 '+errors.join(' '));
    return checks;
  } finally {
    page.off('pageerror',error);
  }
}
