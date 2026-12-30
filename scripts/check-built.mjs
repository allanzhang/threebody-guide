#!/usr/bin/env node
// 静态产物巡检。使用项目已有的 HTML 解析器，对照真实文件、图谱和导航状态解析链接。
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'parse5';
const base=(process.env.BASE_PATH || '/').replace(/\/+$/, '');
const origin=new URL(process.env.SITE_URL || 'https://example.com').origin;
const root=join(process.cwd(),'dist');
const read=file=>readFileSync(join(root,file),'utf8');
const all=readdirSync(root,{recursive:true}).filter(file=>statSync(join(root,file)).isFile());
const files=new Set(all);
const pages=new Map(),saveIds=new Set(),titles=new Set(),articles=new Map();
const links=[],errors=[];
const error=(file,msg)=>errors.push(file+' — '+msg);
const add=(file,url)=>{if (url!=null) links.push([file,url]);};
const urlOf=file=>base+'/'+file.replace(/index\.html$/,'');
function visit(node,callback) {
  if(node.tagName) callback(node,Object.fromEntries(node.attrs.map(a=>[a.name,a.value])));
  for(const child of node.childNodes||[]) visit(child,callback);
}
for(const file of all.filter(name=>name.endsWith('index.html'))) {
  const html=read(file);
  const path=urlOf(file);
  const anchors=new Set(), states=new Set();
  let heading=0,canonical,title;
  const doc=parse(html);
  visit(doc,(node,attrs)=>{
    const tag=node.tagName;
    if(tag==='h1') heading++;
    if(tag==='title') title=node.childNodes[0]?.value;
    if(tag==='img' && (!('alt' in attrs)||!(attrs.src||attrs['data-file']))) error(file,'图片缺少 alt 或地址');
    if(attrs.id) {
      if(anchors.has(attrs.id)) error(file,'重复 id '+attrs.id);
      anchors.add(attrs.id);
    }
    if(attrs.id==='entry' && tag==='article') articles.set(path,[]);
    if(articles.has(path) && attrs.class?.split(' ').includes('paragraph')) articles.get(path).push(attrs.id);
    if(attrs.rel==='canonical') canonical=attrs.href;
    for(const key of ['src','href','data-file','data-art','data-detail','data-url','data-zoom','data-story']) add(file,attrs[key]);
    if(attrs.srcset) for(const part of attrs.srcset.split(',')) add(file,part.trim().split(/\s+/)[0]);
    if(attrs.property==='og:image') add(file,attrs.content);
    if(attrs['data-save']) {
      saveIds.add(attrs['data-save']);
      if(tag!=='button'||!Object.hasOwn(attrs,'disabled')) error(file,'收藏在脚本就绪前可点击 '+attrs['data-save']);
    }
    if(attrs['data-destination']) states.add(attrs['data-destination']);
    if(attrs.id==='kg-data') {
      const graph=JSON.parse(node.childNodes[0].value);
      for(const n of graph.nodes) { states.add(n.id);add(file,n.url); }
    }
  });
  if(heading!==1) error(file,'一级标题数量 '+heading);
  if(!title || titles.has(title)) error(file,'页面标题缺失或重复 '+title);
  titles.add(title);
  if(canonical!==origin+path) error(file,'规范地址错误 '+canonical+' 期望 '+origin+path);
  pages.set(path,new Set([...anchors,...states]));
}
const search=JSON.parse(read('search.json'));
const keys=new Set(search.map(entry=>entry.id));
if(keys.size!==search.length) error('search.json','重复搜索标识');
for(const row of search) {
  add('search.json',row.url);
  if (articles.has(row.url) || row.sections) {
    const anchors=articles.get(row.url);
    if (!anchors || anchors.length<3 || !row.sections || row.sections.length!==anchors.length+1 ||
        row.sections.some(([id,body],i)=>!body.trim()||id!==(i?anchors[i-1]:''))) {
      error('search.json','搜索无法定位正文段落 '+row.url);
    } else {
      for (const [id] of row.sections) if(id) add('search.json',row.url+'#'+id);
    }
    articles.delete(row.url);
  }
  if(!row.thumb)error('search.json','搜索结果缺图 '+row.id);
  else add('search.json',row.thumb);
}
for(const url of articles.keys())error('search.json','未收录长文 '+url);
for(const key of saveIds) if(!keys.has(key)) error('search.json','收藏不可检索 '+key);
const missing=new Set(pages.keys());
const locations=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
for(const loc of locations) {
  const url=new URL(loc);
  if (url.origin!==origin||!missing.delete(url.pathname)) error('sitemap.xml','多余或错误的页面地址 '+loc);
}
if(missing.size) error('sitemap.xml','缺少页面 '+[...missing].join(', '));
if(!read('robots.txt').includes(origin+base+'/sitemap.xml')) error('robots.txt','站点地图地址错误');
let internal=0;
for (const [file,raw] of links) {
  const url=new URL(raw,origin+urlOf(file));
  if(url.origin!==origin) continue; // 第三方链接单独人工核对
  internal++;
  const path=decodeURIComponent(url.pathname),hash=decodeURIComponent(url.hash.slice(1));
  if(!path.startsWith(base+'/')) {error(file,'站内地址丢失子路径 '+raw);continue;}
  if(pages.has(path)) {
    if(hash&&!pages.get(path).has(hash)) error(file,'目标锚点不存在 '+raw);
  } else if(!files.has(path.slice(base.length+1))) error(file,'目标文件不存在 '+raw);
}
if(errors.length) {
  console.error([...new Set(errors)].slice(0,25).join('\n'));
  throw new Error(errors.length+' 处构建结果异常');
}
console.log('✓ '+pages.size+' 个页面 / '+internal+' 个站内地址 / '+keys.size+' 条搜索结果 / '+saveIds.size+' 个可收藏条目 / 路径 '+(base||'/'));
