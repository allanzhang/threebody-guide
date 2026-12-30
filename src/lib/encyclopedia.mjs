import {books,chapters,archives,concepts,characters,categories,companionEntries,loadArticles,pageUrl,eventById} from './data.mjs';
import {tokenize} from './terms.mjs';
import {readingPath} from './reading-path.mjs';
import {relatedReadings} from './editorial.mjs';

export const entries = {concepts,characters,archives};
export const articles = Object.fromEntries(Object.keys(entries).map(key=>[key,loadArticles(key)]));

export function articleFor(family,item) {
  const record=articles[family].get(item.id);
  if(!record) throw Error('缺少长文 '+family+'/'+item.id);
  return record;
}

export function articleText(article) {
  return [article.lead,...article.sections.flatMap(s=>[s.title,...s.paragraphs])].join(' ');
}

// Inserted sections can use a stable id without displacing earlier shared URLs.
function anchorFor(family,i,section) {
  if(section.anchor)return section.anchor;
  return family==='archives' ? ['what','echo'][i]||'part-'+i : 'part-'+i;
}

// Compact sections for body-only matches in site search. The lead belongs at the top.
export function searchableSections(family,item) {
  const {lead,sections}=articleFor(family,item);
  return [['',lead],...sections.map((s,i)=>
    [anchorFor(family,i,s),[s.title,...s.paragraphs].join('\n')]
  )];
}

const directory=new Map(Object.entries(entries).flatMap(([family,items])=>
  items.map(item=>[pageUrl('/'+family+'/'+item.id+'/'),{item,family}])
));
// The same subject sometimes has a second, separately illustrated dossier.
// Name the other page's specific angle only once, after the article.
const companions=new Map();
for(const {archive,concept,aboutArchive,aboutConcept} of companionEntries){
  const a=pageUrl('/archives/'+archive+'/');
  const c=pageUrl('/concepts/'+concept+'/');
  for(const href of [a,c]){
    if(!directory.has(href)||companions.has(href))throw Error('档案与百科对应关系有误 '+href);
  }
  companions.set(a,{href:c,label:'宇宙百科',description:aboutConcept});
  companions.set(c,{href:a,label:categories[directory.get(a).item.type]+'档案',description:aboutArchive});
}
const common=new Set(['太阳','地球','三颗太阳','银河系','大宇宙','公墓','质子','水星','冥王星']);
const background=new Set(concepts.filter(c=>!c.events.length).map(c=>c.id));

// Use the same dictionary as the illustrated popovers, but give readers ordinary
// article links here. An alias and a canonical name share one destination.
export function compose(family,item) {
  const article=articleFor(family,item);
  const own=pageUrl('/'+family+'/'+item.id+'/');
  const companion=companions.get(own);
  const length=articleText(article).length;
  // Longer articles often introduce the people in their later chapters much later.
  const linkLimit=Math.min(36,Math.max(13,Math.ceil(length/170)));
  const linked=new Map();
  const mentioned=new Map();
  const exclude=new Set([item.name]);
  const skipBook=t=>/《[^》]*$/.test(t);
  function annotate(text){
    let n=0,offset=0;
    return tokenize(text, [item.name]).map(t=>{
      const start=offset;
      offset+=typeof t==='string'?t.length:t.word.length;
      if(typeof t==='string') return t;
      const ref=directory.get(t.href);
      if(!ref||t.href===own||t.href===companion?.href||ref.item.name===item.name||common.has(t.word)
         ||skipBook(text.slice(0,start))
         ||(t.word==='光速'&&text.slice(Math.max(0,start-1),start)==='超')
         ||(t.word==='水滴'&&(text[start-1]==='小'||text.startsWith('散射',offset)||text[start-1]==='雨'))
      ) return t.word;
      if(!mentioned.has(ref.item.name)) mentioned.set(ref.item.name,{href:t.href,...ref});
      if(exclude.has(t.name)||linked.has(t.href)||n>=2||linked.size>=linkLimit)return t.word;
      n++;
      linked.set(t.href,ref);
      exclude.add(t.name);
      return {word:t.word,name:t.name,href:t.href};
    });
  }
  const lead=annotate(article.lead);
  const sections=article.sections.map((s,i)=>({
    title:s.title,anchor:anchorFor(family,i,s),picture:s.picture,
    paragraphs:s.paragraphs.map(annotate)
  }));
  const citations=books.flatMap(book=>{
    const parts=article.parts.filter(n=>chapters[n-1].bookId===book.id).map(n=>({n,...chapters[n-1]}));
    return parts.length?[{book,parts}]:[];
  });
  const relations=[...mentioned.values()].map(({href,item,family})=>({href,name:item.name,family}));
  const tags=['characters','concepts','archives'].map(key=>{
    const list=relations.filter(ref=>ref.family===key);
    // A shared event alone can connect people who never meet. Only surface
    // subjects explicitly named by this article, prioritizing curated ties.
    const priority=key==='characters'?item.characters:key==='concepts'?item.related||item.concepts:[];
    const preferred=new Set((priority||[]).map(id=>pageUrl('/'+key+'/'+id+'/')));
    list.sort((a,b)=>Number(preferred.has(b.href))-Number(preferred.has(a.href)));
    return {label:{characters:'人物',concepts:'概念',archives:'宇宙档案'}[key],links:list.slice(0,5)};
  }).filter(row=>row.links.length>0);
  const eligible=relatedReadings(family,item.id);
  const essays=article.essays?article.essays.map(id=>{
    const match=eligible.find(r=>r.id===id);
    if(!match)throw Error('本条目与延伸阅读缺少直接关联 '+own+' '+id);
    return match;
  }):eligible.slice(0,3);
  const direct=item.events.map(id=>eventById.get(id));
  const {event,step,background:comparison}=readingPath(item);
  return {lead,sections,citations,tags,companion,essays,direct,event,step,comparison,
    background:family==='concepts'&&background.has(item.id),
    minutes:Math.max(1,Math.ceil(length/340))};
}
