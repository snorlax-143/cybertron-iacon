// Continuous, seekable choreography. The box, load, shoe and fingers
// use one local contact frame; the second handoff uses world space.
const workYaw = 0.388,
  putYaw = -0.735,
  plantYaw = 1.318,
  // Leave the full turning circle clear after each release. Keep the
  // held and resting poses tied to the same endpoint on backward seeks.
  brickReach = 1.345,
  bootRange = 1.582,
  park = [-1.526, 0, -0.025],
  canSite = where(park, workYaw, [0, 0, 1.176]),
  brickSite = where(park, putYaw, [0, 0.224, brickReach]),
  startBoot = where(park, plantYaw, [0, 0.013, bootRange]),
  launch = [2.743, 0, -3.667],
  nose = -0.36;
let sunOverride = null;
function nightfall(t) {
  return sunOverride == null ? smooth(27.415, 42.38, t) : sunOverride;
}
function posW(t) {
  const drive = smooth(0.198, 1.621, t),
    go = smooth(26.171, 29.675, t);
  let p = where(park, workYaw, [0, 0, -0.764 * (1 - drive)]);
  p = where(p, 0.71, [0, 0, 0.308 * go]);
  const yaw = cue(t, [
    [0, 0.24],
    [1.181, workYaw],
    [5.912, workYaw],
    [7.196, putYaw],
    [8.386, putYaw],
    [9.704, plantYaw],
    [13.689, plantYaw],
    [16.371, 2.157],
    [20.281, 1.795],
    [22, 1.182],
    [24.44, 1.61],
    [26.966, 0.71],
    [29.315, 0.735],
    [32.317, 0.974],
    [38.934, 0.974],
    [41.336, 1.192],
    [45.549, 1.181],
  ]);
  return { p, yaw, drive, go };
}
function gift(t) {
  const a = cue(t, [
    [0, 0],
    [11.942, 0],
    [12.808, 0.429],
    [13.971, 0.66],
    [16.466, 0.432],
    [21, 0.414],
    [23.681, 0.56],
    [29.684, 0.64],
    [32.051, 0.838],
    [35.174, 0.855],
    [36.685, 0.927],
  ]);
  return [
    0,
    0.013 + a,
    cue(t, [
      [0, bootRange],
      [12, bootRange],
      [13.885, 0.825],
      [29.728, 0.811],
      [32.33, 1.015],
      [36.7, 1.015],
    ]),
  ];
}
// A rotating bail on the near side of the lid is the hand's target.
// Both the prop and the wrist share the hinge, even on a backward seek.
const hingeTin = [0.309, 0.079, 0],
  bail = [-0.162, 0.381, -0.377],
  hook = [0.076, 0, -0.201];
function lidAngle(t) {
  return -1.691 * smooth(9.717, 10.777, t);
}
function handleAt(t) {
  const a = lidAngle(t),
    [x, y, z] = bail;
  return where(startBoot, plantYaw, V(hingeTin, [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z]));
}
function loadSite(t) {
  const size = 0.429 - 0.039 * pulse(t, 5.164, 0.231);
  const handoff = cue(t, [
    [4, 0.646],
    [6.157, 0.646],
    [6.532, 0.778],
    [6.776, 0.775],
    [7.707, 0.224],
  ]);
  const fwd = cue(t, [
    [4.65, 0.063],
    [5.554, 0.676],
    [6.162, 1.295],
    [6.813, 1.295],
    [7.707, brickReach],
  ]);
  return { size, p: [0, handoff, fwd] };
}
// The folded umbrella rides in a clamp behind the outboard tread. Its
// curved handle, the grip and the expanding canopy are solved together.
const pocket = [0.949, 0.769, -0.421],
  brollyGrip = [0.079, 0, -0.178];
function shelterAt(t, w = posW(t)) {
  const take = smooth(39.494, 40.836, t),
    raise = smooth(40.541, 41.67, t),
    reachOut = smooth(41.267, 42.112, t);
  const bloom = smooth(41.62, 42.536, t),
    open = bloom + 0.039 * pulse(t, 42.54, 0.208);
  let grip = mix(pocket, [0.282, 1.037, 1.083], take);
  grip[0] += 0.426 * sin(take * PI);
  grip[1] += 0.379 * sin(take * PI) + 0.086 * raise + 0.017 * raise * sin(t * 3.238);
  const p = where(w.p, w.yaw, grip),
    top = V(p, [0.01 + 0.123 * raise, 0.793 + 1.067 * raise, 0.039 * raise]);
  const crown = mix(
    top,
    [0.941 + 0.043 * sin(t * 2.27), 2.99 - 0.16 * bloom + 0.021 * cos(t * 2.54), 0.631 + 0.057 * cos(t * 1.472)],
    reachOut,
  );
  const radius = 0.093 + 1.156 * open;
  return { p, grip, crown, radius, open, take, raise, bloom };
}
function shelter(t, w) {
  const { p, crown, radius, open, take, raise, bloom } = shelterAt(t, w);
  const lamp = smooth(42.147, 43.406, t),
    ribs = 10;
  const axis = norm(sub(crown, p));
  at(...w.p, w.yaw, () => {
    bevel(0.784, 0.637, -0.41, 0.374, 0.064, 0.193, patina);
    hoop(0.947, 0.646, -0.421, 0.065, oil);
    for (let s of LR) bevel(0.791, 0.657 + s * 0.041, -0.415, 0.189, 0.021, 0.123, ochre);
  });
  // Crook, grip collar and telescoping brass shaft.
  const point = (d) => V(p, mul(axis, d));
  pipe(point(-0.117), point(0.142), 0.042, 0x6a2c29, 0, ROUND);
  for (let y of [-0.126, 0.138]) pipe(point(y - 0.021), point(y + 0.021), 0.051, brass, 0, ROUND);
  at(...point(-0.12), w.yaw, () =>
    sweep(
      [
        [0, 0, 0],
        [0.012, -0.081, 0],
        [0.079, -0.109, 0],
        [0.13, -0.076, 0],
        [0.129, -0.021, 0],
      ],
      0.027,
      0xb67c45,
      0,
      7,
      3,
    ),
  );
  const joint = mix(p, crown, 0.438),
    knuckle = mix(p, crown, 0.36 + 0.479 * bloom);
  pipe(p, joint, 0.022, brass, 0, ROUND);
  pipe(joint, crown, 0.014, aluminum, 0, ROUND);
  pipe(knuckle, V(knuckle, mul(axis, 0.071)), 0.039, oil);
  // A thin second skin and stitched, scalloped valance give a legible rim
  // from below. Small wrinkles diminish as the spring stretches the fabric.
  function cloth(i, u, d = 0) {
    const f = i - floor(i),
      a = (TAU * i) / ribs;
    const corrugation = sin(PI * f) ** 2;
    const r = radius * u * (1 - corrugation * (0.167 - 0.122 * bloom));
    let sag =
      (0.691 - 0.437 * bloom) * u +
      0.184 * bloom * u ** 3 +
      0.054 * bloom * corrugation * u ** 4 +
      0.079 * bloom * sin(a + 0.672) * u +
      0.017 * open * sin(t * 4.8 + a * 3.14) * u ** 2;
    return V(crown, [r * sin(a), -sag + d, r * cos(a)]);
  }
  for (let i = 0; i < ribs; i++) {
    const red = i % 2 === 0;
    const c = red ? 0xd52d61 : 0xfb7e9a,
      under = red ? 0x8e1e51 : 0xb03a61;
    for (let j = 0; j < 4; j++) {
      const v = i + j / 4,
        g = i + (j + 1) / 4;
      for (let b = 0; b < 4; b++) {
        let l = b / 4,
          h = (b + 1) / 4;
        const a = cloth(v, l),
          p = cloth(v, h),
          q = cloth(g, h),
          r = cloth(g, l);
        if (b === 0) tri(a, p, q, c, 0.017, 0.627, 0.05, 3);
        else panel(a, p, q, r, c, 0.018, 0.627, 0.05, 3);
        const A = cloth(v, l, -0.009),
          P = cloth(v, h, -0.009),
          Q = cloth(g, h, -0.009),
          R = cloth(g, l, -0.009);
        if (!b) tri(A, Q, P, under, 0.017, 0.646, 0.05, 3);
        else panel(A, R, Q, P, under, 0.017, 0.646, 0.05, 3);
        if (b === 3) {
          panel(p, V(p, [0, -0.041, 0]), V(q, [0, -0.041, 0]), q, red ? 0xe6798e : 0x993652, 0.028, 0.517, 0.084, 3);
          pipe(cloth(v, 1, -0.038), cloth(g, 1, -0.038), 0.008, 0xffbf9f, 0.063);
        }
      }
    }
    const tip = cloth(i, 1, -0.032);
    for (let j = 0; j < 4; j++) pipe(cloth(i, j / 4, -0.019), cloth(i, (j + 1) / 4, -0.019), 0.008, brass);
    pipe(knuckle, cloth(i, 0.613, -0.014), 0.008, aluminum);
    const cLamp = [0xf24664, 0xffb13b, 0x58edcd, 0x54a4ff, 0xff77c9][i % 5];
    const power = smooth(0.034 * i, 0.034 * i + 0.474, lamp) * (0.833 + 0.167 * cos(4 * t + i * 2));
    const bulb = V(tip, [0.017 * sin(t * 4 + i) * open, -0.054 - 0.016 * open, 0.015 * cos(t * 3.68 + i) * open]);
    pipe(tip, bulb, 0.009, oil);
    ovoid(...bulb, 0.042, 0.062, 0.042, cLamp, power * 1.632, 0.265, 0.062, 0, BALL);
    if (!buildingModel && power > 0.002) {
      puff(bulb, 0.172, cLamp, power * 0.617, 0);
      splat(bulb, [0.078, 0.094, 0.073], cLamp, power * 0.229, 1.03);
      if (!(i % 2)) light(...bulb, 1.288, cLamp, 1.72 * power);
    }
  }
  drum(...crown, 0.047, 0.13, brass, 0, ROUND);
  if (!buildingModel && bloom > 0) light(...V(crown, [0, -0.598, 0]), 2.362, 0xff95a7, 0.962 * bloom);
}
function shower(t, c, w) {
  const rain = smooth(38.132, 40.817, t) * (1 - 0.57 * smooth(44.351, 46.22, t)) * (0.21 + 0.79 * nightfall(t));
  if (rain < 0.005) return;
  const { crown, radius, bloom } = shelterAt(t, w);
  const right = norm(cross(sub(c.target, c.eye), Y)),
    wind = 0.624 + 0.261 * cos(t * 2.16);
  const slant = (wind * right[0] + 0.307 * right[2]) * 0.114;
  for (let j = 0; j < (lowQuality() ? 583 : 1630); j++) {
    const f = mod(t * (1.385 + 0.612 * noise1(j * 1071)) + noise1(j + 913), 1);
    const x = noise1(j * 1073) * 10.1 - 5.45 + f * wind * 0.526,
      z = noise1(j * 4791 + 317) * 10.8 - 6.9 + f * 0.16;
    const h = 5.215 * (1 - f),
      r = Math.hypot(x - crown[0], z - crown[2]);
    if (r < radius * 0.939 && h < crown[1] - 0.386 * (r / radius) ** 2) continue;
    const v = [x, h, z],
      fade = rain * smooth(0.91, 1.649, dist(c.eye, v));
    if (f > 0.969 && j % 3 === 0) puff([x, 0.038 + sin(f * PI * 29) * 0.019, z], 0.02, 0xd6e6ff, fade * 0.526, 0);
    else
      puff(
        v,
        0.0042 + 0.003 * noise1(j * 1415),
        j % 5 ? 0xb9d5f8 : 0xd3c4ee,
        fade * (0.19 + 0.314 * noise1(j + 151)),
        1,
        8.7 + 6.7 * noise1(j + 1219),
        slant,
      );
  }
  if (bloom > 0.64)
    for (let i = 0; i < 54; i++) {
      const a = i * 2.411,
        f = mod(t * 3.517 + noise1(167 + i), 1);
      const r = radius * (0.908 + f * 0.135);
      const p = V(crown, [r * sin(a), -0.364 - 0.075 * sin(a + 0.672) + 0.137 * f - 0.773 * f * f, r * cos(a)]);
      puff(p, 0.0091, 0xbfe6ff, rain * bloom * (1 - f) * 1.111, 1, 1 + f * 3, slant);
    }
}

function workState(t) {
  const { p, yaw, drive, go } = posW(t),
    { p: brick } = loadSite(t);
  const press = phase(t, 3.669, 4.141, 4.481, 4.883),
    rumble = press * sin(t * 47.926),
    listen = smooth(13.631, 14.941, t),
    hello = phase(t, 19.12, 20.071, 21.357, 22.2);
  const scoop = phase(t, 1.119, 2.118, 3.107, 3.593),
    scooping = smooth(2.237, 2.862, t),
    pickBrick = phase(t, 5.241, 5.578, 7.716, 8.457),
    openTin = phase(t, 9.133, 9.717, 10.791, 11.413),
    pickBoot = phase(t, 11.039, 11.936, 36.724, 38.655),
    release = smooth(36.288, 36.944, t),
    shoe = gift(t),
    nip = phase(t, 1.628, 2.312, 2.972, 3.237);
  const palms = LR.map((s) => {
    let a = [s * 0.684, 0.748 + 0.03 * cos(t * 2.6 + s) + 0.196 * hello, 0.631 + 0.078 * s * sin(t * 1.34)];
    a = mix(
      a,
      [
        s * (0.543 - 0.102 * nip),
        0.161 + 0.464 * scooping,
        1.058 - 0.226 * scooping - 0.222 * smooth(2.819, 3.134, t),
      ],
      scoop,
    );
    a = mix(a, [s * (0.343 + 0.146 * smooth(7.693, 8.16, t)), brick[1] + 0.018, brick[2] - 0.142], pickBrick);
    if (s === 1 && openTin > 0) a = mix(a, V(localPoint(p, yaw, handleAt(t)), hook), openTin);
    a = mix(a, [s * (0.261 + 0.128 * release), shoe[1] + 0.146, shoe[2] - 0.156], pickBoot);
    if (t > 38) {
      if (s === 1) {
        const turn = smooth(38.429, 39.479, t);
        a = mix(a, V(shelterAt(t, { p, yaw }).grip, brollyGrip), turn);
        a[0] += 0.357 * sin(turn * PI);
        a[1] += 0.182 * sin(turn * PI);
      } else a = mix(a, [-0.472, 0.918, 0.853], phase(t, 39.452, 41.761, 43.607, 45.913));
    }
    return a;
  });
  const headY = cue(t, [
      [0, 1.603],
      [1.2, 1.557],
      [2.17, 1.434],
      [3.609, 1.618],
      [4.178, 1.387],
      [4.96, 1.636],
      [7.317, 1.576],
      [9.56, 1.654],
      [11.635, 1.519],
      [13.677, 1.653],
      [14.768, 1.789],
      [18.884, 1.567],
      [21.866, 1.701],
      [23.49, 1.551],
      [32.487, 1.644],
      [37.9, 1.691],
      [40.317, 1.48],
      [43.49, 1.581],
    ]),
    tiltHead = cue(t, [
      [0, 0.013],
      [1.095, 0.529],
      [2.631, 0.624],
      [3.748, 0.12],
      [4.422, 0.264],
      [5.667, 0.498],
      [7.391, 0.513],
      [8.222, 0.61],
      [9.951, 0.422],
      [11.662, 0.61],
      [13.43, 0.412],
      [14.313, -0.416],
      [15.244, -0.613],
      [18.447, -0.076],
      [20.016, 0.036],
      [22.583, -0.292],
      [23.35, -0.409],
      [26.235, -0.289],
      [29.713, 0.075],
      [31.78, 0.098],
      [33.437, 0.404],
      [35.241, 0.299],
      [36.225, 0.037],
      [38.784, -0.12],
      [40.334, 0.28],
      [42.873, 0.18],
      [44.79, 0.007],
    ]);
  return {
    p,
    yaw,
    track: 0.764 * drive + 0.308 * go,
    steer: yaw,
    palms,
    head: [
      0,
      headY + 0.014 * sin(t * 3.643) + 0.022 * rumble,
      0.046 + 0.176 * scoop + 0.14 * pickBrick + 0.071 * pickBoot - 0.091 * listen,
    ],
    pan:
      cue(t, [
        [0, -0.311],
        [0.693, 0],
        [5.716, 0],
        [6.021, -0.38],
        [6.78, -0.062],
        [7.911, 0],
        [8.478, 0.581],
        [9.762, 0.013],
        [13.949, 0.125],
        [14.512, 0.388],
        [16.779, 0],
        [20, 0.052],
        [21.554, 0.291],
        [22.679, -0.251],
        [24.324, -0.364],
        [26.1, 0.388],
        [28.436, 0.081],
        [31.727, 0.131],
        [34.44, -0.091],
        [36.8, -0.024],
        [39.569, 0.305],
        [41.386, 0.093],
      ]) +
      0.041 * sin(t * 2.286),
    pitch: tiltHead + 0.026 * sin(t * 3.047) + 0.029 * rumble,
    brow: 0.19 + 0.148 * phase(t, 9.369, 10.82, 13.331, 14.243) + 0.17 * smooth(37.737, 39.122, t) - 0.127 * hello,
    cant:
      0.052 * sin(t * 1.787) -
      0.227 * pulse(t, 10.369, 1.044) +
      0.207 * pulse(t, 19.319, 0.687) -
      0.226 * pulse(t, 30.67, 0.979) +
      0.193 * pulse(t, 40.51, 1.136),
    vergence: 0.026 + 0.058 * pickBoot,
    shy: 0.562 * press + 0.662 * pulse(t, 17.332, 0.45),
    slide: 0.019 + 0.228 * max(scoop, pickBoot, pickBrick, openTin),
    lean: 0.026 * rumble,
    door: phase(t, 0.773, 1.832, 3.34, 3.808) + phase(t, 4.463, 4.984, 6.249, 6.833),
    push: max(press * 0.115, clamp((brick[2] - 0.2145 + 0.2415) / 0.707) * phase(t, 4.216, 4.771, 5.678, 6.238)),
    grip: max(
      0.766 * smooth(39.219, 39.498, t),
      nip,
      0.69 * openTin,
      0.791 * pickBrick,
      0.825 * pickBoot * (1 - release),
    ),
  };
}
function drop(t) {
  let y = cue(t, [
    [0, 31.7],
    [11, 28.6],
    [14, 13.712],
    [16.046, 3.491],
    [17.785, 0.051],
    [20.663, 0.051],
    [21.708, 0.638],
    [23.303, 8.569],
    [25.891, 46.24],
    [28, 83],
  ]);
  const p = V(launch, [0, y, 0]),
    gate = phase(t, 13.573, 16.719, 20.357, 22.327),
    release = smooth(18.277, 19.328, t),
    pull = smooth(19.336, 20.916, t),
    arm = mix([0, 3.288, 2.052], [0, 0.42, 2.528], phase(t, 16.998, 18.538, 19.414, 21.107));
  return {
    p,
    gate,
    release,
    arm,
    power: phase(t, 9.38, 14.663, 16.728, 17.805) + phase(t, 20.189, 21.445, 24.155, 27.699),
    deploy: phase(t, 13.794, 16.937, 21.767, 23.332),
  };
}
function posE(t) {
  const d = drop(t),
    dock = where(d.p, nose, d.arm);
  let p = t < 18.54 ? dock : where(V(launch, [0, 0.051, 0]), nose, [0, 0.42, 2.528]);
  const flight = [
    [1.852, 0.471, -1.299],
    [1.864, 0.582, -0.583],
    [1.782, 0.882, -0.269],
    [1.916, 2.231, 0.339],
    [1.514, 2.001, 1.29],
    [0.39, 1.277, 1.29],
    [0.716, 0.509, 0.175],
    [1.861, 0.571, -0.358],
    [1.017, 0.371, 0.652],
  ];
  const f = smooth(18.782, 30.671, t);
  p = mix(p, spline(flight, f), smooth(18.708, 19.872, t));
  const sleep = smooth(37.731, 39.127, t);
  p[1] +=
    (0.071 * cos(t * 2.591) + 0.034 * sin(t * 4.016)) * phase(t, 18.548, 19.548, 37.531, 38.426) - sleep * 0.361;
  const yaw = cue(t, [
    [0, nose],
    [19.857, nose],
    [20.746, -1.193],
    [21.36, -1.065],
    [22.766, 0.333],
    [23.664, -0.076],
    [24.869, -1.473],
    [25.819, -2.24],
    [27.136, -1.122],
    [28.188, -0.811],
    [30.341, -1.17],
    [34.193, -1.182],
    [37.4, -1.107],
    [40.16, -0.693],
  ]);
  return { p, yaw, sleep, d };
}
function eveState(t) {
  const { p, yaw, sleep, d } = posE(t),
    lift = phase(t, 20.731, 22.41, 24.559, 27.782),
    find = phase(t, 24.157, 25.44, 26.422, 27.662),
    notice = phase(t, 31.12, 32.587, 34.716, 36.741),
    gather = phase(t, 35.636, 36.477, 37.383, 37.887),
    scan = find + phase(t, 32.101, 33.026, 36.444, 37.411);
  let k = phase(t, 18.24, 18.978, 37.438, 37.846);
  return {
    p,
    yaw,
    scan,
    d,
    sleep,
    bank: -0.251 * lift + 0.453 * sin(t * 4.632) * lift,
    pitch: 0.123 * notice + 0.308 * find + 0.112 * sleep - 0.17 * pulse(t, 21.473, 0.557),
    pan: cue(t, [
      [18.933, 0],
      [19.554, 0.483],
      [20.949, -0.094],
      [21.433, -0.382],
      [22.136, 0],
      [23.992, -0.251],
      [25.869, -0.206],
      [27.662, 0.476],
      [29.764, -0.025],
      [30.456, 0.163],
      [31.153, -0.013],
      [33, -0.116],
      [36, 0.115],
      [37.783, 0],
    ]),
    dx: 0.03 * sin(t * 3.4) * k,
    dy: -0.023 * notice,
    slant: 0.019 * find - 0.012 * pulse(t, 30.292, 0.47),
    cant: 0.244 * pulse(t, 20.426, 0.557) - 0.237 * pulse(t, 30.963, 0.786) + 0.112 * notice,
    blink: max(...[19.716, 21.092, 23.431, 26.618, 28.334, 31.675, 35.611].map((j) => pulse(t, j, 0.074))),
    lit: k,
    joy: phase(t, 21.636, 22.792, 23.967, 24.498),
    wing: 0.05 + 0.224 * k + 0.739 * lift + 0.289 * gather + 0.042 * sin(t * 2.13) * k,
    wag: 0.332 * lift,
    lift: 0.052 * k + 0.863 * gather - 0.332 * lift + 0.143 * notice,
    asym: 0.207 * find,
    leaf: sleep * (0.421 + 0.577 * (0.5 + 0.5 * sin(t * 4.287))),
    open: gather,
  };
}

function findBoot(t, e = posE(t)) {
  const w = posW(t),
    shoe = t < 11.922 ? startBoot : where(w.p, w.yaw, gift(t));
  const collect = smooth(36.262, 37.498, t),
    left = where(e.p, e.yaw, [0, 0.599, 0.043]);
  let p = mix(shoe, left, collect);
  p[1] += 0.234 * sin(collect * PI);
  return { p, yaw: lerp(t < 11.922 ? plantYaw : w.yaw, e.yaw, collect), collect };
}
function gatherAt(t) {
  const bunch = smooth(1.82, 2.373, t),
    lift = smooth(2.237, 2.862, t),
    pack = smooth(2.803, 3.39, t);
  return { bunch, lift, pack, deck: 0.017 + 0.448 * lift, firm: phase(t, 1.847, 2.225, 2.937, 3.18) };
}
function scoopPlates(t, w) {
  const { firm, deck } = gatherAt(t);
  if (firm < 0.005) return;
  for (let [i, s] of LR.entries()) {
    const palm = w.palms[i],
      right = palm[0] - s * 0.091,
      y = lerp(palm[1] - 0.064, deck, firm),
      z = palm[2] + 0.162;
    // The two nested blades meet beneath the load, then withdraw as it
    // reaches the sill. Their hinge remains fixed against the lower claw.
    const nose = right * (1 - 0.987 * firm),
      l = abs(nose - right);
    bar([palm[0] - 0.045 * s, palm[1] - 0.051, z], [right, y, z], 0.052, oil, 0, 0.226, BEVEL);
    bevel((right + nose) * 0.5, y, z, l, 0.03, 0.509, aluminum, 0, 0.435, 0.518);
    for (let j = -2; j <= 2; j++)
      box((right + nose) * 0.5, y - 0.011, z + 0.087 * j, l * 0.976, 0.021, 0.051, patina);
    pipe([right, y, z - 0.24], [right, y, z + 0.24], 0.022, brass);
  }
}
function properties(t, w, e) {
  at(...w.p, w.yaw, () => scoopPlates(t, w));
  if (t < 3.727) {
    const { bunch, lift, pack, deck } = gatherAt(t);
    for (let j = 0; j < 19; j++) {
      const a = j * 2.412,
        r = 0.441 * sqrt(j / 19),
        p = V(canSite, [r * sin(a), 0.126 + (1 - j / 19) * 0.185, r * cos(a)]);
      // First gather the loose pieces, lift them past the sill and only then
      // push inside. Preserve the stack order until it is behind the door.
      const row = (j % 3) - 1,
        col = (floor(j / 3) % 3) - 1,
        layer = floor(j / 9);
      const u = 1 - 0.159 * bunch - 0.346 * pack,
        k = pack + 0.39 * lift;
      const tray = [
        row * (0.198 - 0.045 * pack),
        deck + 0.166 + (layer - 0.431) * (0.099 - 0.018 * pack),
        1.214 - 0.227 * lift - 0.932 * pack + col * (0.174 - 0.036 * pack),
      ];
      const q = mix(p, where(w.p, w.yaw, tray), bunch);
      q[0] += 0.015 * sin(t * 23 + j) * sin(PI * lift);
      at(...q, a, () =>
        tilt(0, 0, 0, 1.33 * sin(j * 17) + k * 2, () =>
          scale(u * (0.56 + 0.43 * noise1(j * 571)), () => {
            if (j % 3) can(canLabels[j % canLabels.length], j % 2 === 0);
            else bevel(0, 0, 0, 0.241, 0.151, 0.147, scrapMetal[j % 7], 0, 0.681, 0.164, 2);
          }),
        ),
      );
    }
  }
  if (t >= 3.694) {
    let load = loadSite(t),
      q = t > 7.716 ? brickSite : where(w.p, w.yaw, load.p);
    at(...q, t > 7.716 ? putYaw : w.yaw, () => scale(load.size, bales[0]));
  }
  const shoe = findBoot(t, e);
  // The supple stalk stays folded below the lid until its lip has passed.
  const grow =
    0.431 + 0.569 * smooth(10.311, 10.756, t) + 0.077 * pulse(t, 10.781, 0.151) - 0.022 * pulse(t, 11.037, 0.108);
  at(...shoe.p, shoe.yaw - PI * 0.28, () => scale(0.815, () => boot(t, 0.097 + 0.111 * e.d.power, grow)));
  at(...startBoot, plantYaw, () => {
    // Hollow pressed-metal tin. Both side edges are below the wrist path.
    const width = 0.598,
      height = 0.583,
      d = 0.579;
    bevel(0, -0.004, 0, width, 0.033, d, sepia);
    for (let s of LR) {
      bevel(s * 0.293, 0.039, 0, 0.029, 0.078, d, oxide);
      bevel(0, 0.04, s * 0.276, width, 0.084, 0.034, 0x934623, 0, 0.631, 0.381, 14);
      bevel(0, 0.077, s * 0.287, width, 0.021, 0.029, patina);
    }
    roll(...hingeTin, lidAngle(t), () => {
      for (let s of LR) {
        bevel(-0.302, 0.265, 0.274 * s, width, 0.545, 0.029, clay, 0, 0.64, 0.24, 14);
        bevel(0.288 * s - 0.302, 0.265, 0, 0.026, 0.544, d - 0.03, clay, 0, 0.633, 0.21, 14);
        for (let i of [-1, 1]) {
          bevel(-0.302, 0.265 + i * 0.242, 0.292 * s, 0.6, 0.039, 0.015, patina);
          bevel(0.147 * i - 0.302, 0.252, 0.294 * s, 0.06, 0.532, 0.018, cedar, 0, 0.5, 0.27, 14);
          puck(0.147 * i - 0.302, 0.218, 0.313 * s, 0.024, 0.018, brass, 0, 0.55, 0.371, HEX);
        }
        box(-0.302, 0.112, 0.271 * s, 0.571, 0.044, 0.047, 0xcc9c5b);
      }
      bevel(-0.301, height - 0.041, 0, width, 0.042, d, patina, 0, 0.594, 0.276, 14);
      bevel(-0.301, height - 0.012, 0, 0.526, 0.023, 0.52, 0xdd932a, 0, 0.607, 0.229, 14);
      const [x, y, z] = bail;
      for (const s of LR) {
        puck(x + s * 0.073, y, -0.304, 0.033, 0.047, oil, 0, 0.53, 0.32, HEX);
        pipe([x + s * 0.073, y, -0.31], [x + s * 0.073, y, z], 0.018, brass);
      }
      pipe([x - 0.088, y, z], [x + 0.088, y, z], 0.019, brass);
      pipe([x - 0.054, y, z], [x + 0.054, y, z], 0.024, rubber);
      bnl(-0.343, 0.337, 0.297, 0.095, 0.003);
      bevel(-0.3, 0.433, 0.307, 0.162, 0.042, 0.041, oil);
      pipe([0, 0, -0.26], [0, 0, 0.26], 0.029, aluminum);
    });
  });
}
function halPoint(t) {
  let f = mod(t, 11.11) / 11.11;
  const p = spline(
    [
      [-0.928, 0, 1.882],
      [0.766, 0, 2.123],
      [1.684, 0, 1.839],
      [1.819, 0, 1.333],
      [2.21, 0, 0.622],
      [1.473, 0, 1.681],
      [0.073, 0, 2.21],
      [-1.424, 0, 2.167],
    ],
    f,
    true,
  );
  if (interest && t > eventAt) {
    let dif = sub(p, interest),
      d = len(dif);
    if (d < 6) {
      const w = 0.625 * smooth(0, 0.113, t - eventAt) * exp(-2 * (t - eventAt)) * (1 - d / 6);
      p[0] += (dif[0] / max(d, 0.001)) * w;
      p[2] += (dif[2] / max(d, 0.001)) * w;
    }
  }
  return p;
}
function hal(t) {
  const wave = t * 42.381;
  mount('甲壳', [0, 0.061, 0], () => {
    tilt(0, 0.063, -0.047, 0.158, () => {
      ovoid(0, 0, 0, 0.106, 0.079, 0.245, 0x412221, 0, 0.31, 0.247, 0, BALL);
      for (let s of LR)
        at(0.023 * s, 0.026, -0.012, -s * 0.116, () => {
          ovoid(0, 0, 0, 0.059, 0.044, 0.19, 0x864019, 0, 0.338, 0.493);
        });
      for (let j = 0; j < 6; j++) ovoid(0, -0.011, j * -0.024, 0.107 - j * 0.007, 0.044, 0.029, oil);
    });
    for (let s of LR)
      for (let j = -1; j <= 1; j++) {
        const a = [0.041 * s, 0.054, 0.066 * j],
          b = [0.082 * s, 0.056, 0.082 * j + 0.019 * sin(wave * s + PI * j)],
          c = [0.123 * s, 0.005 + 0.024 * max(0, cos(wave * s + PI * j)), 0.115 * j + 0.045 * sin(wave * s + PI * j)];
        mount(sideName(s) + ['后足', '中足', '前腿'][j + 1], a, () => {
          pipe(a, b, 0.008, oil);
          pipe(b, c, 0.005, 0x995325);
          pipe(c, V(c, [s * 0.009, 0, 0.027]), 0.004, oil);
        });
      }
    mount('头部', [0, 0.077, 0.085], () =>
      at(0, 0.071, 0.081, sin(t * 5.261) * 0.271, () => {
        ovoid(0, 0, 0, 0.104, 0.081, 0.093, 0x3d1e12, 0, 0.34, 0.21, 0, BALL);
        for (let s of LR) {
          ovoid(0.037 * s, 0.018, 0.021, 0.032, 0.026, 0.041, 0x16151d, 0, 0.17, 0.464);
          ovoid(0.038 * s, 0.024, 0.04, 0.008, 0.009, 0.006, ivory, 0.42);
          let angle = 0.481 * s + 0.274 * cos(t * 5.311 + s);
          sweep(
            [
              [0.021 * s, 0.026, 0.037],
              [0.048 * s, 0.128, 0.073],
              [0.124 * s, 0.172 + 0.049 * sin(t * 6 + s), 0.136],
              [0.083 * s + angle * 0.153, 0.126 + 0.068 * sin(t * 6 + s - 0.249), 0.233],
            ],
            0.00316,
            0x633522,
            0,
            5,
            4,
          );
        }
      }),
    );
  });
}
function scanCone(t, e) {
  if (e.scan < 0.0002) return;
  const k = e.scan,
    o = where(e.p, e.yaw, [0, 1.014, 0.421]);
  const q =
    t < 30
      ? [0.101 + sin(t * 4.277) * 0.812, 0.105, 1.45 + 0.776 * cos(t * 2.131)]
      : V(findBoot(t, e).p, [0, 0.391 + 0.183 * sin(t * 4.111), 0]);
  const axis = norm(sub(q, o)),
    d = dist(q, o);
  const cyanBeam = t < 30 ? 0x23b5ff : 0x298cff;
  light(...q, 1.592, cyanBeam, k * 2.281);
  light(...o, 1.623, 0x2d57ff, k * 1.41);
  look(o, q, () => {
    let R = 0.316 + (t < 30 ? 0.227 : 0.011),
      a = t * 3.812;
    for (let j = 0; j < 34; j++) {
      let f = (j + 0.5) / 34,
        r = f * R + 0.012;
      splat([0, 0, f * d], [r * 0.644, r * 0.624, d / 49], cyanBeam, k * (0.041 + 0.069 * (1 - f)), 0.93, Y, Z, 0);
      for (let s of LR)
        splat([cos(a) * r * s, sin(a) * r * s, f * d], [0.016, 0.016, d / 32], 0x257fff, k * 0.076, 1);
    }
    wavefront([0, 0, d], Z, R, 0.018, 0x51dfff, k * 0.639, 0.945, 56);
    for (let j = 0; j < 188; j++) {
      let f = mod(t * 0.733 + noise1(1544 + j), 1),
        b = j * 1.145 + f + t,
        r = f * R * sqrt(noise1(12794 + j));
      puff([cos(b) * r, sin(b) * r, f * d], 0.003 + 0.01 * noise1(j + 516), 0x7cefff, k * 0.67, 0);
    }
  });
  if (t > 32.137) {
    const seedling = V(findBoot(t, e).p, [0, 0.538, 0]);
    light(...seedling, 0.611, 0x91ff51, 2.431 * k);
    splat(seedling, [0.101, 0.124, 0.075], 0x4dff7a, 0.214 * k, 1);
  }
}
function plumes(t, w, e) {
  const p = e.d.power * smooth(6.75, 1.17, e.d.p[1]);
  if (p > 0.005) {
    light(...V(launch, [0, 1.318, 0]), 6.341, 0xffc374, 3.93 * p);
    for (let j = 0; j < (lowQuality() ? 228 : 516); j++) {
      const f = mod(t * 0.62 + noise1(j * 273), 1),
        a = j * 2.45 + 0.527 * f,
        r = 1.17 + f * (3.185 + noise1(j) * 2.695),
        v = 1 - f;
      const q = V(launch, [r * sin(a), 0.127 + sin(PI * f) * noise1(j * 727) * 1.773, r * cos(a)]),
        d = 0.192 + 0.682 * f;
      splat(q, [d, d * 0.661, d * 0.499], j % 4 ? 0xc7854b : 0xffc482, p * v * 0.263, 0.057, [
        q[2] - launch[2],
        0.512,
        launch[0] - q[0],
      ]);
    }
  }
  const laser = phase(t, 11.581, 13.151, 15.366, 16.318);
  if (laser > 0) {
    const pos = V(launch, [0, 0.024, 1.137]);
    light(...V(pos, [0, 0.512, 0]), 2.18, red, 2.17 * laser);
    wisp(pos, V(e.d.p, [0, 2, 0.72]), 0.03, 0xff3017, 0.135 * laser, 1);
    at(...pos, t * 1.442, () => {
      hoop(0, 0, 0, 0.337, red, 0.84 * laser, WIRE);
      for (let s of LR) box(0, 0.006, 0.319 * s, 0.012, 0.013, 0.242, 0xff190b, 1.496 * laser);
      puck(0, 0.024, 0, 0.033, 0.051, red, 1.54 * laser);
      splat(O, [0.471, 0.073, 0.493], red, 0.375 * laser, 0.79);
    });
  }
  const brake = pulse(t, 1.314, 0.531) + pulse(t, 7.926, 1.277) + pulse(t, 9.246, 0.517) + pulse(t, 27.748, 1.219);
  for (let i = 0; i < 131; i++) {
    const s = i % 2 ? 1 : -1,
      f = mod(t * 1.39 + noise1(195 + i * 3), 1),
      r = 0.058 + f * 0.203;
    const p = where(w.p, w.yaw, [
      s * (0.619 + noise1(i) * 0.641 * f),
      0.083 + f * 0.21 * noise1(i + 22),
      -0.571 - 0.677 * f + noise1(i * 281) * 0.66,
    ]);
    splat(p, [r, r * 0.491, r * 0.83], 0xdbac69, 0.113 * (1 - f) * brake, 0.05);
  }
}

function dustFlow(t, c, w, e) {
  plumes(t, w, e);
  scanCone(t, e);
  shower(t, c, w);
  let dim = nightfall(t),
    speed = 0.613 + e.d.power * 0.476;
  for (let j = 0; j < (lowQuality() ? 451 : 1324); j++) {
    const x = mod(719.17 * noise1(j * 768) + t * 0.679 + sin(t + j) * 0.174, 24) - 12,
      y = 0.071 + noise1(156 + j * 39) ** 2 * 7,
      z = noise1(1968 + j) * 21 - 12;
    let q = [x, y + 0.178 * sin(t * 1.366 + z + x) + 0.025, z + 0.366 * sin(t * 0.682 + x + j * 7)];
    if (interest) {
      let v = sub(q, interest),
        r = len(v);
      if (r < 6) q = V(q, mul(v, 0.216 * exp(-2 * (t - eventAt)) * smooth(0, 0.16, t - eventAt) * (6 - r)));
    }
    if (j % 21 === 0) {
      splat(
        [x, y * 0.291, z],
        [0.767, 0.173, 0.316],
        dim > 0.7 ? 0xb99ac3 : 0xf8c583,
        0.017 + 0.01 * sin(x * 2 + t),
        0.091,
      );
    }
    puff(q, 0.004 + 0.014 * noise1(j * 733), dim > 0.5 ? 0xffb46b : 0xffdb98, 0.14 + 0.227 * noise1(j + 84), 0);
    if (j < 18 && abs(z) > 1.3 && abs(x) > 1.9)
      at(x, 0.132 + abs(q[1]) * 0.313, q[2], t + j * 4.16, () =>
        tilt(0, 0, 0, x * 3, () => {
          let clr = j % 4 ? 0xdec78f : 0xb2451e;
          panel([-0.086, 0, 0], [0.076, 0.04, 0], [0.069, 0.03, 0.158], [-0.088, 0, 0.153], clr);
          panel([-0.088, 0, 0.153], [0.069, 0.03, 0.158], [0.072, -0.016, 0.216], [-0.091, -0.026, 0.208], clr);
        }),
      );
  }
  let press = pulse(t, 4.143, 0.244),
    shine = phase(t, 35.42, 36.619, 40.431, 41.826);
  if (press > 0.001) {
    let o = where(w.p, w.yaw, [0, 0.712, 0.474]);
    eject(o, [0, -0.37, 1], t - 3.771, 0.572, 46, 3456, 0xffb53e, 0xd1946f, 4.69, 0.471);
    light(...o, 1.134, orange, press * 1.231);
  }
  for (const [i, [p, c]] of bulbsYard.entries()) {
    const k = (0.279 + 0.743 * dim) * (0.674 + 0.326 * sin(t * 3.171 + i * 1.421));
    puff(p, 0.116, c, k * 0.626, 0);
    splat(p, [0.08, 0.08, 0.08], c, k * 0.305, 0.871);
    if (!(i % 4)) light(...V(p, [0, -0.122, 0.021]), 1.787, c, k * 1.211);
  }
  if (t > 37) {
    const p = where(e.p, e.yaw, [0, 0.929, 0.471]);
    light(...p, 1.745, 0x44ff75, 0.869 * e.leaf);
  }
  if (dim > 0.004) {
    light(-2.64, 2.286, 1.911, 5.688, 0xff9e4c, dim * 1.356);
    light(1.48, 3.042, 2.432, 4.714, 0x789eff, dim * 1.033);
  }
  light(-1.121, 2.941, 2.747, 5.212, 0xffeac9, 0.168 * (1 - dim));
  light(-3.997, 1.678, -3.826, 3.77, 0xffba5d, 0.571 + 0.851 * dim);
}
function stage(t, c) {
  let w = workState(t),
    e = eveState(t),
    d = e.d;
  at(...w.p, w.yaw, () => section(scene.roles[0], () => wallE(t, w)));
  at(...e.p, e.yaw, () =>
    section(scene.roles[1], () => roll(0, 0.91, 0, e.bank, () => at(0, -0.91, 0, 0, () => eve(t, e)))),
  );
  const a = halPoint(t),
    b = halPoint(t + 0.021);
  at(...a, atan2(b[0] - a[0], b[2] - a[2]), () => section(scene.roles[2], () => hal(t)));
  section('压缩砖与靴中幼苗', () => properties(t, w, e));
  section('折叠伞与彩灯', () => shelter(t, w));
  if (!buildingModel || t < 19 || d.p[1] < 12)
    section('探测飞船', () =>
      at(...d.p, nose, () => {
        recovery(t, d.deploy, d.power, d.gate);
        if (t > 16.35 && t < 21.656) grabber(d.arm, d.release);
      }),
    );
  if (!buildingModel) dustFlow(t, c, w, e);
}
function sky(t) {
  const k = nightfall(t),
    s = 1 - k;
  return {
    dir: [-0.823, 0.776, 0.142],
    sun: dye(0xffd6a4, 0xa4c6ff, k),
    hemi: dye(0xe1d9d0, 0x7797db, k),
    under: dye(0xd6956a, 0x815067, k),
    zenith: dye(0x927477, 0x151933, k),
    horizon: dye(0xffdd9e, 0xb64539, k),
    haze: dye(0xf5b780, 0x472337, k),
    night: k,
    sky: 0.492 + 0.118 * s,
    key: 0.436 + 1.68 * s,
    cloud: 0.581,
    beam: 0.0017 + 0.0049 * s,
    fog: [0.0487, 4.731, 2, 17],
    exposure: 0.754 + 0.052 * k,
    filter: [0.093, 0.206, 4.116, 0.779],
    grade: [1.035, 1.011, 0.997, 1.066],
  };
}
function vista(t) {
  const down = phase(t, 12.239, 15.121, 21.644, 24.281),
    go = smooth(18.335, 29.318, t);
  return view(
    [-0.662 + 0.81 * go + 1.06 * down, 1.245 + 2.431 * down, 0.096 - 0.842 * down],
    14.25,
    20.94,
    7.137 + 6.938 * down,
    46,
  );
}
function duo(t) {
  const w = posW(t),
    e = posE(t);
  return V(mix(w.p, e.p, 0.5), [0, 1.058, 0]);
}
function closeUp(i, t) {
  const w = posW(t),
    e = posE(t);
  if (i === 0) return view(where(w.p, w.yaw, [0, 1.041, 0.214]), 12 + 21 * cos(t * 0.39), 12.6, 4.143, 41);
  if (i === 1) return view(V(e.p, [0, 1.001, 0.113]), -6.5, 5, 3.713, 41);
  const p = halPoint(t);
  return view(V(p, [0, 0.115, 0]), 24, 16, 0.994, 39);
}
function angles(i, t) {
  if (i === 1) return closeUp(0, t);
  if (i === 2) return camMix(view([1.078, 3.119, -1.729], -1, 13.6, 13.934, 47), vista(t), smooth(22.351, 26.573, t));
  if (i === 3) return camMix(angles(2, t), view(duo(t), -7, 9.3, 5.031, 43), smooth(17.466, 19.42, t));
  if (i === 4) return view(V(findBoot(t).p, [0, 0.388, 0]), 6, 8.1, 3.864, 42);
  if (i === 5) return closeUp(0, t);
  return vista(t);
}
function dayFilm(t) {
  const w = posW(t),
    e = posE(t),
    both = duo(t);
  return sequence(t, [
    [0, '最后一个清扫工', (u) => view(V(w.p, [0, 1.009, 0.343]), 32 - 27 * u, 16 - 9 * u, 6.9 - 3.171 * u, 43)],
    [
      1.868,
      '把废料拢起来',
      (u) => view(where(w.p, w.yaw, [0, 0.451, 0.77]), -16 + 19 * u, 13.613 - u * 3.7, 2.24 + u * 0.669, 44),
    ],
    [
      3.633,
      '压缩仓',
      (u) => view(where(w.p, w.yaw, [0, 1.189, 0.153]), 21 + 16 * u, 1.786 + 11.23 * u, 2.761 - 0.529 * u, 38),
    ],
    [
      4.791,
      '压成方块',
      (u) => view(where(w.p, w.yaw, [0, 0.764, 0.712]), 52 - 21 * u, 9.571 + 3.871 * u, 2.464 + u * 1.293, 43),
    ],
    [6.571, '轻轻放好', (u) => view([-1.733, 0.688, 0.536], -7.83 + 27 * u, 22.3 - 14.48 * u, 4.465 - 0.678 * u, 41)],
    [
      8.357,
      '哈尔带路',
      (u) => view(V(halPoint(t), [0, 0.141, 0.081]), 14 - 33 * u, 12.917 + 6.2 * u, 0.947 + 0.388 * u, 41),
    ],
    [
      9.871,
      '旧靴中的新芽',
      (u) => view(V(findBoot(t, e).p, [0, 0.389, 0]), -33 + 24 * u, 25 - 15 * u, 2.05 - 0.524 * u, 38),
    ],
    [
      12.455,
      '沙尘中的红点',
      (u) =>
        view(
          mix(where(w.p, w.yaw, [0, 1.067, 0.351]), V(launch, [0, 0.332, 0.963]), u),
          -16 + u * 12,
          9.636 + 11 * u,
          3.625 + u * 4.316,
          42,
        ),
    ],
    [
      14.364,
      '来自天外',
      (u) =>
        view(
          [1.7, lerp(11.536, 4.034, smooth(0.071, 0.686, u)), -1.86],
          8.341 - 14 * u,
          -15 + 22 * u,
          16.216 - 3.946 * u,
          53,
        ),
    ],
    [
      17.555,
      '开启探测舱',
      (u) => view(V(e.p, [0, 1.028, 0]), -7.92 + 19 * u, 6.85 - 3.225 * u, 5.456 - 1.787 * u, 42),
    ],
    [19.479, '初次见面', (u) => view(both, 6.372 - 12.416 * u, 8.367 - 5.166 * u, 5.911 - 0.432 * u, 41)],
    [
      21.585,
      '重返天空',
      (u) => view([1.105, 2.51 + 1.415 * u, -1.15], 14.451 - 17.275 * u, 5.113 - 12.018 * u, 11.827 + 1.476 * u, 49),
    ],
    [23.763, '试飞', (u) => view(V(e.p, [0, 1.02, 0]), 13 - 44 * u, 4.937 + 18.62 * u, 4.213 + 1.282 * u, 48)],
    [25.49, '追着蓝光', (u) => view(both, -23 + 31 * u, 17.621 - 8.452 * u, 6.364 - 0.291 * u, 46)],
    [
      28.712,
      '好奇的访客',
      (u) => view(V(e.p, [0, 1.541, 0]), -23.21 + u * 26, 7.157 - 3.43 * u, 2.743 - 0.848 * u, 41),
    ],
    [30.646, '递给你', (u) => view(both, 11.81 - u * 18, 13.319 - 6.717 * u, 4.411 - 0.488 * u, 41)],
    [
      33.488,
      '生命信号',
      (u) =>
        view(
          mix(both, V(findBoot(t, e).p, [0, 0.401, 0]), 0.46 + 0.186 * u),
          -14.354 + 22 * u,
          6.129 + 7.484 * u,
          4.367 - 1.211 * u,
          43,
        ),
    ],
    [
      36.237,
      '保存样本',
      (u) => view(V(e.p, [-0.191, 1.029, 0.16]), -15.5 - 5.052 * u, 13.111 - 7.63 * u, 3.498 + 0.353 * u, 40),
    ],
    [38.739, '休眠', (u) => view(both, -1.68 + 17 * u, 3.06 + 5.39 * u, 4.156 + 0.697 * u, 42)],
    [
      40.568,
      '一把伞',
      (u) =>
        view(
          V(both, [0.128 * u, 0.097 + 0.238 * u + 0.164 * sin(PI * u), 0.01]),
          23.11 - 24.72 * u,
          4.027 - 7.84 * u,
          4.874 + 0.311 * u + 0.364 * sin(PI * u),
          41,
        ),
    ],
    [
      43.173,
      '雨中等待',
      (u) => view(V(both, [0.128, 0.335, 0]), -1.61 - 19.41 * u, -3.81 + 22.681 * u, 5.185 + 3.873 * u, 41),
    ],
  ]);
}
return {
  make() {
    tooling();
    carrier = prefab(chassis);
    oldEarth();
  },
  directive: true,
  roles: ['瓦力', '伊娃', '小蟑螂哈尔'],
  track: closeUp,
  frame: stage,
  env: sky,
  tour: dayFilm,
  overview: vista,
  view: angles,
  reset() {
    sunOverride = null;
  },
  flightSpeed: 4.1,
  near: 0.023,
  minDist: 0.385,
  minPitch: -29,
  maxDist: 78,
  shadow: [16.1, 18.2, 74],
  center: [0, 2, -1.151],
  lockEye: true,
  toggleDay(t) {
    sunOverride = nightfall(t) > 0.47 ? 0 : 1;
    return sunOverride ? '夜色 · 收藏车的灯亮了' : '白昼 · 废城';
  },
  jump: [0, 0, 13.531, 19.42, 31.717],
  activate(t, p, mode) {
    if (p) return '沙尘脉冲';
    seek(32.164);
    if (mode === 'overview') {
      free = transition = null;
      shot = 3;
    }
    return '伊娃 · 探测生命信号';
  },
  tap: () => true,
  cut: (a, b) => a !== b,
};
