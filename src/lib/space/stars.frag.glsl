#version 300 es
precision highp float;
in vec4 shade;
in vec2 direction;
in float streak;
out vec4 color;
void main() {
  vec2 q=gl_PointCoord*2.-1.;
  q.y=-q.y;
  q=vec2(dot(q,direction),dot(q,vec2(-direction.y,direction.x))*(1.+streak*10.));
  float r=dot(q,q);
  if (r>1.) discard;
  float intensity=exp(-r*4.)*.37+.7*exp(-r*16.);
  color=vec4(shade.rgb*shade.a*intensity,1.);
}
