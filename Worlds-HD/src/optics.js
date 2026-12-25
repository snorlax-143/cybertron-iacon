const splatter = program(__SPLAT_VERTEX__, __SPLAT_FRAGMENT__, '3D Gaussian integration'),
  reflectionPass = program(rectVS, sNoise + __TRACE__, 'single bounce'),
  rayResolve = program(rectVS, sNoise + __UPSCALE__, 'depth aware resolve');
const rayTree = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, rayTree);
gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, rayWorld.width, rayWorld.height);
for (const key of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST);
let raysBuffer = null,
  worldOnly = false;
function exposureLight() {
  vec('sunDir', sunDir);
  vec('hemi', rgb(env.hemi));
  vec('under', rgb(env.under));
  vec('haze', rgb(env.haze));
  vec('sunColor', rgb(env.sun));
  four('fog', env.fog);
  one('keyK', env.key);
  one('ambientK', env.sky);
  one('exposure', env.exposure);
}
function bounce() {
  if (!enableRays) return;
  const divisor = low ? 3 : 2;
  const w = max(1, ceil(W / divisor)),
    h = max(1, ceil(Ht / divisor));
  if (!raysBuffer || raysBuffer.w !== w || raysBuffer.h !== h) {
    raysBuffer?.free();
    raysBuffer = target(w, h, [hdrFmt], false, false, true);
  }
  rayWorld.update();
  setTarget(raysBuffer);
  use(reflectionPass);
  uniforms(activeCam);
  exposureLight();
  param('treeSplit', rayWorld.start);
  param('treeEnd', rayWorld.cursor);
  param('budget', low ? 45 : 104);
  param('worldOnly', worldOnly ? 1 : 0);
  one('rayGain', env.reflectivity ?? 1);
  bind('normTex', G.c[1], 0);
  bind('albedoTex', G.c[0], 1);
  bind('depthTex', G.d, 2);
  bind('radiance', H.c[0], 3);
  gl.generateMipmap(gl.TEXTURE_2D);
  bind('treeTex', rayTree, 4);
  const rows = ceil(rayWorld.cursor / rayWorld.width);
  if (rows) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, rayWorld.width, rows, gl.RGBA, gl.FLOAT, rayWorld.atlas, 0);
  rect();
  use(rayResolve);
  setTarget(H);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  bind('normTex', G.c[1], 0);
  bind('depthTex', G.d, 1);
  bind('rays', raysBuffer.c[0], 2);
  four('lens', activeCam.lens);
  pair('projWeight', ...activeCam.proj);
  rect();
  gl.disable(gl.BLEND);
}
function vapor() {
  volume.shown = 0;
  if (!enableVolume || !volume.count) return;
  const data = volume.sort(activeCam);
  if (!data.length) return;
  if (!volume.vao) {
    volume.vao = gl.createVertexArray();
    gl.bindVertexArray(volume.vao);
    updateBuffer(volume, data, true);
    for (let i = 0; i < 5; i++) attribute(i, 4, 20, i * 4, 1);
  } else {
    gl.bindVertexArray(volume.vao);
    updateBuffer(volume, data, true);
  }
  use(splatter);
  uniforms(activeCam);
  exposureLight();
  pair('viewport', W, Ht);
  bind('fixedDepth', statShadow.d, 0);
  bind('liveDepth', motionShadow.d, 1);
  bind('depthTex', G.d, 2);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, volume.shown);
  gl.disable(gl.BLEND);
  gl.bindVertexArray(null);
}
