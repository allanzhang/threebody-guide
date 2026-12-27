// 离线生成半度网格，前端只查经度区间，不在浏览器加载地图引擎。
// node scripts/land-mask.mjs <含 world-atlas 和 topojson-client 的 node_modules 目录>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
if (!process.argv[2]) throw Error('缺少数据目录');
const require = createRequire(resolve(process.argv[2], '../package.json'));
const { feature } = require('topojson-client');
const land = require('world-atlas/land-110m.json');
const shapes = feature(land,land.objects.land).features.flatMap(({geometry:g})=>
  g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const rows=[];
for (let j=0; j<360; j++) {
  const lat=-90 + (j+.5)*.5;
  const row=[];
  for(const polygon of shapes) {
    for(const ring of polygon) {
      for(let k=1;k<ring.length;k++) {
        const [x1,y1]=ring[k-1], [x2,y2]=ring[k];
        if ((y1<=lat)===(y2<=lat)) continue;
        const x=x1+(lat-y1)*(x2-x1)/(y2-y1);
        row.push(Math.round(x*2));
      }
    }
  }
  if(row.length%2) throw Error('未闭合的海岸线');
  rows.push(row.sort((a,b)=>a-b));
}
writeFileSync('src/lib/space/land.json','[\n'+rows.map(row=>'  '+JSON.stringify(row)).join(',\n')+'\n]\n');
const license=readFileSync(require.resolve('world-atlas/LICENSE'),'utf8');
writeFileSync('public/universe/land-license.txt','Coastline data derived from Natural Earth, via world-atlas 2.0.2.\nhttps://github.com/topojson/world-atlas\n\n'+license);
