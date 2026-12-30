async page => {
  const base=await page.locator('#mast .brand').evaluate(n=>n.href);
  if(!/^http:\/\/(127\.0\.0\.1|localhost):/.test(base))throw Error('请使用本机预览站点');
  const checks=[];
  const check=(ok,label)=>{
    if(!ok)throw Error(label+' '+page.url());
    checks.push(label);
  };
  page.setDefaultTimeout(12000);
  const go=path=>page.goto(base+path,{waitUntil:'load'});
  const count=q=>page.locator(q).count();
  const find=term=>page.fill('#lookup',term);
  const ready=()=>page.locator('#thread:enabled').waitFor({state:'attached'});
  const open=async(path='characters/')=>{await go(path);await ready();};
  const matches=()=>page.locator('.record:visible h3').allTextContents();
  const select=key=>page.selectOption('#thread',key,{force:true});
  await page.setViewportSize({width:1300,height:890});
  await open();
  const groups=await page.evaluate(()=>[...document.querySelectorAll('[data-group]')].map(g=>({
    key:g.id,book:g.dataset.volume,count:g.querySelectorAll('.record').length,
  })));
  const total=groups.reduce((a,g)=>a+g.count,0);
  check(groups.length===await count('#thread optgroup option') && groups.length>3,'每条故事线都有直接入口');
  for(const book of new Set(groups.map(g=>g.book))){
    await page.click('[data-filter="'+book+'"]');
    check(await count('.record:visible')===groups.filter(g=>g.book===book).reduce((n,g)=>n+g.count,0),'全卷 '+book);
  }
  for(const g of groups){
    await select(g.key);
    const shown=await count('.record:visible');
    check((await page.evaluate(()=>location.hash))==='#'+g.key && shown===g.count &&
      await count('.catalog-group:visible')===1 &&
      await count('[data-filter="'+g.book+'"][aria-pressed=true]')===1,'切换故事线 '+g.key);
  }
  await page.click('[data-filter="all"]');
  check(await count('.record:visible')===total,'回到全部人物');
  const cards=await page.evaluate(async()=>{
    const pictures=Array.from(document.querySelectorAll('.record img'));
    for(const img of pictures)img.loading='eager';
    await Promise.all(pictures.map(img=>img.decode()));
    return [pictures.length, [...document.querySelectorAll('.person')].every(a=>a.clientWidth>0)];
  });
  check(cards[0]===total && cards[1],'全目录人物图可解码');
  for(const width of [320,390,760,1050,1300]){
    await page.setViewportSize({width,height:780});
    await page.evaluate(()=>document.fonts.ready);
    const status=await page.evaluate(()=>{
      const q=s=>document.querySelector(s);
      return [document.documentElement.scrollWidth-innerWidth,q('.cast .filters').scrollWidth-q('.cast .filters').offsetWidth,
        q('.cast .catalog-tools').scrollWidth-q('.cast .catalog-tools').offsetWidth];
    });
    check(status.every(n=>n<=1),'列表与控件无溢出 '+width+' '+status.join('/'));
  }
  await page.setViewportSize({width:390,height:800});
  for(const [term,names] of [
    ['乔伊娜',['卡尔·乔伊娜','乔依娜']],['乔依娜',['卡尔·乔伊娜','乔依娜']],
    ['斯科特',['斯科特上校','尼尔·斯科特']],['墨子',['墨子','破壁人二号']],
    ['白 Ice',['白Ice']],['史强的孙女',['史强的妻子和孙女']],['维德',['托马斯·维德']],
  ]){
    await find(term);
    check((await matches()).sort().join('/')===names.sort().join('/'),'同名、译名与简称 '+term);
  }
  await find('量子号');
  check((await matches()).includes('卡尔·乔伊娜')&&(await matches()).includes('西子'),'从舰名查船员');
  await find('');
  await select('investigation');
  await find('章北海');
  check(await count('.record:visible')===0 && await page.isVisible('#clear-lookup'),'其他故事线有匹配时给出入口');
  await page.click('#clear-lookup');
  check((await matches()).join('')==='章北海','保留关键词跨故事线查找');
  await find('不存在的故事人物');
  await page.click('#clear-lookup');
  check(await count('.record:visible')===total && await page.inputValue('#lookup')==='','清空无匹配搜索');
  await select('staircase');
  await find('何博士');
  const state=await page.evaluate(()=>location.href);
  check(new URL(state).searchParams.get('find')==='何博士' && state.endsWith('#staircase'),'检索条件写进链接');
  await page.click('.record:visible a');
  await page.waitForURL(base+'characters/dr-he/');
  check((await page.textContent('.abstract')).includes('天文台'),'进入人物传记');
  await page.goBack({waitUntil:'load'});
  await ready();
  await page.waitForURL(state);
  check(page.url()===state && await page.inputValue('#thread')==='staircase' &&
    await page.inputValue('#lookup')==='何博士' && (await matches()).join('')==='何博士','返回时保留阅读范围和名字');
  await page.reload({waitUntil:'load'});
  await ready();
  check((await matches()).join('')==='何博士','直接访问带查询参数的目录');
  await go('characters/yun-tianming/');
  await page.click('.entry-link[href$="/characters/dr-he/"]');
  await page.click('.frame nav a:last-child');
  await ready();
  check(page.url()===base+'characters/#staircase' && (await matches()).includes('云天明'),'正文进入配角，面包屑回到同一段故事');
  await page.click('#mast [data-search]');
  await page.fill('#query','乔伊娜');
  for(const [id,label] of [['joanna','危机初年'],['carl-joyner','量子号']]){
    const result=page.locator('#finder a[href$="/characters/'+id+'/"]').first();
    await result.waitFor({state:'visible'});
    check((await result.innerText()).includes(label),'全站结果区分两位女性 '+label);
  }
  return checks;
}
