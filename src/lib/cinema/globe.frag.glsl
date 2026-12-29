// Local sphere coordinates stay attached to the surface while the camera moves.
varying vec3 objectPoint;
varying vec3 worldPoint;
varying vec3 worldNormal;
uniform float moment;
uniform float kind;
uniform float exposure;
uniform vec3 tint;
uniform vec3 sunward;
uniform sampler2D geography;
float h(vec3 v) {
  v=fract(v*vec3(.1031,.103,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float snoise(vec3 p){
  vec3 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  vec3 q=vec3(0.,1.,0.);
  return mix(
    mix(mix(h(i),h(i+q.yxx),f.x),mix(h(i+q.xyx),h(i+q.yyx),f.x),f.y),
    mix(mix(h(i+q.xxy),h(i+q.yxy),f.x),mix(h(i+q.xyy),h(i+1.),f.x),f.y),f.z);
}
float fractal(vec3 p){
  float f=0.;
  mat3 rot=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
  for(int i=0;i<5;i++){
    f+=snoise(p)*exp2(-float(i+1));
    p=rot*p*2.07+vec3(3.17,.32,1.43);
  }
  return f;
}
void main(){
  vec3 n=normalize(worldNormal), p=normalize(objectPoint);
  vec3 view=normalize(cameraPosition-worldPoint);
  float rim=1.-max(dot(n,view),0.);
  float edge=pow(rim,3.);
  float dp=dot(n,normalize(sunward));
  float sun=smoothstep(-.15,.48,dp);
  float terrain=fractal(p*4.);
  vec3 rock=p*21.+terrain*2.;
  float rough=fractal(rock);
  vec3 col;
  if(kind<.5){ // photosphere
    vec3 flow=p*94.+vec3(terrain,rough,terrain-rough)*6.+moment*vec3(.7,1.,-.3);
    flow+=2.6*sin(rock.zxy*2.2+rough*7.+moment);
    float cells=fractal(flow);
    float umbra=smoothstep(.53,.71,terrain*.38+(1.-rough)*.43+.19*cells);
    float spot=smoothstep(.32,.66,.42*cells+.35*rough+.23*terrain);
    float filaments=smoothstep(.45,.72,.66*cells+.34*rough);
    float hot=smoothstep(.14,.7,tint.b);
    vec3 base=mix(vec3(1.,.24,.11),vec3(1.),hot);
    vec3 fire=mix(vec3(3.6,1.32,.32),vec3(3.,3.3,3.8),hot);
    col=tint*mix(base*.41,fire,spot);
    col+=vec3(1.86,.77,.22)*filaments*filaments*spot;
    col*=mix(1.,.14,umbra)*(.76+.5*snoise(3.7*flow));
    col+=tint*1.32*pow(max(0.,1.-abs(rough-.46)*24.),3.);
    col*=1.-.53*pow(rim,1.2);
    col+=tint*edge*2.35;
  }else{
    vec3 surface;
    float frost=smoothstep(.72,.97,abs(p.y)+rough*.16);
    float gloss=0.,cities=0.;
    if(kind<1.5){ // Earth: mask generated from Natural Earth outlines
      vec2 map=vec2(.5+atan(p.x,p.z)/6.2831853,.5+asin(p.y)/3.14159265);
      float land=smoothstep(.36,.72,texture2D(geography,map).r+.13*rough);
      float arid=smoothstep(.44,.69,rough+.13*terrain-.29*abs(p.y));
      vec3 soil=mix(vec3(.021,.081,.049),vec3(.36,.25,.117),arid)*(.47+rough);
      vec3 wind=p*8.+terrain*1.74+vec3(moment*.18,0.,0.);
      wind.x+=.69*sin(11.*p.y+2.*terrain);
      float cloud=fractal(wind+rough*1.65);
      float cirrus=fractal(6.7*wind+vec3(cloud*4.,rough*1.9,terrain));
      float cover=smoothstep(.465,.66,.62*cloud+.31*cirrus+.07*snoise(wind*43.));
      gloss=(1.-land)*(1.-cover);
      vec3 sea=mix(vec3(.003,.028,.123),vec3(.009,.128,.204),terrain*terrain);
      surface=mix(sea,soil,land);
      surface+=vec3(.012,.16,.22)*4.*land*(1.-land);
      surface=mix(surface,vec3(.84,.88,.91),max(frost,cover));
      cities=land*pow(smoothstep(.45,.765,rough),3.)*step(.72,h(floor(p*694.)))*(1.-sun)*(1.-cover)*1.48;
    }else if(kind<2.5){ // gas giant, zonal bands with eddies
      vec2 delta=vec2((p.x-.3)*.54,p.y+.25);
      float storm=length(delta)+.018*(rough-.5);
      float spiral=atan(delta.y,delta.x)-152.*storm+rough*4.;
      float eye=(1.-smoothstep(.041,.162,storm))*step(0.,p.z);
      float latitude=p.y+.026*sin(8.*p.z+rough*3.+terrain*4.)+.021*rough;
      latitude+=eye*(.024*sin(spiral)-delta.y*.96);
      float streaks=fractal(vec3(p.x*9.,latitude*98.,p.z*11.));
      float bands=.34+.16*sin(latitude*29.)+.097*sin(latitude*76.+terrain*4.)+.13*sin(latitude*9.)+.42*streaks;
      surface=mix(vec3(.122,.038,.017),vec3(.89,.73,.56),smoothstep(.28,.79,bands))*(.46+rough);
      surface=mix(surface,vec3(.57,.113,.041)*(.46+.21*sin(spiral)+streaks),eye*.85);
    }else if(kind<3.5){ // ocean world
      float islands=smoothstep(.53,.65,terrain*.63+rough*.37);
      vec3 sea=mix(vec3(.008,.07,.14),vec3(.038,.51,.53),terrain);
      surface=mix(sea,vec3(.135,.37,.24)*rough,islands);
      surface=mix(surface,vec3(.84,.86,.88),max(frost,smoothstep(.56,.73,rough*.68+.32*terrain)));
      gloss=.78;
    }else if(kind>8.5){ // Ice giant seen from outside the orbit, low contrast polar haze
      float latitude=p.y+.006*(terrain-.5)+.0025*rough;
      float cloud=.38+sin(17.*latitude)*.028+sin(latitude*40.+terrain*1.8)*.012+.21*rough;
      surface=mix(vec3(.047,.247,.36),vec3(.32,.76,.89),cloud);
      surface=mix(surface,vec3(.68,.96,1.),.55*smoothstep(.42,.95,abs(latitude)));
    }else if(kind>6.5){ // Tidal heating, then two very different surfaces
      float crack=abs(p.x-.235+(terrain-.5)*.39+(rough-.5)*.2);
      float rupture=smoothstep(.298,.424,moment);
      float cooling=1.-smoothstep(.628,.916,moment);
      float seam=1.-smoothstep(.013,.048+.083*rupture,crack);
      float veins=1.-smoothstep(0.,.038,abs(terrain*.61+rough*.39-.548));
      float heat=cooling*(rupture*seam*(1.-smoothstep(.47,.71,moment))+smoothstep(.42,.49,moment)*veins*.54);
      vec3 basalt=mix(.021*tint,.61*tint,smoothstep(.23,.78,terrain*.56+rough*.44));
      float wet=(1.-smoothstep(.16,.47,moment)+smoothstep(.84,.976,moment))*step(kind,7.5);
      float ocean=wet*(1.-smoothstep(.44,.48,.74*terrain+.26*rough));
      surface=mix(basalt,vec3(.016,.135,.21),ocean);
      gloss=ocean;
      surface=mix(surface,vec3(.72,.78,.8),wet*smoothstep(.615,.765,rough));
      cities=heat*heat*2.7+heat*.57;
    }else if(kind>5.5){ // DX3906. The yellow sea persists while the snowline and cover change.
      float era=smoothstep(.47,.618,moment);
      float continent=smoothstep(.424,.474,terrain*.88+rough*.12);
      vec3 sea=mix(vec3(.43,.28,.094),vec3(.92,.76,.35),terrain+.22*rough);
      vec3 land=mix(vec3(.035,.17,.38),vec3(.33,.052,.42),era);
      float glacier=smoothstep(.835,.917,abs(p.y)+.17*terrain+.12*rough);
      surface=mix(sea,land*(.36+1.47*rough),continent);
      surface=mix(surface,vec3(.96,.98,1.),glacier*(1.-era));
      float sky=fractal(p*8.+terrain*1.6+vec3(moment*.61,.0,.0));
      surface=mix(surface,vec3(.8,.9,1.),.63*smoothstep(.51,.69,sky));
      gloss=1.-continent;
    }else{ // stone or hot crust
      float rockiness=smoothstep(.18,.76,terrain*.55+.45*rough);
      float stone=fractal(rock*4.+rough);
      surface=mix(.028*tint,.81*tint,rockiness)*(.28+.74*rough+.44*stone);
      if(kind>4.5)cities=smoothstep(.64,.72,terrain*.62+.38*rough)*2.3;
    }
    float light=pow(max(dp,.0),.78);
    vec3 H=normalize(normalize(sunward)+view);
    float gleam=gloss*pow(max(.0,dot(n,H)),82.);
    col=surface*(.018+light*1.36)+vec3(1.,.78,.55)*gleam*.86;
    col+=vec3(1.,.48,.11)*cities;
    vec3 limb=kind<1.5?vec3(.065,.32,.98):mix(tint*vec3(.5,.7,1.),vec3(1.,.64,.30),smoothstep(.39,.99,dp));
    col+=limb*(.1+.72*sun)*pow(rim,2.6)+limb*(.19+1.7*sun)*pow(rim,9.);
    col+=vec3(.002,.005,.012);
  }
  gl_FragColor=vec4(col*exposure,1.);
}
