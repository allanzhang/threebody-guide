async page=>{
 const base=await page.locator('#mast .brand').evaluate(a=>a.href);
 if(!/^http:\/\/(127\.0\.0\.1|localhost):/.test(base))throw Error('请使用独立的本地预览会话');
 const checks=[],errors=[];
 const fail=e=>errors.push(e.message);
 const response=r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())};
 const check=(ok,message)=>{if(!ok)throw Error(message+' '+page.url());checks.push(message)};
 const loc=s=>page.locator(s).first(),click=s=>loc(s).click(),read=s=>loc(s).innerText();
 const input=(s,v)=>loc(s).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},v);
 const active=id=>page.waitForFunction(id=>{
   const b=document.getElementById(id);
   return b?.getAttribute('aria-pressed')==='true'&&!!document.getElementById('lab-'+id)?.offsetHeight;
 },id);
 const lab=base+'lab/';
 page.on('pageerror',fail);page.on('response',response);
 page.setDefaultTimeout(18000);
 try{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(lab,{waitUntil:'load'});
  const ids=await page.locator('.lab-reel button').evaluateAll(els=>els.map(b=>b.id));
  check(ids.join(' ')==='signal choice domain slice sunlight cipher minutes','七个原有实验和地址全部保留');
  for(const width of [1440,1024,820,701,390,320]){
   await page.setViewportSize({width,height:width<500?824:900});
   for(const id of ids){
    await click('#'+id);await active(id);
    const issues=await page.evaluate(async id=>{
     const stage=document.getElementById('lab-'+id);
     const list=[];
     if(document.documentElement.scrollWidth>innerWidth+1)list.push('出现横向滚动');
     if(document.querySelectorAll('[data-test]:not([hidden])').length!==1)list.push('切幕异常');
     for(const img of stage.querySelectorAll('img')) {
      if(!img.offsetWidth)continue;
      img.loading='eager';await img.decode();
      if(!img.naturalWidth)list.push('图像为空');
     }
     for(const el of stage.querySelectorAll('h2,button,input,select,.story-line')){
      if(!el.offsetWidth)continue;
      const box=el.getBoundingClientRect();
      if(box.x< -1||box.right>innerWidth+1||el.scrollWidth>el.clientWidth+4)list.push(el.textContent.trim().slice(0,16)+' 裁切');
     }
     if(id==='signal'){
       const box=stage.querySelector('.beam').getBoundingClientRect();
       const left=box.x+box.width*840/1983,right=box.x+box.width*1800/1983;
       if(left<0||right>innerWidth+3)list.push('天线或目标星不在画面内');
     }
     return list;
    },id);
    if(issues.length)throw Error(width+' '+id+' '+issues.join('、'));
   }
   checks.push(width+' 像素下七幕可用，焦点主体在画面内');
  }
  await page.setViewportSize({width:390,height:844});
  await click('#signal');
  await click('#lab-signal .tune');
  await input('#lab-signal input',12);
  await input('#lab-signal label:last-child input',7);
  check((await read('#lab-signal .preview')).includes('2002'),'改为十二光年，等七年回信，1971 年发出、2002 年收到');
  await click('#lab-signal dialog .primary');await click('#launch');
  check((await read('#echo-story')).includes('31 年'),'减少动态效果时可直接看到结果');
  await click('[data-echo="1"]');
  check((await read('#echo-story')).includes('1983'),'点年份跳回抵达时刻');
  await click('#lab-signal .tune');await click('#lab-signal .reset');await page.keyboard.press('Escape');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await click('#launch');
  await page.waitForFunction(()=>document.querySelector('.packet').getAttribute('opacity')==='1');
  await click('#launch');
  const progress=()=>loc('.echo-line').evaluate(el=>el.style.getPropertyValue('--progress'));
  const stopped=await progress();
  await page.waitForTimeout(130);
  check(stopped===await progress()&&(await read('#launch')).includes('继续'),'发射途中可以暂停');
  await click('#launch');
  await page.waitForFunction(()=>document.querySelector('[data-echo="3"]').getAttribute('aria-pressed')==='true');
  check((await read('#echo-story')).includes('1979')&&(await read('#echo-story')).includes('8 年'),'继续发射，动画和年份在 1979 年同步完成');
  await click('#choice');
  check(await loc('[data-choice] small').isHidden(),'选择之前不透露得失');
  await click('[data-choice="1"]');
  check((await read('#decision')).includes('38 点'),'选择后看见结果');
  await click('#lab-choice .tune');
  await input('#lab-choice label:last-child input',100);
  await click('#lab-choice dialog .primary');
  check((await read('#decision')).includes('收益 32 点'),'改变合作收益，结果随之变化');
  await click('#start-rounds');
  await click('[data-move="1"]');for(let i=0;i<3;i++)await click('[data-move="0"]');
  check((await read('#news')).includes('知识包'),'修改后的参数进入多轮推演');
  await click('#domain');
  await click('#escape-test');
  await page.waitForFunction(()=>document.getElementById('domain-story').textContent.includes('没能越过'));
  check(await page.evaluate(()=>{
    const center=selector=>{
      const box=document.querySelector(selector).getBoundingClientRect();
      return [box.left+box.width/2,box.top+box.height/2];
    };
    const [x,y]=center('.escape .photon'),[a,b]=center('.escape .barrier');
    return Math.hypot(x-a,y-b)<.1;
  }),'受阻的光点准确停在图上的边界');
  await input('#lab-domain input',60);await click('#escape-test');
  await page.waitForFunction(()=>document.getElementById('domain-story').textContent.includes('光越过'));
  checks.push('降低和提高光速，两种逃逸结果均能演示');
  await click('#slice');
  await input('#lab-slice input',88);check((await read('#radius')).includes('一点'),'切面相切');
  await input('#lab-slice input',0);check((await read('#radius')).includes('88.00'),'中心截面半径最大');
  await click('#pass');
  await page.waitForFunction(()=>document.getElementById('pass').textContent.includes('暂停'));
  await click('#pass');
  await input('#lab-slice input',100);check((await read('#radius')).includes('没有相交'),'手动改变切片位置能中止播放');
  await click('#sunlight');await click('[data-hold="no"]');await click('[data-elapsed="2"]');
  check(await page.locator('.maps .received').count()===90,'中断维持信号后可看三张星图');
  await click('#cipher');await click('.puzzle-img');await loc('#quick-view img').evaluate(img=>img.decode());await page.keyboard.press('Escape');
  await click('[data-puzzle="0"] [data-answer="1"]');await click('[data-puzzle="0"] [data-advance]');
  check(await loc('[data-puzzle="1"]').isVisible(),'放大谜面后可答题并进入下一条');
  await click('#minutes');await click('[data-phase="3"]');await click('[data-vote="944"]');
  check((await read('#vote-result')).includes('可以广播'),'对照两地并完成表决');
  await page.waitForURL(lab+'#minutes');
  await page.reload({waitUntil:'load'});await active('minutes');
  await loc('#minutes').press('ArrowRight');await active('signal');
  check(await loc('#launch').isVisible(),'刷新保留实验，键盘可以从最后一幕回到第一幕');
  check(!errors.length,'浏览器与文件响应无异常 '+errors.join(' '));
  return checks;
 }finally{
  await page.emulateMedia({reducedMotion:'no-preference'});
  page.off('pageerror',fail);page.off('response',response);
 }
}
