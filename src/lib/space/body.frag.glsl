#version 300 es
precision highp float;
in vec2 offset;
uniform vec4 uSpin; // 偏航、俯仰、流逝时间、屏幕上半径的倒数
uniform vec3 uTint;
uniform int uType;
out vec4 color;

mat2 turn(float t) { return mat2(cos(t),sin(t),-sin(t),cos(t)); }
float hash(vec3 p) {
  p=fract(p*.1031);
  p+=dot(p,p.zyx+31.32);
  return fract((p.x+p.y)*p.z);
}
float noise(vec3 p) {
  vec3 a=floor(p),s=fract(p);
  s=s*s*(3.-2.*s);
  vec3 o=vec3(0.,1.,0.);
  return mix(
    mix(mix(hash(a),hash(a+o.yxx),s.x),mix(hash(a+o.xyx),hash(a+o.yyx),s.x),s.y),
    mix(mix(hash(a+o.xxy),hash(a+o.yxy),s.x),mix(hash(a+o.xyy),hash(a+o.yyy),s.x),s.y),s.z);
}
float clouds(vec3 p) {
  float f=0.;
  float a=.54;
  for(int i=0;i<5;i++) {
    f+=a*noise(p);
    p=p.yzx*2.09+vec3(7.73,1.87,.31);
    a*=.48;
  }
  return f;
}

vec4 sun(vec2 q,float r,vec3 n,vec3 p) {
  float t=uSpin.z*.045;
  vec3 dir=vec3(normalize(q+vec2(1.e-5)),t);
  float d=max(0.,r-1.);
  float jets=noise(dir*13.+d)*.4+noise(dir*49.-d)*.34+.26*noise(dir*137.);
  float flame=exp(-d*(15.-jets*11.))*(.26+jets);
  float corona=exp(-d*1.15)*(.055+.12*jets)+flame;
  float ray=exp(-abs(q.y)*114.)*exp(-abs(q.x)*.62)*.55;
  vec3 warm=uTint*(corona+ray+.075*exp(-d*.55));
  if(r<=1.+uSpin.w) {
    float f=clouds(p*5.8+t)+.19*clouds(p*48.-t);
    float grains=noise(p*83.+t);
    float glow=.62+.42*n.z+.93*(f-.53)+grains*.12;
    vec3 ball=uTint*glow*1.18+pow(max(glow-.58,0.),2.)*vec3(.95,.89,.73);
    warm=mix(ball,warm,smoothstep(1.-uSpin.w,1.+uSpin.w,r));
  }
  return vec4(warm*(1.-smoothstep(5.5,7.,r)),1.);
}

void main() {
  vec2 q=offset;
  float r=length(q);
  vec3 n=vec3(q,sqrt(max(0.,1.-dot(q,q))));
  vec3 p=n;
  p.yz=turn(uSpin.y)*p.yz;
  p.xz=turn(uSpin.x)*p.xz;
  if (uType==0) { color=sun(q,r,n,p);return; }
  if(r>1.24) discard;
  vec3 light=normalize(vec3(-.86,.48,.28));
  if(uType==3) light=normalize(vec3(-.56,.69,-.52));
  float cosine=dot(n,light);
  float lit=smoothstep(-.045,.06,cosine);
  float rim=pow(max(0.,1.-n.z),3.);
  float atmosphere=uType==1?.02:1.;
  float halo=exp(-max(0.,r-1.)*34.)*(.06+.68*pow(max(0.,cosine),1.6))*atmosphere;
  vec3 limb=uTint*halo;
  vec3 rgb=vec3(.004,.008,.013);
  if (r<1.+uSpin.w) {
    vec3 surface;
    float shade=pow(max(cosine,0.),.64);
    if (uType==1) {
      // 岩石表面。以若干尺度的凹凸扰动法线。
      float h=clouds(p*4.)+.34*clouds(p*20.)+.2*noise(p*165.);
      vec3 face=normalize(n-vec3(dFdx(h),dFdy(h),0.)*.63);
      surface=vec3(.78,.77,.75)*(.44+.73*h);
      shade=max(0.,dot(face,light))*.84+.18*shade;
    } else if (uType==2) {
      p.xy=turn(.23)*p.xy;
      float f=clouds(p*4.+uSpin.z*.004);
      float band=clouds(vec3(p.y*41.+f*1.83,p.x*1.7,p.z*2.));
      surface=mix(vec3(.025,.13,.42),vec3(.23,.57,.93),.18+band*.63+f*.31);
      surface+=vec3(.7,.92,1.)*smoothstep(.71,.84,band)*f*.62;
    } else {
      float land=clouds(p*4.)+.18*clouds(p*27.);
      float cloud=smoothstep(.44,.78,clouds(p*8.+noise(p*4.)*.51));
      surface=mix(vec3(.018,.14,.31),vec3(.19,.26,.22),smoothstep(.62,.67,land));
      surface=mix(surface,vec3(1.,.92,.8),cloud);
      rgb+=surface*.045+vec3(.79,.47,.21)*step(.64,land)*smoothstep(.69,.82,noise(p*280.))*.38;
    }
    rgb+=surface*(.018+shade)*(.15+.85*lit);
    rgb+=uTint*rim*(.09+.84*lit)*atmosphere;
  }
  float opacity=1.-smoothstep(1.-uSpin.w,1.+uSpin.w,r);
  color=vec4(mix(limb,rgb,opacity),opacity);
}
