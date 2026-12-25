// All three observation modes share one live, fixed-step simulation.
let age = 0,
  tour = false,
  playing = true,
  shot = 0,
  chapter = '',
  eventAt = -1e3,
  interest = null,
  free = null,
  transition = null,
  lastView = null,
  clock = 0,
  acc = 0,
  frameCount = 0,
  avg = 16,
  want = true;
let inspecting = false;
let noticeTimer,
  hidden = false;
const tourLength = 46;
const ico = {
  play: 'M7 4 20 12 7 20Z',
  stop: 'M6 6H18V18H6Z',
  pause: 'M8 5V19M16 5V19',
  reset: 'M5 5V11H11M5 11A8 8 0 1 1 6 18',
  left: 'M14.5 5L7.5 12L14.5 19',
  right: 'M9.5 5L16.5 12L9.5 19',
  eye: 'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
  hide: 'M3 3L21 21M9 6Q16 3 22 12L19 15M5 8L2 12Q8 21 16 18M10 10Q8 16 14 14',
  model: 'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  camera: 'M3 8H7L9 5H15L17 8H21V19H3ZM15.5 13A3.5 3.5 0 1 1 8.5 13A3.5 3.5 0 1 1 15.5 13',
  help: 'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9A3 3 0 1 1 13 12Q12 12.5 12 14M12 17V17.3',
  action: 'M14 2L4 14H11L10 22L20 9H13Z',
  follow: 'M8 3H3V8M16 3H21V8M3 16V21H8M21 16V21H16M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
};
const marks = {
  earth:
    'M23 14Q13 8 7 15T8 30Q19 31 23 22H25Q30 31 40 30Q48 25 41 15T25 14ZM11 20A4 4 0 1 0 19 20A4 4 0 1 0 11 20M29 20A4 4 0 1 0 37 20A4 4 0 1 0 29 20M24 23V35M12 41V35H36V41',
  axiom: 'M3 24L11 16H19L22 11H31L35 18L43 20L46 27L38 35H16ZM9 24H39M14 29H41M17 38H35',
  citadel: 'M4 37L12 30V17L18 11V29L24 34L30 29V11L36 17V30L44 37M4 39H44M24 5V31M20 8L24 4L28 8',
  orbit:
    'M41 24A17 17 0 1 1 7 24A17 17 0 1 1 41 24M10 14C-18 33 24 36 43 23Q54 13 36 14M14 20L24 24L34 20M16 35L24 27L32 35',
  rally: 'M2 23H12L27 8H37L21 23H31L19 39H9L21 27H2M38 16H46M33 23H44M30 30H38',
  rift: 'M3 9L12 12L24 28L36 12L45 9L41 28L24 41L7 28ZM12 18L13 25L24 33L35 25L36 18M24 20L18 9L24 5L30 9Z',
  flock:
    'M3 29Q18 11 26 21T45 27M3 36Q16 23 27 29T45 34M10 41Q16 34 30 38M14 17A11.5 11.5 0 0 1 37 19M5 12L9 15M14 4L16 8M39 6L36 10',
  rain: 'M7 37V14L17 7V29L25 22V11H33V31L40 26V39M5 42L19 35M23 39L29 34M8 5V9M40 11V20M25 3V6',
};
$('seal').innerHTML = '<path d="' + marks[META.id] + '"/>';
// A fast tap immediately after a pan can arrive with pointerup but no synthetic click.
// Activate touch releases directly. Swallow only matching compatibility clicks,
// keeping mouse, keyboard, screen-reader and programmatic activation intact.
const touches = new Map(),
  releases = new WeakMap();
document.addEventListener(
  'pointerdown',
  (e) => {
    if (e.pointerType !== 'touch') return;
    const el = e.target.closest('button:not([data-pilot])');
    if (el && !el.disabled) touches.set(e.pointerId, { el, x: e.clientX, y: e.clientY });
  },
  true,
);
document.addEventListener('pointercancel', (e) => touches.delete(e.pointerId), true);
document.addEventListener(
  'pointerup',
  (e) => {
    const a = touches.get(e.pointerId);
    if (!a) return;
    touches.delete(e.pointerId);
    if (
      a.el.disabled ||
      hypot(e.clientX - a.x, e.clientY - a.y) > 13 ||
      !a.el.contains(document.elementFromPoint(e.clientX, e.clientY))
    )
      return;
    releases.set(a.el, { id: e.pointerId, when: performance.now() });
    a.el.click();
    a.el.blur();
  },
  true,
);
document.addEventListener(
  'click',
  (e) => {
    if (!e.detail || e.pointerType === 'mouse') return;
    const el = e.target.closest('button'),
      a = el && releases.get(el);
    if (a && (e.pointerId === a.id || e.pointerType == null) && performance.now() - a.when < 550) {
      releases.delete(el);
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },
  true,
);
function button(id, key, title, text, fn) {
  let el = $(id);
  el.title = title;
  el.setAttribute('aria-label', title);
  el.innerHTML =
    (key ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ico[key] + '"/></svg>' : '') +
    (text ? '<span>' + text + '</span>' : '');
  if (fn)
    el.onclick = (ev) => {
      fn();
      if (ev.detail) el.blur();
    };
}
function notice(s) {
  clearTimeout(noticeTimer);
  $('toast').textContent = s;
  $('toast').hidden = false;
  noticeTimer = setTimeout(() => ($('toast').hidden = true), 1800);
}
function updateUI() {
  button('play', tour ? 'stop' : 'play', tour ? '退出导览 · T' : '自动导览 · T', tour ? '退出导览' : '导览 46″');
  button('pause', playing ? 'pause' : 'play', playing ? '暂停 · 空格' : '继续 · 空格');
  button('res', null, '切换画质 · U', ['720p', '1080p', '4K'][quality]);
  for (const [id, on] of [
    ['rays', enableRays],
    ['volume', enableVolume],
  ]) {
    const el = $(id);
    el.onclick = () => switchPass(id);
    el.setAttribute('aria-pressed', on);
  }
  $('cycle').hidden = tour || observer.kind !== 'overview';
  if (scene.layers) {
    $('layers').hidden = $('cycle').hidden;
    Array.from($('layers').children).forEach((el, i) => el.setAttribute('aria-pressed', i === scene.layers.get(age)));
  }
  observerUI();
  if (scene.directive) {
    const other = window.frameElement?.otherStory;
    const end = other && tour && age >= 46 - 1e-5;
    if (end) button('action', scene.space ? 'left' : 'right', other.title, other.title, other.go);
    else button('action', 'action', META.action + ' · X', META.action, () => fire());
  }
  $('caption').hidden = $('progress').hidden = !tour;

  $('cycle')
    .querySelectorAll('button')
    .forEach((el, i) => el.setAttribute('aria-pressed', !tour && !free && shot === i + 1));
}
function layout(full = false) {
  const a = innerWidth / innerHeight,
    q = full ? highestQuality : quality;
  let l = [1280, 1920, 3840][q],
    s = [720, 1080, 2160][q];
  let w = a >= 1 ? l : s,
    h = a >= 1 ? s : l;
  if (!full) {
    if (a < w / h) w = round(h * a * 0.5) * 2;
    else h = round((w * 0.5) / a) * 2;
  }
  resize(max(12, w), max(12, h));
  want = true;
}
function resetSim() {
  age = 0;
  acc = 0;
  eventAt = -1000;
  interest = null;
  seed = 712365;
  scene.reset?.();
}
function simulate(dt) {
  age += dt;
  scene.step?.(age, dt);
}
function seek(t) {
  t = clamp(t, 0, 46);
  if (t < age - 1e-6) resetSim();
  if (!scene.step) age = t;
  else {
    while (age + 1 / 120 < t) simulate(1 / 60);
  }
  want = true;
}
function camNow(azimuth = free?.a) {
  if (tour) return scene.tour(age);
  if (observer.kind === 'drone') return droneView();
  if (observer.kind === 'follow') return watchSubject(age);
  if (free) {
    const c = { ...view(free.target, azimuth, free.b, free.d, free.fov), parallel: free.parallel || 0 };
    if (free.minAspect) c.minAspect = free.minAspect;
    return free.orbit && scene.fitOrbit ? scene.fitOrbit(age, c) : c;
  }
  return shot === 0 ? scene.overview(age) : scene.view(shot, age);
}
function impulse(c) {
  if (!interest || tour) return;
  const d = age - eventAt;
  if (d < 0 || d > 2.16) return;
  const power = exp(-2 * d),
    colour = parseInt(META.color, 16);
  // Only free particles respond. Hard light sources stay bolted to their models.
  const pool = particles.data;
  for (let j = 0; j < particles.length; j += 12) {
    if (pool[j + 8] !== 1 && pool[j + 8] !== 3) continue;
    const x = pool[j] - interest[0],
      y = pool[j + 1] - interest[1],
      z = pool[j + 2] - interest[2];
    const l = hypot(x, y, z);
    if (l < 6) {
      const v = (power * (1 - exp(-9 * d)) * (1 - l / 6) ** 2) / (0.32 + l);
      pool[j] += x * v;
      pool[j + 1] += y * v;
      pool[j + 2] += z * v;
    }
  }
  const forward = norm(sub(c.eye, interest)),
    x = norm(cross(abs(forward[1]) > 0.995 ? Z : Y, forward)),
    y = cross(forward, x);
  const o = V(interest, mul(forward, 0.086)),
    r = min(1.28, 0.047 * dist(interest, c.eye)) * (1.14 - power);
  light(...o, 3.82, colour, power * 2.32);
  for (let i = 0; i < 32; i++) {
    const a = (TAU * i) / 32 + d * 0.593,
      dir = V(mul(x, cos(a)), mul(y, sin(a)));
    const v = V(o, mul(dir, r * (1 + 0.042 * sin(i * 5.51 + d))));
    puff(v, 0.008 + 0.056 * r, colour, power * 1.69, 2);
  }
}
function showFrame(dt = 0) {
  let c;
  if (transition) {
    transition.t += dt;
    const f = smooth(0, transition.d, transition.t);
    // A turn follows the orbit. Interpolating eye positions along a chord
    // brings the camera 29% closer halfway through every quarter turn.
    c =
      free && transition.azimuth != null
        ? camNow(lerp(transition.azimuth, free.a, f))
        : camMix(transition.c, camNow(), f);
    if (f >= 1) transition = null;
  } else c = camNow();
  if (!c) throw Error('机位数据缺失');
  lastView = c;
  batch = live;
  live.clear();
  particles.length = bulbs.length = volume.count = 0;
  rayWorld.reset();
  seed = 0x695ac3;
  scene.frame(age, c);
  impulse(c);
  render(age, c, scene.env(age, c));
  if (tour && !hidden) {
    $('chapter').textContent = chapter;
    $('capTime').textContent = '00:' + String(floor(age + 0.0001)).padStart(2, '0');
    $('progress').value = age;
  }
  want = false;
}
function startTransition(d = 0.78) {
  transition = lastView && d ? { c: lastView, t: 0, d } : null;
}
function select(which, instant = false) {
  if (which === 5) {
    chooseSubject();
    return;
  }
  const switched = observer.kind !== 'overview';
  clearObserver();
  if (tour && !instant) scene.detach?.(age);
  startTransition(instant || switched || scene.cut?.(which, shot, age) ? 0 : 0.74);
  tour = false;
  shot = which;
  free = null;
  if (!instant && which && scene.jump) {
    seek(scene.jump[which]);
    playing = true;
  }
  if (!instant) scene.select?.(which, age);
  want = true;
  updateUI();
}
function resetAll() {
  resetSim();
  playing = true;
  select(0, true);
}
function toggleTour(wanted = !tour) {
  if (wanted) {
    clearObserver();
    tour = true;
    shot = 0;
    playing = true;
    free = transition = null;
    resetSim();
    scene.start?.();
  } else {
    manual();
    playing = true;
  }
  want = true;
  updateUI();
}
function manual(orbit = false) {
  if (free && !transition && !tour && (!free.orbit || orbit)) return;
  scene.detach?.(age);
  const c = lastView || camNow(),
    d = sub(c.eye, c.target);
  clearObserver();
  free = {
    a: atan2(d[0], d[2]) / D,
    b: Math.asin(clamp(d[1] / len(d), -1, 1)) / D,
    d: orbit ? (c.orbitRange ?? len(d)) : len(d),
    ...(orbit && c.orbitRange ? { orbit: true } : {}),
    ...(c.minAspect ? { minAspect: c.minAspect } : {}),
    fov: c.fov || 39,
    parallel: c.parallel || 0,
    target: c.target.slice(),
  };
  transition = null;
  shot = 0;
  tour = false;
  want = true;
  updateUI();
}
function fire(p = null) {
  if (tour) manual();
  eventAt = age;
  interest = p;
  playing = true;
  const msg = scene.activate?.(age, p, observer.kind);
  // A story cue can seek in either direction and reset the timeline.
  if (scene.directive) {
    eventAt = age;
    interest = p;
  }
  if (msg) notice(msg);

  want = true;
  updateUI();
}
function pause() {
  if (tour && age >= 46 - 1e-5) {
    toggleTour(true);
    return;
  }
  playing = !playing;

  updateUI();
}
function turn(x) {
  if (observer.kind === 'follow') {
    observer.offset[0] += x;
    want = true;
    return;
  }
  if (observer.kind === 'drone') {
    droneLook(x * D, 0);
    return;
  }
  manual(true);
  startTransition(0.73);
  if (transition) transition.azimuth = free.a;
  free.a += x;
  want = true;
}
function hideUI() {
  stopFlight();
  hidden = !hidden;
  $('guide').hidden = true;
  want = true;
  $('HUD').hidden = hidden;
  $('show').hidden = !hidden;
}
function zoom(ratio) {
  if (observerZoom(ratio)) return;
  manual();
  free.d = clamp(free.d * ratio, scene.minDist || 1.05, scene.maxDist || 115);
  want = true;
}
function focusAt(p) {
  if (!p) return;
  if (observer.kind === 'drone') {
    const d = observer.pilot,
      v = norm(sub(p, d.eye));
    d.focus = max(0.25, dist(p, d.eye));
    d.pitch = clamp(Math.asin(clamp(v[1], -1, 1)), -88 * D, 88 * D);
    d.yaw = atan2(v[0], -v[2]);
    want = true;
    return;
  }
  if (observer.kind === 'follow') {
    observer.offset = [0, 0, 1];
    want = true;
    return;
  }
  manual();
  startTransition(0.76);
  free.target = p;
  free.parallel = 0;
  free.d = clamp(free.d * 0.41, scene.minDist || 1.12, scene.maxDist || 115);
  want = true;
}
function changeLight() {
  if (!scene.toggleDay) return;
  if (tour) manual();
  notice(scene.toggleDay(age));
  playing = true;
  want = true;
  updateUI();
}
// Snapshot is synchronous so moving actors, decals and the camera share a
// single simulation tick. Rebuild the dynamic batch densely for this capture.
function downloadModel(single = false, edit = false) {
  if (inspecting) return;
  const subject = single && observer.kind === 'follow' ? scene.roles[observer.id] : null;
  if (single && !subject) {
    notice('先选一个跟随角色');
    return;
  }
  const priorLow = low,
    priorSeed = seed,
    priorVolume = enableVolume;
  const c = lastView || camNow();
  try {
    buildingModel = true;
    low = false;
    enableVolume = false;
    seed = 0x695ac3;
    batch = live;
    live.clear();
    particles.length = bulbs.length = volume.count = 0;
    rayWorld.reset();
    scene.frame(age, c);
    const { binary, report } = assembleModel(c, age, observerMode(), subject);
    if (edit) {
      const desk = window.frameElement?.inspectSubject;
      if (!desk || !subject) return;
      dismissTap();
      stopFlight();
      inspecting = true;
      try {
        desk({ binary, seconds: age, role: observer.id, subject }, () => {
          inspecting = false;
          clock = 0;
          want = true;
        });
      } catch (err) {
        inspecting = false;
        throw err;
      }
      return;
    }
    const a = document.createElement('a');
    a.download = META.name + '-' + (subject ? subject + '-' : '') + age.toFixed(2) + 's.glb';
    a.href = URL.createObjectURL(binary);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 45000);
    notice((subject || '场景') + ' GLB · ' + (report.bytes / 1048576).toFixed(2) + ' MB');
  } catch (e) {
    notice('模型导出失败 · ' + e.message);
    console.error(e);
  } finally {
    buildingModel = false;
    low = priorLow;
    enableVolume = priorVolume;
    seed = priorSeed;
    want = true;
    clock = 0;
  }
}
function screenshot() {
  let old = quality;
  try {
    layout(true);
    if (!lowMem && quality === 2) capture();
    else showFrame();
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    canvas.toBlob((blob) => {
      if (!blob) {
        notice('未能生成截图');
        return;
      }
      const a = document.createElement('a');
      a.download = META.name + '-' + stamp + '.png';
      a.href = URL.createObjectURL(blob);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4e3);
      notice('已导出 ' + stillSize + ' 原图');
    }, 'image/png');
  } finally {
    quality = old;
    layout();
    showFrame();
  }
}
function switchPass(part) {
  if (part === 'rays') enableRays = !enableRays;
  else enableVolume = !enableVolume;
  updateUI();
  want = true;
  notice(
    (part === 'rays' ? '单次反射光追' : '三维高斯泼溅') +
      ((part === 'rays' ? enableRays : enableVolume) ? ' · 已开启' : ' · 已关闭'),
  );
}
function nextQ() {
  quality = (quality + highestQuality) % (highestQuality + 1);
  layout();
  updateUI();
}
function shuttle(delta, byCut = false) {
  if (!tour) toggleTour(true);
  playing = false;
  transition = null;
  acc = 0;
  camNow();
  const t = byCut ? (cuts[clamp(cutIndex + delta, 0, cuts.length - 1)]?.time ?? age) : age + delta / 60;
  seek(t);
  updateUI();
  want = true;
}
function help() {
  $('guide').hidden = !$('guide').hidden;
}
for (let [i, key, title, label, fn] of [
  ['play', 'play', '导览', null, () => toggleTour()],
  ['action', 'action', META.action + ' · X', META.action, () => fire()],

  ['pause', 'pause', '暂停', null, pause],
  ['hide', 'hide', '隐藏界面 · H', null, hideUI],
  ['show', 'eye', '显示界面 · H', null, hideUI],
  ['home', 'reset', '返回主视角 · R', null, resetAll],
  ['turnL', 'left', '向左旋转 90°', null, () => turn(-90)],
  ['turnR', 'right', '向右旋转 90°', null, () => turn(90)],
  ['help', 'help', '操作说明 · ?', null, help],
  ['res', null, '画质', null, nextQ],
  ['model', 'model', '导出当前姿态的 GLB 模型 · B', null, downloadModel],
  ['shot', 'camera', stillSize + ' 原图 · P', null, screenshot],
])
  button(i, key, title, label, fn);
function changeDeck(index) {
  const ctl = scene.layers;
  if (!ctl || !Number.isInteger(index) || index < 0 || index >= ctl.names.length) return;
  if (tour || observer.kind !== 'overview' || shot) resetOrbit();
  const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!instant && free) startTransition(0.478);
  free = null;
  ctl.set(index, instant);
  want = true;
  updateUI();
}
if (scene.layers) {
  scene.layers.names.forEach((label, i) => {
    const el = document.createElement('button');
    if (i >= 3) {
      const num = document.createElement('span');
      num.textContent = '0' + (i - 2);
      el.append(num);
    }
    el.append(label);
    el.title = i < 3 ? ['查看真理号船体', '移开侧舷，透视各层', '拉开三层甲板'][i] : '只看' + label;
    el.onclick = () => {
      el.blur();
      changeDeck(i);
    };
    $('layers').append(el);
  });
}
initObservers();
$('night').hidden = !scene.toggleDay;
$('night').onclick = () => changeLight();
$('saveModel').onclick = () => downloadModel();
META.views.forEach((label, i) => {
  let el = document.createElement('button');
  el.textContent = label;
  el.title = label + ' · ' + (i + 1);
  el.onclick = () => {
    el.blur();
    select(i + 1);
  };
  $('cycle').append(el);
});
let scrub = false;
$('progress').onpointerdown = () => {
  scrub = playing;
  playing = false;
};
$('progress').oninput = (ev) => {
  seek(+ev.target.value);
  transition = null;
  showFrame();
};
$('progress').onchange = () => {
  playing = playing || scrub;
  scrub = false;

  updateUI();
  $('progress').blur();
};
$('progress').onpointercancel = $('progress').onpointerup = () => {
  if (scrub) {
    playing = age < 46;
    scrub = false;

    updateUI();
  }
};
const held = new Map();
let tap = null,
  tapTimer,
  pinch = 0;
function dismissTap() {
  clearTimeout(tapTimer);
  tap = null;
}
function gap() {
  let [a, b] = [...held.values()];
  return b ? hypot(a.x - b.x, a.y - b.y) : 0;
}
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  $('guide').hidden = true;
  canvas.setPointerCapture(e.pointerId);
  held.set(e.pointerId, {
    x: e.clientX,
    y: e.clientY,
    u: e.clientX,
    v: e.clientY,
    pan: e.button === 2 || e.shiftKey,
    moved: false,
  });
  if (held.size > 1) {
    dismissTap();
    pinch = gap();
    for (let a of held.values()) a.moved = true;
  }
};
canvas.onpointermove = (e) => {
  const a = held.get(e.pointerId);
  if (!a) return;
  let dx = e.clientX - a.x,
    dy = e.clientY - a.y;
  a.x = e.clientX;
  a.y = e.clientY;
  if (hypot(a.x - a.u, a.y - a.v) > 3) a.moved = true;
  if (held.size > 1) {
    let d = gap();
    if (d > 5 && pinch > 5) zoom(pinch / d);
    pinch = d;
    return;
  }
  if (!a.moved) return;
  dismissTap();
  if (adjustObserver(dx, dy, a.pan)) return;
  manual(!a.pan);
  if (a.pan && activeCam) {
    let step = (free.d * 2) / activeCam.lens[1] / innerHeight;
    free.target = V(free.target, V(mul(activeCam.x, -dx * step), mul(activeCam.y, dy * step)));
  } else {
    free.a -= dx * 0.3;
    free.b = clamp(free.b + dy * 0.25, scene.minPitch ?? -10, 85);
  }
  want = true;
};
canvas.onpointercancel = (e) => held.delete(e.pointerId);
canvas.onpointerup = (e) => {
  const a = held.get(e.pointerId);
  held.delete(e.pointerId);
  if (!a || a.moved || a.pan) return;
  if (hidden) {
    hideUI();
    return;
  }
  const t = performance.now(),
    p = pickWorld(a.x / innerWidth, 1 - a.y / innerHeight);
  if (tap && t - tap.t < 330 && hypot(a.x - tap.x, a.y - tap.y) < 26) {
    clearTimeout(tapTimer);
    tap = null;
    focusAt(p);
  } else {
    clearTimeout(tapTimer);
    tap = { t, x: a.x, y: a.y };
    tapTimer = setTimeout(() => {
      tap = null;
      if (p && scene.tap?.(p, age)) fire(p);
    }, 335);
  }
};
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    zoom(exp(clamp(e.deltaY * 0.0012, -0.8, 0.8)));
  },
  { passive: false },
);
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT') return;
  if (pilotKey(e.code, true)) {
    e.preventDefault();
    return;
  }
  if (e.repeat) return;
  if (e.target === $('progress') && e.key.startsWith('Arrow')) return;
  if (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
  let k = e.key.toLowerCase();
  const fn = {
    ' ': pause,
    t: () => toggleTour(),
    r: resetAll,
    e: () => fire(),
    h: hideUI,
    '[': () => shuttle(-1, true),
    ']': () => shuttle(1, true),
    ',': () => shuttle(-1),
    '.': () => shuttle(1),
    f: () => chooseSubject(),
    o: resetOrbit,
    v: beginFlight,
    x: () => fire(),
    p: screenshot,
    u: nextQ,
    q: nextQ,
    b: downloadModel,
    n: changeLight,
    ...(scene.layers ? { z: () => changeDeck((scene.layers.get(age) + 1) % scene.layers.names.length) } : {}),
    j: () => downloadModel(true),
    m: () => {
      if (window.frameElement?.inspectSubject) downloadModel(true, true);
    },
    g: () => switchPass('volume'),
    l: () => switchPass('rays'),
    s: screenshot,
    '?': help,
    arrowleft: () => turn(-90),
    arrowright: () => turn(90),
    escape: () => {
      if (hidden) hideUI();
      else if (!$('guide').hidden) help();
      else if (tour) toggleTour();
      else resetOrbit();
    },
  }[k];
  if (fn) {
    e.preventDefault();
    dismissTap();
    fn();
  } else if ('1234'.includes(k) && k.length === 1) select(+k);
});
window.addEventListener('resize', () => layout());
document.addEventListener('visibilitychange', () => {
  clock = 0;
  acc = 0;
});
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fail(Error('图形上下文丢失，恢复后页面会自动重载。'));
});
canvas.addEventListener('webglcontextrestored', () => location.reload());
function loop(ms) {
  try {
    let dt = clock ? max(0, (ms - clock) * 0.001) : 0;
    clock = ms;
    if (!document.hidden && !inspecting) {
      pilotUpdate(dt);
      if (playing && dt > 0) {
        avg = avg * 0.952 + min(dt * 1000, 125) * 0.048;
        if (avg > 34) low = true;
        else if (avg < 26) low = false;
        acc = min(acc + dt, 4 / 60);
        for (let n = 0; n < 4 && acc >= 1 / 60 - 1e-7; n++) {
          simulate(1 / 60);
          acc -= 1 / 60;
        }
        if (tour && age >= 46 - 1e-5) {
          age = 46;
          playing = false;
          acc = 0;
          showFrame();

          updateUI();
        }
        want = true;
      }
      if (scene.layers && !tour && scene.layers.step(dt)) want = true;
      if (want || transition) {
        showFrame(min(0.08, dt));
        frameCount++;
      }
    }
    requestAnimationFrame(loop);
  } catch (e) {
    fail(e);
  }
}
batch = fixed;
scene.make();
rayWorld.survey();
upload(fixed);
resetSim();
layout();
updateUI();
// Bookmarks restore the exact pose, time, and camera without a stored image.
function restoreStill(n) {
  const pose = META.frames[n - 1];
  if (!pose) return;
  clearObserver();
  playing = false;
  tour = pose.shot < 0;
  shot = max(0, pose.shot);
  transition = free = null;
  resetSim();
  if (!tour) scene.select?.(shot, 0);
  seek(pose.t);
  if (scene.layers && Number.isInteger(pose.layer)) scene.layers.set(pose.layer, true);
  if (pose.pose) free = { ...pose.pose, target: pose.pose.target.slice() };
  updateUI();
}
const gallery = window.frameElement?.dataset?.worlds === 'embedded';
const startMode = gallery ? window.frameElement.dataset.initial : location.hash;
if (gallery) {
  document.body.classList.add('framed');
  document.querySelector('.brand').onclick = () => window.parent.postMessage({ type: 'worlds:back' }, '*');
}
if (/^#still=\d+$/.test(startMode)) restoreStill(Number(startMode.slice(7)));
if (startMode === '#tour') toggleTour(true);
if (scene.layers && /^#layer=[0-5]$/.test(startMode)) {
  scene.layers.set(+startMode.slice(-1), true);
  updateUI();
}
if (startMode === '#follow') chooseSubject();
const namedFollow = /^#follow=([1-9]\d*)(?:-(0|1))?$/.exec(startMode);
if (namedFollow) {
  const i = Number(namedFollow[1]) - 1;
  if (i < scene.roles.length) {
    const preset = scene.forms?.(i)?.[Number(namedFollow[2])];
    if (preset) seek(preset.enter);
    chooseSubject(i);
  }
}
if (startMode === '#drone') beginFlight();
if (/^#t=\d+(\.\d+)?$/.test(startMode)) {
  toggleTour(true);
  seek(Number(startMode.slice(3)));
  playing = false;
  updateUI();
}
if (/^#view=[1-5]$/.test(startMode)) select(Number(startMode.slice(-1)));
if (!playing && !lowMem && quality === 2) capture();
else showFrame();
// For reproducible exports the timeline can be stepped without relying on display refresh.
window.diorama = {
  render(t, id = -1, w = 3840, h = 2160, pose = null, supersample = false) {
    if (!Number.isFinite(t) || id < -1 || id > 5 || !Number.isInteger(id)) throw Error('无效的场景时间或机位');
    if (pose && id < 0) throw Error('自定义机位仅用于自由游览');
    clearObserver();
    playing = false;
    free = transition = null;
    low = false;
    chapter = '';
    const changed = (id === -1) !== tour || shot !== max(0, id);
    tour = id === -1;
    shot = max(0, id);
    if (changed || t < age - 0.00001 || interest || eventAt >= 0) {
      resetSim();
      if (!tour) scene.select?.(shot, 0);
    }
    seek(t);
    if (scene.layers && !tour) scene.layers.set(pose?.layer ?? 1, true);
    if (pose)
      free = {
        a: pose.a,
        b: pose.b,
        d: pose.d,
        target: pose.target.slice(),
        fov: pose.fov || 39,
        parallel: pose.parallel || 0,
        ...(pose.orbit && scene.fitOrbit ? { orbit: true } : {}),
      };
    resize(w, h);
    if (supersample) capture();
    else showFrame();
    return [chapter, age, gl.getError()];
  },
  restore() {
    resetAll();
    layout();
    updateUI();
  },
  state() {
    return {
      age,
      playing,
      tour,
      shot,
      chapter,
      quality,
      hidden,
      mode: observerMode(),
      subject: observer.id,
      layer: scene.layers?.get(age) ?? null,
      separation: scene.layers?.separation(age) ?? 0,
      roles: scene.roles.slice(),
      pilot: observer.pilot && {
        eye: observer.pilot.eye.slice(),
        yaw: observer.pilot.yaw,
        pitch: observer.pilot.pitch,
      },
      actionAt: eventAt,
      frames: frameCount,
      low,
      effects: {
        rays: enableRays,
        splats: enableVolume,
        ellipsoids: volume.count,
        visible: volume.shown,
        particles: particles.length / 12,
        staticProxies: rayWorld.fixed.length,
        movingProxies: rayWorld.n,
      },
      objects: fixed.count + live.count,
      triangles: (fixed.tris.length + live.tris.length) / 42,
      cam: lastView,
      cutIndex,
      cuts,
      free,
      fp,
    };
  },
  effects(rays = true, splats = true) {
    enableRays = Boolean(rays);
    enableVolume = Boolean(splats);
    want = true;
    updateUI();
  },
};
requestAnimationFrame(loop);
