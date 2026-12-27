import { books, eras, characters, concepts, events, pageUrl, archives, categories, chapters } from '../lib/data.mjs';
import { scales } from '../lib/scale.mjs';
import { readings } from '../lib/editorial.mjs';

import { scenes } from '../lib/chronology.mjs';
export const GET = () => {
  const rows = [
    ['page','cosmos','探索','宇宙星图','选择文明视角，跟随时间观看航线与信号。','/cosmos/','观察者 航线'],
    ['page','reader','阅读','地球往事三部曲','按原著顺序解锁阅读段落。','/reader/','防剧透 章节 阅读进度'],
    ['page','lab','实验','宇宙实验室','通信延迟、文明博弈、黑域与高维空间。','/lab/','光速 实验'],
    ['page','archives','档案','宇宙档案','文明、地点与舰船。','/archives/','图鉴'],
    ...archives.map(a=>[a.type,a.id,categories[a.type],a.name,a.intro,'/archives/'+a.id+'/',a.detail+' '+a.echo]),
    ...scenes.map(([id,name,,,text])=>['scene',id,'场景',name,text,'/scenes/?scene='+id]),
    ...chapters.map((r,i)=>['part',i,'导读',r.title,r.section,'/reader/?part='+(i+1),r.text]),
    ...concepts.map(c => ['concept', c.id, '概念', c.name, c.tagline, '/concepts/' + c.id + '/', (c.alias || []).join(' ') + ' ' + c.inBook+' '+c.details+' '+c.science]),
    ...characters.map(c => ['character', c.id, '人物', c.name, c.tagline, '/characters/' + c.id + '/', c.who+' '+c.storyline+' '+c.choices]),
    ...events.map(e => ['event', e.id, '事件', e.title, e.yearLabel + ' · ' + e.summary, '/timeline/#' + e.id, e.turning+' '+e.details]),
    ...eras.map(e => ['era', e.id, '纪元', e.name, e.years, '/timeline/#era-' + e.id, e.intro]),
    ...books.map(b => ['book', b.id, '导读', b.title, b.intro, '/books/' + b.id + '/', b.opener]),
    ...readings.map(r => ['reading', r.id, '解读', r.title, r.lead, '/readings/' + r.id + '/', r.theme+' '+r.sections.flatMap(s=>[s.heading,...s.paragraphs]).join(' ')]),
    ['page', 'simulation', '实验', '三体模拟器', '改变初始位置，观察三颗恒星的轨道。', '/simulation/', '模拟 实验室 混沌 轨道'],
    ['page', 'voyage', '实验', '星际航行', '从月球到仙女座星系，比较地球与飞船经历的时间。', '/voyage/', '星图 距离 旅行 时钟 相对论 速度 航程'],
    ['page', 'scale', '实验', '宇宙尺度', '从质子到可观测宇宙，比较十四种长度。', '/voyage/scale/', '量级 缩放 标尺 漫游 '+scales.map(s=>s.name).join(' ')],
    ['page', 'graph', '图谱', '关系图谱', '找到三部曲中人物、事件与概念的联系。', '/graph/', '全景图谱'],
  ];
  return Response.json(rows.map(([type, id, kind, name, detail, route, keys]) =>
    ({id:type + ':' + id, kind, name, detail, url:pageUrl(route), keys})));
};
