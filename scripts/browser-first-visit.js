async page=>{
 const base=await page.locator('#mast .brand').evaluate(a=>a.href);
 if(!/^http:\/\/(127\.0\.0\.1|localhost):/.test(base))throw Error('请使用独立的本地预览会话');
 page.setDefaultTimeout(10000);
 const errors=[],checks=[];
 const error=e=>errors.push(e.message);
 page.on('pageerror',error);
 const loc=s=>page.locator(s).first();
 const click=s=>loc(s).click();
 const show=s=>loc(s).waitFor({state:'visible'});
 const check=(ok,label)=>{
   if(!ok)throw Error(label+' '+page.url());
   checks.push(label);
 };
 const look=async(selector,pattern)=>{
   const progress=()=>page.evaluate(()=>document.getElementById('part')?.value);
   const at=await progress();
   await click(selector);
   await show('#quick-view[open]');
   await loc('#quick-view img').evaluate(img=>img.decode());
   if(!pattern.test(await loc('#quick-note').innerText())||await loc('#quick-view a').isVisible())throw Error('图解范围不正确 '+selector);
   await click('#quick-view .actions button');
   await page.waitForFunction(s=>document.querySelector(s)===document.activeElement,selector);
   if(at!==await progress())throw Error('看图改变进度 '+selector);
 };
 try{
   await page.setViewportSize({width:390,height:844});
   await click('#home-reader');
   await show('#part-text button[data-heading="史强"]');
   check(await loc('#guard').getAttribute('aria-pressed')==='true'&&await loc('#recall').isHidden(),'从首页全新阅读，正文看图不要求关闭防剧透');
   await look('#part-text button[data-heading="史强"]',/大史/);
   await look('#part-text button[data-heading="汪淼"]',/纳米材料/);
   check((await loc('#part-text').innerText()).includes('科学家接连自杀'),'第一段先说明案件，查人物后保留位置');
   let buttons=0,backs=0;
   for(let number=1;number<=95;number++){
     if(number>1)await click('#forward');
     const result=await page.evaluate(n=>{
       const el=id=>document.getElementById(id);
       const cards=[...document.querySelectorAll('p.prose button[data-zoom]')];
       const recall=el('recall');
       if(+el('part').value!==n-1||!cards.length||!el('where-now').textContent||el('permit').open)throw Error('导读中断 '+n);
       if(!recall.hidden&&!(Number(recall.textContent.match(/\d+/)?.[0])<n))throw Error('回看指向未来 '+n);
       if(document.querySelector('p.prose a[href]')||el('part-story').innerText.includes('智子'))throw Error('正文泄露后续 '+n);
       if(document.documentElement.scrollWidth>innerWidth+1)throw Error('横向越界 '+n);
       return [cards.length,Number(!recall.hidden)];
     },number);
     buttons+=result[0];backs+=result[1];
     if(number===5)await look('.prose button[data-heading="叶文洁"]',/杨冬的母亲/);
     if(number===22)await look('.prose button[data-heading="叶文洁"]',/统帅/);
     if(number===34)await look('.prose button[data-heading="智子"]',/质子/);
     if(number===73)await look('.prose button[data-heading="人形智子"]',/机器人/);
     if(number===76)await look('#recall',/水滴/);
     if(number===90)await look('#recall',/歌者/);
     if(number===95)await look('.prose button[data-heading="人形智子"]',/小宇宙/);
   }
   check(backs===92&&buttons>0,'95 段完整阅读，'+buttons+' 处查词入口，'+backs+' 处回看，人物和智子按进度解释');
   check(await page.locator('#revisit button').count()===3,'读到终章再呈现三卷回顾');
   await look('#revisit button',/警告/);
   await click('#back');
   check(!await loc('#finished').isVisible()&&!await page.locator('#revisit button').count(),'退回上一段时移除终章回顾');
   await page.waitForURL('**/reader/?part=94',{waitUntil:'domcontentloaded'});
   await page.reload({waitUntil:'domcontentloaded'});
   await show('#part-title');
   check(await loc('#part').inputValue()==='93','刷新后继续读到第 94 段');
   await click('#mast .brand');
   await show('#permit[open]');
   await click('#ok');
   await show('#home-story');
   await click('#home-story');
   await show('#contact .lane');
   await show('#contact .walk:enabled');
   check(await page.locator('.story-diagram header .lane img').count()===20,'十问配有 20 个可放大的对照画面');
   await look('#contact .lane.right',/四光年/);
   await look('#blockade .sequence button:nth-child(2)',/聚光镜/);
   await look('#wall .staircase button:first-child',/DX3906/);
   await look('#wall .staircase button:last-child',/云天明/);
   await look('#split .sequence button:first-child',/3\.5 米/);
   await look('#split .sequence button:last-child',/火光/);
   await look('#split .fleet button',/蓝色空间号/);
   await look('#handover .pursuit button:last-child',/万有引力号/);
   await look('#shelter .foil-sequence button:last-child',/地核/);
   await look('#voyage .sequence button:nth-child(2)',/紫色/);
   await look('#voyage .sequence button:last-child',/地下二三十米/);
   await click('#shelter .asks summary');
   check((await loc('#shelter details[open] p').innerText()).includes('星环号'),'掩体失效时可就地查看星环号的来历');
   const portrait=async (s,name,pattern)=>{
     await click(s);
     await show('#quick-view[open]');
     await loc('#quick-view img').evaluate(img=>img.decode());
     check(await loc('#quick-heading').innerText()===name&&
       pattern.test(await loc('#quick-note').innerText())&&
       (await loc('#quick-view a').getAttribute('href')).includes('/characters/'),
       name+'的身份与此刻的故事相符');
     await click('#quick-view .actions button');
   };
   await portrait('#handover .narrative [data-heading="程心"]','程心',/冬眠/);
   await portrait('#voyage .narrative [data-heading="关一帆"]','关一帆',/万有引力号/);
   await page.goto(base+'timeline/#blindness');
   await portrait('#blindness .event-content p .inline-link[data-heading="人形智子"]','人形智子',/机器人/);
   await page.goto(base+'trisolaris/?turn=water&read=source&t=540');
   await show('.with-record [data-day="water"] .evidence');
   const art=loc('#calendar-art'),film=loc('#calendar-film');
   await art.evaluate(img=>img.decode());
   check(await film.evaluate(n=>n.hidden||!!n.dataset.shot)&&await art.isVisible(),'三维画面有镜头后才接替首屏插图');
   const moments=await page.evaluate(()=>{
     const forward=document.querySelector('#turn-ahead'),stops=[];
     for(const tab of document.querySelectorAll('[data-voice]')){
       tab.click();
       const positions=[];
       for(const b of document.querySelectorAll('#seasons button')){
         b.click();
         const row=document.querySelector('article[data-day]:not([hidden])');
         const rect=forward.getBoundingClientRect(),top=rect.top+window.scrollY;
         if(rect.width<40||rect.top-row.querySelector('.day-links').getBoundingClientRect().bottom<12)throw Error('翻页键紧贴章节入口');
         if(row.dataset.ageLabel==='0'&&!row.querySelector('small').textContent.includes('汪淼在玩'))throw Error('游戏背景缺失');
         positions.push(top);
       }
       if(Math.max(...positions)-Math.min(...positions)>1)throw Error('换幕时翻页键移动');
       stops.push(positions.length);
     }
     return stops;
   });
   check(moments.length===2&&moments.every(n=>n===15),'三体文明史两个视角均分清游戏与记录，手机翻页键固定在同一位置');
   // 模拟刷新时浏览器在首帧暂报页首，链接仍指向读者选中的第六问。
   await page.addInitScript(()=>{
     if(location.hash==='#handover')window.addEventListener('pageshow',()=>window.scrollTo(0,0),{once:true});
   });
   await page.goto(base+'story/#handover');
   await page.reload();
   await show('.progress a[aria-current="step"][href="#handover"]');
   const top=await loc('#handover h2').evaluate(el=>el.getBoundingClientRect().top);
   check(page.url().endsWith('#handover')&&top>=0&&top<844,'刷新时即使浏览器先回到页首，也保留第六问');
   check(!errors.length,'信号两端、远航舰只和降维过程可在原位置看图，页面无异常');
   return checks;
 }finally{page.off('pageerror',error)}
}
