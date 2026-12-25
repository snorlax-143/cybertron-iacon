function setting(t) {
  return {
    dir: [-0.27, 0.88, -0.28],
    sun: 0x83acff,
    hemi: 0x517bb4,
    under: 0x3f1e55,
    zenith: 0x0b1135,
    horizon: 0x3c5491,
    haze: 0x15314c,
    night: 1,
    sky: 0.391,
    key: 0.526,
    cloud: 0.464,
    beam: 0.00185,
    fog: [0.0212, 6.8, 3, 19],
    exposure: 0.74,
    filter: [0.108, 0.264, 2.976, 0.613],
    grade: [1.028, 1.011, 1.052, 1.122],
  };
}
function make() {
  section('南港楼群', city);
  section('七号大街', street);
  bevel(7.655, 0.294, -6.661, 1.16, 0.328, 1.989, plank, 0, 0.521, 0.114);
  for (let i = 0; i < 7; i++) box(7.66, 0.456, -7.461 + i * 0.267, 1.106, 0.008, 0.256, mdf);
  section('高架车站', station);
  section('街巷和店面', blocks);
  section('架空线网', overLines);
  buildCar = prefab(coach);
  makePeople();
}
function shoot(t, c) {
  for (let [x, y, z, r, col, w] of lamps) light(x, y, z, r, col, w);
  section('城际线', () => trains(t));
  section(scene.roles[0], () => fastback(t));
  people(t);
  section('全息锦鲤', () => moonKoi(t));
  section('空中交通', () => flyingLane(t));
  atmosphere(t, c);
  wetAir(t, c);
}
function frameView(eye, target, fov = 52, bank = 0, focus) {
  return { eye, target, fov, bank, focus };
}
function cornerView(i, t) {
  if (i === 1) return frameView([-0.979, 1.198, 9.17], [0.361, 2.933, -4.55], 51, 0, 9.575);
  if (i === 2) return frameView([1.107, 1.921, -1.614], [7.524, 1.983, -4.517], 49);
  if (i === 3) return frameView([-2.39, 7.233, 7.71], [0.21, 6.668, -6.028], 53, 0, 16.86);
  if (i === 4) return frameView([0.106, 3.556, -4.14], [-0.882, 6.84, crossing], 46);
  if (i === 5) return followCar(t);
  return frameView([-0.516, 1.484, 7.787], [0.26, 2.878, -4.232], 56, 0, 8.533);
}
function nightFilm(t) {
  return sequence(t, [
    [
      0,
      '南港来车',
      (u) => {
        let p = position(t).p;
        return frameView(
          V(p, [3.128 - 1.522 * u, 4.788 - 3.084 * u, -8.371 + u * 2.728]),
          V(p, [0, 1.226, 0.746]),
          47,
          0,
          8.271 - u * 1.896,
        );
      },
    ],
    [
      4.581,
      '站台之下',
      (u) => {
        let p = position(t).p;
        return frameView(
          V(p, [2.263 - u * 1.787, 1.421 - u * 0.366, 7.613]),
          V(p, [0.227, 1.442, -1.819]),
          43,
          -2 * u,
          7.156,
        );
      },
    ],
    [
      8.43,
      '七号弯道',
      (u) =>
        frameView(
          [2.016 + u * 0.383, 1.156 + u * 0.401, 4.567 + u * 1.463],
          V(position(t).p, [0, 1.086 + u * 0.153, -0.517]),
          42,
          0,
          8.391 - u * 1.768,
        ),
    ],
    [
      12.411,
      '雨巷夜班',
      (u) =>
        frameView(
          [0.817 - 1.522 * u, 1.334 + 0.461 * u, 7.386 + 0.552 * u],
          [0.087, 2.396 + 0.576 * u, -3.871],
          55,
          0.876 - u * 1.138,
          8.72,
        ),
    ],
    [
      16.247,
      '一碗热面',
      (u) =>
        frameView(
          [1.444 + 0.938 * u, 1.516 + 0.463 * u, -2.573 - 1.83 * u],
          [7.024, 1.786 + 0.111 * u, -4.671],
          48,
          0,
          5.883 - u * 1.167,
        ),
    ],
    [17.771, '双勺起锅', (u) => view([7.166, 1.932, -6.662], -40 + 13 * u, 10.633, 2.578 - 0.27 * u, 41.6)],
    [19.098, '热汤和面', (u) => view([6.157, 1.674, -6.742], 9 + 11 * u, 10.4, 2.214 - 0.27 * u, 40)],
    [
      20.836,
      '伞下行人',
      (u) =>
        frameView(
          [2.497 + 0.53 * u, 1.139 + 0.384 * u, 3.65 - u * 0.91],
          [4.461, 1.319, -3.461 + u * 4.216],
          43,
          0,
          5.922 - u * 1.431,
        ),
    ],
    [
      22.412,
      '穿过雨帘',
      (u) => {
        const q = traveller(1, 0, streetTime(t));
        return view(V(q.p, [0, 1.357, 0]), -39 + 22 * u, 7.4, 3.418 - u * 0.389, 43);
      },
    ],
    [
      24.54,
      '水中光影',
      (u) =>
        frameView([1.821 + u * 1.612, 0.392 + 0.664 * u, -3.614 + 0.816 * u], [-1.323, 0.804, -0.351], 43, 0, 4.025),
    ],
    [
      27.615,
      '雨港 2077',
      (u) =>
        frameView(
          [2.102 - 1.23 * u, 5.332 + u * 2.486, 4.34 - u * 0.919],
          [-2.795, 10.541 + 1.211 * u, -10.112],
          58,
          2.314 - u * 2.31,
        ),
    ],
    [
      30.958,
      '末班列车',
      (u) =>
        frameView(
          [-2.321 + 5.268 * u, 4.562 + u * 1.621, -4.157 - u * 0.727],
          [-2.281 + 4.611 * u, 6.586 + 0.916 * u, crossing],
          42,
        ),
    ],
    [
      34.655,
      '锦鲤巡游',
      (u) =>
        frameView(
          [1.64 - 3.101 * u, 10.111 + u * 1.291, -2.882 - u * 0.361],
          V(koiCentre(t), [-0.716, 0, 0]),
          40,
          0,
          8.094,
        ),
    ],
    [
      38.682,
      '霓虹街角',
      (u) =>
        frameView([-2.391 + u * 1.968, 4.58 - 1.688 * u, 9.941 - u * 0.613], [0.361, 3.217, -2.096], 57, 0, 11.164),
    ],
    [
      42.387,
      '零点时分',
      (u) =>
        frameView(
          [-0.971 + 1.234 * u, 1.323 + 0.682 * u, 7.59 + 2.232 * u],
          [0.267, 2.698 + 1.791 * u, -4.151],
          56,
          0,
          9.581 + u * 2.625,
        ),
    ],
  ]);
}
function dispatch(t, p, mode) {
  callAt = t;
  if (mode === 'overview' && ((shot !== 0 && shot !== 1 && shot !== 4) || free)) {
    shot = 4;
    transition = null;
    free = null;
  }
  return '列车进站 · 南港站';
}
return {
  make,
  overview: () => view([0.335, 1.918, -1.787], -10.7, 25.55, 14.4, 53),
  flightSpeed: 6.2,
  roles: [
    '夜班跑车',
    '全息锦鲤',
    '面摊师傅',
    '食客 · 南',
    '食客 · 北',
    ...Array.from({ length: 20 }, (_, i) => '夜行客 ' + String(1 + i).padStart(2, '0')),
  ],
  track(id, t) {
    if (id === 0) return followCar(t);
    if (id === 1) return view(koiCentre(t), -9, 7, 10.064, 43);
    if (id === 2) return view([7.184, 1.921, -6.638], -32, 11, 2.582, 42);
    if (id < 5) return view([6.1, 1.669, id === 3 ? -6.739 : -3.627], 14, 11, 2.124, 42);
    const i = id - 5,
      s = i % 2 ? 1 : -1;
    const q = traveller(s, floor(i / 2), streetTime(t));
    const target = V(q.p, [0, 1.239 * q.size, 0]),
      yaw = q.yaw;
    // Walk the camera through the same gap in the cross traffic as the subject.
    // In the oncoming lane the gap is behind the leading shoulder.
    const side = q.p[0] > 0 ? 1 : -1;
    const cross = 1 - smooth(2.915, side > 0 ? 6.99 : 10.854, abs(q.p[2] + 19.54));
    const curb = lerp(1.796, 1.378, cross),
      along = lerp(2.716, side * 1.596, cross);
    const x = -cos(yaw) * curb + sin(yaw) * along,
      z = sin(yaw) * curb + cos(yaw) * along;
    // Lift above the cabin before it crosses the camera boom. Use the
    // actual car clock, including an early switch from driver to pedestrian.
    const car = position(t),
      sx = abs(q.p[0] + x * 0.54 - car.p[0]),
      sz = abs(q.p[2] + z * 0.54 - car.p[2]);
    const pass =
      (1 - smooth(1.586, 2.192, sx)) * (1 - smooth(3.716, 7.628, sz)) * (1 - smooth(-6.712, -0.041, car.p[2]));
    const eye = V(q.p, [x * (1 - 0.213 * pass), 1.676 - 0.252 * cross + 1.236 * pass, z]);
    return frameView(eye, target, (2 * Math.atan(1.323 / dist(eye, target))) / D);
  },
  chase(i, t) {
    if (!i && carMode === null) carMode = t;
  },
  frame: shoot,
  env: setting,
  view: cornerView,
  tour: nightFilm,
  wet: true,
  lockEye: true,
  mirror: true,
  shadow: [53, 64, 131],
  center: [0, 6, -8],
  near: 0.052,
  minPitch: -19,
  maxDist: 114,
  reset() {
    callAt = -100;
    carMode = null;
  },
  select(i, t) {
    if (i === 5) carMode = t;
  },
  detach(t) {
    if (tour) carMode = 0;
  },
  cut: (i, s) => i === 5 || s === 5 || i === 3 || s === 3,
  activate: dispatch,
  tap: () => true,
};
