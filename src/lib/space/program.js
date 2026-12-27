export function link(gl,vertex,fragment) {
  const prog=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(prog,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
  const loc={};
  for(let i=0;i<gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS);i++){
    const {name}=gl.getActiveUniform(prog,i);
    loc[name]=gl.getUniformLocation(prog,name);
  }
  return {prog,loc};
}
