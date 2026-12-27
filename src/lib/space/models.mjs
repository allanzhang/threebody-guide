import rows from './land.json' with { type: 'json' };

// 经纬网为 Natural Earth 的陆地轮廓，行从南到北，每个交点间隔半度。
// 只区分陆地和海洋，没有国界、灯光分布或实时天气数据。
export function isLand(longitude, latitude) {
  const row = rows[Math.min(359,Math.max(0,Math.floor((latitude+90)*2)))];
  const x = ((longitude+180)%360+360)%360*2 - 360;
  for (let j=0; j<row.length; j+=2) {
    if (x>=row[j] && x<row[j+1]) return true;
  }
  return false;
}

const {sin,cos,PI,sqrt,log,abs,min,max} = Math;
const tau = 2*PI;
const gold=[1,.62,.23], amber=[1,.36,.095], red=[1,.12,.07], hot=[1,.88,.67];
const ice=[.55,.83,1], blue=[.14,.48,1], cyan=[.2,.92,1], snow=[.94,.97,1];
const violet=[.53,.34,1], pale=[.43,.66,1];

// 各站在独立的局部坐标系构造。点的位置是示意，精确的量纲换算交给页面标尺。
export function makeModel(id,count) {
  let seed = 31973;
  const rand = () => (seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const normal = () => sqrt(-2*log(1-rand()))*cos(tau*rand());
  const sphere = () => {
    const theta=tau*rand(), s=rand()*2-1, r=sqrt(1-s*s);
    return [r*sin(theta),s,r*cos(theta)];
  };
  const pts = new Float32Array(count*8);
  let offset=0;
  function dot(x,y,z,color,a,size=1+rand()*1.25) {
    pts[offset++]=x; pts[offset++]=y; pts[offset++]=z; pts[offset++]=size;
    pts[offset++]=color[0]; pts[offset++]=color[1]; pts[offset++]=color[2]; pts[offset++]=a;
  }
  function cluster(x,y,z,r,c) {
    const width=r*rand()**1.6;
    const flare=rand()<.065;
    dot(x+normal()*width,y+normal()*width,z+normal()*width,
      rand()<.12 ? snow : c,flare?.038:rand()*.39+.08,flare?rand()*22+8:rand()*2+1);
  }
  function galacticDisc(x,y,z,r,theta,tilt) {
    const inner=rand()<.18, mist=rand()<.105;
    const radius=inner?.245*rand()**2.1:rand()**.76;
    const angle=inner?rand()*tau:tau/4*Math.floor(rand()*4)+4*log(radius+.094)+normal()*(.09+.022/(radius+.04));
    const soft=.022+.011*(1-radius);
    const a=cos(angle)*radius + normal()*soft;
    const b=sin(angle)*radius + normal()*soft;
    const t=normal()*(inner?.049:.009+.022*(1-radius));
    const u=b*cos(tilt)-t*sin(tilt);
    const warm=inner || radius<.21 || rand()<.24;
    const color=warm ? (rand()<.63?gold:hot) : (rand()<.36?cyan:rand()<.5?blue:pale);
    const size=mist ? rand()*27+8 : .9+rand()**3*2.25;
    const light=(mist?.019 : .17+rand()*.67) * (1.05-radius*.85)*(inner?.52:1);
    dot(x+r*(a*cos(theta)-u*sin(theta)),y+r*(a*sin(theta)+u*cos(theta)),z+r*(b*sin(tilt)+t*cos(tilt)),color,light,size);
  }
  let web;
  if(id==='horizon') {
    // 弯折的局部连接组成丝状结构，外缘只表示从地球看去的观测视界。
    const nodes=Array.from({length:265},()=>{
      const r=rand()**(1/3)*.97;
      return sphere().map(x=>x*r);
    });
    web=[];
    for(const [i,a] of nodes.entries()) {
      const distances=nodes.map((b,j)=>[j,(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2]);
      distances.sort((a,b)=>a[1]-b[1]);
      for(const [j] of distances.slice(1,6)) {
        if(i<j) web.push([a,nodes[j],.02*normal(),.028*normal(),rand()]);
      }
    }
  }
  function debris(){
    const a=rand()*tau,r=.16+rand()*.12+normal()*.025;
    const x=cos(a)*r,y=sin(a)*r;
    dot(.8+x,.34+y*.68+x*.25,-.2+y*.7,rand()<.67?amber:red,.068,1.25);
  }
  // 两个叙事内景与实物标尺隔离。游戏的金字塔与童话的帆船都是可旋转的局部空间。
  function citadel(i,morning){
    const u=rand(),v=rand()*2-1;
    if(i%11<2){
      if(!morning){cluster(-.63,.48,-.4,.046,ice);return}
      const [x,y,r,c]=[[.58,.51,.16,amber],[-.55,.32,.105,gold],[-.15,.78,.071,hot]][i%3];
      const [dx,dy,dz]=sphere();
      dot(x+r*dx,y+r*dy,-.48+r*dz,c,.45,1.35);return;
    }
    if(i%11<6){
      const step=Math.floor(19*u),size=.495*((step+1)/19),y=.289-step*.039;
      const edge=i%7===0?rand():0;
      const x=size*v,z=size*(i%2?1:-1);
      dot(i%4<2?x:z,y-.031*edge,i%4<2?z:x,morning?gold:pale,edge?.19:.41,1.39);return;
    }
    const z=v*1.14,x=(u-.5)*2.94;
    const y=-.44+z*.04+(.51+.28*sin(3*z+x*6)+.125*sin(x*13))*max(0,-z-.28)+normal()*.008;
    dot(x,y,z,morning&&i%3?amber:blue,.046+rand()*.24,1.82);
  }
  const models={
    night(i){citadel(i,false)},
    game(i){citadel(i,true)},
    fable(i){
      const u=rand(),v=rand()*2-1;
      if(i%10<5){
        const z=1.26*v,x=(u-.5)*2.83;
        const y=-.34-z*.18+.019*sin(13*x+5*z)*cos(18*z+3*sin(x));
        const reflection=abs(x+.74+sin(85*z)*.038)<u*.46;
        dot(x,y,z,reflection?gold:sin(x*11+z*3)>.8?cyan:blue,.16+rand()*.32,1.41);return;
      }
      if(i%10===5){
        const w=1-.29*u,z=(rand()-.5)*.43*w,x=v*.5*w;
        dot(x,-.25-u*.109+x*x*.13,z,gold,.57,1.42);return;
      }
      if(i%10<8){
        const x=v*(v<0?.36:.46)*u, z=.107*sin(v*PI)*u;
        dot(x,.65-u*.847-(v>0?.18*(1-u):0),z,v<0?ice:hot,.52,1.37+rand()*.52);return;
      }
      const [x,y,z]=sphere(),[a,b,c,r]=[[.72,.26,.42,.124],[.57,.59,.2,.056],[-.7,.44,-.65,.295],[-.4,.19,.41,.046],[.88,-.06,-.3,.08]][Math.floor(rand()*5)];
      dot(a+r*x,b+r*y,c+r*z,a<-.5?gold:y>0?cyan:violet,.48-.34*abs(z),1.54);
    },
    proton(i) {
      const phi=tau*(i%3)/3+.53;
      if(rand()<.35) {
        cluster(cos(phi)*.43,sin(phi)*.43,.2*sin(phi*2),.22,i%3===1?cyan:gold);
      } else {
        const [x,y,z]=sphere();
        const curl=.13*sin(8*x+3*sin(5*y)+2*cos(z*4))+.05*sin(16*z+3*x)+.11*sin(7*y-2*x);
        const r=.76+curl+normal()*(rand()<.6?.025:.092);
        dot(x*r,y*r,z*r,z+curl>.26 ? ice : rand()>.48 ? amber : blue, .06+.36*rand());
      }
    },
    atom() {
      if (rand()<.04) {cluster(0,0,0,.032,gold); return;}
      // 1s 径向概率密度与 r² exp(-2r/a0) 成正比，单位为四个玻尔半径。
      const r=-log((1-rand())*(1-rand())*(1-rand()))/8;
      const [x,y,z]=sphere();
      const mist=rand()<.065;
      dot(x*r,y*r,z*r,r<.32?ice:rand()<.25?violet:cyan,mist?.014:.13+rand()*.62,mist?rand()*27+3:1.2+rand()*2.7);
    },
    fibre(i) {
      const t=rand()*2-1, phi=tau*(i%7)/6+1.75*t;
      const r=i%7===6 ? 0 : .29;
      const p=phi+Math.floor(rand()*16)/16*tau+3.6*t;
      const h=.134+normal()*.004;
      const a=r*cos(phi)+h*cos(p), b=r*sin(phi)+h*sin(p);
      const x=t*1.16;
      const hue=i%7<2?gold:rand()<.47?blue:ice;
      dot(.79*x-.51*b+.32*a,.37*x-.28*b-.88*a,.55*x+.82*b,hue,.08+.47*rand(),.9+rand()*1.85);
    },
    red() {
      const u=rand()-.5;
      const h=rand()**1.9, f=2*PI*(u+.5)+h*.95;
      const w=.51+.10*cos(5*h);
      dot(u*2,.29*u+w*sin(f)+normal()*.012,.5*cos(f)*h,rand()<.24?gold:red,.16+rand()*.38,1.1+rand()*1.8);
    },
    paper(i) {
      const x=rand()*2-1;
      const z=rand()*2-1;
      const a=.28*sin(2.9*x-1.08*z)+.16*x+.08*z*z;
      const t=rand()<.16 ? max(0,x+.3)*rand()*.22 : .004;
      const y=a+normal()*t;
      const warp=i%2===0;
      const grid=abs((warp?x:z)*12-Math.round((warp?x:z)*12))<.06;
      dot(.87*x-.39*z,.7*y+.39*z+.22*x,.81*z-.54*y+.35*x,
        grid?hot:warp?gold:ice,grid?.76:.12+rand()*.23,1.4+rand());
    },
    hydrogen(i) {
      if (rand()<.08) {cluster(0,0,0,.067,hot);return;}
      const layer=i%5;
      const [x,y,z]=sphere(), r=.246+.184*layer+normal()*.0045;
      const stripe=abs(sin(Math.atan2(y,x)*14))<.12;
      const visible=Math.pow(1-abs(z),4);
      dot(x*r,y*r,z*r,layer===2?gold:rand()<.42?blue:ice,.057+.75*visible+(stripe?.25:0),1.2+rand()*1.75);
    },
    probe(){
      const t=rand(),a=rand()*tau,rad=.87*sqrt(t*(1-t))*(1.1-t);
      const x=t*2-.88,y=cos(a)*rad,z=sin(a)*rad;
      const horizon=Math.abs(cos(2*a)+.27*x);
      const sheen=horizon<.14||Math.abs(sin(a))<.12;
      dot(x*.948-y*.3,.3*x+.948*y,z,sheen?snow:sin(a)>.3?blue:gold,sheen?.68:.15,1.45+rand());
    },
    fast() {
      const k=rand(), a=Math.floor(rand()*6)*tau/6+.32;
      let x,y,z;
      if(k<.68) {
        // 弧形反射面上的交叉网格。
        const u=rand(),v=rand();
        const r=k<.285 ? sqrt(u) : Math.ceil(38*u)/38;
        const phi=k<.285 ? Math.floor(v*128)*tau/128 + r*.15 : v*tau;
        x=r*cos(phi);z=r*sin(phi);y=.5-sqrt(1.44-r*r);
        dot(x,y*.88-z*.46,z*.88+y*.46,r>.97?hot:rand()<.47?ice:blue,.15+rand()*.46);
      } else {
        const t=rand();
        const top=k<.85;
        const r=top?1.05*(1-t):1.05+.011*normal()*(1-t);
        x=r*cos(a);z=r*sin(a);y=top?.42-.30*t:-.25+.67*t;
        if(k>.984){cluster(0,.115,.05,.063,gold);return;}
        dot(x,.88*y-.46*z,.88*z+.46*y,top?gold:ice,rand()*.34+.056);
      }
    },
    earth() {
      const [x,y,z]=sphere();
      const longitude=Math.atan2(x,z)*180/PI+96;
      const latitude=Math.asin(y)*180/PI;
      const land=isLand(longitude,latitude);
      const grid=((latitude+91)%15<.21||(longitude+270)%15<.21);
      const light=land ? .21+rand()*.68 : grid?.28:.055;
      const hue=land?(rand()<.18 ? gold : rand()<.52?cyan:ice):blue;
      dot(x*.91,y*.91,z*.91,hue,light,land?1.2+rand()*2.1:2);
    },
    sun() {
      const [x,y,z]=sphere();
      const heat=.5+.23*sin(22*x+cos(7*y+z*5))+.18*cos(27*y+4*x-7*z)+.09*normal();
      const r=.79+.035*normal()+(rand()<.13?.18*rand()**2:0);
      const color=heat>.66?hot:rand()<.52?amber:red;
      dot(x*r,y*r,z*r,color,.22+heat*.24,1.3+rand()*2.4);
    },
    au(i) {
      if (rand()<.55) cluster(0,0,0,.196,amber);
      else if(rand()<.27) cluster(.97,.15,.06,.043,cyan);
      else {
        const r=[.38,.72,.98,1.49][i%4];
        const f=rand()*tau, s=sin(f), c=cos(f);
        const j=normal()*.002;
        dot(r*c,(r*s*.48+r*c*.15)+j,r*s*.87,i%4===2?hot:blue,.045+rand()*.13);
      }
    },
    oort(){
      if(rand()<.12){cluster(0,0,0,.05,amber);return}
      const [x,y,z]=sphere(),r=.87*rand()**.25+.14;
      const k=rand();
      dot(x*r,y*r,z*r,k>.88?hot:rand()>.68?blue:ice,k**3*.53+.029,k<.024?rand()*9+2:rand()*1.66+.79);
    },
    plane(i) {
      // 仍能辨认日地轨道，但整幅结构的所有点共处一个平面。
      const a=rand()*tau;
      const r=(i%5===0?rand()**2*.26:rand()>.38?(.16+.118*(i%8))*(1+.012*normal()):rand()**.62);
      const x=r*cos(a),y=r*sin(a);
      const cut=Math.sin(x*42+y*19)*.5+.5;
      dot(x,.39*x+.42*y,.72*y-.18*x,i%7>1&&cut>.22?gold:ice,.035+.28*rand(),1.2+rand());
    },
    pocket(i) {
      // 周期边界示意，沿任意两个独立方向绕行都会回到原位置。
      const a=rand()*tau,b=i%3===1?rand()*tau:i%48/48*tau;
      const r=.71+.28*cos(b),y=.28*sin(b);
      dot(r*cos(a),y+.47*r*sin(a),r*sin(a)-.35*y,i%17===1?amber:cyan,.07+rand()*.32);
    },
    seed(i) {
      if(i%8===0){
        const a=rand()*tau,k=rand()-.5;
        const r=k>.24?.027:.079;
        dot(-.73+r*cos(a)+.18*k,-.48+.52*k,.12+r*sin(a),gold,.17,1.1);
      }else if(i%4===1){
        const a=i%97*2.399,t=rand(),r=.27*rand()+.19*t+.048*sin(7*t+a);
        dot(r*cos(a),-.66+(.47+.36*sin(a*3))*t,r*sin(a),[.27,.89,.55],.17,1.24);
      }else if(i%7===0){
        const a=rand()*tau,r=.74*sqrt(rand());
        dot(r*cos(a),.33+.008*normal(),r*sin(a),cyan,.1,1.24);
      }else{
        const [x,y,z]=sphere(),r=.81;
        dot(r*x,r*y,r*z,y>.46?snow:cyan,.013+.29*(1-Math.abs(z))**4+.21*(y<-.78),1.38);
      }
    },
    adjacent(i) {
      const [x,y,z,r,c]=[[-.81,-.31,0,.064,cyan],[.72,.38,.1,.155,amber],[.95,.18,0,.08,ice],[.52,.21,-.1,.052,gold]][i%4];
      cluster(x,y,z,r,c);
    },
    void() {dot(0,0,0,blue,0)},
    lone() { cluster(-.81,-.31,0,.085,cyan); },
    triple(i) {
      const [x,y,z,r,c]=[[.72,.38,.1,.155,amber],[.95,.18,0,.08,ice],[.52,.21,-.1,.052,gold]][i%3];
      cluster(x,y,z,r,c);
    },
    remnants(i) {
      if(i%4===0)cluster(-.81,-.31,0,.064,cyan);
      else debris();
    },
    relics(i) {
      if(i%2===0)debris();
      else {
        const a=rand()*tau, r=rand()*.235;
        dot(-.81+r*cos(a),-.31+r*cos(a)*.45,.3*r*sin(a),rand()>.54?amber:ice,.14,1.2);
      }
    },
    trisolaris(i) {
      if(rand()<.36) {
        const t=rand()-.5;
        const h=normal()*.014*cos(t*PI);
        dot(t*1.60,h+.62*t,h,rand()<.25?ice:blue,.085+rand()*.23);
      } else {
        const [x,y,z,r,c]=[[-.81,-.31,0,.064,cyan],[.72,.38,.1,.155,amber],[.95,.18,0,.08,ice],[.52,.21,-.1,.052,gold]][i%4];
        cluster(x,y,z,r,c);
      }
    },
    dx3906(i){
      if(i%5===0){cluster(-.78,-.41,-.06,.093,gold);return}
      if(i%3===0){cluster(.69,.34,-.11,.074,ice);return}
      const t=rand()*2-1,s=.11+rand()*.43;
      dot(.95*t+s*normal(),.46*t+s*normal(),s*normal(),rand()<.3?gold:blue,.04+.31*rand());
    },
    orion(i){
      if(i%14===0){cluster(.28,-.19,-.06,.046,hot);return}
      const x=rand()*2.4-1.2;
      const t=i%9===1;
      const y=x*.43+.43*x*x-.26+(t?.47:0)+normal()*(t?.13:.093);
      dot(x,y,.11*normal()+x*.24,rand()<.17?gold:t?blue:ice,.09+rand()*.46,.86+rand()**12*5);
    },
    galaxy() { galacticDisc(0,0,0,1.18,.47,.93); },
    andromeda() {
      if(rand()<.62) galacticDisc(.45,.24,.13,.69,-.38,1.22);
      else galacticDisc(-.56,-.33,-.15,.44,.7,.85);
    },
    virgo(i){
      if(i%4===0){cluster(.11,.023,0,.37,hot);return}
      const k=i%419,r=.18+.91*(k/420)**.87,angle=k*2.39996;
      const h=.059*cos(k*17.24);
      cluster(r*cos(angle),r*sin(angle)*.78,r*.63*sin(k*1.736),.019+abs(h),k%4===1?gold:k%3===1?ice:blue);
    },
    filament(i){
      const t=rand(),s=t*2-1,k=i%7,theta=k*tau/7;
      const scatter=.012+.058*rand()**3;
      const a=1.21*t+.12*sin(k*31)*t*cos(4.*t);
      const b=t*sin(7*t+theta)*.18+.081*sin(t*PI);
      const knot=abs(sin(17*t+k*3.1))<.16;
      const tint=knot?hot:i%3?ice:blue;
      dot(a*cos(theta)-b*sin(theta)+normal()*scatter,.67*(a*sin(theta)+b*cos(theta))+normal()*scatter,
        s*.41*cos(theta)+normal()*scatter,tint,knot?.54:.22*rand()+.035,knot?2.1:1.24);
    },
    horizon() {
      if (rand()<.12) {
        const [x,y,z]=sphere();
        dot(x,y,z,pale,.13+rand()*.35,1.1+rand());
      } else {
        const [a,b,u,v,k]=web[Math.floor(rand()*web.length)];
        const t=rand(), curve=sin(t*PI), s=1-t;
        const width=(.005+rand()**4*.037)*(.4+curve);
        const x=a[0]*s+b[0]*t+u*curve+normal()*width;
        const y=a[1]*s+b[1]*t+v*curve+normal()*width;
        const z=a[2]*s+b[2]*t+normal()*width;
        dot(x,y,z,k<.29?gold:k<.56?cyan:violet,.1+rand()*.48,1.1+rand()**3*2.3);
      }
    },
  };
  const add=models[id];
  if (!add) throw new Error('未知的尺度模型 '+id);
  for(let i=0; i<count;i++) add(i);
  return pts;
}
