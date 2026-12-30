import {characterAliases} from '../lib/character-stories.mjs';
import {searchableSections} from '../lib/encyclopedia.mjs';
import {throughlines} from '../lib/throughlines.mjs';
import {thumbFor} from '../lib/plates.mjs';
import { books, eras, characters, concepts, events, pageUrl, archives, categories, chapters, pictureCaptions } from '../lib/data.mjs';
import { days } from '../lib/trisolaris.mjs';
import { scales } from '../lib/scale.mjs';
import { readings } from '../lib/editorial.mjs';

import { scenes } from '../lib/chronology.mjs';
import { story } from '../lib/story.mjs';
export const GET = () => {
  const rows = [
    ['page','story','导读','故事主线','从红岸的回信到最后的生态球，按十个问题串起前因后果。','/story/','时间线 时空关系 来龙去脉 从哪里开始 三部曲 剧情梗概'],
    ['page','timeline','导读','纪元时间线','按事件发生的年代查找，比较太阳系和银河人类的纪年。','/timeline/','年代 公元 年表 大事记 时空关系'],
    ...story.map(s=>['story',s.id,'主线',s.question,s.when+' · '+s.name,'/story/#'+s.id,[...s.text,s.result,s.caption,s.more[0]].join(' ')]),
    ['page','trisolaris','文明史','三日之下 · 三体文明史','沿十五个时刻对照三体游戏、通信记录和后世所知。','/trisolaris/','三日 历法 复苏 监听 脱水 远征'],
    ...days.map(d=>['day',d.id,'文明史',d.title,d.stamp+' · '+d.label,'/trisolaris/?turn='+d.id,[d.voice,d.record].join(' ')]),
    ['page','network','实验','深空来信 · 文明网络','推演光年之外的猜疑、合作、第三方与技术增长。','/network/','博弈 发展 技术爆炸 猜疑链 旁听 黑暗森林'],
    ['page','epochs','探索','时间深处','亨特号的十六天和蓝星的千万年。沿五条文明历史回望六组时间。','/epochs/','船钟 时间延迟 年代 文明 624 18,903,729 18903729'],
    ['page','log','探索','探索记录','最近停留、文明足迹和个人阅读进度。','/log/','历史 收藏 路径'],
    ['page','cipher','实验','云天明的童话解谜','尝试推断七条线索，再和后来发生的事对照。','/lab/#cipher','童话 线索 解码'],
    ['page','sunlight','实验','雪地工程 · 远方的望远镜','维持信号继续或中断，一台望远镜先看见什么？','/lab/#sunlight','遮光 日光编码 摇篮 罗辑 信号光程 3614'],
    ['page','minutes','实验','最后十分钟 · 两地对读','对照地球与深空各自的见闻，推演两舰表决。','/lab/#minutes','624 944 票数'],
    ['page','cosmos','探索','宇宙星图','选择文明视角，跟随时间观看航线与信号。','/cosmos/','观察者 航线'],
    ['page','reader','阅读','地球往事三部曲','按原著顺序解锁阅读段落。','/reader/','防剧透 章节 阅读进度'],
    ['page','lab','实验','宇宙实验室','通信延迟、文明博弈、黑域与高维空间。','/lab/','光速 实验'],
    ['page','archives','档案','宇宙档案','文明、组织、地点与舰船。','/archives/','图鉴'],
    ['page','concepts','百科','宇宙百科','读懂器物的来历、文明的兴衰和背后的科学。','/concepts/','名词解释 插图 图鉴 词典'],
    ...throughlines.map(l=>['question',l.key,'问题',l.question,l.explain,'/timeline/?line='+l.key,'前因 后果 线索']),
    ...archives.map(a=>[a.type,a.id,categories[a.type],a.name,a.intro,'/archives/'+a.id+'/',categories[a.type],searchableSections('archives',a)]),
    ...scenes.map(([id,name,,,text])=>['scene',id,'场景',name,text,'/scenes/?scene='+id]),
    ...chapters.map((r,i)=>['part',i,'导读',r.title,r.section+' · '+r.clue,'/reader/?part='+(i+1),[r.text,r.detail,r.reading,r.question,books.find(b=>b.id===r.bookId).title].join(' ')]),
    ...concepts.map(c => ['concept', c.id, '概念', c.name, c.tagline, '/concepts/' + c.id + '/', [c.alias?.join(' '),pictureCaptions[c.id]].join(' '),searchableSections('concepts',c)]),
    ...characters.map(c => ['character', c.id, '人物', c.name, c.tagline, '/characters/' + c.id + '/', characterAliases(c).join(' '),searchableSections('characters',c)]),
    ...events.map(e => ['event', e.id, '事件', e.title, e.yearLabel + ' · ' + e.summary, '/timeline/#' + e.id, [e.turning,e.details,e.note].join(' ')]),
    ...eras.map(e => ['era', e.id, '纪元', e.name, e.years, '/timeline/#era-' + e.id, e.intro]),
    ...books.map(b => ['book', b.id, '导读', b.title, b.intro, '/books/' + b.id + '/', b.opener]),
    ...readings.map(r => ['reading', r.id, '解读', r.title, r.lead, '/readings/' + r.id + '/', r.theme+' '+r.sections.flatMap(s=>[s.heading,...s.paragraphs]).join(' ')]),
    ['page', 'simulation', '实验', '三体模拟器', '改变初始位置，观察三颗恒星的轨道。', '/simulation/', '模拟 实验室 混沌 轨道'],
    ['page', 'voyage', '实验', '星际航行', '从月球到仙女座星系，比较地球与飞船经历的时间。', '/voyage/', '星图 距离 旅行 时钟 相对论 速度 航程'],
    ['page', 'scale', '实验', '宇宙尺度', '从质子到可观测宇宙，比较二十种长度。', '/voyage/scale/', '量级 缩放 标尺 漫游 '+scales.map(s=>s.name).join(' ')],
    ['page', 'graph', '图谱', '关系图谱', '找到三部曲中人物、事件与概念的联系。', '/graph/', '全景图谱'],
  ];
  return Response.json(rows.map(([type, id, kind, name, detail, route, keys, sections]) =>
    ({id:type + ':' + id, kind, name, detail, url:pageUrl(route), keys, sections, thumb:thumbFor(type,id)})));
};
