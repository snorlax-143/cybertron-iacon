// WebGL 2. Geometry lives in two instance streams plus arbitrary triangles.
const gl = canvas.getContext('webgl2', {
  alpha: false,
  antialias: false,
  depth: false,
  stencil: false,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
if (!gl) throw Error('此设备未提供 WebGL 2，请启用浏览器硬件加速。');
gl.disable(gl.DITHER);
const fp = !!gl.getExtension('EXT_color_buffer_float'),
  hdrFmt = fp ? gl.RGBA16F : gl.RGBA8;
const head =
    '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2DShadow;\nprecision highp sampler2D;\n',
  rectVS = 'out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(2.*uv-1.,0.,1.);}',
  geomVS = (scene.directive ? '#define RESCUE\n' : '') + __GEOMETRY__,
  sNoise = __NOISE__,
  surfFS = __SURFACE__;
const projectionSource = __PROJECTION__;
const effectVS =
  'layout(location=0) in vec4 pose;layout(location=1) in vec4 col;layout(location=2) in vec4 fx; uniform mat3 viewAxes;uniform vec2 subpixel;uniform vec4 lens;uniform vec3 eye;out vec4 colour;out vec2 uv;flat out int kind;void main(){vec3 p=(pose.xyz-eye)*viewAxes;vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;uv=q;kind=int(fx.x+.5);colour=col;float a=fx.z;q.y*=fx.y; p.xy+=pose.w*mat2(cos(a),sin(a),-sin(a),cos(a))*q;gl_Position=projectClip(p,lens,subpixel);}';
const effectFS =
  'in vec4 colour;in vec2 uv;flat in int kind;out vec4 dest;void main(){float v=dot(uv,uv); if(v>1.)discard;float b=1.-v;float w=b*b; if(kind==0)w=pow(b,4.)*.41+exp(-v*38.);if(kind==1)w=smoothstep(.05,.65,b);if(kind==2)w=b*.21+.86*exp(-v*27.);if(kind==3)w=exp(-v*3.1)*b;if(kind==4)w=smoothstep(.09,.4,b);float a=colour.a*w;dest=vec4(colour.rgb*colour.rgb*a,kind>=3?clamp(a,0.,1.):0.);}';
const blurFS =
  'in vec2 uv;out vec4 frag;uniform sampler2D src;uniform vec2 offset;uniform int mode;vec4 tap(vec2 p){return textureLod(src,p,0.);}void main(){vec3 s;if(mode>0){vec2 o=offset*.55;s=.25*(tap(uv+o).rgb+tap(uv-o).rgb+tap(uv+vec2(-o.x,o.y)).rgb+tap(uv+vec2(o.x,-o.y)).rgb);if(mode==1){float v=max(max(s.r,s.g),s.b);s=min(vec3(12.),s*smoothstep(.59,1.24,v));}}else{s=.227027*tap(uv).rgb+.316216*(tap(uv+offset*1.384615).rgb+tap(uv-offset*1.384615).rgb)+.07027*(tap(uv+offset*3.23077).rgb+tap(uv-offset*3.23077).rgb);}frag=vec4(s,1.);}';
function program(v, f, tag) {
  let p = gl.createProgram();
  for (let [kind, code] of [
    [gl.VERTEX_SHADER, v],
    [gl.FRAGMENT_SHADER, f],
  ]) {
    let s = gl.createShader(kind);
    gl.shaderSource(s, head + projectionSource + code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(tag + '\n' + gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(tag + ' ' + gl.getProgramInfoLog(p));
  let u = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    let a = gl.getActiveUniform(p, i),
      k = a.name.replace('[0]', '');
    u[k] = gl.getUniformLocation(p, a.name);
  }
  return { p, u };
}
function programs(s, tag) {
  let p0 = program(geomVS, s, tag),
    p1 = program('#define INST\n' + (scene.pressure ? '#define BEND\n' : '') + geomVS, s, tag + ' instances');
  return [p0, p1];
}
const defines =
  (scene.field ? '#define FIELD\n' : '') +
  (scene.space ? '#define VOID\n' : '') +
  (scene.mirror ? '#define MIRROR_ON\n' : '');
const lightLimit = scene.directive && scene.space ? 38 : scene.wet ? 30 : 24,
  lightBuffer = new Float32Array(lightLimit * 8);
const cityDefs = scene.directive ? '#define RESCUE\n' + (scene.space ? '#define AXIOM\n' : '#define EARTH\n') : scene.wet
  ? '#define CITY\n'
  : scene.citadel
    ? '#define IACON\n'
    : scene.circuit
      ? '#define CIRCUIT\n'
      : scene.ink
        ? '#define CALDERA\n'
        : '';
const gbuffer = programs(cityDefs + sNoise + surfFS, 'materials'),
  depthOnly = programs('void main(){}', 'light depth'),
  reflected = scene.mirror ? programs(cityDefs + '#define MIRROR\n' + sNoise + surfFS, 'water reflection') : null,
  lighting = program(
    rectVS,
    '#define MAX_LIGHTS ' + lightLimit + '\n' + cityDefs + defines + sNoise + __LIGHT__,
    'deferred lighting',
  ),
  finish = program(rectVS, (scene.ink ? '#define INK\n' : '') + sNoise + __FINISH__, 'postprocess'),
  erase = program(rectVS, blurFS, 'bloom'),
  effects = program(effectVS, effectFS, 'particles');
let U;
function use(q) {
  gl.useProgram(q.p);
  U = q.u;
}
const one = (k, a) => gl.uniform1f(U[k] ?? null, a),
  param = (k, a) => gl.uniform1i(U[k] ?? null, a),
  vec = (k, v) => gl.uniform3fv(U[k] ?? null, v),
  pair = (k, a, b) => gl.uniform2f(U[k] ?? null, a, b),
  four = (k, v) => gl.uniform4fv(U[k] ?? null, v),
  mat = (k, b) => gl.uniformMatrix3fv(U[k] ?? null, false, b);
function bind(k, tex, i) {
  gl.activeTexture(gl.TEXTURE0 + i);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  param(k, i);
}
function target(w, h, formats, depth = false, shadow = false, nearest = false, mipmap = false) {
  const fb = gl.createFramebuffer(),
    c = [];
  let d;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  function texture(format, isDepth) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, mipmap && !isDepth ? 1 + floor(Math.log2(max(w, h))) : 1, format, w, h);
    const f = (isDepth ? !shadow : nearest) ? gl.NEAREST : gl.LINEAR;
    for (let i of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, i, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmap && !isDepth ? gl.LINEAR_MIPMAP_LINEAR : f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    if (shadow) {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    }
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      isDepth ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0 + c.length,
      gl.TEXTURE_2D,
      t,
      0,
    );
    return t;
  }
  for (let format of formats) c.push(texture(format, false));
  if (depth) d = texture(gl.DEPTH_COMPONENT24, true);
  gl.drawBuffers(c.length ? c.map((_, i) => i + gl.COLOR_ATTACHMENT0) : [gl.NONE]);
  if (!c.length) gl.readBuffer(gl.NONE);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error('无法创建渲染缓冲 ' + w + ' × ' + h);
  return {
    w,
    h,
    fb,
    c,
    d,
    free() {
      for (let x of c) gl.deleteTexture(x);
      if (d) gl.deleteTexture(d);
      gl.deleteFramebuffer(fb);
    },
  };
}
function setTarget(t) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null);
  gl.viewport(0, 0, t ? t.w : canvas.width, t ? t.h : canvas.height);
}
function attribute(loc, n, s, offset, div = 0) {
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, n, gl.FLOAT, false, s * 4, offset * 4);
  gl.vertexAttribDivisor(loc, div);
}
function updateBuffer(g, data, dyn) {
  if (!g.bufGL) g.bufGL = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, g.bufGL);
  if (!dyn) {
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return;
  }
  if (!g.bytes || g.bytes < data.byteLength) {
    g.bytes = 2 ** ceil(Math.log2(data.byteLength));
    gl.bufferData(gl.ARRAY_BUFFER, g.bytes, gl.DYNAMIC_DRAW);
  }
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
}
function upload(B) {
  B.groups.forEach((g, id) => {
    if (!g.n) return;
    let obj = mesh[id];
    if (!g.vao) {
      g.vao = gl.createVertexArray();
      gl.bindVertexArray(g.vao);
      if (!obj.bufGL) updateBuffer(obj, obj.v, false);
      else gl.bindBuffer(gl.ARRAY_BUFFER, obj.bufGL);
      const width = obj.painted ? 14 : 6;
      attribute(0, 3, width, 0);
      attribute(1, 3, width, 3);
      if (obj.painted) {
        attribute(6, 4, width, 6);
        attribute(7, 4, width, 10);
      }
      updateBuffer(g, g.buf.subarray(0, g.n), B.dynamic);
      for (let i = 0; i < 4; i++) attribute(i + 2, 3, stride, 3 * i, 1);
      if (!obj.painted) {
        attribute(6, 4, stride, 12, 1);
        attribute(7, 4, stride, 16, 1);
      }
    } else updateBuffer(g, g.buf.subarray(0, g.n), B.dynamic);
  });
  if (B.tris.length) {
    if (!B.vao) {
      B.vao = gl.createVertexArray();
      gl.bindVertexArray(B.vao);
      updateBuffer(B, new Float32Array(B.tris), B.dynamic);
      attribute(0, 3, 14, 0);
      attribute(1, 3, 14, 3);
      attribute(6, 4, 14, 6);
      attribute(7, 4, 14, 10);
    } else updateBuffer(B, new Float32Array(B.tris), B.dynamic);
  }
  gl.bindVertexArray(null);
}
const fx = {};
function rect() {
  gl.bindVertexArray(null);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
// Respect the texture, viewport and renderbuffer limits separately. Even a
// still export must fit into the largest complete framebuffer on this GPU.
const pixelCap = min(
  gl.getParameter(gl.MAX_TEXTURE_SIZE),
  gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
  ...gl.getParameter(gl.MAX_VIEWPORT_DIMS),
);
const highestQuality = pixelCap >= 3840 ? 2 : 1;
const stillSize = highestQuality === 2 ? '4K' : '1080p';
const lowMem = matchMedia('(pointer:coarse)').matches || pixelCap < 4096;
const cap = lowMem ? 2048 : 4096,
  statShadow = target(cap, cap, [], true, true),
  motionShadow = target(cap >> 1, cap >> 1, [], true, true),
  read = target(1, 1, [gl.RGBA8]);
let G,
  H,
  A,
  A2,
  B,
  B2,
  reflect,
  frameBuffers = [],
  W = 0,
  Ht = 0,
  quality = lowMem ? 1 : 2,
  low = false,
  staticDirty = true;
let accumulator = null,
  resolveImage = null,
  exposure = 0,
  jitterX = 0,
  jitterY = 0;
function resize(w, h) {
  if (G && w === W && h === Ht) return;
  if (accumulator) {
    accumulator.free();
    accumulator = null;
  }
  for (let t of frameBuffers) t.free();
  W = canvas.width = w;
  Ht = canvas.height = h;
  G = target(w, h, [gl.RGBA8, gl.RGBA8], true, false, true);
  H = target(w, h, [hdrFmt], false, false, false, true);
  A = target(w >> 1, h >> 1, [hdrFmt]);
  A2 = target(w >> 1, h >> 1, [hdrFmt]);
  B = target(max(1, floor(w / 6)), max(1, floor(h / 6)), [hdrFmt]);
  B2 = target(B.w, B.h, [hdrFmt]);
  frameBuffers = [G, H, A, A2, B, B2];
  if (scene.mirror) {
    reflect = target(w >> 1, h >> 1, [hdrFmt], true, false, false, true);
    frameBuffers.push(reflect);
  }
}
function framingScale(aspect) {
  return aspect < 1.36 ? clamp(((scene.space ? 1.21 : 1.36) / aspect) ** 0.87, 1, 2.75) : 1;
}
function makeCam(c, w, h) {
  let aspect = w / h,
    half = tan((c.fov || 39) * D * 0.5),
    p = c.eye;
  if (c.minAspect && aspect < c.minAspect && !c.noFit) {
    const fit = c.minAspect/aspect;
    // Back up for long profiles before widening the vertical angle.
    p = V(c.target,mul(sub(p,c.target),fit ** .653));
    half *= fit ** .347;
  } else if (aspect < 1.36 && !c.noFit) {
    let fit = framingScale(aspect),
      q = 1 + (fit - 1) * (c.lockEye || scene.lockEye ? 1 : 0.42);
    half *= q;
    p = V(c.target, mul(sub(p, c.target), fit / q));
  }
  const z = norm(sub(c.target, p)),
    r = norm(cross(z, abs(z[1]) > 0.999 ? Z : Y)),
    u = cross(r, z),
    angle = (c.bank || 0) * D;
  let x = V(mul(r, cos(angle)), mul(u, sin(angle))),
    y = cross(x, z);
  const near = c.near || scene.near || 0.09,
    far = scene.far || 330,
    parallel = clamp(c.parallel || 0),
    span = dist(c.target, p),
    proj = [1 - parallel, parallel * span],
    front = near * proj[0] + proj[1],
    back = far * proj[0] + proj[1],
    slope = (back + front) / (far - near),
    lens = [1 / (aspect * half), 1 / half, slope, -front - near * slope];
  const focus = c.focus ?? dist(c.target, p);
  if (!Number.isFinite(focus) || focus <= 0) throw Error('镜头焦距必须是正数');
  return { p, x, y, z, axes: [...x, ...y, ...z], lens, focus, proj };
}
function mirrorCam(c) {
  let refl = (q) => [q[0], -q[1], q[2]];
  return { ...c, p: refl(c.p), flip: true, axes: [...refl(c.x), ...mul(refl(c.y), -1), ...refl(c.z)] };
}
function cameraUniforms(cam) {
  pair('subpixel', jitterX, cam.flip ? -jitterY : jitterY);
  mat('viewAxes', cam.axes);
  vec('eye', cam.p);
  four('lens', cam.lens);
  pair('projWeight', ...cam.proj);
}
let sunDir,
  lightAxes,
  clipSize,
  shadowCenter,
  activeCam,
  prevSun = '',
  env,
  now;
const pressureTex = scene.pressure ? gl.createTexture() : null;
if (pressureTex) {
  gl.bindTexture(gl.TEXTURE_2D, pressureTex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, scene.pressure.width, scene.pressure.width);
  for (let mode of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, mode, gl.LINEAR);
  for (let mode of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, mode, gl.CLAMP_TO_EDGE);
}
function uniforms(cam) {
  if (U.pressureField) bind('pressureField', pressureTex, 10);
  cameraUniforms(cam);
  mat('lightAxes', lightAxes);
  vec('clipSize', clipSize);
  vec('shadowCenter', shadowCenter);
  one('time', now);
  one('night', env.night);
  if (scene.citadel) one('ceremony', env.ceremony);
}
function drawMeshes(progs, cam, pass, batches) {
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.clearColor(0.018, 0.025, 0.046, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  use(progs[0]);
  uniforms(cam);
  param('pass', pass);
  for (let b of batches)
    if (b.tris.length) {
      gl.bindVertexArray(b.vao);
      gl.drawArrays(gl.TRIANGLES, 0, b.tris.length / 14);
    }
  use(progs[1]);
  uniforms(cam);
  param('pass', pass);
  for (let b of batches)
    b.groups.forEach((g, i) => {
      if (!g.n) return;
      gl.bindVertexArray(g.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh[i].v.length / (mesh[i].painted ? 14 : 6), g.n / stride);
    });
  gl.bindVertexArray(null);
}
function bloom(src, dest, temp, mode, n) {
  use(erase);
  setTarget(dest);
  bind('src', src.c[0], 0);
  param('mode', mode);
  pair('offset', 1 / src.w, 1 / src.h);
  rect();
  param('mode', 0);
  setTarget(temp);
  bind('src', dest.c[0], 0);
  pair('offset', n / dest.w, 0);
  rect();
  setTarget(dest);
  bind('src', temp.c[0], 0);
  pair('offset', 0, n / dest.h);
  rect();
}
function sparks() {
  if (!particles.length) return;
  if (!fx.vao) {
    fx.vao = gl.createVertexArray();
    gl.bindVertexArray(fx.vao);
    updateBuffer(fx, particles.data.subarray(0, particles.length), true);
    for (let i = 0; i < 3; i++) attribute(i, 4, 12, i * 4, 1);
  } else {
    gl.bindVertexArray(fx.vao);
    updateBuffer(fx, particles.data.subarray(0, particles.length), true);
  }
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, G.d, 0);
  gl.depthMask(false);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  use(effects);
  cameraUniforms(activeCam);
  gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, particles.length / 12);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, null, 0);
  gl.bindVertexArray(null);
}
const daylight = {
  dir: [-0.5, 0.73, 0.5],
  sun: 0xffefd7,
  hemi: 0xaecdf4,
  under: 0x677792,
  zenith: 0x3281bd,
  horizon: 0xffe1ad,
  haze: 0xdfbfa3,
  sky: 1.02,
  key: 1.38,
  night: 0,
  fog: [0.015, 18, 2, 24],
  exposure: 1,
  cloud: 0.86,
  beam: 0.0025,
  grade: [1, 0.995, 0.993, 1.02],
  filter: [0.18, 0.28, 3.1, 0.37],
};
function render(t, c, e) {
  now = t;
  env = { ...daylight, ...e };
  activeCam = makeCam(c, W, Ht);
  sunDir = norm(env.dir);
  let x = norm(cross(Y, sunDir)),
    y = cross(sunDir, x);
  lightAxes = [...x, ...y, ...mul(sunDir, -1)];
  clipSize = scene.shadow || [27, 27, 68];
  shadowCenter = scene.center || O;
  // A static instance stream can still contain wind-deformed blades or cloth.
  // Their shadows depend on simulation time, independent of the order of camera cuts.
  if (pressureTex) {
    const { width, data } = scene.pressure;
    gl.activeTexture(gl.TEXTURE0 + 10);
    gl.bindTexture(gl.TEXTURE_2D, pressureTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, width, gl.RED, gl.UNSIGNED_BYTE, data);
  }
  const k = [...lightAxes, ...shadowCenter, fixed.movesInWind ? now : 0, scene.pressure?.version ?? 0].join();
  if (k !== prevSun) staticDirty = true;
  if (staticDirty) {
    setTarget(statShadow);
    drawMeshes(depthOnly, activeCam, 1, [fixed]);
    staticDirty = false;
    prevSun = k;
  }
  upload(live);
  setTarget(motionShadow);
  drawMeshes(depthOnly, activeCam, 1, [live]);
  if (scene.mirror) {
    setTarget(reflect);
    drawMeshes(reflected, mirrorCam(activeCam), 2, [fixed, live]);
    gl.bindTexture(gl.TEXTURE_2D, reflect.c[0]);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  setTarget(G);
  drawMeshes(gbuffer, activeCam, 0, [fixed, live]);
  setTarget(H);
  gl.disable(gl.DEPTH_TEST);
  use(lighting);
  uniforms(activeCam);
  bind('albedoTex', G.c[0], 0);
  bind('normTex', G.c[1], 1);
  bind('depthTex', G.d, 2);
  bind('fixedDepth', statShadow.d, 3);
  bind('liveDepth', motionShadow.d, 4);
  if (scene.mirror) bind('mirrorTex', reflect.c[0], 5);
  vec('sunDir', sunDir);
  vec('sunColor', rgb(env.sun));
  for (const a of ['zenith', 'horizon', 'haze', 'hemi', 'under']) vec(a, rgb(env[a]));
  four('fog', env.fog);
  one('ambientK', env.sky);
  one('keyK', env.key);
  one('exposure', env.exposure);
  one('cloudK', env.cloud);
  one('beamK', env.beam);
  param('samples', low ? 6 : 16);
  one('shadowBias', (clipSize[0] * 1.2) / cap);
  // Continuously fade the dimmest visible range before retiring a lamp.
  const n = min(lightLimit, bulbs.length);
  let edge = Infinity;
  if (bulbs.length > lightLimit) {
    for (let v of bulbs) v[8] = dist(v, activeCam.p) / v[3];
    bulbs.sort((a, b) => a[8] - b[8]);
    edge = bulbs[n][8];
  }
  for (let i = 0; i < n; i++) {
    const bulb = bulbs[i],
      j = i * 8;
    for (let k = 0; k < 8; k++) lightBuffer[j + k] = bulb[k];
    if (isFinite(edge)) lightBuffer[j + 7] *= 1 - smooth(0.794 * edge, max(0.0001, edge), bulb[8]);
  }
  param('lampN', n);
  if (n) four('lights', lightBuffer.subarray(0, 8 * n));
  pair('texel', 1 / W, 1 / Ht);
  rect();
  bounce();
  vapor();
  sparks();
  const s = min(W, Ht) / 1080;
  bloom(H, A, A2, 1, 0.82 * s);
  bloom(A, B, B2, 2, 1.46 * s);
  setTarget(exposure > 0 ? accumulator : null);
  use(finish);
  one('weight', exposure);
  if (exposure > 0) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
  }
  bind('hdr', H.c[0], 0);
  bind('bloomA', A.c[0], 1);
  bind('bloomB', B.c[0], 2);
  bind('depthTex', G.d, 3);
  pair('texel', 1 / W, 1 / Ht);
  four('grade', env.grade);
  let a = env.filter.slice();
  a[2] *= s * (c.aperture ?? 1);
  four('filterK', a);
  four('lens', activeCam.lens);
  pair('projWeight', ...activeCam.proj);
  one('focus', activeCam.focus);
  rect();
  gl.disable(gl.BLEND);
}
const sampleDepth = program(
  rectVS,
  'uniform highp sampler2D depthTex; uniform vec2 coord;out vec4 dest;void main(){float d=texture(depthTex,coord).r;vec3 x=fract(d*vec3(1.,255.,65025.));dest=vec4(x-x.yzz*vec3(1./255.,1./255.,0.),d<.9999999?1.:0.);}',
  'depth pick',
);
function pickWorld(u, v) {
  if (!activeCam) return null;
  let q = new Uint8Array(4);
  setTarget(read);
  use(sampleDepth);
  bind('depthTex', G.d, 0);
  pair('coord', u, v);
  rect();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q);
  setTarget(null);
  if (!q[3]) return null;
  let d = (q[0] + q[1] / 255 + q[2] / 65025) / 255,
    { x, y, z, p, lens, proj } = activeCam,
    ndc = d * 2 - 1,
    depth = (lens[3] - ndc * proj[1]) / (ndc * proj[0] - lens[2]),
    w = proj[0] * depth + proj[1];
  return V(V(p, mul(z, depth)), V(mul(x, (w * (u * 2 - 1)) / lens[0]), mul(y, (w * (v * 2 - 1)) / lens[1])));
}

// Four spatial samples of one pose. Taking a screenshot never advances time.
function capture() {
  if (!fp) {
    showFrame();
    return;
  }
  if (!resolveImage) {
    resolveImage = program(
      rectVS,
      sNoise +
        'in vec2 uv;out vec4 colour;uniform sampler2D imageSum;void main(){vec3 c=texture(imageSum,uv).rgb;colour=vec4(pow(clamp(c,0.,1.),vec3(.4545))+(hash(gl_FragCoord.xy)-.5)*.004,1.);}',
      'still resolve',
    );
  }
  if (!accumulator) accumulator = target(W, Ht, [hdrFmt]);
  setTarget(accumulator);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  const grid = [
    [-0.125, -0.375],
    [0.375, -0.125],
    [-0.375, 0.125],
    [0.125, 0.375],
  ];
  try {
    exposure = 1 / grid.length;
    for (let i = 0; i < grid.length; i++) {
      jitterX = (grid[i][0] * 2) / W;
      jitterY = (grid[i][1] * 2) / Ht;
      showFrame();
    }
    setTarget(null);
    use(resolveImage);
    bind('imageSum', accumulator.c[0], 0);
    rect();
  } finally {
    exposure = jitterX = jitterY = 0;
    gl.disable(gl.BLEND);
    setTarget(null);
  }
}
