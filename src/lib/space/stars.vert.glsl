#version 300 es
precision highp float;
layout(location=0) in vec4 aPoint;
layout(location=1) in vec4 aColor;
uniform vec4 uView;  // 视口宽高比、画面中心、像素密度
uniform vec4 uTurn;  // 旋转、倾角、仰角、盘面大小
uniform vec4 uFlight; // 位移、相机运动、强度、星空/星盘
out vec4 shade;
out float streak;
out vec2 direction;
mat2 rotate(float t) { return mat2(cos(t),sin(t),-sin(t),cos(t)); }

void main() {
  vec3 p=aPoint.xyz;
  float size=aPoint.w;
  shade=aColor;
  float distanceToEye;
  streak=0.;
  if (uFlight.w<.5) {
    p.z=mod(p.z-uFlight.x,5.5)+.105;
    p.xy=rotate(uTurn.x*.26)*p.xy;
    p.y+=uTurn.z*.32;
    distanceToEye=p.z;
    shade.a*=.48+.58*min(1.,1.0/p.z);
    size*=.5+.7/p.z;
    streak=uFlight.y*clamp(1.25/p.z,0.,1.);
  } else {
    p.xy=rotate(uTurn.x)*p.xy;
    p.yz=rotate(uTurn.y)*p.yz;
    p.xy=rotate(uTurn.z)*p.xy;
    distanceToEye=1.+p.z*.36;
    p.xy*=uTurn.w;
    size*=clamp(uTurn.w,.34,2.3)/distanceToEye;
    shade.a*=uFlight.z;
  }
  direction=normalize(p.xy+vec2(.0001));
  gl_Position=vec4(p.xy/vec2(uView.x,1.)+uView.yz*distanceToEye,0.,distanceToEye);
  gl_PointSize=max(1.,min(120.,size*(1.+streak*10.))*uView.w);
}
