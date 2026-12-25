// One observer for all scenes. Actor identity and pilot input never alter the
// simulation seed. Bookmark renders are deterministic and don't consume draws.
const observer = {
  kind: 'overview',
  id: -1,
  last: -1,
  bag: [],
  offset: [0, 0, 1],
  pilot: null,
  keys: new Set(),
  pads: new Map(),
  target: null,
  heldPad: null,
};
function observerMode() {
  return tour ? 'tour' : observer.kind;
}
function stopFlight() {
  observer.keys.clear();
  observer.pads.clear();
  if (observer.pilot) observer.pilot.vel = [0, 0, 0];
  for (const button of document.querySelectorAll('[data-pilot]')) button.classList.remove('down');
}
function clearObserver() {
  stopFlight();
  observer.kind = 'overview';
  observer.pilot = null;
  observer.id = -1;
  observer.offset = [0, 0, 1];
  observer.target = null;
}
function resetOrbit() {
  dismissTap();
  if (tour || shot) scene.detach?.(age);
  const local = observerMode();
  clearObserver();
  free = null;
  tour = false;
  shot = 0;
  transition = null;
  if (local === 'overview' && lastView && !scene.cut?.(0, 0) && dist(lastView.eye, scene.overview(age).eye) < 18)
    startTransition(0.59);
  want = true;
  updateUI();
}
function nextSubject(n) {
  if (!observer.bag.length) {
    const list = Array.from({ length: n }, (_, i) => i);
    for (let j = n - 1; j > 0; j--) {
      const r = floor(Math.random() * (j + 1));
      [list[j], list[r]] = [list[r], list[j]];
    }
    if (n > 1 && list[n - 1] === observer.last) [list[0], list[n - 1]] = [list[n - 1], list[0]];
    observer.bag = list;
  }
  return observer.bag.pop();
}
function chooseSubject(id = null) {
  dismissTap();
  const n = scene.roles.length;
  if (id === null) id = nextSubject(n);
  if (!Number.isInteger(id) || id < 0 || id >= n) return;
  observer.bag = observer.bag.filter((x) => x !== id);
  if (tour || shot !== 5) scene.detach?.(age);
  clearObserver();
  observer.kind = 'follow';
  observer.last = observer.id = id;
  tour = false;
  free = transition = null;
  shot = 5;
  scene.chase?.(id, age);
  $('guide').hidden = true;
  want = true;
  updateUI();
}
function watchSubject(t) {
  const c = scene.track(observer.id, t);
  const [az, el, mag] = observer.offset;
  observer.target = c.target;
  if (az === 0 && el === 0 && mag === 1) return c;
  const v = sub(c.eye, c.target),
    distance = len(v);
  const a = atan2(v[0], v[2]) / D;
  const b = Math.asin(clamp(v[1] / distance, -1, 1)) / D;
  const cam = view(c.target, a + az, clamp(b + el, -84, 84), max(0.246, distance * mag), c.fov);
  return { ...cam, bank: c.bank || 0, lockEye: true };
}
function beginFlight() {
  if (observer.kind === 'drone') return;
  dismissTap();
  const c = lastView || camNow();
  // Capture the actual view, including portrait fitting. A free-flying
  // camera cannot dolly away from the pilot during a resize.
  const src = activeCam || makeCam(c, W, Ht);
  const p = src.p,
    aim = src.z;
  const fov = (2 * Math.atan(1 / (src.lens[1] * framingScale(W / Ht)))) / D;
  if (tour || shot) scene.detach?.(age);
  clearObserver();
  observer.kind = 'drone';
  observer.pilot = {
    eye: p.slice(),
    yaw: atan2(aim[0], -aim[2]),
    pitch: Math.asin(clamp(aim[1], -1, 1)),
    fov,
    vel: [0, 0, 0],
    parallel: c.parallel || 0,
    bank: c.bank || 0,
    settle: 0,
    speed: scene.flightSpeed || 7.25,
    focus: dist(c.target, p),
  };
  shot = 0;
  free = transition = null;
  tour = false;
  $('guide').hidden = true;
  want = true;
  updateUI();
}
function gazePilot(d, a = 0) {
  d.yaw += a;
  return [sin(d.yaw) * cos(d.pitch), sin(d.pitch), -cos(d.yaw) * cos(d.pitch)];
}
function droneView() {
  const d = observer.pilot;
  const blend = 1 - smooth(0, 0.72, d.settle);
  return {
    eye: d.eye.slice(),
    target: V(d.eye, mul(gazePilot(d), d.focus)),
    fov: d.fov,
    bank: d.bank * blend,
    parallel: d.parallel * blend,
    near: scene.flyNear ?? 0.038,
    lockEye: true,
    aperture: 0.158,
  };
}
function droneLook(dx, dy) {
  const d = observer.pilot;
  d.yaw += dx;
  d.pitch = clamp(d.pitch + dy, -88.6 * D, 88.6 * D);
  want = true;
}
function pilotKey(code, down) {
  if (observer.kind !== 'drone') return false;
  if (!/^(Key[WASDEQ]|Arrow(Up|Right|Left|Down)|Shift(Left|Right))$/.test(code)) return false;
  if (down) observer.keys.add(code);
  else observer.keys.delete(code);
  want = true;
  return true;
}
function pilotUpdate(dt) {
  const d = observer.pilot;
  if (!d || !dt) return;
  dt = min(0.064, dt);
  if ((d.parallel || d.bank) && d.settle < 0.72) {
    d.settle += dt;
    want = true;
  }
  const pad = new Set(observer.pads.values());
  const down = (k) => Number(observer.keys.has(k) || pad.has(k));
  const x = down('KeyD') - down('KeyA'),
    y = down('KeyE') - down('KeyQ'),
    z = down('KeyW') - down('KeyS');
  const turn = down('ArrowRight') - down('ArrowLeft'),
    pitch = down('ArrowUp') - down('ArrowDown');
  if (turn || pitch) droneLook(turn * dt * 1.615, pitch * dt * 1.247);
  if (!x && !y && !z && len(d.vel) < 0.0001) return;
  const forward = gazePilot(d),
    right = [cos(d.yaw), 0, sin(d.yaw)];
  let vector = V(V(mul(forward, z), mul(Y, y)), mul(right, x));
  const speed = d.speed * (down('ShiftLeft') || down('ShiftRight') ? 3.1 : 1);
  vector = mul(vector, speed / max(1, len(vector)));
  d.vel = mix(d.vel, vector, 1 - exp(-dt * (x || y || z ? 15 : 25)));
  d.eye = V(d.eye, mul(d.vel, dt));
  want = true;
}
function observerZoom(ratio) {
  if (observer.kind === 'follow') {
    observer.offset[2] = clamp(observer.offset[2] * ratio, 0.363, 3.71);
  } else if (observer.kind === 'drone') {
    const d = observer.pilot;
    d.eye = V(d.eye, mul(gazePilot(d), -Math.log(ratio) * d.speed * 0.692));
  } else return false;
  want = true;
  return true;
}
function adjustObserver(dx, dy, pan) {
  if (observer.kind === 'follow') {
    observer.offset[0] -= dx * 0.287;
    observer.offset[1] = clamp(observer.offset[1] + dy * 0.231, -81, 77);
  } else if (observer.kind === 'drone') {
    if (pan) {
      const d = observer.pilot;
      d.eye = V(d.eye, V(mul(activeCam.x, (-dx * d.speed) / 516), mul(activeCam.y, (dy * d.speed) / 516)));
    } else droneLook(dx * 0.00419, -dy * 0.00419);
  } else return false;
  want = true;
  return true;
}
function observerUI() {
  const mode = observerMode(),
    follow = mode === 'follow',
    drone = mode === 'drone';
  for (const name of ['overview', 'follow', 'drone']) $(name).setAttribute('aria-pressed', String(mode === name));
  $('roleStrip').hidden = !follow;
  $('pilot').hidden = $('flightHelp').hidden = !drone;
  if (follow) {
    const options = $('subjects');
    if (options.options.length !== scene.roles.length) {
      options.replaceChildren(...scene.roles.map((s, i) => new Option(s, String(i))));
    }
    options.value = String(observer.id);
    $('actor').textContent = scene.roles[observer.id];
  }
  document.body.dataset.observer = mode;
  $('hintLine').innerHTML = scene.layers
    ? '<span>X / Z</span>' + META.action + ' / 切换甲板视图'
    : '<span>X</span>' + META.action;
  $('printHint').textContent = '切换画质 / 保存 ' + stillSize + ' 原图';
}
function initObservers() {
  $('subjects').onchange = (e) => {
    chooseSubject(Number(e.target.value));
    e.target.blur();
  };
  const data = [
    ['overview', 'M2 12 12 6 22 12 12 18ZM4 16 12 21 20 16M8 7 12 4 16 7', '斜俯视', 'O', resetOrbit],
    ['follow', ico.follow, '随机跟随', 'F', () => chooseSubject()],
    [
      'drone',
      'M7 7 17 17M7 17 17 7M8 5A3 3 0 1 1 2 5A3 3 0 1 1 8 5M22 5A3 3 0 1 1 16 5A3 3 0 1 1 22 5M8 19A3 3 0 1 1 2 19A3 3 0 1 1 8 19M22 19A3 3 0 1 1 16 19A3 3 0 1 1 22 19M9 11H15V14H9Z',
      '无人机',
      'V',
      beginFlight,
    ],
  ];
  for (const [id, icon, label, key, fn] of data) {
    ico[id] = icon;
    button(id, id, label + ' · ' + key, label, fn);
  }
  button('swap', 'right', '换一个角色 · F', '换一个', () => chooseSubject());
  const canEdit = typeof window.frameElement?.inspectSubject === 'function';
  button('solo', 'model', '仅导出当前角色 GLB · J', canEdit ? '导出' : '导出角色', () => downloadModel(true));
  if (canEdit) {
    $('editActor').hidden = false;
    $('poseHelp').hidden = false;
    button('editActor', null, '在模型库调整当前姿态 · M', '调姿', () => downloadModel(true, true));
  }
  for (const pad of document.querySelectorAll('[data-pilot]')) {
    pad.onpointerdown = (e) => {
      e.preventDefault();
      pad.setPointerCapture(e.pointerId);
      observer.pads.set(e.pointerId, pad.dataset.pilot);
      pad.classList.add('down');
    };
    pad.onlostpointercapture =
      pad.onpointerup =
      pad.onpointercancel =
        (e) => {
          observer.pads.delete(e.pointerId);
          pad.classList.remove('down');
        };
    pad.oncontextmenu = (e) => e.preventDefault();
  }
  window.addEventListener('keyup', (e) => {
    if (pilotKey(e.code, false)) e.preventDefault();
  });
  window.addEventListener('blur', stopFlight);
  document.addEventListener('visibilitychange', stopFlight);
}
