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
    float noise=fractal(rock*3.+vec3(moment*.9,0.,0.));
    float granules=.38*noise+.36*rough+.26*terrain;
    float spot=smoothstep(.31,.59,granules);
    col=mix(tint*.38,tint*2.8,spot);
    col+=pow(spot,4.)*vec3(1.65,1.22,.68);
    col*=1.-.53*pow(rim,1.2);
    col+=tint*edge*1.3;
  }else{
    vec3 surface;
    float frost=smoothstep(.72,.97,abs(p.y)+rough*.16);
    float gloss=0.,cities=0.;
    if(kind<1.5){ // Earth: mask generated from Natural Earth outlines
      vec2 map=vec2(.5+atan(p.x,p.z)/6.2831853,.5+asin(p.y)/3.14159265);
      float land=smoothstep(.36,.72,texture2D(geography,map).r+.13*rough);
      vec3 soil=mix(vec3(.04,.105,.085),vec3(.52,.41,.25),smoothstep(.25,.68,rough+.09*terrain));
      float cloud=fractal(p*8.+terrain*1.5+vec3(moment*.18,.0,0.));
      float cover=smoothstep(.51,.72,.67*cloud+.33*rough);
      gloss=(1.-land)*(1.-cover);
      surface=mix(vec3(.004,.055,.145)*(.26+1.21*terrain),soil,land);
      surface=mix(surface,vec3(.84,.88,.91),max(frost,cover));
      cities=land*pow(smoothstep(.39,.825,rough),3.)*step(.68,h(floor(p*492.)))*(1.-sun)*.85;
    }else if(kind<2.5){ // gas giant, zonal bands with eddies
      float latitude=p.y+.021*sin(8.*p.z+rough*3.+terrain*4.)+.013*terrain;
      float bands=.44+.14*sin(latitude*29.)+.105*sin(latitude*76.+terrain*4.)+.13*sin(latitude*9.)+.21*rough;
      surface=mix(vec3(.126,.05,.033),vec3(.86,.68,.46),smoothstep(.28,.79,bands))*(.53+rough);
      float storm=length(vec2((p.x-.3)*.54,p.y+.25));
      surface=mix(surface,vec3(.58,.147,.048)*(.65+.36*sin(storm*178.)),(1.-smoothstep(.052,.096,storm))*step(0.,p.z));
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
      surface=mix(.028*tint,.81*tint,rockiness)*(.4+.84*rough);
      if(kind>4.5)cities=smoothstep(.64,.72,terrain*.62+.38*rough)*2.3;
    }
    float light=pow(max(dp,.0),.78);
    vec3 H=normalize(normalize(sunward)+view);
    float gleam=gloss*pow(max(.0,dot(n,H)),82.);
    col=surface*(.026+light*1.53)+vec3(1.,.78,.55)*gleam*.86;
    col+=vec3(1.,.48,.11)*cities;
    vec3 limb=mix(tint*vec3(.5,.7,1.),vec3(1.,.64,.30),smoothstep(.39,.99,dp));
    col+=limb*(.1+.72*sun)*pow(rim,2.6)+limb*(.19+1.7*sun)*pow(rim,9.);
    col+=vec3(.002,.005,.012);
  }
  gl_FragColor=vec4(col*exposure,1.);
}
