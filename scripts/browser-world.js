async page => {
  // 在独立的本地预览会话执行，覆盖跨页路径和图谱在浏览器中的实际状态。
  const base=await page.locator('#mast .brand').evaluate(a=>a.href);
  if(!/^http:\/\/(127\.0\.0\.1|localhost):/.test(base))throw Error('请打开本机预览站点');
  const checked=[],errors=[];
  const exception=e=>errors.push(e.message);
  const response=r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())};
  page.on('response',response);page.on('pageerror',exception);
  page.setDefaultTimeout(15000);
  const loc=s=>page.locator(s),click=s=>loc(s).click(),text=s=>loc(s).innerText();
  const open=path=>page.goto(base+path,{waitUntil:'load'});
  const check=(truth,why)=>{if(!truth)throw Error(why+' '+page.url());checked.push(why)};
  const drag=(selector,n)=>loc(selector).evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}))},n);
  const show=s=>loc(s).waitFor({state:'visible'});
  try{
    await page.setViewportSize({width:1440,height:900});
    await open('reader/?part=1');
    if(await loc('#guard').getAttribute('aria-pressed')==='true'){await click('#guard');await click('#ok')}
    const reader=await page.evaluate(()=>{
      const by=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)];
      const parts=JSON.parse(by('parts').textContent);
      const events=new Map();const films=new Set();
      for(const [n,row] of parts.entries()){
        if(n)by('forward').click();
        if(by('part-title').textContent!==row.title||!by('ponder').textContent)throw Error('阅读位置 '+n);
        const threads=all('#part-threads a');
        if(by('part-detail').textContent!==row.detail||threads.length<3||threads.length!==row.threads.length)throw Error('细读缺失 '+row.title);
        for(const [j,[kind,name,href]]of row.threads.entries()){
          const a=threads[j];
          if(!a.pathname.endsWith('/'+href)||!a.textContent.includes(name)||a.querySelector('small')?.textContent!==kind)throw Error('细读关联错位 '+row.title);
        }
        const entries=all('#part-links .source');
        const questions=all('#part-story a');
        if(!questions.length||questions.length!==row.steps.length||questions.some((a,i)=>a.hash!=='#'+row.steps[i][0]))throw Error('主线错位 '+row.title);
        if(entries.length!==row.events.length)throw Error('关联缺失 '+row.title);
        for(const [i,div] of entries.entries()){
          const [a,b,c]=div.querySelectorAll('a'),id=row.events[i][0];
          if(b.hash!=='#'+id||new URL(a.href).searchParams.get('event')!==id)throw Error('档案错位 '+id);
          const url=c?new URL(c.href):null;
          if(url&&(!url.searchParams.has('t')||!url.searchParams.get('scene')))throw Error('镜头缺失 '+id);
          events.set(id,c?.search||'');if(url)films.add(url.searchParams.get('scene'));
        }
      }
      return {events:[...events],films:[...films],books:all('[data-novel]').length,parts:parts.length,count:by('read-count').textContent};
    });
    check(reader.books===3&&reader.parts===95&&reader.count.includes('95 / 95'),'三个分卷的 95 段均可读');
    check(reader.events.length===220&&reader.films.length===25,'导读能进入 220 个事件与 25 幕影片');
    let verified=0,links=0;
    for(const start of [0,80,160]){
      await open('cosmos/?event=magic-in-constantinople');
      const results=await page.evaluate(({start,events})=>{
        const by=id=>document.getElementById(id),s=by('time');
        const rows=JSON.parse(by('skydata').textContent).events,shots=new Map(events);
        let n=0,films=0;
        for(let i=start;i<Math.min(rows.length,start+80);i++){
          const e=rows[i];s.value=i;s.dispatchEvent(new Event('input'));
          if(by('moment').textContent!==e.title||by('read').hash!=='#'+e.id)throw Error('错位 '+e.id);
          if(by('map-story').hidden||by('map-story').hash!=='#'+e.story)throw Error('主线错位 '+e.id);
          const epoch=document.querySelector('[data-era][aria-current="step"]')?.dataset.era;
          if(epoch!==e.eraId)throw Error('纪元高亮不符 '+e.id);
          if(new URL(by('guide').href).searchParams.get('part')!==String(e.part))throw Error('阅读段错位 '+e.id);
          if(by('replay').hidden!==!shots.get(e.id)||!by('replay').hidden&&by('replay').search!==shots.get(e.id))throw Error('重演错位 '+e.id);
          if(!by('replay').hidden)films++;
          const m=by('markers').innerText;
          if((i===0&&(!m.includes('君士坦丁堡')||m.includes('红岸')))||e.id==='droplet-massacre'&&m.includes('联合舰队'))throw Error('时空错误 '+e.id);
          if(!by('markers').children.length)throw Error('无星标 '+e.id);
          n++;
        }
        return [n,films];
      },{start,events:reader.events});
      verified+=results[0];links+=results[1];
    }
    check(verified===220&&links===85,'逐个核对星图标题、导读、档案、85 个重演位置');
    await open('cosmos/?event=four-d-fragment');
    check(await loc('[data-era="era-deterrence"]').getAttribute('aria-current')==='step','深空反击仍在威慑纪元');
    await click('[data-era="era-broadcast"]');
    check((await text('#stamp')).includes('威慑后一小时'),'威慑后从地球收到的解释开始');
    await open('timeline/#deterrence-failure');
    check(await loc('#era-era-deterrence #deterrence-failure, #era-era-deterrence #hunter, #era-era-deterrence #four-d-fragment').count()===3,'时间线保留最后十分钟两端的三个事件');
    for(const [eye,total] of [[1,86],[2,43],[3,30],[4,7],[5,24]]){
      await open('cosmos/?event=broadcast-of-coordinates&eye='+eye);
      if(eye===1||eye===2)check(!/表决|两舰广播/.test(await text('#stamp')),'本地标签保护 '+eye);
      const unique=await page.evaluate(()=>{
        const by=id=>document.getElementById(id),s=by('time'),rows=new Set();
        for(let j=0;j<=+s.max;j++){
          s.value=j;s.dispatchEvent(new Event('input'));
          for(const el of ['read','guide','replay','map-story'])if(!by(el).hidden||by(el).hasAttribute('href'))throw Error('局部视角泄露全知入口');
          if(by('markers').querySelector('a')||!by('signal').textContent||!by('dispatch').textContent)throw Error('观测内容缺失');
          rows.add(by('dispatch').textContent);
        }
        return rows.size;
      });
      check(unique===total,'独立观察记录 '+eye+' · '+total);
    }
    // 点击三体最左边的恒星本身。刻意避开星系标签和中心圆环。
    for(const eye of [2,0]){
      await open('cosmos/?event=solar-amplifier-launch&depth=1&eye='+eye);
      await show('#markers :text-is("三体星系")');
      const lens=loc('#optic');
      await lens.scrollIntoViewIfNeeded();
      const {x,y,width:w,height:h}=await lens.boundingBox();
      const r=Math.min(w,h)*.415*Math.min(1.33,Math.max(1,w/h*.74))/1.011;
      const u=x+w/2+.52*r,v=y+h/2-.21*r;
      await page.mouse.move(u,v);
      await show('#optic.pointed');
      check(await text('#markers .pointed')==='三体星系','悬停在恒星上高亮档案入口 · '+eye);
      await page.mouse.click(u,v);
      if(eye){
        check((await text('#scale-note')).includes('切回全知')&&!await loc('#markers a').count(),'局部视角点星体只显示当前记录');
      }else{
        await page.waitForURL(base+'archives/three/');
        check(page.url()===base+'archives/three/','直接点击恒星进入三体星系档案');
      }
    }
    await open('cosmos/?route=12&event=sophon-thread');
    check(await loc('[data-sky]').getAttribute('data-lens')==='5','微观起点');
    await loc('#time').press('End');
    check((await text('#moment')).includes('生态球')&&await loc('[data-sky]').getAttribute('data-lens')==='1','生态球收束');
    await click('#metric');await drag('#length',0);
    check((await text('#scope')).includes('宇宙'),'横尺最大值');
    await drag('#length',5);check((await text('#scope')).includes('质子'),'横尺最小值');
    await click('#metric');
    await click('#expand-sky');await show('#expand-sky[aria-pressed="true"]');await click('#veil');
    check(await loc('#veil').getAttribute('aria-pressed')==='true','全屏净画面');
    await click('#veil');await click('#expand-sky');await show('#expand-sky[aria-pressed="false"]');
    await click('#plan');await click('#clear-route');
    for(const value of ['listener-warning','galaxy-era-meeting','universe-restart']){
      await loc('#stop').selectOption(value);await click('#add-stop');
    }
    await click('#take-route');await click('#next');
    check((await text('#counter')).includes('2 / 3')&&page.url().includes('galaxy-era-meeting'),'自编航线');
    await page.reload();check((await text('#counter')).includes('2 / 3'),'自编进度恢复');
    for(const [index,count] of [[1,13],[2,16],[3,8]]){
      await loc('#dial').selectOption({index});await loc('#time').press('End');
      check((await text('#counter'))===count+' / '+count,'时钟 '+index);
    }
    await open('epochs/#approach');
    await click('a[href*="follow=1&event=droplet-massacre"]');
    await show('#match-event');
    check((await text('#timing')).includes('2.10 光年')&&(await text('#markers')).includes('水滴'),'同一时刻的水滴和第一舰队');
    await click('#next');check((await text('#timing')).includes('2.07 光年'),'第六次测距');
    await open('lab/#sunlight');
    await click('[data-apart="20"]');await click('[data-elapsed="2"]');
    check(await loc('.maps .received').count()===0,'原著没有遮光');
    await click('[data-hold="no"]');
    check(await loc('.maps .received').count()===90,'假设信号到达');
    await click('[data-elapsed="0"]');check((await text('#sun-state')).includes('途中'),'传播时间');
    await click('#minutes');await click('[data-phase="3"]');
    await click('[data-vote="943"]');check((await text('#vote-result')).includes('还差 1'),'缺一票');
    await click('[data-vote="944"]');check((await text('#vote-result')).includes('可以广播'),'两舰通过');
    await click('#choice');await click('#fresh');await click('[data-move="1"]');
    for(let i=0;i<3;i++)await click('[data-move="0"]');
    check((await text('#news')).includes('知识包'),'收到上一轮消息');
    await click('#undo-turn');check(await loc('#journal li').count()===3,'撤回一个回合');
    await click('#cipher');
    await click('[data-puzzle="0"] [data-answer="0"]');
    check((await text('[data-puzzle="0"] .explain')).length>0,'错误选项提示');
    for(const [n,key] of [1,0,2,0,2,1,0].entries()){
      await click('[data-puzzle="'+n+'"] [data-answer="'+key+'"]');
      await click('[data-puzzle="'+n+'"] [data-advance]');
    }
    check(await loc('.all-solved').isVisible(),'解开七个谜面');
    await click('#solve-again');check((await text('#riddle-count')).includes('0 / 7'),'重置谜面');

    await open('network/?count=12&growth=12');
    check(await loc('#net-sites button').count()===12,'十二个文明');
    await click('[data-policy="0"]');await click('#net-last');
    check((await text('#net-v-0'))==='12'&&(await text('#net-v-4'))==='0','全体静默');
    await click('[data-ending="2"]');
    check(+(await text('#net-v-3'))>0&&+(await text('#net-v-2'))>0,'第三方和联系');
    await click('#net-sites button:first-child');await show('#net-all');await click('#net-all');
    await click('#net-mail button >> nth=0');check(await loc('#net-all').isVisible(),'来信定位观察者');
    await click('#net-reset');check((await text('#net-year')).includes('0 年'),'恢复网络初态');
    await open('epochs/?clock=blue');
    check((await text('[data-value="1"]'))==='18,903,729','蓝星测年');
    await click('#eon-unit');check((await text('#period-scale')).includes('不足一个像素'),'线性时间比例');
    for(const key of ['echo','sleep','handover','voyage','blue','pocket']){
      await click('[data-interval="'+key+'"]');await loc('#passage').press('End');
      check(await loc('#eon-cuts button:last-child').getAttribute('aria-current')==='true','对时 '+key);
    }
    const count=await page.evaluate(()=>{
      const selectors=[...document.querySelectorAll('[data-history]')];
      const rows=JSON.parse(document.getElementById('history-data').textContent);
      for(const [i,b] of selectors.entries()){
        b.click();
        const query=new URL(document.getElementById('history-go').href).searchParams;
        if(query.get('eye')!==String(rows[i].eye)||query.get('event')!==rows[i].id)throw Error('对读错位 '+i);
        document.getElementById('history-window').close();
      }
      return selectors.length;
    });
    check(count===38,'五条历史 38 次联动');
    await open('trisolaris/?turn=tear&read=source&t=700');
    const current='[data-day]:not([hidden])';
    await show(current+' .evidence');
    check(!await loc(current+' .experience').isVisible()&&await loc('#turn-seek').inputValue()==='700','原著依据和巨月进度');
    await click('#turn-angle');
    await click('[data-voice="yes"]');
    await show(current+' .experience');
    const stops=await page.evaluate(()=>{
      const buttons=[...document.querySelectorAll('[data-jump]')];
      for(const [i,b]of buttons.entries()){
        b.click();
        const row=document.querySelector('[data-day]:not([hidden])');
        const [reader,cinema,record]=row.querySelectorAll('a');
        const q=new URL(cinema.href).searchParams;
        const time=.46*Number(row.dataset.start)+.54*Number(row.dataset.end);
        if(b.getAttribute('aria-current')!=='step'||row.querySelector('h2').textContent!==b.title)throw Error('位置错位 '+i);
        if(q.get('scene')!==row.dataset.sceneId||+q.get('t')!==Math.round(time*1000)||q.get('angle')!=='2')throw Error('重演错位 '+i);
        if(!record.hash||!reader.search.includes('part='))throw Error('参考缺失 '+i);
      }
      return buttons.length;
    });
    check(stops===15,'十五个时刻均可切换、查阅、重演');
    await click('#turn-ahead');await click('#days-play');
    await page.waitForFunction(()=>+document.getElementById('turn-seek').value>540);
    await click('#days-play');
    await page.waitForFunction(()=>{
       const p=new URLSearchParams(location.search);
       return p.get('turn')==='water'&&p.get('angle')==='2'&&p.get('t')===document.getElementById('turn-seek').value;
    });
    check(await loc('#days-play').getAttribute('aria-pressed')==='false','跨段循环回起点，暂停保存网址');
    await open('log/');
    check(await loc('#recent a').count()>0,'探索足迹');
    await click('#clear-log');await click('#approve-clear');
    check(await loc('#recent a').count()===0,'清除独立会话内的探索记录');
    await open('reader/');check((await text('#read-count')).includes('95 / 95'),'阅读位置独立于足迹');
    await open('');
    for(const width of [320,360,390,430]){
      await page.setViewportSize({width,height:760});
      const fits=await page.locator('.intro-actions a').evaluateAll(links=>links.every(a=>{
        const box=a.getBoundingClientRect();
        return box.left>=0&&box.right<=innerWidth&&a.scrollWidth<=a.clientWidth+1&&a.querySelector('span').getBoundingClientRect().height<32;
      }));
      check(fits&&(await text('#home-reader')).includes('95')&&(await text('#home-map')).includes('回到'),'带完整阅读记录的首页宽度 '+width);
    }
    if(errors.length)throw Error(errors.join(', '));
    return checked;
  }finally{page.off('response',response);page.off('pageerror',exception)}
}
