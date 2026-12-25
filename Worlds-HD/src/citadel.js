let town,
  cycleStart = 0,
  heldLight = null;
function make() {
  section('分层机械地壳', pressureHull);
  section('铁堡议会塔和广场', parliament);
  section('服务区与市集', shops);
  section('四向步道', avenues);
  section('环线轨道及车站', railway);
  section('地标区', boroughs);
  section('外围城市', outerBelt);
  carvedSatellite();
  cityGrid = pedestrianGrid();
  seedAfterWorks = seed;
}
function reset() {
  cycleStart = 0;
  heldLight = null;
  town = newPopulation();
  roles.splice(0, roles.length, ...town.names);
}
function sunlight(t) {
  if (tour) return smooth(9.68, 42.1, t);
  if (heldLight) return lerp(heldLight.start, heldLight.end, smooth(0, 2.364, t - heldLight.at));
  const q = mod(t - cycleStart, 98);
  return phase(q, 19.6, 43.76, 72.28, 96.66);
}
function cityStep(t) {
  nowNight = sunlight(t);
  town.step();
}
function draw(t, c) {
  nowNight = sunlight(t);
  town.draw(c.eye);
}
function season(t, c) {
  const n = sunlight(t),
    far = smooth(9, 22, c?.eye[1] ?? 0);
  return {
    dir: [-0.783, 0.819, 0.502],
    sun: dye(0xffdea6, 0x8ebaff, n),
    hemi: dye(0xacd8ff, 0x7d8ec7, n),
    under: dye(0x756487, 0x564368, n),
    zenith: dye(0x1c4783, 0x04081f, n),
    horizon: dye(0x8cb1d6, 0x172553, n),
    haze: dye(0x849fc4, 0x101d43, n),
    night: n,
    key: 2.383 - 1.744 * n,
    sky: 0.793 - 0.438 * n,
    fog: [0.01943 - 0.0041 * far, 8.12 + 35.71 * far, 5, 33],
    cloud: 0.574,
    beam: (0.00346 - 0.001613 * far) * (1 - 0.62 * n),
    reflectivity: 0.942,
    exposure: 0.935 - 0.049 * n,
    grade: [1.056, 1.014, 1.022, 1.097],
    filter: [0.106, 0.234 + n * 0.096, 3.69, 0.497],
    ceremony: town.festival,
  };
}
function overview() {
  // 44 units across in a 16:9 frame, with parallel edges even on the far side.
  const d = 41.387,
    f = (2 * Math.atan((44 * 9) / 32 / d)) / D;
  return { ...view([0, 2.25, 0], 30, 28, d, f), parallel: 1 };
}
function plazaPair() {
  const [a, b] = town.walkers;
  return [(a.x + b.x) / 2, (a.y + b.y) / 2 + 0.657, (a.z + b.z) / 2 - 0.146];
}
function walk(i, t) {
  if (i === 1) return view([0, 5.512, -0.438], 18, 13, 20.971, 39);
  if (i === 2) return view([3.898, 1.947, 3.467], -28, 13, 5.619, 39);
  if (i === 3) return view([0, 1.218, -4.32], 181, 51, 8.637, 42);
  if (i === 4) return view([0, 2.236, 16.42], 26, 21, 9.288, 42);
  if (i === 5) return town.watchCitizen(0);
  return overview();
}
function transit(t, u) {
  const { angle } = service(t);
  return view(
    [trackR * sin(angle), 2.241, trackR * cos(angle)],
    angle / D + 21 + 42 * u,
    17 + 8 * u,
    8.59 - 0.781 * u,
    41,
  );
}
function survey(t) {
  return sequence(t, [
    [
      0,
      '铁堡晨光',
      (u) => ({
        ...view(
          [0, 2.25 + 1.283 * u, 1.614 * u],
          30 - 16 * u,
          28 - 8 * u,
          41.387 - 12.217 * u,
          overview().fov + (35.14 - overview().fov) * u,
        ),
        parallel: 1 - smooth(0.065, 0.83, u),
      }),
      [0, 0.46],
    ],
    [5, '议会广场', (u) => view([0, 5.62 - 0.862 * u, 0.928], 14 - 25 * u, 18 - 5 * u, 22.46 - 4.328 * u, 40)],
    [7.618, '同行的旅客', (u) => view(plazaPair(), 11 - 28 * u, 24 - 8.4 * u, 5.461 - 1.336 * u, 39)],
    [11, '档案馆上空', (u) => view([0, 5.06, 0], -11 + 69 * u, 13 + 17 * u, 18.971 + 6.52 * u, 41)],
    [
      14.195,
      '北侧天际线',
      (u) => view([0, 5.06 - u, 0], 58 + 106 * u, 30 + 6 * sin(PI * u), 25.49 + 5.31 * sin(PI * u), 41),
    ],
    [
      18.357,
      '能源井',
      (u) => view([0, 4.06 - 3.187 * u, -4.31 * u], 164 + 26 * u, 30 + 26 * u, 25.49 - 16.78 * u, 41),
    ],
    [21, '晶矿采掘台', (u) => view([-8.27, 2.017, 8.277], -92 + 39 * u, 24 + 8 * u, 10.517 - 2.413 * u, 41)],
    [25, '晶焰熔炉', (u) => view([8.189, 2.318, -8.216], 125 + 25 * u, 21 + 10 * u, 10.416 - 1.18 * u, 43)],
    [29, '天文台', (u) => view([-7.831, 3.279, -7.831], 209 + 49 * u, 27 - 12 * u, 11.32 - 2.63 * u, 42)],
    [33, '花园守卫', (u) => view([8.354, 1.945, 8.354], -7 + 29 * u, 16 + 8 * u, 6.746 - 1.536 * u, 40)],
    [35.624, '环线列车', (u) => transit(t, u)],
    [
      37,
      '铁堡亮灯',
      (u) => view([0, 5.717 + 1.091 * u, -0.168], 21 - 12 * u, 13 - 3 * u, 21.761 - 2.894 * u, 39),
      [0.78, 0],
    ],
    [
      41,
      '双月之夜',
      (u) => ({
        ...view(
          [0, 6.808 - 4.558 * u, -0.168 * (1 - u)],
          9 + 21 * u,
          10 + 18 * u,
          18.867 + 22.52 * u,
          39 + (overview().fov - 39) * u,
        ),
        parallel: smooth(0.161, 0.92, u),
      }),
      [0, 0],
    ],
  ]);
}
return {
  citadel: true,
  shadow: [25, 24, 75],
  center: [0, 2, 0],
  maxDist: 105,
  minPitch: -26,
  near: 0.048,
  flightSpeed: 8.31,
  roles,
  make,
  reset,
  step: cityStep,
  overview,
  view: walk,
  tour: survey,
  env: season,
  frame: draw,
  track: (id) => town.watchCitizen(id),
  cut: () => true,
  tap: () => true,
  detach(t) {
    if (tour) heldLight = { start: nowNight, end: nowNight, at: t };
  },
  toggleDay(t) {
    const n = sunlight(t),
      end = heldLight && heldLight.start !== heldLight.end ? 1 - heldLight.end : n > 0.5 ? 0 : 1;
    heldLight = { start: n, end, at: t };
    return end ? '切换到双月之夜' : '切换到白昼';
  },
  activate(t, p) {
    if (p && dist(p, CORE) > 3.61 && hypot(p[0], p[2]) > 2.841) {
      town.interact(p);
      return '径向脉冲';
    }
    if (town.festival < 4) return '议会塔正在充能';
    town.ignite();
    return '能源井启动 · 铁堡亮灯';
  },
};
