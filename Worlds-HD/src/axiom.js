// 0 exterior, 1 section, 2 separated decks, 3–5 single deck inspection.
// A single function controls geometry, rail endpoints, lighting, cameras,
// picking and exports; there are no screen-space fakes of other floors.
let mode = 1,
  spread = 0,
  bedModules,
  skinModules,
  quickChair,
  endModules;
const names = ['船体', '剖面', '展开', '机库', '大道', '顶层'];
const delta = [-3.911, 0, 3.911];
function spreadAt(t) {
  return tour ? smooth(41.184, 45.777, t) : spread;
}
function gapAt(t, i) {
  return delta[i] * spreadAt(t);
}
const arrivalCut = 7.647;
function outside(t) {
  return tour ? t < arrivalCut : mode === 0;
}
function layerAt(t) {
  return tour ? (outside(t) ? 0 : spreadAt(t) > 0 ? 2 : 1) : mode;
}
function show(i) {
  return tour || mode < 3 || mode - 3 === i;
}
function levelPoint(t, i, p) {
  return V(p, [0, gapAt(t, i), 0]);
}
function setup() {
  tooling();
  carrier = prefab(chassis);
  'M-OBNL'.split('').forEach(glyph);
  endModules = [0, 1].map((k) => LR.map((s) => prefab(() => endCompartment(k, s))));
  bedModules = [serviceDeck, concourse, sundeck].map((make) => prefab(make));
  skinModules = [() => skinDoors(0), () => skinDoors(1), canopy].map((make) => prefab(make));
  quickChair = promotions.map(([a, b], j) => prefab(() => commuter(j, a, b)));
}
function commuter(j, a, b) {
  const tone = [0xf0ac81, 0xcf865f, 0xf6bb9c, 0xb1694d, 0xd9936a, 0xf3be98, 0xac6d51][j],
    c = j % 3 === 0 ? ocean : cerise;
  // Compact passenger rig for the parallel express routes, with animated
  // chassis suspension and arm consoles; close roles have individual joints.
  cut(0, 0.219, 0, 1.329, 0.368, 1.504, pearl);
  cut(0, 0.083, 0.011, 1.07, 0.131, 1.316, 0x248cff, 0.777);
  tilt(0, 0.854, -0.543, -0.195, () => {
    bevel(0, 0, 0, 1.092, 1.291, 0.216, pearl);
    bevel(0, 0, 0.081, 0.982, 1.231, 0.212, seatFabric);
    for (let i = 0; i < 4; i++) box(0, i * 0.087, -0.113, 0.642, 0.046, 0.039, deepBlue);
  });
  ovoid(0, 0.737, 0, 1.081, 0.931, 1.073, c, 0.087, 0.561, 0.043);
  for (let s of LR) {
    bevel(s * 0.579, 0.519, 0.062, 0.191, 0.393, 0.974, silver);
    ovoid(s * 0.224, 0.563, 0.501, 0.364, 0.336, 0.507, c, 0.054, 0.581, 0.064);
    ovoid(s * 0.228, 0.495, 0.712, 0.267, 0.316, 0.24, tone, 0.038, 0.627, 0.064);
    ovoid(s * 0.461, 0.859, 0.173, 0.283, 0.446, 0.397, c, 0.063, 0.615, 0.058);
    ovoid(s * 0.523, 0.763, 0.377, 0.219, 0.208, 0.326, tone, 0.022, 0.491, 0.051);
    box(0.43 * s, 0.229, 0.758, 0.25, 0.068, 0.029, cyan, 0.927);
  }
  tilt(0, 0.992, 0.425, -0.663, () => box(0, 0, 0, 0.106, 0.421, 0.042, white, 0.107));
  ovoid(0, 1.314, -0.103, 0.473, 0.474, 0.491, tone, 0.033, 0.542, 0.033);
  ovoid(0, 1.446, -0.149, 0.496, 0.314, 0.478, j % 3 ? coffee : fringe, 0.014, 0.614, 0.041);
  for (let s of LR) {
    ovoid(s * 0.065, 1.349, 0.129, 0.068, 0.049, 0.034, ivory, 0.194);
    ovoid(s * 0.063, 1.349, 0.147, 0.028, 0.031, 0.014, ink);
  }
  ovoid(0, 1.284, 0.151, 0.064, 0.071, 0.068, tone);
  ovoid(0, 1.224, 0.126, 0.064, 0.022, 0.023, elm);
  at(-0.588, 0.861, 0.565, 0, () => drink(a, false));
  passengerScreen(b, false);
}
const kLift = (t) => smooth(22.187, 25.298, t);
const liftY = (t) => lerp(gapAt(t, 0), H1 + gapAt(t, 1), kLift(t));
const tenderEnd = [-6.041, 1.572, -0.027];
function tenderAt(t) {
  const h = smooth(0.39, 13.317, t),
    turn = smooth(4.27, 10.137, t);
  const nodes = [
    [-4.844, 2.286, 10.441],
    [-5.239, 2.724, 10.158],
    [-6.018, 1.966, 9.259],
    [-6.09, 1.673, 7.833],
    [-6.043, 1.572, 4.883],
    tenderEnd,
  ];
  const p = levelPoint(t, 0, spline(nodes, h));
  return { p, angle: 0.127 * (1 - turn), bank: (1 - turn) * 0.139, thrust: 0.941 * (1 - smooth(7.88, 12.511, t)), h };
}
const Wbed = [-1.684, -0.491, 1.226],
  Ebed = [0.395, -0.572, 1.198],
  travelScale = 0.598;
function board(d, v) {
  const [x, y, z] = v;
  return where(d.p, d.angle, [x * cos(d.bank) - y * sin(d.bank), y * cos(d.bank) + x * sin(d.bank), z]);
}
function flight(t) {
  const d = tenderAt(t),
    floor = gapAt(t, 0);
  const P = (x, y, z) => [x, y + floor, z];
  const H = (x, y, z) => [x, y + H1, z];
  const hoist = smooth(13.374, 15.579, t),
    crane = smooth(15.558, 21.117, t),
    down = smooth(21.084, 22.078, t);
  const E0 = board(d, Ebed),
    W0 = board(d, Wbed),
    E1 = P(-5.646, 1.041, 2.421);
  const cabin = kLift(t),
    ride = liftY(t),
    across = smooth(25.395, 26.978, t);
  let e = mix(E0, E1, hoist);
  if (t >= 15.558) {
    e = spline(
      [
        E1,
        P(-2.984, 1.032, 2.426),
        P(0.559, 1.037, 2.418),
        P(4.56, 1.062, 2.432),
        P(liftX + 0.732, 1.06, 3.734),
        P(liftX + 0.743, 1.056, liftZ),
      ],
      crane,
    );
    if (down > 0) e = [e[0], lerp(1.057 + floor, 0.106 + ride, down), e[2]];
  }
  let w = mix(W0, P(-7.211, 0.096, 3.192), smooth(14.489, 15.959, t));
  const hop = phase(t, 14.39, 15.046, 15.087, 15.976);
  w[1] += 0.34 * hop;
  const rollIn = smooth(15.842, 21.692, t);
  if (t > 15.951) {
    w = spline(
      [
        P(-7.211, 0.096, 3.192),
        P(-3.55, 0.096, 3.233),
        P(0.361, 0.096, 3.229),
        P(3.911, 0.096, 3.246),
        P(liftX - 0.688, 0.096, 3.432),
        P(liftX - 0.709, 0.096, liftZ),
      ],
      rollIn,
    );
    w[1] = ride + 0.096;
  }
  const going = smooth(26.992, 32.536, t);
  let w0 = [liftX - 0.709, H1 + 0.092, liftZ],
    e0 = [liftX + 0.743, H1 + 0.106, liftZ];
  if (t >= 25.395) {
    e = mix(e0, H(liftX + 0.756, 0.106, 3.336), across);
    w = mix(w0, H(liftX - 0.696, 0.091, 3.342), across);
  }
  if (t > 26.992) {
    e = H(liftX + 0.756 - 9.417 * going, 0.106, 3.339);
    w = H(liftX - 0.696 - 9.417 * going, 0.091, 3.342);
  }
  const move = cue(t, [
    [0, 0.178],
    [7.47, 0.338],
    [13.83, 0.194],
    [15.363, 0.361],
    [16.387, 1.329],
    [19.453, 1.402],
    [21.214, 0.02],
    [25.789, -0.13],
    [26.538, -1.442],
    [30.219, -1.438],
    [32.38, -0.94],
    [33.681, 0.975],
    [37.667, 1.013],
    [41.45, 0.519],
  ]);
  const rotE =
    cue(t, [
      [0, -0.109],
      [14.439, -0.109],
      [15.97, 0.146],
      [17.89, 0.267],
      [21.23, -0.388],
      [25.62, -0.159],
      [27.843, -0.839],
      [31.114, -1.056],
      [37, -0.579],
    ]) + d.angle;
  return {
    d,
    e,
    w,
    wYaw: move + d.angle,
    eYaw: rotE,
    hoist,
    crane,
    down,
    hop,
    rollIn,
    cabin,
    going,
    across,
    deck: t < 23.736 ? 0 : 1,
  };
}
function helperAt(t) {
  const progress = smooth(17.421, 21.722, t);
  const p = levelPoint(
    t,
    0,
    spline(
      [
        [-8.017, 0.094, 3.882],
        [-5.661, 0.094, 3.813],
        [-2.523, 0.094, 3.292],
        [0.616, 0.094, 3.269],
        [3.717, 0.094, 3.284],
      ],
      progress,
    ),
  );
  // Stand clear of the approach corridor until the thrusters are parked.
  const patrol = max(0, t - 22.148);
  p[0] += 6.922 * (1 - smooth(11.106, 15.246, t));
  p[0] += 0.517 * sin(min(16.114, t) * 0.724) - 3.361 * (1 - cos(0.716 * patrol));
  p[2] += 0.169 * sin(t * 1.856) + 0.201 * sin(patrol * 1.684);
  const alert = phase(t, 14.999, 15.815, 22.25, 23.35),
    scrub = 0.426 + 0.511 * phase(t, 17.451, 18.166, 21.89, 23.595);
  let yaw =
    0.192 + 1.194 * smooth(13.512, 16.779, t) - 1.127 * smooth(20.986, 22.292, t) - 1.235 * sin(0.716 * patrol);
  return { p, yaw, alert, scrub };
}
function maryAt(t) {
  let k = smooth(22.841, 34.235, t),
    turn = smooth(28.511, 30.967, t);
  return { p: [7.531 - 12.272 * k, H1 + 0.143 + 0.031 * sin(t * 3.114), 1.359], yaw: -1.348 + 1.574 * turn, turn };
}
function capAt(t) {
  const alarm = phase(t, 35.061, 36.96, 39.511, 41.329);
  return { p: levelPoint(t, 2, V(bridgePoint, [0.667, 0.624, -0.251])), alarm, yaw: -0.284 - 0.539 * alarm };
}
function autoAt(t) {
  const a = capAt(t);
  return {
    p: levelPoint(t, 2, V(bridgePoint, [-1.147, 1.836, -0.078 + 0.406 * sin(t * 0.681)])),
    yaw: 0.391 + 0.47 * a.alarm,
    alarm: a.alarm,
  };
}
function tender(t, d) {
  at(...d.p, d.angle, () =>
    roll(0, 0, 0, d.bank, () => {
      // The mother ship receives the probe broadside.
      roll(-2.751, 0, 0, -PI / 2, () => scale(0.644, () => recovery(t, 0.016, d.thrust, 1, true)));
      for (let j = 0; j < 2; j++) {
        let [x, y, z] = j === 0 ? Wbed : Ebed;
        bevel(x, y - 0.089, z - 0.255, 1.281, 0.173, 1.464, hullDark, 0, 0.468, 0.448, 1);
        bevel(x, y - 0.028, z - 0.069, 1.213, 0.051, 1.147, chrome);
        box(x, y - 0.091, z + 0.491, 0.931, 0.044, 0.031, cyan, 0.921);
        for (let s of LR) {
          bevel(x + 0.59 * s, y + 0.531, z - 0.334, 0.126, 1.467, 0.165, freighter);
          box(x + 0.59 * s, y + 0.477, z - 0.245, 0.051, 1.143, 0.031, glowIce, 0.731);
        }
      }
      for (let s of LR) bevel(0.42 * s, 0, -1.063, 0.066, 0.88, 0.229, steel);
    }),
  );
}

function overhead(t, q) {
  let grip = phase(t, 12.441, 13.682, 21.987, 22.312),
    to = V(q.e, [0, 0.465, 0]),
    returnToBay = smooth(22.137, 22.979, t);
  const parked = levelPoint(t, 0, [liftX + 0.74, 2.402, 2.461]),
    p = mix(to, parked, returnToBay);
  p[2] = lerp(to[2], parked[2], smooth(22.247, 22.737, t));
  const shift = gapAt(t, 0),
    inward = smooth(11.181, 13.525, t);
  if (t < 13.525) {
    p[0] = lerp(-3.432, -5.647, inward);
    p[1] = shift + lerp(2.318, 1.464, inward);
    p[2] = lerp(2.447, 1.198, inward);
  }
  const x = p[0],
    z = p[2];
  at(x, shift, 0, 0, () => {
    bevel(0, 2.813, 2.417, 0.897, 0.243, 0.911, freighter, 0, 0.309, 0.412, 1);
    box(0, 2.832, 2.883, 0.693, 0.056, 0.021, glowIce, 0.812);
    for (let s of LR) {
      pipe([s * 0.186, 2.736, 2.358], [s * 0.186, 2.736, z - 0.271], 0.054, chrome);
      bevel(s * 0.186, 2.72, z - 0.276, 0.179, 0.221, 0.266, hullDark);
      pipe([s * 0.186, 2.643, z - 0.286], [s * 0.186, p[1] - shift, z - 0.286], 0.033, silver);
      pipe([s * 0.186, 2.677, z - 0.286], [s * 0.186, lerp(2.619, p[1] - shift, 0.537), z - 0.286], 0.067, iron);
    }
  });
  at(...p, q.eYaw * (1 - returnToBay), () => {
    bevel(0, 0, -0.286, 0.778, 0.139, 0.177, iron);
    for (let s of LR) {
      at(s * 0.296, 0, -0.298, 1.054 * (1 - grip) * s, () => {
        bevel(s * 0.036, 0, 0.202, 0.09, 0.115, 0.479, pearl);
        bevel(s * 0.027, 0, 0.447, 0.112, 0.098, 0.081, ink);
        box(s * 0.084, 0, 0.192, 0.014, 0.032, 0.347, azure, 0.737);
      });
    }
  });
}
function arrivals(t, q) {
  const w = q.w,
    e = q.e;
  const report = phase(t, 14.34, 15.12, 16.092, 17.272),
    wave = phase(t, 29.731, 30.773, 31.687, 32.816),
    crossing = phase(t, 21.974, 22.541, 25.267, 25.789);
  at(...w, q.wYaw, () =>
    section(scene.roles[0], () =>
      scale(travelScale, () =>
        wallE(t, {
          track: (q.rollIn * 14.51 + q.going * 9.417 + q.across * 2.641) / travelScale,
          steer: q.wYaw,
          pitch: -0.13 + 0.36 * report - 0.19 * crossing + 0.172 * sin(t * 2.165),
          cant: 0.151 * cos(t * 1.611) - 0.113 * q.hop,
          pan: 0.223 * sin(t * 1.442) + 0.213 * q.hop - 0.599 * wave,
          brow: 0.256 + 0.138 * report,
          head: [0, 1.637 - 0.194 * pulse(t, 16.087, 0.227) + 0.066 * crossing + 0.037 * sin(t * 3.317), 0.088],
          palms: LR.map((s) => [
            s * (0.639 + 0.194 * q.hop),
            0.681 + 0.611 * q.hop + 0.076 * s * cos(t * 6.31) + (s === -1 ? 0.597 * wave : 0),
            0.615 + 0.031 * s + 0.114 * report,
          ]),
          lean: -0.113 * q.hop + 0.061 * smooth(16.17, 16.803, t) - 0.056 * smooth(20.633, 21.129, t),
        }),
      ),
    ),
  );
  at(...e, q.eYaw, () =>
    section(scene.roles[1], () =>
      scale(travelScale, () =>
        eve(t, {
          lit: 0,
          pitch: 0.116 + 0.067 * sin(t * 1.322),
          cant: 0.055 * cos(t * 2.376),
          wing: 0.108,
          lift: 0.074,
          leaf: 0.626 + 0.36 * sin(3.481 * t),
        }),
      ),
    ),
  );
  if (!buildingModel) light(...V(e, [0, 0.591, 0.363]), 1.329, 0x66ff9d, 0.368 + 0.195 * sin(t * 3.4));
}
function brush(t) {
  const m = helperAt(t);
  at(...m.p, m.yaw, () =>
    section(scene.roles[2], () => scale(0.811, () => cleaner(t, m.p[0] * 6.686, m.scrub, m.alert))),
  );
  if (buildingModel) return;
  const spark = phase(t, 15.913, 16.732, 22.719, 23.06);
  if (spark > 0.01) {
    let w = flight(t);
    for (let i = 0; i < 122; i++) {
      const x = -7.373 + i * 0.0987;
      if (x > w.w[0] || x < m.p[0] + 0.156) continue;
      const z = 3.23 + (i % 2 ? 0.347 : -0.347) + 0.027 * sin(i * 2.475);
      at(x, 0.079 + gapAt(t, 0), z, 0, () => box(0, 0, 0, 0.072, 0.014, 0.068, 0x64321e, 0.04));
      splat([x, 0.127 + gapAt(t, 0), z], [0.034, 0.026, 0.063], 0xff7552, 0.34 * spark, 0.789);
    }
    for (let i = 0; i < 98; i++) {
      const f = mod(t * 2.982 + noise1(4701 + i), 1),
        a = 3.741 * i;
      const p = V(m.p, [0.225 + 0.474 * f * cos(a), 0.107 + f * 0.544 * noise1(117 + i), 0.386 * sin(a) * f]);
      splat(p, [0.019, 0.038, 0.026], i % 2 === 0 ? neonMint : glowIce, (1 - f) * spark * 0.41, 0.51);
      puff(p, 0.018, cyan, (1 - f) * spark * 0.69, 0);
    }
  }
  light(...V(m.p, [0, 0.67, 0.196]), 1.178, red, m.alert * 0.746 * (0.514 + 0.457 * sin(24.392 * t)));
  wisp(V(m.p, [0.331, 0.034, -0.274]), V(m.p, [0.324, 0.034, 0.295]), 0.037, neonMint, 0.536, 1);
  light(...V(m.p, [0.326, 0.172, 0]), 0.961, neonMint, 0.866);
}
function passengerTraffic(t) {
  const m = maryAt(t);
  at(...m.p, m.yaw, () =>
    section(scene.roles[3], () =>
      scale(0.934, () => {
        rider(
          t,
          1,
          apricot,
          fringe,
          cerise,
          true,
          0.071 + 0.921 * pulse(mod(t + 1.283, 6.81), 2.272, 1.226),
          0.142 * sin(2.448 * t) + 0.144 + 0.359 * phase(t, 28.933, 29.917, 30.521, 31.916),
          phase(t, 28.802, 29.766, 30.782, 31.668),
        );
        passengerScreen(0x24a2f5, true, m.turn * 0.29, smooth(28.521, 29.596, t));
      }),
    ),
  );
  for (let row = 0; row < 2; row++) {
    let sign = row === 0 ? -1 : 1;
    for (let j = 0; j < 8; j++) {
      const x = sign * (mod(t * (row ? 1.823 : 1.664) + j * 2.413, 19.304) - 9.652);
      const k = 0.798 * smooth(0, 0.986, 9.666 - abs(x));
      if (k < 0.05) continue;
      at(x, H1 + 0.149 + 0.028 * cos(j + t * 3.432), row * 1.61 - 1.843, (sign * PI) / 2, () =>
        scale(k, quickChair[(j + row * 3) % 7]),
      );
    }
  }
  for (let j = 0; j < 5; j++) {
    const x = j * 3.134 - 6.307;
    light(x, H1 + 2.137, -1.937, 3.213, promotions[j % 7][1], 0.861);
  }
  light(1.5, H1 + 2.471, 3.796, 6.65, 0xa3d9ff, 0.827);
  light(-4.5, H1 + 2.489, 2.766, 5.591, 0xffb2bd, 0.718);
}
function resort(t) {
  const q = capAt(t),
    r = autoAt(t),
    base = H2 + gapAt(t, 2);
  at(...q.p, q.yaw, () =>
    section(scene.roles[4], () =>
      scale(1.168, () => {
        rider(
          t + 0.926,
          2,
          0xe8ae91,
          elm,
          pearl,
          true,
          q.alarm,
          -0.19 - 0.164 * q.alarm + 0.21 * sin(3.717 * t),
          q.alarm,
        );
      }),
    ),
  );
  at(...r.p, r.yaw, () => section(scene.roles[5], () => scale(0.813, () => autopilot(t, r.alarm))));
  light(...V(q.p, [0, 1.818, 1.623]), 3.834, 0xffe4d6, 0.916);
  light(...V(r.p, [0, 0.142, 0.382]), 2.579, signal, 0.56 + 0.67 * q.alarm);
  light(8.079, base + 2.813, -1.827, 4.253, 0x3baaff, 0.745);
  section('摆渡列车', () => {
    const x = 4.715 - 10.733 * (0.5 + 0.5 * sin(t * 0.576));
    for (let j = -1; j <= 1; j++) {
      at(x + j * 1.123, base + 2.641, -4.086, 0, () => {
        cut(0, 0, 0, 1.113, 0.521, 0.504, pearl);
        cut(0, 0.076, 0, 1.127, 0.251, 0.528, hullBlue);
        for (let i = -1; i <= 1; i++) bevel(i * 0.326, 0.083, 0.245, 0.287, 0.156, 0.071, glowIce, 0.717);
        box(0, -0.16, 0.24, 0.954, 0.039, 0.038, signal, 0.646);
      });
    }
  });
  for (let j = 0; j < 6; j++) {
    let a = t * 0.262 + (j * TAU) / 6,
      x = -1.864 + cos(a) * 2.713,
      z = 0.101 + sin(a) * 1.389;
    at(x, base + 0.311 + 0.026 * cos(3.371 * t + j), z, -a, () => {
      let c = [signal, ivory, 0xffce37][j % 3];
      hoop(0, 0, 0, 0.291, c, 0.187, TIRE);
      if (j % 2 === 0) {
        ovoid(0, 0.029, 0, 0.392, 0.304, 0.412, 0x088ad2);
        ovoid(0, 0.191, 0, 0.283, 0.278, 0.27, apricot);
        ovoid(0, 0.267, 0, 0.297, 0.162, 0.284, coffee);
      }
    });
  }
  light(-1.893, base + 1.244, 0, 5.994, 0x27d9fd, 1.42);
  if (!buildingModel) {
    for (let i = 0; i < 107; i++) {
      let a = i * 2.36,
        r = sqrt(noise1(i + 641)),
        p = [-1.864 + r * cos(a) * 4.156, base + 0.294, 0.078 + r * sin(a) * 2.462];
      puff(p, 0.021 + 0.04 * noise1(i + 15), glowIce, 0.22 + 0.208 * cos(i + t * 3.717), 0);
    }
  }
}

function construct(t, c) {
  const q = flight(t),
    lift = liftY(t);
  for (let i = 0; i < 3; i++)
    if (show(i)) {
      section(['01 接驳机库', '02 乘客大道', '03 泳池和舰桥'][i], () =>
        at(0, gapAt(t, i), 0, 0, () => {
          section('舱段', bedModules[i]);
          if (i < 2)
            for (const [j, part] of endModules[i].entries()) {
              const titles = i ? ['悬浮椅充电间', '船首观景厅'] : ['引擎冷却回路', '货物分拣库'];
              section(titles[j], part);
            }
          if (outside(t))
            section('舷侧护板', () => {
              skinModules[i]();
              if (i < 2) portLeaves(t, i);
            });
        }),
      );
    }
  if (show(0)) {
    section('01 接驳机库/回收飞船', () => tender(t, q.d));
    section('01 接驳机库/交接机械臂', () => overhead(t, q));
    brush(t);
    const y = gapAt(t, 0);
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 3.977;
      light(x, 2.859 + y, 3.66, 4.374, 0x9abaff, 1.115);
      light(x, 2.664 + y, -1.451, 3.855, j % 2 ? 0x6beafe : 0xaca2ff, 0.754);
    }
    if (!buildingModel) ion(t);
    bounceBox(0, y - 0.12, 0, 20, 0.196, 8.5, deckTint);
    bounceBox(-2.45, y + 1.304, -3.235, 13, 2.571, 0.674, pearl);
  }
  if (show(1)) {
    section('02 乘客大道/磁悬浮交通', () => passengerTraffic(t));
    bounceBox(0, H1 - 0.12, 0, 20, 0.236, 8.5, hullLight);
    bounceBox(0, H1 + 1.662, -3.106, 17.214, 2.996, 0.772, 0x606be1, 0.367);
  }
  const transit = q.cabin > 0 && q.cabin < 1;
  if (show(0) || (transit && show(1)))
    section('外舷导轨', () => at(0, gapAt(t, 0), 0, 0, () => elevatorMast(-gapAt(t, 0))));
  if (show(q.deck) || (transit && (show(1) || show(0)))) {
    section('外舷升降机', () => at(liftX, lift, liftZ, 0, () => cage(t, q.cabin)));
    arrivals(t, q);
  }
  if (show(2)) {
    resort(t);
    bounceBox(0, H2 + gapAt(t, 2) - 0.12, 0, 20, 0.234, 8.5, hullLight);
  }
  if (!buildingModel) starfield(t, c);
}
function environment(t) {
  return {
    dir: [0.443, 0.713, 0.492],
    sun: 0xffe9d6,
    hemi: 0x9cbefa,
    under: 0x5e7abc,
    zenith: 0x10234e,
    horizon: 0x8567cc,
    haze: 0x1c225a,
    night: 1,
    sky: 0.529,
    key: 1.093,
    cloud: 0.016,
    beam: 0.0,
    fog: [0.00376, 28.117, 18, 84],
    exposure: 0.704,
    filter: [0.096, 0.221, 2.314, 0.578],
    grade: [1.017, 1.013, 1.025, 1.12],
  };
}
function observe(i, t) {
  const f = flight(t);
  if (i === 0) {
    // Follow the direction of travel. Move inward, keeping projected size,
    // while the carriage passes the port lift mast.
    const rail = phase(t, 17.425, 18.615, 19.496, 20.714);
    const a = lerp(11 + 11 * sin(t * 0.671), 62.775, rail),
      d = 2.582 - 0.388 * rail - 0.593 * phase(t, 19.452, 19.74, 20.167, 20.622);
    return view(V(f.w, [0, 0.61, 0.085]), a, 10.354, d, (2 * Math.atan2(2.582 * tan(20.5 * D), d)) / D);
  }
  if (i === 1) return view(V(f.e, [0, 0.679, 0.047]), -7, 7.14, 1.965, 51);
  if (i === 2) return view(V(helperAt(t).p, [0, 0.41, 0]), 14, 9, 1.637, 44);
  if (i === 3) {
    const m = maryAt(t),
      d = 3.522 - 0.793 * phase(t, 29.833, 30.951, 36.831, 38.438);
    return view(V(m.p, [0, 0.945, 0]), -52 + 30 * m.turn, 7.1, d, (2 * Math.atan2(3.522 * tan(22 * D), d)) / D);
  }
  if (i === 4) return view(V(capAt(t).p, [0, 1.223, 0]), -10.247, 7.3, 3.627, 45);
  return view(autoAt(t).p, 13.12, 2.66, 2.467, 41);
}
const profileAspect = 1.554;
function wideShot(c) {
  return { ...c, minAspect: profileAspect };
}
// Clearance points on the real hull stations. Include the underside of
// each engine, the tallest antenna and the moving tender. The winding of
// the rim and the vertical separation are shared with the mesh builder.
const hullStops = [[], [], []];
for (const [y] of [...levels, [deckSills[1]], [deckSills[2]]]) {
  const deck = y < H1 ? 0 : y < H2 ? 1 : 2;
  for (let side of LR)
    for (let end of LR)
      for (let i = 0; i <= 6; i++) {
        const p = rimPoint(y, side, end, i / 6, 0.16);
        hullStops[deck].push(p);
        if (y === H1 || y === H2) hullStops[deck - 1].push(p);
        if (deck < 2 && y >= deckSills[deck + 1]) hullStops[deck + 1].push(p);
      }
}
for (const [x, y, z, r] of nozzles)
  for (let j = 0; j < 10; j++) {
    const a = (TAU * j) / 10;
    hullStops[0].push([x - r * 1.4, y + r * 1.16 * cos(a), z + r * 1.16 * sin(a)]);
  }
for (const s of LR) {
  hullStops[0].push([liftX + s * 1.91, -0.32, liftZ + 1.13], [liftX + s * 1.91, H1 + 3.29, liftZ + 1.13]);
  hullStops[1].push([liftX + s * 1.91, H1 - 0.31, liftZ + 1.1], [liftX + s * 1.91, H1 + 3.29, liftZ + 1.1]);
  hullStops[2].push([11.83, H2 + 3.49, s * 3.49], [-11.63, H2 + 4.18, s * 3.26], [8.12, H2 + 4.54, s * 1.74]);
}
hullStops[2].push([-11.064, H2 + 5.462, 0]);
function fitOrbit(t, c) {
  const out = norm(sub(c.eye, c.target)),
    right = norm(cross(Y, out)),
    up = cross(out, right);
  const half = tan(c.fov * D * 0.5),
    lensX = 1 / (half * profileAspect * 0.949),
    lensY = 1 / (half * 0.904);
  let need = 0;
  function include(x, y, z) {
    x -= c.target[0];
    y -= c.target[1];
    z -= c.target[2];
    const k = x * out[0] + y * out[1] + z * out[2];
    const extentX = abs(x * right[0] + z * right[2]) * lensX;
    const extentY = abs(x * up[0] + y * up[1] + z * up[2]) * lensY;
    need = max(need, k + max(extentX, extentY));
  }
  for (let i = 0; i < 3; i++)
    if (show(i)) {
      const h = gapAt(t, i);
      for (const p of hullStops[i]) include(p[0], p[1] + h, p[2]);
    }
  if (show(0)) {
    const p = tenderAt(t).p;
    for (let end of LR) for (let edge of LR) include(p[0] + end * 3.48, p[1] - 1.82, p[2] + edge * 1.861);
  }
  const orbitRange = dist(c.eye, c.target);
  return { ...wideShot(c), eye: V(c.target, mul(out, max(need, orbitRange))), orbitRange };
}
function whole(t) {
  if (!tour && mode > 2)
    return fitOrbit(
      t,
      view([0, [1.555, H1 + 1.449, H2 + 1.81][mode - 3], 0], 14, mode === 5 ? 26 : 16.469, 26.596, 43),
    );
  const mag = spreadAt(t);
  return fitOrbit(t, view([0.32, 4.329, 0], 16.382 - 4.861 * mag, 10.071 + 5.716 * mag, 29.512 + 5.18 * mag, 44.024));
}
function lookout(i, t) {
  if (i === 1) return view(V(tenderAt(t).p, [0.048, 0.411, 0.077]), 12.59, 7.44, 9.731, 46);
  if (i === 2) return view(levelPoint(t, 0, [-2.782, 1.492, 2.293]), 7.157, 4.293, 10.914, 44);
  if (i === 3) return view([0.428, H1 + 1.256, 1.627], -13.21, 3.69, 9.581, 42.5);
  if (i === 4) return view(levelPoint(t, 2, [-0.003, H2 + 1.259, 0.51]), 21, 27.445, 13.795, 47);
  if (i === 5) return observe(0, t);
  return whole(t);
}
function linerFilm(t) {
  const f = flight(t),
    d = f.d,
    m = helperAt(t),
    a = maryAt(t),
    cap = capAt(t),
    auto = autoAt(t);
  const both = V(mix(f.w, f.e, 0.5), [0, 0.521, 0]);
  return sequence(t, [
    [
      0,
      '群星中的航线',
      (u) => wideShot(view([0.31, 3.532, 1.272], 29.26 - u * 14.12, 9 + u * 7, 33.846 - 3.167 * u, 43)),
    ],
    [4.362, '搭便车', (u) => view(both, 12.431 - 25.216 * u, 8.143 - 4.792 * u, 6.189 - 2.191 * u, 43.26)],
    [
      arrivalCut,
      '跟着飞船',
      (u) => view(V(d.p, [0, 0.476, -0.416]), 27.018 - 19.422 * u, 5.881 - u * 4.138, 10.49 - 1.613 * u, 44),
    ],
    [
      11.316,
      '接驳口',
      (u) => view(V(d.p, [0, -0.022, 0.574]), 4.286 - 16.696 * u, 6.814 - 3.284 * u, 7.471 - 1.376 * u, 42),
    ],
    [13.828, '交给机械臂', (u) => view(both, 22.454 - 18.2 * u, 4.315 - 3.415 * u, 4.83 + 1.847 * u, 41)],
    [
      16.145,
      '抵达机库',
      (u) => view(V(f.w, [0.515, 0.819, 0.022]), 31.24 - 16.416 * u, 6.11 + 2.59 * u, 4.297 + 0.751 * u, 42),
    ],
    [
      18.191,
      '发现外来污染物',
      (u) => view(V(m.p, [0.273, 0.402, 0]), 24.317 + 17.614 * u, 11.36 - 9.021 * u, 2.46 - 0.983 * u, 43),
    ],
    [
      20.58,
      '清除异物',
      (u) => view(V(m.p, [0.141, 0.393, 0.02]), 2.413 - 21.344 * u, 11.411 - 4.216 * u, 2.127 + 0.695 * u, 45),
    ],
    [21.987, '外舷升降机', (u) => view(both, 19.313 - 11.581 * u, 3.37 + u * 5.393, 5.873 - 0.417 * u, 42)],
    [
      25.331,
      '磁悬浮大道',
      (u) =>
        view(V(mix(a.p, f.w, 0.37), [0, 0.851, 0]), -41.325 + 11.752 * u, 6.351 + 3.051 * u, 5.576 + 2.257 * u, 48),
    ],
    [
      28.238,
      '你好，玛丽',
      (u) => view(V(a.p, [0, 0.942, 0.143]), -81.764 + 47.217 * u, 7.96 + 1.214 * u, 3.591 - 0.567 * u, 41),
    ],
    [30.496, '穿越人群', (u) => view(both, -37.327 + 39.686 * u, 2.581 + 7.614 * u, 4.013 + 1.712 * u, 45)],
    [
      32.233,
      '泳池甲板',
      (u) => view([-1.39, H2 + 1.171, 0.306], 37.335 - 61.862 * u, 22.742 + 11.026 * u, 12.523 - 1.815 * u, 47),
    ],
    [
      35.489,
      '船长与自动舵',
      (u) =>
        view(
          mix(V(cap.p, [0, 1.142, 0]), auto.p, 0.511),
          2.315 - 20.926 * u,
          2.31 + 2.631 * u,
          4.329 - 1.042 * u,
          43,
        ),
    ],
    [38.367, '接管航向', (u) => view(auto.p, 23.918 - 14.528 * u, 6.548 - 5.547 * u, 2.621 - 0.867 * u, 41)],
    [
      40.736,
      '星海邮轮',
      (u) =>
        wideShot(
          view(
            mix([3.24, H2 + 0.642, 0.388], [0.266, 4.41, 0], smooth(0, 0.556, u)),
            30.112 - 17.211 * u,
            22.212 - 4.331 * u,
            19.733 + 14.978 * smooth(0, 0.894, u),
            44,
          ),
        ),
    ],
  ]);
}
function openMode(i, instant = false) {
  mode = i;
  if (instant) spread = i === 2 ? 1 : 0;
}
function advanceLayer(dt) {
  const to = mode === 2 ? 1 : 0;
  if (abs(spread - to) < 0.0001) return false;
  const k = 1 - exp(-6.117 * max(0.004, dt));
  spread = lerp(spread, to, k);
  if (abs(spread - to) < 0.001) spread = to;
  return true;
}
return {
  make: setup,
  roles: ['瓦力', '伊娃', '清洁机器人 M-O', '乘客玛丽', '麦克雷船长', '自动舵 AUTO'],
  env: environment,
  frame: construct,
  overview: whole,
  fitOrbit,
  view: lookout,
  tour: linerFilm,
  track: observe,
  directive: true,
  space: true,
  shadow: [24, 21, 81],
  center: [0, 3.988, 1.241],
  flightSpeed: 6.703,
  near: 0.042,
  minPitch: -62,
  minDist: 0.488,
  maxDist: 91,
  lockEye: true,
  layers: { names, set: openMode, get: layerAt, step: advanceLayer, separation: spreadAt },
  reset() {
    openMode(1, true);
  },
  select(i) {
    if (i) openMode(1, true);
  },
  chase() {
    openMode(1, true);
  },
  detach(t) {
    if (tour) {
      mode = layerAt(t);
      spread = spreadAt(t);
    }
  },
  jump: [0, 5.3, 14.913, 25.591, 32.183],
  activate(t, p, type) {
    if (p) return '光脉冲';
    openMode(1, true);
    seek(8.433);
    if (type === 'overview') {
      free = transition = null;
      shot = 1;
    }
    return '接驳机库 · 进港';
  },
  tap: () => true,
  cut: () => true,
};
