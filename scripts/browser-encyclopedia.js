async page => {
  const base=await page.locator('#mast .brand').evaluate(n=>n.href);
  if(!/^http:\/\/(127\.0\.0\.1|localhost):/.test(base))throw Error('请使用本机预览站点');
  const checks=[];
  const check=(ok,label)=>{
    if(!ok)throw Error(label+' '+page.url());
    checks.push(label);
  };
  page.setDefaultTimeout(11000);
  const go=url=>page.goto(base+url,{waitUntil:'load'});
  const first=q=>page.locator(q).first();
  const click=q=>first(q).click();
  const select=async id=>{
    if(!await first('[data-directory]').evaluate(n=>n.open))await click('[data-directory] summary');
    await click('[data-directory] a[href="#'+id+'"]');
    await page.waitForFunction(id=>document.querySelector('[data-directory] [aria-current=location]')?.hash==='#'+id,id);
    check(await page.evaluate(id=>{
      const y=document.getElementById(id).getBoundingClientRect().top;
      const min=document.querySelector(innerWidth<=900?'.contents':'#mast').getBoundingClientRect().bottom;
      return min<=y+1 && y<innerHeight-40;
    },id),'目录定位且标题可见 '+id);
  };
  const integrity=async()=>{
    const info=await page.evaluate(()=>{
      const all=q=>Array.from(document.querySelectorAll(q));
      const hrefs=all('.entry-link').map(a=>a.href);
      return [document.documentElement.scrollWidth<=innerWidth+1,
        new Set(hrefs).size===hrefs.length&&!hrefs.includes(location.origin+location.pathname),
        all('.entry-prose a').every(a=>a.matches('p .entry-link, .sequence a:has(img)')),
        all('.paragraph').length+2===all('[data-directory] a').length,
        all('#links .tag').length>0,all('#references dd a').length>0,
        all('.entry-prose summary,.entry-prose button.save,.entry-prose .explore').length===0
      ];
    });
    check(info.every(Boolean),'版面、正文、内链、出处与文末关系 '+info.join('/'));
  };
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:844});
    await go('concepts/two-dimensional-foil/');
    await integrity();
    check(await page.locator('.sequence img').count()===3,'展开过程保留三幅图');
    await click('.dossier [data-save]');
    check(await first('.dossier [data-save]').getAttribute('aria-pressed')==='true','收藏');
    await select('part-2');
    await select('links');
    await click('#events summary');
    check(await first('.event a[href*="timeline"]').isVisible(),'事件按需展开');
    await select('part-0');
    const link=first('#part-0 .entry-link');
    const destination=await link.evaluate(n=>n.href);
    const before=await page.evaluate(()=>scrollY);
    await link.click();
    await page.waitForURL(destination);
    await page.goBack({waitUntil:'load'});
    await page.waitForFunction(before=>Math.abs(scrollY-before)<20,before);
    check(page.url().endsWith('#part-0'),'返回原文并恢复位置');
    check(await first('.dossier [data-save]').getAttribute('aria-pressed')==='true','收藏保留');
    await click('.dossier [data-save]');
    await select('references');
    const url=await first('#references dd a').evaluate(n=>n.href);
    await click('#references dd a');
    await page.waitForURL(url);
    check(page.url().includes('/reader/?part='),'对读链接落到指定导读');

    await go('characters/ye-wenjie/');
    await integrity();
    await select('part-1');
    await select('links');
    const baseTag='#links .tag[href$="/concepts/red-coast/"]';
    await click(baseTag);
    await page.waitForURL(base+'concepts/red-coast/');
    check((await first('h1').innerText())==='红岸基地','人物页标签进入具体词条');
    await go('archives/space/');
    await integrity();
    await select('what');
    await select('echo');
    await select('links');
    const paired='#others .companion';
    check((await first(paired).innerText()).includes('褚岩'),'同名词条说明阅读角度');
    await click(paired);
    await page.waitForURL(base+'concepts/blue-space/');
    check((await first(paired).innerText()).includes('博物馆'),'百科指回同名档案');
    await click(paired);
    await page.waitForURL(base+'archives/space/');
    check(await first('.visual .plate img').isVisible(),'档案保留主体图');
    await go('concepts/cmb/');
    await click('.path-topic');
    await page.waitForURL(base+'timeline/#universe-flicker');
    await page.locator('#universe-flicker[open]').waitFor();
    check((await first('#universe-flicker summary').innerText()).includes('闪烁'),'时间线直接展开相关事件');
  }
  await page.setViewportSize({width:320,height:700});
  await go('concepts/three-body-problem/');
  await integrity();
  await click('#mast [data-search]');
  await page.fill('#query','旗语需要时间才能传完');
  const result=first('#finder a[href*="/concepts/human-column-computer/"]');
  await result.waitFor({state:'visible'});
  check((await result.innerText()).includes('旗语需要时间才能传完'),'结果显示命中段文字');
  const mark=result.locator('mark');
  check(await mark.innerText()==='旗语需要时间才能传完' && await mark.evaluate(n=>{
    const box=n.parentElement.getBoundingClientRect();
    return Array.from(n.getClientRects()).every(r=>r.top>=box.top-1&&r.bottom<=box.bottom+1&&r.right<=box.right+1);
  }),'窄屏命中的原句完整可见');
  await result.click();
  await page.waitForURL(base+'concepts/human-column-computer/#part-2');
  await page.waitForFunction(()=>document.querySelector('#part-2').getBoundingClientRect().top<innerHeight);
  check((await first('.entry-prose').innerText()).includes('旗语需要时间才能传完'),'全站搜索能找正文中的句子');
  await go('characters/ye-wenjie/#part-4');
  await page.waitForFunction(()=>document.getElementById('part-4').getBoundingClientRect().top<innerHeight);
  check(await first('.paragraph:last-child').evaluate(n=>n.getBoundingClientRect().bottom>0),'旧人物书签定位正文末节');
  await go('archives/space/#events');
  await page.locator('#events[open] .event img').first().waitFor();
  check(await first('#events .event a').isVisible(),'旧事件链接展开图文列表');
  await go('concepts/pulsar/');
  await select('references');
  check(await page.locator('#references .science').count()===2,'科学资料与情节分列');
  await go('readings/two-battles/');
  const essays=await page.locator('.reading-links a').evaluateAll(as=>as.map(a=>a.pathname.split('/').at(-2)));
  check(essays.join()==='five-halls,expanding','延伸阅读沿两条航线展开');
  check(await page.locator('#related .references a[href*="/archives/"]').count()>0,'专题文末可查舰船档案');
  return checks;
}
