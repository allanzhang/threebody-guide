#version 300 es
precision highp float;
in vec4 shade;
out vec4 color;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.;
  float r = dot(p,p);
  if (r>1.) discard;
  float value = shade.a*(.75*exp(-5.*r)+.25*exp(-2.*r));
  color = vec4(shade.rgb*value,value);
}
