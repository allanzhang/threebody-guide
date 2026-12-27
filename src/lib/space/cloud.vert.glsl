#version 300 es
precision highp float;
layout (location=0) in vec4 aPoint;
layout (location=1) in vec4 aColor;
uniform vec4 uStage;  // x/y 投影比例、点密度、亮度
uniform vec4 uAngle;  // cos(yaw), sin(yaw), cos(pitch), sin(pitch)
uniform vec2 uTime;   // 闪烁相位、模型深度衰减
out vec4 shade;
void main() {
  vec3 pos=aPoint.xyz;
  pos.xz=mat2(uAngle.x,-uAngle.y,uAngle.y,uAngle.x)*pos.xz;
  pos.yz=mat2(uAngle.z,uAngle.w,-uAngle.w,uAngle.z)*pos.yz;
  float d=1.-pos.z*.11;
  gl_Position=vec4(pos.xy*uStage.xy,0.,d);
  float nearSide = mix(.20,1.,smoothstep(-1.1,.26,pos.z));
  if(uTime.y>.5) nearSide = .034+.966*smoothstep(-.06,.18,pos.z);
  float glow = .92 + .08*sin(uTime.x+float(gl_VertexID)*.13);
  gl_PointSize=max(1.,aPoint.w*uStage.z/d);
  shade=vec4(aColor.rgb,aColor.a*nearSide*glow*uStage.w);
}
