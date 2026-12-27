import test from 'node:test';
import assert from 'node:assert/strict';
import {books,events,chapters,eventById,conceptById,characterById,archives,links,readings,sortedEras,eraEvents,eraById} from '../src/lib/data.mjs';
import {buildGraph} from '../src/lib/knowledge-graph.mjs';
import {journeys,fleetRoute,observers,dossier,logFor,sceneEvents,scenes,sceneFor} from '../src/lib/chronology.mjs';
import {cues,entry,labels,scenePath,filmLocation,reelSegments,segmentAt} from '../src/lib/cues.mjs';
import {ruler,depths,fromRail,toRail,metric,nearestLayer,parseItinerary,routeKeys,stateAt,markersFor,storyLens} from '../src/lib/atlas.mjs';
import {localStamp} from '../src/lib/signals.mjs';
import {calendar,milestones,invasionAt,tracks,readingsFor,dateRatio,ratioYear,nearestDate} from '../src/lib/clocks.mjs';
import {days,phases} from '../src/lib/trisolaris.mjs';
import {compareDurations,intervals,lanes} from '../src/lib/eons.mjs';

const byKey=new Map(events.map((e,i)=>[e.id,i]));
const state=(name,eye)=>stateAt(events,byKey.get(name),eye);
const ids=(name,level,eye=0)=>markersFor(state(name,eye),level).map(m=>m.id);
const close=(x,y,eps=1e-9)=>assert.ok(Math.abs(x-y)<eps,x+' ≠ '+y);

test('按卷覆盖全部事件，主线不孤立，平行线和回声与故事推进分开',()=>{
  assert.deepEqual(books.map(b=>events.filter(e=>e.bookId===b.id).length),[61,66,93]);
  const all=new Set(chapters.flatMap(c=>c.events));
  assert.equal(all.size,220);
  for(const part of chapters)assert.ok(part.clue&&part.reading&&part.question.endsWith('？'),part.title);
  assert.equal(events.filter(e=>e.isMajorEvent).length,50);
  assert.ok(all.has('face-wall-plan-launch'));
  assert.ok(eventById.get('face-wall-plan-launch').isMajorEvent);
  const edges=new Set();
  for(const [from,to,kind] of links){
    assert.ok(byKey.get(from)<byKey.get(to));
    assert.ok(['story','parallel','echo'].includes(kind));
    edges.add(from+'→'+to);
  }
  assert.equal(edges.size,links.length);
  for(const [i,e] of events.entries()){
    assert.equal(e.order,i+1);
    assert.ok(all.has(e.id));
    if(!e.isMajorEvent)continue;
    if(i)assert.ok(links.some(([,b])=>b===e.id),e.title);
    if(i<events.length-1)assert.ok(links.some(([a])=>a===e.id),e.title);
  }
  assert.ok(readings.length>=45);
});

test('最后十分钟的两端同属威慑纪元，地球与深空行动之后才进入威慑后',()=>{
  const final=['handover-clock','deterrence-failure','hunter','four-d-fragment'];
  assert.deepEqual(eraEvents('era-deterrence').slice(-4).map(x=>x.id),final);
  assert.equal(eraEvents('era-broadcast')[0].id,'lost-world');
  const graph=buildGraph();
  for(const id of final){
    assert.equal(graph.nodeById.get('event:'+id).eraId,'era-deterrence');
    assert.ok(graph.edges.some(e=>e.source==='event:'+id&&e.target==='era:era-deterrence'));
  }
  for(const e of events){
    if(e.yearLabel.startsWith('威慑纪元'))assert.equal(e.eraId,'era-deterrence',e.id);
    if(/^(威慑后|广播纪元)/.test(e.yearLabel))assert.equal(e.eraId,'era-broadcast',e.id);
  }
});

test('平行纪元按叙事次序显示，避免把黑域开始年当作银河纪元元年',()=>{
  assert.equal(eraById.get('era-crisis').startYear,'201X');
  assert.equal(eraById.get('era-galaxy').startYear,2273);
  assert.equal(calendar.find(([id])=>id==='death-lines')[1],2687);
  const rows=sortedEras().flatMap(era=>eraEvents(era.id));
  assert.deepEqual(rows.map(e=>e.id),events.map(e=>e.id));
});

test('95 段均有独立细读与可定位的人物、概念、机构或地点',()=>{
  assert.deepEqual(books.map(b=>chapters.filter(c=>c.bookId===b.id).length),[36,25,34]);
  const ids=new Set(archives.map(a=>a.type+':'+a.id));
  for(const k of characterById.keys())ids.add('character:'+k);
  for(const k of conceptById.keys())ids.add('concept:'+k);
  const unique=new Set();
  for(const {title,text,detail,reading,threads} of chapters){
    assert.ok(detail?.length>=48&&detail!==text&&detail!==reading&&!unique.has(detail),title);
    unique.add(detail);
    assert.ok(threads.length>=3&&new Set(threads).size===threads.length,title);
    for(const key of threads)assert.ok(ids.has(key),title+' '+key);
  }
});

test('事件只能进入有明示关联的场景，每个落点都有对应分镜',()=>{
  const eventsSeen=new Set(),allScenes=new Set();
  for(const shot of scenes){
    const [name]=shot;
    assert.ok(!allScenes.has(name));allScenes.add(name);
    for(const timings of [cues[name],labels[name]].filter(Boolean)){
      assert.equal(timings[0][0],0);
      timings.forEach(([at,label],i)=>{
        assert.ok(label&&Number.isInteger(at)&&at<=1000&&(!i||timings[i-1][0]<at),name+' '+at);
      });
    }
    assert.ok(cues[name].length>=4);
    assert.ok(cues[name].every(([,title,copy])=>title&&copy));
    const clips=reelSegments(sceneEvents(shot));
    assert.equal(clips[0].start,0);
    for(const id of sceneEvents(shot)){
      assert.equal(segmentAt(clips,entry[id]).id,id,'分镜回读 '+id);
      assert.ok(eventById.has(id)&&!eventsSeen.has(id),id);
      eventsSeen.add(id);
      assert.equal(sceneFor(id),shot);
      assert.ok(Number.isInteger(entry[id])&&entry[id]>=0&&entry[id]<=1000,id);
      const params=new URL(scenePath(name,id),'https://local.invalid').searchParams;
      assert.equal(params.get('scene'),name);assert.equal(params.get('t'),String(entry[id]));
    }
  }
  assert.equal(eventsSeen.size,85);
  assert.equal(allScenes.size,25);
  assert.equal(Object.values(cues).flat().length,144);
  assert.deepEqual(eventsSeen,new Set(Object.keys(entry)));
  for(const [id,want] of Object.entries({'handover-clock':'handover','deterrence-failure':'handover','fairy-tales':'fable','galaxy-era-meeting':'miss','two-flee':'fleet','third-world':'wake','home-front':'cleaner','great-tear':'rend'}))assert.equal(sceneFor(id)[0],want);
  assert.equal(sceneFor('magic-in-constantinople'),undefined);
  assert.equal(sceneFor('bad-id'),undefined);
  assert.equal(filmLocation('forest',0,true,true),'?scene=forest&t=0&angle=2&quiet=1');
  assert.equal(filmLocation('city',80,false,true),'?scene=city&t=80');
});

test('三日之下的每个时刻都能回到导读、事件及可播放的镜头区间',()=>{
  assert.equal(new Set(days.map(d=>d.id)).size,15);
  assert.deepEqual([...new Set(days.map(d=>d.group))],phases.map((_,i)=>i));
  for(const row of days){
    assert.ok(row.voice&&row.record&&row.voice!==row.record,row.id);
    assert.ok(eventById.has(row.event)&&chapters.some(c=>c.events.includes(row.event)),row.id);
    assert.ok(scenes.some(s=>s[0]===row.scene),row.scene);
    assert.ok(0<=row.start&&row.start<row.end&&row.end<=1,row.id);
  }
});

test('五条局部历史只使用自身最新可见记录，未收到消息时没有倒灌',()=>{
  const seen=new Set();
  for(let eye=1;eye<observers.length;eye++){
    const log=logFor(eye);let last=-1;
    for(const [i,ev] of events.entries()){
      const r=dossier(events,i,eye);
      const known=log.has(ev.id);
      if(known){
        last=i;
        assert.ok(r.via&&r.title&&r.text&&r.task&&r.asset);
        assert.notEqual(ev.summary,r.text);
        assert.ok(!seen.has(r.text),ev.id);
        seen.add(r.text);
      }else assert.equal(r.title,'此时没有观测记录');
      assert.equal(r.seen,known);
      assert.equal(r.at,last);
      assert.equal(stateAt(events,i,eye).sourceId,events[last]?.id);
    }
    assert.equal(routeKeys(events,0,0,eye).length,log.size);
  }
  assert.ok(seen.size>=190);
  assert.equal(state('listener-warning',1).triKnown,false);
  assert.equal(state('trisolaran-reply',2).noCoordinates,true);
  assert.equal(state('trisolaran-fleet-launch',2).noCoordinates,false);
  assert.equal(state('light-hit',1).dead,false);
  assert.equal(state('trisolaris-destroyed',1).dead,true);
  assert.equal(state('broadcast-of-coordinates',1).signal,'');
  assert.match(state('broadcast-of-coordinates',1).record.text,/不能判断/);
  for(const eye of [1,2])assert.doesNotMatch(localStamp(eventById.get('broadcast-of-coordinates'),eye,true),/表决|广播/);
  assert.equal(state('listener-warning',1).pairKnown,false);
  assert.equal(state('listener-warning',2).pairKnown,false);
  assert.equal(state('first-departure',2).pairKnown,false);
  assert.equal(state('trisolaran-fleet-launch',2).pairKnown,true);
  assert.equal(state('first-departure',2).dxKnown,false);
  assert.equal(state('broadcast-of-coordinates',3).signal,'broadcast');
  assert.equal(state('message-arrives',1).record.seen,true);
  assert.equal(state('broadcast-of-coordinates',3).record.seen,true);
  assert.equal(state('universe-restart',4).flat,false);
  for(const [,eye,rows] of lanes)for(const [,,id] of rows)assert.ok(logFor(eye).has(id),id);
  for(const {eye,event} of intervals)assert.ok(logFor(eye).has(event),event);
});

test('每个观察者、事件和叙事尺度的标记都能定位，未知时不显示当地信息',()=>{
  const directory=new Set(archives.map(a=>a.id));
  for(const i of events.keys())for(const eye of observers.keys()){
    const s=stateAt(events,i,eye);
    if(s.record.seen)assert.ok(markersFor(s,storyLens(s)).length,events[i].id);
    for(const [level] of depths){
      const marks=markersFor(s,level);
      const used=new Set();
      if(s.blind)assert.deepEqual(marks,[]);
      for(const {id,p,label} of marks){
        assert.ok(label&&p.length===3&&p.every(Number.isFinite)&&!used.has(id),id);
        used.add(id);
        if(id==='zoom:1')continue;
        if(id.startsWith('concept:'))assert.ok(conceptById.has(id.slice(8)),id);
        else assert.ok(directory.has(id),id);
      }
    }
  }
});

test('生灭、毁伤、交接和降维改变标记，生态球不代表重启成功',()=>{
  assert.deepEqual(ids('magic-in-constantinople',3),['byzantium']);
  assert.ok(ids('ye-wenjie-redcoast',3).includes('coast'));
  assert.ok(!ids('ruins',3).includes('coast'));
  assert.ok(ids('war-room',3).includes('ruins')&&!ids('war-room',3).includes('coast'));
  assert.ok(ids('capture',2).includes('field'));
  for(const ev of events.slice(byKey.get('droplet-massacre')))assert.ok(!ids(ev.id,2).includes('field'));
  assert.ok(!ids('deterrence-failure',2).includes('sword'));
  assert.ok(ids('four-d-fragment',1).includes('ring-grave'));
  assert.ok(!ids('puddle',1).includes('ring-grave'));
  assert.ok(ids('light-hit',1).includes('three-ruins'));
  assert.ok(ids('flat-earth',2).includes('flat-earth'));
  assert.ok(!ids('flat-earth',2).includes('terra'));
  assert.deepEqual(ids('folded-home',2),['flat','flat-earth']);
  assert.ok(ids('galaxy-era-meeting',1).includes('blue'));
  assert.ok(ids('death-lines',1).includes('black-dx'));
  assert.deepEqual(ids('universe-restart',1),['concept:ecosphere','concept:memory-bottle']);
});

test('游戏、童话、舰船和两地通信定位到当时的对象',()=>{
  for(const [target,keys] of [
    ['game','three-body-game calendar-fire mozi-model triple-sun human-computer great-tear game-expedition'],
    ['fable','fairy-tales painting sailor deep-prince'],
    ['lake','ice-lake luo-ji-idyll tyler-lake family-sleep'],['grave','ant luo-ji-ye-wenjie life-switch'],
    ['post','listener-room listener-warning listener-judgment'],['ladder','sail-route ladder-plan'],
    ['drops','droplet-massacre deterrence-failure solar-jam'],['mantis','capture'],['quantum','two-flee bronze-quantum'],
    ['light-one','light-one'],['asia','asia-one light-two'],['star-ring-city','surrender'],['ring','wake-ring cheng-xin-escape'],
    ['revelation','paper-test'],['seed','cleaner home-front'],['third','third-world'],['concept:world-layers','cosmic-wars'],
    ['concept:snow-project','snow-engineering oil'],['concept:curvature-drive','wake-ban']
  ])for(const id of keys.split(' ')){
    const s=state(id);
    assert.ok(markersFor(s,storyLens(s)).some(m=>m.id===target),id);
  }
  for(const e of events.slice(byKey.get('crisis-era-begins')))assert.ok(!ids(e.id,3).includes('ruins'));
  assert.ok(!ids('listener-warning',1,1).includes('post'));
  assert.ok(!ids('curse-broadcast',1,2).includes('curse'));
  assert.ok(!ids('four-d-fragment',1,1).includes('ring-grave'));
});

test('第一舰队的六次距离读数与原著纪年吻合，观察者不能看全知测距',()=>{
  const stops=routeKeys(events,fleetRoute,0,0);
  assert.deepEqual(milestones.map(m=>m.id),stops);
  assert.deepEqual(milestones.map(m=>[m.year,m.remaining]),[[3,4.21],[8,4.2],[12,4.18],[20,4.15],[205,2.1],[208,2.07]]);
  for(const m of milestones){
    const s=state(m.id);
    assert.equal(invasionAt(eventById.get(m.id)),m);
    assert.equal(s.fleet,m);
    assert.ok(ids(m.id,1).includes('invasion'));
    for(let eye=1;eye<6;eye++)assert.ok(!state(m.id,eye).fleet);
  }
  assert.ok(!state('great-ravine').fleet);
});

test('时钟和空间尺可逆，银河盘上的四光年小于一个像素',()=>{
  for(let v=0;v<=500;v++)close(toRail(fromRail(v/100)),v/100);
  for(const [level,,step] of depths)assert.equal(nearestLayer(ruler[step].log),level);
  for(const {log,metres} of ruler){
    const result=metric(log,1000);
    close(result.metres/metres,1);
    assert.ok(result.mix<=1&&result.mix>=0);
  }
  const galactic=metric(ruler.find(s=>s.id==='galaxy').log,1000);
  close(galactic.disk,1000);close(galactic.pair,.04);close(galactic.dx,2.87);
  for(const [key,year] of calendar){
    const pos=dateRatio(year);
    close(ratioYear(pos),year,.000001);
    assert.equal(nearestDate(ratioYear(Math.round(pos*1e6)/1e6))[0],key);
  }
  for(const [i,mode] of tracks.entries())for(const [id] of mode)assert.ok(readingsFor(eventById.get(id),i));
  for(const [n] of journeys.entries()){
    const ids=routeKeys(events,n,0,0);
    assert.equal(new Set(ids).size,ids.length);
    for(const id of ids)assert.ok(byKey.has(id));
  }
  assert.deepEqual(parseItinerary('stone,invalid,stone,oil',events),['stone','oil']);
  assert.equal(parseItinerary(events.map(e=>e.id).join(','),events).length,36);
  const compare=id=>compareDurations(intervals.find(x=>x.id===id).pair,false);
  assert.equal(compare('echo').ratio,2);
  assert.equal(compare('handover').ratio,1);
  close(compare('blue').fraction*86400*1000,.2,.002);
  assert.equal(compare('pocket'),null);
  assert.equal(compare('sleep'),null);
});
