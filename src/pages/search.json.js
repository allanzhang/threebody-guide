import { books, eras, characters, concepts, events, pageUrl } from '../lib/data.mjs';
import { scales } from '../lib/scale.mjs';
import { readings } from '../lib/editorial.mjs';

export const GET = () => {
  const rows = [
    ...concepts.map(c => ['concept', c.id, '概念', c.name, c.tagline, '/concepts/' + c.id + '/', (c.alias || []).join(' ') + ' ' + c.inBook]),
    ...characters.map(c => ['character', c.id, '人物', c.name, c.tagline, '/characters/' + c.id + '/', c.who]),
    ...events.map(e => ['event', e.id, '事件', e.title, e.yearLabel + ' · ' + e.summary, '/timeline/#' + e.id, e.turning]),
    ...eras.map(e => ['era', e.id, '纪元', e.name, e.years, '/timeline/#era-' + e.id, e.intro]),
    ...books.map(b => ['book', b.id, '导读', b.title, b.intro, '/books/' + b.id + '/']),
    ...readings.map(r => ['reading', r.id, '解读', r.title, r.lead, '/readings/' + r.id + '/', r.theme]),
    ['page', 'simulation', '实验', '三体模拟器', '改变初始位置，观察三颗恒星的轨道。', '/simulation/', '模拟 实验室 混沌 轨道'],
    ['page', 'voyage', '实验', '星际航行', '从月球到仙女座星系，比较地球与飞船经历的时间。', '/voyage/', '星图 距离 旅行 时钟 相对论 速度 航程'],
    ['page', 'scale', '实验', '宇宙尺度', '从质子到可观测宇宙，比较十四种长度。', '/voyage/scale/', '量级 缩放 标尺 漫游 '+scales.map(s=>s.name).join(' ')],
    ['page', 'graph', '图谱', '关系图谱', '找到三部曲中人物、事件与概念的联系。', '/graph/', '全景图谱'],
  ];
  return Response.json(rows.map(([type, id, kind, name, detail, route, keys]) =>
    ({id:type + ':' + id, kind, name, detail, url:pageUrl(route), keys})));
};
