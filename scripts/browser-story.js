async page => {
  const base = await page.locator('#mast .brand').evaluate(n => n.href);
  if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(base)) throw Error('请使用本机预览站点');
  const checks = [], errors = [];
  const error = e => errors.push(e.message);
  const check = (ok, name) => {
    if (!ok) throw Error(name + ' ' + page.url());
    checks.push(name);
  };
  const find = s => page.locator(s);
  const click = s => find(s).click();
  const open = path => page.goto(base+path, {waitUntil:'load'});
  const active = id => find('.progress nav a[aria-current="step"][href="#'+id+'"]').waitFor();
  const show = s => find(s).waitFor({state:'visible'});
  page.setDefaultTimeout(6000);
  page.on('pageerror',error);
  try {
    await page.setViewportSize({width:1280,height:800});
    await open('');
    const branches = await find('#overview [data-stage]').evaluateAll(nodes=>nodes.map(a=>a.hash.slice(1)));
    check(branches.length===14 && new Set(branches).size===10, '全貌图的两支人类覆盖十个问题');
    if (await find('#home-story').evaluate(a=>!!a.hash)) await click('#overview .more');
    else await click('#home-story');
    await active('contact');
    // The current step is already in the header while the story is still streaming.
    await show('#contact .walk:enabled');
    const ids = await find('.chapter').evaluateAll(parts => parts.map(s => s.id));
    check(ids.length===10 && await find('#contact .transit').count()===3, '首页从红岸三程通信起步');
    await click('#contact .walk');
    for(let i=1;i<4;i++) await click('#contact [data-next]');
    check(await find('#contact [data-next]').isDisabled() && (await find('#contact .note:visible').innerText()).includes('四光年'), '逐步追踪三程信号和两次八年');
    await click('#contact [data-prev]');
    await click('#contact [data-dismiss]');
    check(!new URL(page.url()).search && await find('#contact .caption').isVisible(), '收起解读后回到原问题');
    for (const id of ids.slice(1)) {
      const previous = ids[ids.indexOf(id)-1];
      await click('#'+previous+' .next');
      await active(id);
      if (new URL(page.url()).hash!=='#'+id) throw Error('阅读位置 '+id);
    }
    await click('.map-trigger');
    await click('#story-map a.space[data-stage="handover"]');
    await active('handover');
    await click('.map-trigger');
    check(await find('#story-map a[aria-current=step]').count()===2, '随时查看当前位置，同时标出两处战场');
    await page.keyboard.press('Escape');
    await page.reload();
    await active('handover');
    await click('#handover summary:has-text("四光年")');
    check((await find('#handover details[open] p').innerText()).includes('即时通信')&&(await find('#handover .caption').innerText()).includes('五个月'),'地球能即时联络，深空按提前下达的命令行动');
    await click('#handover summary:has-text("1453")');
    check((await find('#handover details:has-text("1453") p').innerText()).includes('君士坦丁堡'), '直接定位、重载和展开跨卷伏笔');
    const targets = await find('a[data-moment]').evaluateAll(links => links.map(a=>[a.hash,a.closest('section').id]));
    await click('#handover a[data-moment="four-d-fragment"]');
    check(await find('#handover a[aria-expanded=true]').count()===2 && (await find('#handover .note:visible').innerText()).includes('624'), '同一段 624 秒就地对读');
    await click('#handover .full a[href$="#four-d-fragment"]');
    await show('#four-d-fragment[open]');
    await page.waitForLoadState('domcontentloaded');
    const paths = await find('.event .story-link').evaluateAll(nodes=>Object.fromEntries(nodes.map(a=>['#'+a.closest('.event').id, a.hash.slice(1)])));
    check(Object.keys(paths).length===220 && Object.values(paths).every(id=>ids.includes(id)) && targets.every(([hash,id])=>paths[hash]===id),'所有时间图落点和 220 条事件可返回对应问题');
    await click('#four-d-fragment .story-link');
    await active('handover');
    await show('#handover .note:not([hidden])');
    check(await find('#handover a[aria-expanded=true]').count()===2, '从时间线恢复选中的那一步');
    await open('');
    check((await find('#home-story').getAttribute('href')).endsWith('story/#handover'), '首页继续上一次主线阅读');
    await click('#home-story');
    await active('handover');
    await click('#handover .next');
    await active('broadcast');
    check(await find('#broadcast .parallel-years').isVisible()&&!(await find('#broadcast details[open]').count()),'无需展开问答即可对照两地纪年');
    await click('#broadcast summary');
    await click('#broadcast .parallel-years .ongoing');
    await show('#era-era-galaxy');
    check(page.url().endsWith('timeline/#era-era-galaxy'), '从并行纪年定位到银河分支');
    await open('timeline/');
    check(await find('.event:visible').count()===50, '直接进入时间线显示关键事件');
    await click('[data-major="false"]');
    check(await find('.event:visible').count()===220, '可展开全部事件');
    await open('reader/?part=1');
    if(await find('#guard').getAttribute('aria-pressed')==='false') await click('#guard');
    check(!(await find('#part-story').innerText()).includes('智子'), '防剧透时不显示主线答案');
    await click('#part-story a');
    await show('#permit');
    await click('#cancel');
    check(page.url().includes('reader/'), '可取消离开防剧透页');
    await click('#part-story a');
    await click('#ok');
    await active('blockade');
    await page.keyboard.press('/');
    await find('#query').fill('故事主线');
    await show('#found a.chosen[href$="/story/"]');
    await page.keyboard.press('Escape');
    for (const width of [320,390,768,840,925,1121,1440]) {
      await page.setViewportSize({width,height:800});
      await open('story/#voyage');
      await active('voyage');
      await click('.map-trigger');
      const clipped = await find('#story-map').evaluate(dialog => {
        const list = [...dialog.querySelectorAll('[data-stage]')].map(a=>a.getBoundingClientRect());
        return dialog.scrollWidth>dialog.clientWidth+1 || list.some((a,i)=>a.left<0 || a.right>innerWidth+1 ||
          list.slice(i+1).some(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 &&
            Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1));
      });
      if(clipped) throw Error('全貌图裁切或重叠 '+width);
      await page.keyboard.press('Escape');
      if(width<=1020){
        await click('[data-move="-1"]');
        await active('shelter');
        await click('[data-move="1"]');
        await active('voyage');
      }
      await find('#voyage').evaluate(node=>node.scrollIntoView());
      const issues = await page.evaluate(()=>{
        const issues = [];
        const nav = document.querySelector('.progress nav').getBoundingClientRect();
        const active = document.querySelector('.progress a[aria-current]').getBoundingClientRect();
        if(active.left<nav.left-1 || active.right>nav.right+1) issues.push('目录');
        if(document.querySelector('#voyage h2').getBoundingClientRect().top<nav.bottom) issues.push('遮挡');
        if(document.documentElement.scrollWidth>innerWidth+1) issues.push('横向溢出');
        for(const a of document.querySelectorAll('figure li a')){
          const b = a.getBoundingClientRect();
          if(b.height>a.closest('li').offsetHeight+1 || b.right>innerWidth || b.x<0) issues.push(a.textContent);
        }
        return issues;
      });
      check(!issues.length,'窄屏与桌面定位 '+width+' '+issues.join(' '));
      await click('#voyage a[data-moment="sixteen-days"]');
      if(!await find('#voyage .note:visible').evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight+2 &&
        n.closest('figure').querySelectorAll('a[aria-expanded=true]').length===2 &&
        getComputedStyle(n.closest('.walkthrough').querySelector('.controls')).display==='flex')) throw Error('时钟对照 '+width);
      await click('#voyage [data-dismiss]');
      await show('#voyage .caption');
    }
    check(!errors.length,'无脚本异常 '+errors.join(', '));
    return checks;
  } finally {
    page.off('pageerror',error);
    page.setDefaultTimeout(30000);
  }
}
