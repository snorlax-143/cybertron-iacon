// Native WebGL 2 turntable. Mesh buffers, part pivots and all three PBR
// maps are read from the GLB that the user can save, not a second copy.
function displayStage(canvas) {
  const { D, times, diff, add, norm, dot, basis, quaternion, rotate } = assemblyKit;
  const { sin, cos, tan, abs, hypot, min, max } = Math;
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) throw Error('需要 WebGL 2 和硬件加速');
  const vert = `#version 300 es
  precision highp float;
  precision highp int;
  layout(location=0) in vec3 vertex;
  layout(location=1) in vec3 axis;
  layout(location=2) in vec2 texcoord;
  uniform vec3 move,eye,stretch;
  uniform mat3 local,lens,lamp;
  uniform vec2 mag;
  uniform float invScale,span;
  uniform int pass;
  out vec2 uv;
  out vec3 p,n;
  void main(){
    uv=texcoord;
    p=local*(vertex*stretch)*invScale+move;
    n=local*(axis/stretch);
    if(pass==1){
      vec3 q=(p*lamp)/span;
      gl_Position=vec4(q.xy,-q.z,1.);
    }else{
      vec3 q=(p-eye)*lens;
      gl_Position=vec4(q.xy*mag,-q.z*1.0006-.024,-q.z);
      if(pass==3) gl_Position.z-=.000027;
    }
  }`;
  const frag = `#version 300 es
  precision highp float;
  precision highp int;
  precision highp sampler2DShadow;
  uniform vec3 eye,tag;
  uniform mat3 lamp,lens;
  uniform float selected,span;
  uniform int pass,look;
  uniform sampler2D albedo,roughMetal,emitter;
  uniform sampler2DShadow shadowMap;
  in vec2 uv;
  in vec3 p,n;
  out vec4 result;
  float shade(vec3 v,float radius){
    vec3 u=v*lamp*(.5/span);
    vec3 spot=vec3(.5+u.xy,.5-u.z-.00057);
    if(any(lessThan(spot,vec3(0.)))||any(greaterThan(spot,vec3(1.))))return 1.;
    float total=0.;
    vec2 a=vec2(.861,.509);
    for(int j=0;j<16;j++){
      a=mat2(-.737369,.675490,-.675490,-.737369)*a;
      total+=texture(shadowMap,spot+vec3(a*radius*sqrt((.5+float(j))/16.),0.));
    }
    return total/16.;
  }
  float band(float a){return 1.-smoothstep(.0,1.25,abs(a)/max(fwidth(a),.00003));}
  vec3 tone(vec3 a){
    a=max(a,vec3(0.));
    return pow(clamp(a*(2.51*a+.03)/(a*(2.43*a+.59)+.14),0.,1.),vec3(1./2.2));
  }
  void main(){
    if(pass==1){result=vec4(1.);return;}
    if(pass==2){result=vec4(tag,1.);return;}
    if(pass==3){result=vec4(mix(vec3(.31,.759,.936),vec3(1.,.715,.272),selected),1.);return;}
    if(pass==4){
      float d=length(p.xz);
      float ring=band(d-1.22)+.5*band(d-1.25);
      float phase=atan(p.z,p.x);
      float ticks=(1.-smoothstep(.002,.035,abs(d-1.19)))*band(sin(phase*36.));
      vec2 v=p.xz*5.;
      vec2 edge=abs(fract(v-.5)-.5)/max(fwidth(v),vec2(.001));
      float grid=1.-min(min(edge.x,edge.y),1.);
      float fade=1.-smoothstep(.64,2.41,d);
      float shadeA=shade(p,.012),shadeB=shade(p,.035);
      float occ=(1.-mix(shadeA,shadeB,.58))*(1.-smoothstep(.6,1.91,d));
      float contact=exp(-d*d*1.55);
      vec3 color=mix(vec3(.098,.132,.184),vec3(.015,.026,.052),.64*contact+.34*occ);
      color+=grid*vec3(.082,.116,.132)*(.29+.25*d);
      color+=vec3(.331,.576,.617)*(.38*ring+.51*ticks);
      color*=1.-.46*occ;
      result=vec4(color,clamp(fade*(.48+.29*contact)+occ*.84+.3*ring+.18*ticks,0.,1.));
      return;
    }
    vec3 V=normalize(eye-p),N=normalize(n);
    if(dot(V,N)<0.)N=-N;
    vec3 L=lamp[2],H=normalize(V+L);
    float nl=max(0.,dot(N,L)),nv=max(.001,dot(V,N)),nh=max(0.,dot(N,H)),vh=max(0.,dot(V,H));
    vec3 base=pow(texture(albedo,uv).rgb,vec3(2.2));
    vec2 rm=texture(roughMetal,uv).gb;
    float rough=clamp(rm.x,.155,.96),metal=rm.y;
    vec3 glow=pow(texture(emitter,uv).rgb,vec3(2.2));
    if(look==1){base=vec3(.58,.599,.663);metal=.041;rough=.61;glow*=0.;}
    if(look==2){base=vec3(.038,.073,.106);metal=.14;rough=.92;glow*=0.;}
    float sh=shade(p+.0025*N,.00168);
    float sun=(.194+.806*sh)*nl;
    float rim=pow(1.-nv,3.63);
    vec3 f0=mix(vec3(.043),base,metal);
    float a=rough*rough,a2=a*a,k=.125*(1.+rough)*(1.+rough);
    float r=nh*nh*(a2-1.)+1.;
    float d=a2/max(.002,3.14159*r*r);
    vec3 spec=f0+(1.-f0)*pow(max(0.,1.-vh),5.);
    spec*=min(d,7.)/(4.*(nv*(1.-k)+k)*(nl*(1.-k)+k)+.004);
    vec3 R=reflect(-V,N)*lens;
    float strip=pow(max(0.,dot(R,normalize(vec3(.77,.26,-.44)))),18.-rough*12.);
    float card=pow(max(0.,dot(R,normalize(vec3(-.28,.93,.323)))),6.);
    float strip2=pow(max(0.,dot(R,normalize(vec3(-.72,.266,-.529)))),68.-rough*55.);
    vec3 env=mix(vec3(.055,.071,.113),vec3(.468,.627,.851),.5+.5*R.y);
    env+=vec3(.387,.689,1.)*strip+vec3(1.,.812,.624)*strip2+vec3(.79,.847,1.)*card;
    vec3 amb=mix(vec3(.153,.176,.235),vec3(.721,.82,1.027),.47+.47*N.y);
    amb+=vec3(.18,.29,.436)*max(0.,dot(N,lens[0]));
    vec3 lit=base*(1.-.63*metal)*(amb*.76+sun*vec3(1.19,1.034,.861));
    lit+=env*mix(f0,vec3(.83),rim)*(1.-.58*rough);
    lit+=sun*spec*vec3(1.47,1.37,1.23)+1.92*glow;
    lit+=rim*vec3(.12,.27,.39)*(.8+.42*N.y);
    lit+=selected*vec3(.066,.273,.286)*(.217+rim*2.4);
    result=vec4(tone(lit*.877),1.);
  }`;
  const pipeline = gl.createProgram();
  for (const [kind, code] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ]) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(pipeline, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(pipeline);
  if (!gl.getProgramParameter(pipeline, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pipeline));
  gl.useProgram(pipeline);
  const loc = new Map();
  function at(k) {
    if (!loc.has(k)) loc.set(k, gl.getUniformLocation(pipeline, k));
    return loc.get(k);
  }
  const f = (k, x) => gl.uniform1f(at(k), x);
  const int = (k, x) => gl.uniform1i(at(k), x);
  const xyz = (k, v) => gl.uniform3fv(at(k), v);
  const mat = (k, v) => gl.uniformMatrix3fv(at(k), false, v);
  const bind = (unit, tex) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
  };
  const tex = (unit) => {
    const t = gl.createTexture();
    bind(unit, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    return t;
  };
  const floorVAO = gl.createVertexArray();
  gl.bindVertexArray(floorVAO);
  const surface = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, surface);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-4, 0, -4, -4, 0, 4, 4, 0, -4, 4, 0, 4]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  const shSize = matchMedia('(pointer:coarse)').matches ? 1024 : 2048;
  // The depth texture is detached from the active sampler during its own pass.
  const shadow = tex(3);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, shSize, shSize);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const blank = tex(3);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  const depthFB = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, depthFB);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadow, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('无法生成阴影');
  const hitFB = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, hitFB);
  for (const [format, slot] of [
    [gl.RGBA8, gl.COLOR_ATTACHMENT0],
    [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT],
  ]) {
    const b = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, b);
    gl.renderbufferStorage(gl.RENDERBUFFER, format, 1, 1);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, b);
  }
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('无法选取关节');
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.disable(gl.DITHER);
  ['albedo', 'roughMetal', 'emitter', 'shadowMap'].forEach(int);
  const palettes = [tex(0), tex(1), tex(2)];
  const VAOs = [],
    buffers = [],
    items = [];
  let model = null,
    localEye,
    mag,
    lens;
  let width = 1,
    height = 1;
  const home = { yaw: 0, pitch: 14, zoom: 1, pan: [0, 0, 0], look: 0, gap: 0, selected: 0 };
  const state = { ...home };
  function release() {
    for (const v of VAOs) gl.deleteVertexArray(v);
    for (const b of buffers) gl.deleteBuffer(b);
    VAOs.length = buffers.length = items.length = 0;
    model = null;
  }
  function load(data, images) {
    release();
    model = data;
    for (const part of model.primitives) {
      const vao = gl.createVertexArray();
      VAOs.push(vao);
      gl.bindVertexArray(vao);
      const upload = (target, a) => {
        const b = gl.createBuffer();
        buffers.push(b);
        gl.bindBuffer(target, b);
        gl.bufferData(target, a, gl.STATIC_DRAW);
        return b;
      };
      const attributes = [];
      for (const [i, arr] of [part.position, part.normal, part.tex].entries()) {
        attributes.push(upload(gl.ARRAY_BUFFER, arr));
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, i === 2 ? 2 : 3, i === 2 ? gl.UNSIGNED_SHORT : gl.FLOAT, i === 2, 0, 0);
      }
      const ix = part.index;
      const main = upload(gl.ELEMENT_ARRAY_BUFFER, ix);
      items.push({
        part,
        vao,
        main,
        num: ix.length,
        attributes,
        type: ix.BYTES_PER_ELEMENT === 2 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT,
        lines: null,
      });
    }
    images.forEach((b, i) => {
      bind(i, palettes[i]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
    });
    Object.assign(state, home, { yaw: model.yaw });
  }
  function outline(item) {
    if (!item.lines) {
      const f = item.part.index,
        edges = new f.constructor(f.length * 2);
      for (let j = 0; j < f.length; j += 3) {
        const a = f[j],
          b = f[j + 1],
          c = f[j + 2],
          u = j * 2;
        edges[u] = a;
        edges[u + 1] = b;
        edges[u + 2] = b;
        edges[u + 3] = c;
        edges[u + 4] = c;
        edges[u + 5] = a;
      }
      item.lines = gl.createBuffer();
      buffers.push(item.lines);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, item.lines);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, edges, gl.STATIC_DRAW);
    } else gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, item.lines);
  }
  function paint(pass) {
    int('pass', pass);
    f('invScale', 1 / model.scale);
    for (const item of items) {
      const node = item.part.node;
      if (node.visible === false) continue;
      if (item.part.dirty) {
        for (const [j, values] of [item.part.position, item.part.normal].entries()) {
          gl.bindBuffer(gl.ARRAY_BUFFER, item.attributes[j]);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, values);
        }
        item.part.dirty = false;
      }
      xyz('stretch', node.stretch || [1, 1, 1]);
      mat('local', node.R);
      xyz('move', times(diff(node.drawAt, model.unit.centre), 1 / model.scale));
      f('selected', node.marked ? 1 : 0);
      if (pass === 2) {
        const i = node.owner?.i || 0;
        xyz('tag', [(i & 255) / 255, (i >> 8) / 255, 0]);
      }
      gl.bindVertexArray(item.vao);
      if (pass === 3) outline(item);
      else gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, item.main);
      gl.drawElements(pass === 3 ? gl.LINES : gl.TRIANGLES, item.num * (pass === 3 ? 2 : 1), item.type, 0);
    }
    gl.bindVertexArray(null);
  }
  function update() {
    model.update(state.selected, state.gap);
    const rect = canvas.getBoundingClientRect();
    const ratio = min(
      2,
      max(1.5, window.devicePixelRatio || 1),
      2960 / max(1, rect.width),
      2080 / max(1, rect.height),
    );
    width = max(1, Math.round(rect.width * ratio));
    height = max(1, Math.round(rect.height * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const aspect = width / height;
    const { yaw, pitch, zoom, pan, gap } = state;
    lens = basis(quaternion([-pitch, yaw, 0]));
    const focal = 1 / tan(16.75 * D);
    mag = [focal / aspect, focal];
    const distance = hypot((focal / min(1, aspect)) * 1.173, 1) * (1 + 0.48 * gap) * zoom;
    localEye = add(pan, times(lens.slice(6), distance));
    xyz('eye', localEye);
    mat('lens', lens);
    gl.uniform2fv(at('mag'), mag);
    mat('lamp', basis(quaternion([-48, yaw - 51, 0])));
    f('span', 1.75 + gap * 0.71);
    int('look', state.look);
  }
  function draw() {
    if (!model || gl.isContextLost()) return;
    update();
    gl.bindFramebuffer(gl.FRAMEBUFFER, depthFB);
    bind(3, blank);
    gl.viewport(0, 0, shSize, shSize);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.1, 1.3);
    paint(1);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    bind(3, shadow);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (state.pitch > 1) {
      int('pass', 4);
      gl.bindVertexArray(floorVAO);
      mat('local', [1, 0, 0, 0, 1, 0, 0, 0, 1]);
      f('invScale', 1);
      xyz('stretch', [1, 1, 1]);
      xyz('move', [0, (model.unit.lo[1] - model.unit.centre[1]) / model.scale - 0.009, 0]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    }
    paint(0);
    if (state.look === 2) paint(3);
  }
  function pick(x, y) {
    if (!model || gl.isContextLost()) return 0;
    update();
    const rect = canvas.getBoundingClientRect();
    const a = Math.floor(((x - rect.left) * width) / rect.width),
      b = Math.floor(((rect.bottom - y) * height) / rect.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, hitFB);
    gl.viewport(-a, -b, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    paint(2);
    const pixel = new Uint8Array(4);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    const k = pixel[0] + pixel[1] * 256;
    return model.nodes[k]?.owner?.i || 0;
  }
  function pin() {
    if (!model || !state.selected) return null;
    const p = times(diff(model.nodes[state.selected].drawAt, model.unit.centre), 1 / model.scale);
    const local = diff(p, localEye),
      z = -dot(local, lens.slice(6));
    if (z <= 0.02) return null;
    return [0.5 + (0.5 * mag[0] * dot(local, lens)) / z, 0.5 - (0.5 * mag[1] * dot(local, lens.slice(3, 6))) / z];
  }
  function reset() {
    if (!model) return;
    Object.assign(state, { yaw: model.yaw, pitch: home.pitch, zoom: 1, pan: [0, 0, 0] });
  }
  function focus() {
    if (!model || !state.selected) return reset();
    const node = model.nodes[state.selected];
    state.pan = times(diff(node.drawAt, model.unit.centre), 1 / model.scale);
    state.zoom = 0.445;
  }
  function pan(dx, dy) {
    if (!model || !lens) return;
    const m = (2 * hypot(...diff(state.pan, localEye))) / (mag[1] * max(canvas.clientHeight, 1));
    state.pan = add(state.pan, add(times(lens.slice(0, 3), -dx * m), times(lens.slice(3, 6), dy * m)));
  }
  return {
    load,
    draw,
    pick,
    pin,
    reset,
    focus,
    pan,
    state,
    release,
    dispose() {
      release();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
