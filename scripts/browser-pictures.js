async page => {
  const base = await page.locator('#mast .brand').evaluate(n => n.href);
  if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(base)) throw Error('请使用本机预览站点');
  const checks = [], errors = [];
  const check = (ok,name) => {
    if (!ok) throw Error(name+' '+page.url());
    checks.push(name);
  };
  const error = e => errors.push(e.message);
  const failed = r => { if (r.status()>=400) errors.push(r.url()); };
  const open = path => page.goto(base+path);
  const find = s => page.locator(s);
  const click = s => find(s).click();
  const foil = 'concepts/two-dimensional-foil/';
  page.on('response',failed);
  page.on('pageerror',error);
  page.setDefaultTimeout(8000);
  try {
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.setViewportSize({width:1360,height:850});
    await open('');
    await click('[data-go="3"]');
    const clips = [];
    for (const width of [320,375,390,768,920,921,960,961,1060,1061,1121,1191,1360]) {
      await page.setViewportSize({width,height:820});
      const clipped = await page.evaluate(async () => {
        // WebKit 切换断点时，innerWidth 会先于媒体查询样式更新。
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
        const box = selector => document.querySelector(selector).getBoundingClientRect();
        const nav = box('#primary');
        return !box('.view-info img').width || box('.view-info').right > innerWidth ||
          box('.view-links').left < box('.scene-select').right - 1 ||
          (innerWidth>920 && (!nav.width || nav.left < box('.brand').right || nav.right > box('.tools').left));
      });
      if (clipped) clips.push(width);
    }
    check(!clips.length, '首页近景和导航布局 '+clips.join());
    await click('.view-info');
    check(page.url()===base+foil,'首页场景进入二向箔');
    await click('#primary a[href$="/concepts/"]');
    await find('[data-filter="all"]:enabled').waitFor();
    const total = await page.evaluate(async base => {
      const links = [...document.querySelectorAll('.dictionary .word')];
      const ids = new Set();
      async function verify(a) {
        const thumb = a.querySelector('img');
        const id = thumb.dataset.picture;
        const name = a.querySelector('h3').textContent;
        if (ids.has(id) || a.href!==base+'concepts/'+id+'/' || thumb.src!==base+'glossary/small/'+id+'.webp') throw Error('目录错位 '+id);
        ids.add(id);
        thumb.loading = 'eager';
        await thumb.decode();
        const html = await (await fetch(a.href)).text();
        const doc = new DOMParser().parseFromString(html,'text/html');
        const hero = doc.querySelector('.exhibit img');
        const src = base+'glossary/'+id+'.webp';
        if (!hero || hero.dataset.picture!==id || !hero.alt.includes(name) ||
          new URL(hero.getAttribute('src'),base).href!==src ||
          doc.querySelector('#concept-viewer img').getAttribute('src')!==hero.getAttribute('src') ||
          !doc.querySelector('.exhibit figcaption')?.textContent.trim() ||
          new URL(doc.querySelector('meta[property="og:image"]').content).pathname!==new URL(src).pathname) throw Error('详情或分享图错位 '+id);
        const img = new Image();
        img.src = src;
        await img.decode();
        if (thumb.naturalWidth!==300 || img.naturalWidth < 490 ||
          img.naturalWidth*2!==img.naturalHeight*3 || thumb.naturalHeight!==200) throw Error('尺寸 '+id);
      }
      for (let i=0;i<links.length;i+=8) await Promise.all(links.slice(i,i+8).map(verify));
      return ids.size;
    },base);
    check(total===187, total+' 个词条的缩略图、大图、图注、分享图与链接匹配');
    await click('[data-filter="tech"]');
    await find('#lookup').fill('小纸片');
    check(await find('.record:visible').count()===1,'按别名筛选二向箔');
    await click('.record:visible a');
    await page.waitForLoadState('domcontentloaded');
    check(page.url()===base+foil && await find('.sequence img').count()===3,'展开过程有三幅独立插图');
    for (const width of [1360,390,320]) {
      await page.setViewportSize({width,height:800});
      await click('#enlarge-concept');
      await find('#concept-viewer[open]').waitFor();
      const zoomed = await page.evaluate(() => {
        const area = document.querySelector('.enlarged');
        const large = area.querySelector('img');
        return large.src===document.querySelector('.exhibit img').src &&
          large.width > document.querySelector('.exhibit img').width &&
          (innerWidth > 700 || area.scrollLeft>0);
      });
      check(zoomed,'放大查看 '+width);
      if (width===390) await click('#concept-viewer form button');
      else await page.keyboard.press('Escape');
      await find('#concept-viewer').waitFor({state:'hidden'});
    }
    await click('#mast [data-search]');
    await find('#query').fill('二向箔');
    await find('#found .chosen img').waitFor();
    check(await find('#found .chosen img').evaluate(img=>img.src.endsWith('/small/two-dimensional-foil.webp')),'搜索结果显示近景');
    await page.keyboard.press('Escape');
    await open('story/#shelter');
    await click('#shelter .glimpse');
    check(page.url()===base+foil,'从故事主线查看薄片');
    for (const [id,to] of [['outer-paper','two-dimensional-foil'],['paper-test','foil-field'],['capture','droplet']]) {
      await open('timeline/#'+id);
      await click('#'+id+'[open] a.encounter');
      check(page.url()===base+'concepts/'+to+'/','考察现场进入近景 '+id);
    }
    check(!errors.length,'图片与脚本加载 '+errors.join());
    return checks;
  } finally {
    page.off('pageerror',error);
    page.off('response',failed);
  }
}
