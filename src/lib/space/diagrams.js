import {tableau,hypercube} from './tableaux.js';
import {gold,ice,tau} from './stage.js';
const {sin,cos,max,min}=Math;
// Low-power projection. Each film keeps its own geometry, shot changes and timeline.
export function stillDiagram(id,p,f,alt){
 if(['echo','fleet','four','foil','end','forest'].includes(id)){
   tableau(id,p,f,alt);return;
 }
 const {c,project,unit:u,star,line,ring}=f;
 const projectAt=(x,y,z=0)=>project(alt?[x*.65-z*.74,(y+z*.74)*.86,x*.74+z*.67]:[x,y,z]);
 const origin=projectAt(0,0),glow=(x,y,z,r,hue=gold)=>star(projectAt(x,y,z),r*u,hue);
 const draw=(arr,tone=ice,w=1.28)=>line(arr.map(pt=>projectAt(...pt)),tone,w);
 const world=(pt,r,tone=ice)=>{
   const g=c.createRadialGradient(pt[0]-r*.29,pt[1]-r*.61,0,pt[0],pt[1],r);
   g.addColorStop(0,'#ffffe6');g.addColorStop(.35,tone);g.addColorStop(.96,'#011020');g.addColorStop(1,tone);
   c.fillStyle=g;c.beginPath();c.arc(...pt.slice(0,2),r,0,tau);c.fill();
 };
 const track=(a,b,k,tone)=>{
   const now=a.map((v,i)=>v+(b[i]-v)*k);
   draw([a,b],tone+'58');draw([a,now],tone);glow(...now,.085,tone);
 };
 switch(id){
 case 'cycles':case 'suns':
   for(let j=0;j<3;j++){
     const y=id==='cycles'?.51*cos(p*tau+j*.4):.06+(p-.4)*.76+j*.1;
     glow((j-1)*.55,y,0,.68-j*.14,j===1?ice:gold);
     for(let i=0;i<6;i++)ring(projectAt((j-1)*.55,y),u*(.13-.025*j+i*.006),'#ffdfb567');
   }
   draw(Array.from({length:60},(_,i)=>[i*.041-1.2,-.24+.071*sin(i*2)+cos(i*1.61)*.06,0]),gold);break;
 case 'rend':{
   const f=max(0,min(1,(p-.39)*4.4));
   for(let i=0;i<3;i++){
     const reach=(p-[.17,.33,.46][i])/.15;
     if(reach<.82)glow((i===1?-.64:.61)-max(0,reach)*1.16,.53-.28*max(0,reach),.3,max(.06,.87-Math.abs(reach)));
   }
   const a=projectAt(-.37*f,-.1),b=projectAt(.55*f,-.09+.19*f);
   if(f>.21&&p<.755)for(let k=0;k<19;k++)draw(Array.from({length:26},(_,i)=>[-.27*f+.029*i*f,-.1+.0072*i*f+.034*sin(i*.25+k+p*41),.03*k]),k%4?'#fe981a9d':'#fff2b7');
   if(p>.58&&p<.9)for(let i=0;i<18;i++)ring(a,u*(.56+.004*i)*min(1,(.946-p)*5),'#ebb39281',.23,.12);
   if(f>.11)world(b,.245*u,p<.68?gold:'#dfccb4');
   world(a,(.415-.056*f)*u,p>.28&&p<.851?gold:ice);break;
 }
 case 'computer':
   if(p>=.655){
     const k=(p-.655)/.345;
     world(projectAt(-.68,-.11),.23*u);
     for(let i=0;i<3;i++)glow(-.16+.39*i,.017+.08*i+max(0,1-k*1.72)*(i%2?-.32:.24),0,.57-.072*i,gold);
     if(k>.44)for(let j=0;j<46;j++)draw([[-.62,.16*sin(j)-.11,0],[-.57+(k-.44)*.48,-.067+.114*cos(j),.13]],ice+'97');
     break;
   }
   p/=.655;
   for(let j=0;j<24;j++)for(let i=0;i<46;i++){
     const a=(i-23)*.039,b=(j-12)*.047;
     const on=i+j*.64<62*p;
     draw([[a,b,j*.048],[a,b+.026,j*.048]],on?gold:ice,2);
   }break;
 case 'departure':case 'battle':
   for(let j=0;j<(id==='battle'?7:98);j++){
     const b=id==='battle'?(j<5?.28:-.21)+sin(j*2.1)*.12:(j%13-6)*.061;
     if(id==='battle'&&p>.37+j*.071&&j!==0&&j!==5)continue;
     const x=-.86+.063*(j%7);
     track([x,b,0],[x+1.16,b+sin(j*14)*.11,.63],p,j<5?ice:gold);
   }break;
 case 'sophon':
   world(origin,.243*u);
   for(let i=0;i<28;i++)ring(origin,u*(.26+sin(p*3.14)*.47),'#93dfff78',.52*cos(tau*i/28)**2+.21,tau*i/28+p);
   break;
 case 'canal':
   for(let j=0;j<11;j++){
     const x=2.1*min(.812,p)-1.05+max(p-.771,0)*j*.116,y=.026*j-.16;
     draw([[x-.62,y,0],[x+.53,y,0],[x+.63,y+.025,0]],ice,2.1);
   }
   for(let i=0;i<12;i++)draw([[0,-.18+.033*i,-1.91],[0,-.18+.033*i,1.74]],gold);
   break;
 case 'stair':
   for(let j=0;j<12;j++)glow(j*.14-.79,.06,0,.06+.16*max(0,1-14*Math.abs(p-j/12)),gold);
   ring(projectAt(p*1.64-.81,.06+max(p-.67,0)*.8),.27*u,ice,.32,p*.54);
   break;
 case 'city':
   for(let j=0;j<15;j++){
     const a=.89*cos(j*3.675),h=sin(j*17)*.24+.4,z=j*.052;
     draw([[a,-.64,z],[a,h,z]],ice,1.8);
     for(let k=0;k<4;k++)ring(projectAt(a,h-k*.15,z),u*(.082+k*.015),p>.31?gold:ice,.25);
   }break;
 case 'grave':
   glow(0,0,0,.73);
   for(let j=0;j<116;j++){
     const a=j*2.4+p,r=.44+(j%13)*.025;
     glow(cos(a)*r,.6*sin(a)*r,cos(a*4)*.31,.028+.015*sin(p*tau*6),ice);
   }break;
 case 'handover':
   world(projectAt(0,-.23),u*.45);
   for(let i=0;i<6;i++)track([i*.32-.76,.71,0],[i?i*.14-.39:-.71,i?.14:.24,0],min(1,p/(.784+i*.038)),p<.784+i*.038?gold:'#ff5f46');break;
 case 'strike':
   world(projectAt(-.41,-.16),.23*u,gold);glow(.24,.21,0,.64);
   track([.94,.53,0],[.24,.21,0],min(1,p*2.6),ice);
   for(let i=0;i<14;i++)ring(projectAt(.24,.21),max(.01,p-.38)*u*(1.8-i*.05),'#ffb87b88');break;
 case 'fable':{
   const x=p-.5;draw([[x-.21,-.15],[x+.17,-.15],[x+.26,-.11],[x-.31,-.11],[x-.21,-.15]],gold,2);
   draw([[x,-.12],[x,.39],[x-.19,-.08],[x,-.08]],gold,2);
   for(let i=0;i<31;i++)ring(projectAt(cos(i*2.4)*.71,(i*.14+p)%1.24-.29,sin(i)*.3),(.02+.05*sin(i)**2)*u,ice);break;
 }
 case 'shelter':
   world(projectAt(-.4,.18),.55*u,gold);
   for(let i=0;i<23;i++)ring(projectAt(.13+i*.021,-.05+i*.002,i*.059),u*.28,ice,.67+p*.32,.25);
   break;
 case 'cleaner':
   for(let i=0;i<8;i++)ring(origin,u*(.67+i*.019),i%2?gold:ice,.72,p*.52);
   track([-.41,-.21,0],[.29,.13,0],min(1,p*1.84),gold);
   glow(.29,.13,0,.33,gold);ring(projectAt(-.41+.7*p,-.21+.34*p),u*.17,ice);
   break;
 case 'wake':
   for(let i=0;i<61*p;i++)ring(projectAt(i*.029-.87,.15*cos(i*.103),.23),u*.095,ice,.37);
   world(origin,.3*u);if(p>.49){c.fillStyle='#010207';c.beginPath();c.arc(origin[0],origin[1],(p-.49)*u,0,tau);c.fill();ring(origin,(p-.49)*u,ice)}break;
 case 'layers':{
   const pts=hypercube(3.14*p);
   pts.forEach((v,i)=>{for(const j of [1,2,4,8])if(!(i&j))draw([v,pts[i^j]].map(([x,y,z])=>[x,y*(1-.91*p),z]),j===8?gold:ice)});
   break;
 }
 case 'miss':
   world(projectAt(.19,-.16),u*.46,p<.598?ice:'#c292ff');
   for(let i=0;i<5;i++)draw(Array.from({length:43},(_,j)=>[j*.047-1,.24*sin(i+j*.14)+.17*i-.37,.17]),'#020513',1+p*12);
   track([-.81,.12,.13],[.36,-.14,.1],p,gold);break;
 }
}
