#version 300 es
precision highp float;
uniform vec4 uBox; // 以屏幕高度为单位的位置、半径、绘制范围
uniform float uAspect;
out vec2 offset;
void main() {
  vec2 corner=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
  offset=corner*uBox.w;
  gl_Position=vec4((uBox.xy-.5)*2.+offset*vec2(2./uAspect,2.)*uBox.z,0.,1.);
}
