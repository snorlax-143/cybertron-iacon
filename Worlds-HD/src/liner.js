// Axiom exterior. Stations are sections of one continuous hull; the same
// stations supply the outside, the rims at the cuts and the interior floors.
const hullLight = 0xd2e0f5,
  hullDark = 0x293a62,
  freighter = 0x849abb,
  bilge = 0x152039,
  navy = 0x0e1c37,
  warmWindow = 0xffd486,
  poolBlue = 0x36e7fc,
  pink = 0xff4988,
  azure = 0x4088ff,
  glowIce = 0x9cedff,
  neonMint = 0x62ffcc;
const H1 = 3.522,
  H2 = 7.182,
  bulkA = -9.876,
  bulkB = 9.72;
const deckSills = [-2.241, 3.095, 6.716];
const levels = [
  // lower height, semi-beam, length behind/ahead of the two tangent points
  [deckSills[0], 1.315, 0.722, 0.632],
  [-2.116, 2.626, 1.536, 1.176],
  [-1.873, 3.301, 1.998, 1.824],
  [-1.32, 4.042, 2.412, 2.207],
  [-0.674, 4.426, 2.722, 2.671],
  [-0.343, 4.548, 2.792, 3.064],
  [0, 4.612, 2.842, 3.36],
  [1.447, 4.672, 2.96, 3.827],
  [2.777, 4.741, 3.149, 4.192],
  [H1, 4.832, 3.443, 4.627],
  [4.527, 4.995, 3.776, 4.903],
  [5.989, 5.141, 4.043, 5.422],
  [6.432, 5.181, 4.096, 5.717],
  [6.871, 5.147, 4.058, 5.819],
  [7.035, 5.042, 3.92, 5.611],
  [H2, 4.796, 3.65, 5.311],
  [H2 + 0.19, 4.692, 3.48, 5.19],
  [H2 + 0.511, 4.281, 3.32, 4.899],
];
function profile(y) {
  let j = 1;
  while (j < levels.length - 1 && y > levels[j][0]) j++;
  let a = levels[j - 1],
    b = levels[j],
    k = between(a[0], y, b[0]);
  return mix(a.slice(1), b.slice(1), k);
}
function rimPoint(y, s, part, f, extra = 0) {
  const [w, a, b] = profile(y),
    u = (f * PI) / 2;
  if (part === -1) return [bulkA - (a + extra) * cos(u), y, s * (w + extra) * sin(u)];
  if (part === 1) return [bulkB + (b + extra) * sin(u), y, s * (w + extra) * cos(u)];
  return [lerp(bulkA, bulkB, f), y, s * (w + extra)];
}
function segments(s, fn, style = 'fixed', n = 22) {
  for (let part of [-1, 0, 1]) {
    if (style === 'fixed' && s === 1 && !part) continue;
    if (style === 'door' && (s === -1 || part)) continue;
    // Leave a real opening for the lift. The windows and plating stop at
    // exactly the same station, including on the flared upper promenade.
    if (style === 'door') {
      const edge =
        (x) =>
        (y, e = 0) => [x, y, profile(y)[0] + e];
      fn(edge(bulkA), edge(liftX - lockHalf), 0, 0);
      fn(edge(liftX + lockHalf), edge(bulkB), 0, 0.915);
      continue;
    }
    const m = part ? n : 1;
    for (let i = 0; i < m; i++)
      fn(
        (y, e = 0) => rimPoint(y, s, part, i / m, e),
        (y, e = 0) => rimPoint(y, s, part, (i + 1) / m, e),
        part,
        i / m,
      );
  }
}
function shellBand(y0, y1, c, e, section = 'fixed', offset = 0, k = 1) {
  for (let s of LR)
    segments(
      s,
      (a, b) => {
        let A = a(y0, offset),
          B = b(y0, offset),
          C = b(y1, offset),
          E = a(y1, offset);
        s === 1 ? panel(A, B, C, E, c, e, 0.31, 0.439, k) : panel(B, A, E, C, c, e, 0.31, 0.439, k);
      },
      section,
    );
}
function cap(y, c, normal = 1, extra = 0) {
  for (let s of LR)
    segments(
      s,
      (a, b, part) => {
        let p = a(y, extra),
          q = b(y, extra),
          r = [q[0], y, 0],
          v = [p[0], y, 0];
        if (normal * s > 0) panel(p, q, r, v, c, 0, 0.442, 0.37, 0);
        else panel(q, p, v, r, c, 0, 0.442, 0.37, 0);
      },
      'all',
    );
}
function banded(a, items, style = 'fixed') {
  for (let [b, c, e = 0, offset = 0, k] of items) {
    shellBand(a, b, c, e, style, offset, k);
    a = b;
  }
}
function windowRibbon(y, rows, h, style = 'fixed', seed = 0) {
  for (let k = 0; k < rows; k++) {
    const level = y + k * 0.171;
    for (let s of LR)
      segments(
        s,
        (a, b, part, f) => {
          let p = a(level, 0.017),
            q = b(level, 0.017),
            d = dist(p, q),
            n = ceil(d / 0.326);
          for (let j = 0; j < n; j++) {
            let v = noise1(seed + j * 6141 + floor(f * 2999) + s * 631 + k * 2137);
            if ((s === 1 && part === 0 && level < 2.98 && mix(p, q, (j + 0.5) / n)[0] < -2.56) || v < 0.076) continue;
            const w = d / n,
              pos = mix(p, q, (j + 0.5) / n),
              az = atan2(p[2] - q[2], q[0] - p[0]);
            at(...pos, az + (s < 0 ? PI : 0), () => {
              box(
                0,
                0,
                0,
                w * 0.681,
                h,
                0.032,
                v < 0.244 ? deepBlue : v > 0.774 ? warmWindow : glowIce,
                v < 0.244 ? 0.13 : 0.553 + v * 0.561,
              );
            });
          }
        },
        style,
        15,
      );
  }
}
function flank(k, style) {
  if (k === 0) {
    banded(
      0.001,
      [
        [0.511, hullDark],
        [0.867, bilge],
        [1.146, hullDark],
        [1.203, hullLight],
        [1.862, freighter],
        [2.927, hullLight],
        [3.095, pearl],
      ],
      style,
    );
    windowRibbon(0.624, 2, 0.071, style, 0);
    windowRibbon(2.674, 1, 0.134, style, 76);
  } else {
    banded(
      H1,
      [
        [3.932, hullLight],
        [4.007, navy],
        [4.643, navy],
        [4.711, chrome],
        [5.211, hullLight],
        [5.384, hullBlue],
        [5.469, bandBlue],
        [5.616, pearl],
        [6.219, bilge],
        [6.277, steel],
        [6.716, hullLight],
      ],
      style,
    );
    windowRibbon(4.114, 3, 0.093, style, 612);
    windowRibbon(5.762, 3, 0.094, style, 369);
  }
}
function sectionFloor(k) {
  if (!k) {
    cap(-2.241, iron, -1);
    banded(
      -2.241,
      [
        [-2.126, hullDark],
        [-1.876, navy],
        [-1.691, chrome],
        [-1.329, freighter],
        [-1.163, hullDark],
        [-0.852, hullBlue],
        [-0.803, azure, 0.733],
        [-0.654, hullLight],
        [-0.465, pearl],
        [-0.297, hullDark],
        [-0.186, navy],
        [-0.112, glowIce, 0.958],
        [0, chrome],
      ],
      'all',
    );
    cap(0, deckTint, 1);
    for (let j = -4; j <= 4; j++) {
      let x = j * 2.147;
      bevel(x, -2.27, 0, 2.096, 0.211, 2.135, iron);
      for (let s of LR) {
        bevel(x, -2.383, s * 0.771, 1.57, 0.031, 0.041, (j + 6) % 3 ? glowIce : warmWindow, 1);
        box(x, -0.374, s * 4.568, 1.992, 0.079, 0.041, navy);
      }
    }
    bevel(0, -2.41, 0, 12.9, 0.191, 0.883, bilge);
    for (let j = 0; j < 22; j++)
      box(j * 0.491 - 5.183, -2.51, 0, 0.316, 0.047, 0.691, j % 3 ? chrome : bandBlue, 0.182);
  } else if (k === 1) {
    cap(deckSills[1], hullDark, -1);
    banded(
      deckSills[1],
      [
        [3.186, chrome],
        [3.241, glowIce, 0.985],
        [3.407, hullBlue],
        [3.491, pearl],
        [H1, silver],
      ],
      'all',
    );
    cap(H1, freighter);
  } else {
    cap(deckSills[2], hullDark, -1);
    banded(
      deckSills[2],
      [
        [6.798, chrome],
        [6.851, glowIce, 1.078],
        [6.956, hullBlue],
        [7.048, pearl],
        [7.129, hullLight],
        [H2, silver],
      ],
      'all',
    );
    cap(H2, pearl);
  }
  if (k < 2) {
    flank(k, 'fixed');
    const lo = k ? H1 : 0,
      hi = k ? 6.716 : 3.095;
    for (let s of LR) {
      let x = s === 1 ? bulkB : bulkA;
      bevel(x, (lo + hi) * 0.5, -0.032, 0.154, hi - lo, 9.437, freighter, 0, 0.371, 0.391, 1);
      bevel(x + s * 0.008, (lo + hi) * 0.5, 4.658, 0.319, hi - lo, 0.361, pearl);
      box(x, (lo + hi) * 0.5, 4.841, 0.063, hi - lo - 0.325, 0.023, glowIce, 0.966);
    }
    // Raised quarter panels, windows, blister ports and a wrap-around stripe.
    for (let s of LR)
      for (let dir of LR) {
        const part = dir,
          angle = dir > 0 ? 0.583 : 0.383,
          y = k ? 5.037 : 1.89,
          p = rimPoint(y, s, part, angle, 0.084),
          q = rimPoint(y, s, part, angle + 0.001, 0.084);
        let yaw = atan2(p[2] - q[2], q[0] - p[0]) + (s < 0 ? PI : 0);
        at(...p, yaw, () => {
          if (k) {
            tilt(0, 0, 0, 0.205, () => {
              bevel(0, 0, 0.014, 2.601, 0.507, 0.098, pearl);
              type('AXIOM', 0, 0, 0.077, 0.37, navy, 0.011, false, 1.084, 1.112);
              for (let j = -2; j <= 2; j++) box(j * 0.446, 0.342, 0.086, 0.098, 0.047, 0.186, warmWindow, 1.338);
            });
          } else {
            puck(0, 0, 0, 0.619, 0.121, hullDark);
            puck(0, 0, 0.075, 0.533, 0.147, freighter);
            bezel(0, 0, 0.141, 0.519, navy);
            bezel(0, 0, 0.173, 0.456, cyan, 0.864, WIRE);
            bnl(0, 0, 0.192, 0.34, 0.308);
          }
        });
      }
  }
}
const lockHalf = 1.671;
function skinDoors(k) {
  if (k === 1) {
    flank(k, 'door');
    for (let j = 0; j < 10; j++) {
      let x = -8.98 + j * 1.979;
      if (abs(x - liftX) < lockHalf + 0.076) continue;
      for (let q of [3.767, 6.479]) box(x, q, profile(q)[0] + 0.018, 0.025, 0.364, 0.027, chrome);
      if (j % 3 === 0) bevel(x, 5.009, 5.115, 0.856, 0.344, 0.101, hullDark);
    }
    bnl(3.317, 5.03, 5.127, 0.495, 0.457);
  } else {
    // A separate hangar opening is always clear of the incoming tender.
    for (let [left, right] of [
      [-2.69, liftX - lockHalf],
      [liftX + lockHalf, bulkB],
    ]) {
      const x = (left + right) * 0.5,
        w = right - left,
        n = round(w / 0.364),
        m = ceil(w / 2.04);
      bevel(x, 1.541, 4.564, w, 3.1, 0.236, hullLight);
      bevel(x, 0.711, 4.689, w, 0.703, 0.118, hullDark);
      box(x, 0.741, 4.773, w, 0.201, 0.044, bilge);
      for (let j = 0; j < n; j++)
        box(left + ((0.5 + j) * w) / n, 0.747, 4.804, 0.238, 0.098, 0.027, j % 6 ? glowIce : warmWindow, 0.731);
      for (let j = 0; j < m; j++) {
        const cx = left + ((j + 0.5) * w) / m;
        bevel(cx, 2.126, 4.693, w / m - 0.046, 1.267, 0.193, pearl, 0, 0.441, 0.277, 1);
        for (let i = -2; i <= 2; i++) box(cx + 0.261 * i, 2.343, 4.814, 0.19, 0.139, 0.053, steel);
      }
    }
    bevel(-2.766, 1.45, 4.65, 0.331, 3.06, 0.269, chrome);
    box(-2.712, 1.498, 4.805, 0.098, 2.711, 0.043, cyan, 0.885);
    type('AXIOM', 1.047, 1.727, 4.821, 0.391, hullBlue, 0.124);
  }
  const y = k ? H1 : 0,
    h = k ? 3.194 : 3.095,
    z = k ? 4.901 : 4.565;
  for (let s of LR) {
    const x = liftX + s * (lockHalf + 0.037);
    bevel(x, y + h * 0.5, z, 0.167, h, 0.417, navy);
    box(x, y + h * 0.5, z + 0.216, 0.046, h * 0.91, 0.033, glowIce, 0.861);
    bevel(x, y + h - 0.264, z + 0.241, 0.158, 0.396, 0.143, chrome);
    if (k) bevel(x, y + 2.087, z + 0.15, 0.132, 1.696, 0.304, chrome);
  }
  bevel(liftX, y + h - 0.077, z, 3.476, 0.161, 0.513, steel);
  bevel(liftX, y + h - 0.073, z + 0.261, 2.924, 0.063, 0.051, glowIce, 0.754);
}
function portOpen(t, deck) {
  return deck ? phase(t, 24.495, 25.355, 26.978, 27.771) : phase(t, 18.441, 19.233, 22.868, 23.843);
}
function portLeaves(t, deck) {
  const y = deck ? H1 : 0,
    z = deck ? 4.831 : 4.432,
    open = portOpen(t, deck),
    h = deck ? 3.034 : 2.943;
  const step = lockHalf / 3;
  // Shallow telescoping leaves nest behind the two jambs while the lift
  // docks. All six sections are real geometry with a visible inside face.
  for (let s of LR)
    for (let j = 0; j < 3; j++) {
      const x = liftX + s * step * (j + 0.5 + (3 - j) * open);
      at(x, y, z - j * 0.084, 0, () => {
        bevel(0, h * 0.502, 0, step + 0.004, h - 0.021, 0.071, j === 1 ? hullLight : freighter, 0, 0.351, 0.366, 1);
        bevel(0, 1.925, 0.035, step - 0.077, 0.55, 0.035, navy);
        box(0, 1.94, 0.058, step - 0.105, 0.362, 0.015, deck ? glowIce : azure, 0.537 + 0.22 * open);
        box(0, 0.653, 0.04, step - 0.024, 0.151, 0.019, hullBlue);
        if (j === 0) {
          box(-s * 0.235, 1.231, 0.061, 0.041, 1.968, 0.023, open > 0.03 ? neonMint : warmWindow, 0.997);
          bevel(s * 0.035, 0.956, 0.06, 0.116, 0.294, 0.042, iron);
        }
        for (let p of [-1, 1]) box(0, 0.266 + 0.089 * p, 0.043, 0.335, 0.029, 0.02, navy);
      });
    }
}

// Port and starboard engines have a bell, stator and three live rings.
const thrusterShape = spindle(
  [
    [-1.24, 0.012, 0.012],
    [-1.15, 0.933, 0.912],
    [-0.772, 1.048, 1.046],
    [-0.267, 1.129, 1.134],
    [0.596, 1.072, 1.08],
    [1.103, 0.958, 0.966],
    [1.161, 0.001, 0.001],
  ],
  36,
  20,
);
const nozzles = [
  [-13.953, 0.794, 3.389, 1.085],
  [-13.953, 0.794, -3.389, 1.085],
  [-14.034, -0.686, 1.106, 0.941],
  [-14.034, -0.686, -1.106, 0.941],
];
function engineBell() {
  tilt(0, 0, 0, PI / 2, () => {
    solid(thrusterShape, hullLight, 0.043, 0.331, 0.444);
    for (let [z, r, h, c] of [
      [-0.457, 1.144, 0.144, steel],
      [0.373, 1.114, 0.279, hullBlue],
      [0.614, 1.105, 0.093, chrome],
      [0.881, 1.056, 0.144, navy],
      [1.031, 1.011, 0.138, freighter],
    ])
      drum(0, z, 0, r, h, c, 0, DISC);
    around(16, () => {
      bevel(0, 0.038, 1.118, 0.266, 0.32, 0.062, hullDark);
      box(0, 0.036, 1.153, 0.144, 0.226, 0.018, steel);
    });
  });
  puck(0, 0, 1.163, 0.914, 0.223, navy);
  bezel(0, 0, 1.217, 0.919, chrome);
  bezel(0, 0, 1.328, 0.882, hullDark);
  for (let i = 0; i < 3; i++)
    bezel(0, 0, 1.298 + i * 0.02, 0.721 - 0.168 * i, i === 1 ? 0x606ffd : cyan, 1.02 + i * 0.36);
  puck(0, 0, 1.267, 0.363, 0.167, 0x77d4ff, 1.798);
  spoke(24, (i) => {
    box(0, 0.814, 1.31, 0.084, 0.136, 0.085, iron);
    if (i % 3 === 0) box(0, 0.799, 1.365, 0.064, 0.076, 0.044, 0xbcedff, 0.972);
  });
}
function reactors() {
  for (let [x, y, z, r] of nozzles) at(x, y, z, -PI / 2, () => scale(r, engineBell));
  // Underslung pylons stay beneath the pump room until they clear the shell.
  for (let s of LR)
    at(-12.951, 0, s * 3.181, -PI / 2, () => {
      hull(
        [
          [-3.233, -0.693, 0.219, 0.158],
          [-1.443, -0.722, 0.721, 0.415],
          [-0.633, -0.523, 0.756, 0.423],
          [-0.312, 0.05, 0.897, 0.816],
          [0.137, 0.516, 0.93, 1.207],
          [0.461, 0.613, 0.811, 0.896],
        ],
        hullLight,
      );
      hull(
        [
          [-2.898, -0.812, 0.171, 0.136],
          [-1.375, -0.784, 0.759, 0.355],
          [-0.636, -0.526, 0.788, 0.32],
          [-0.273, -0.144, 0.917, 0.384],
        ],
        hullBlue,
      );
      bar([0.673 * s, -0.536, -1.773], [0.736 * s, -0.121, -0.396], 0.074, glowIce, 0.767);
      at(-2.067 * s, -0.696, -0.294, 0, () => {
        puck(0, 0, 0, 0.699, 1.684, steel);
        bezel(0, 0, 0.158, 0.716, hullBlue);
      });
    });
}
function ion(t) {
  for (let i = 0; i < nozzles.length; i++) {
    const [x, y, z, r] = nozzles[i];
    at(x, y, z, -PI / 2, () => {
      const k = 0.776 + 0.147 * cos(t * 6.75 + i),
        L = 4.29 * r;
      splat([0, 0, r * 1.417], [0.642 * r, 0.645 * r, 0.369], 0x478aff, k * 0.757, 1.116);
      splat([0, 0, r * 1.614], [0.49 * r, 0.493 * r, 0.761], 0x93ebff, k * 0.494, 1.029);
      wisp([0, 0, r * 1.441], [0, 0, L + r], 0.412 * r, 0x6852ff, 0.537 * k, 1.143);
      wisp([0, 0, r * 2.16], [0, 0, 1.518 * L], 0.2 * r, 0x3ab5ff, 0.614 * k, 1.194);
      for (let j = 0; j < (lowQuality() ? 39 : 91); j++) {
        let f = mod(t * 0.924 + noise1(517 + j), 1),
          a = 1.113 * j + f * 3.122,
          R = (0.16 + 0.514 * noise1(867 + j)) * (1 - 0.674 * f),
          p = [R * cos(a), R * sin(a), r * 1.41 + L * f * 1.52];
        splat(p, [0.034, 0.039, 0.276], j % 3 === 0 ? 0x6739ef : laserBlue, (1 - f) * 0.219 * k, 0.99);
      }
    });
  }
}
function signTower() {
  // Vent funnels and the two high masts of the cruise ship.
  for (let s of LR) {
    at(-9.174, 0, 1.956 * s, 0, () =>
      roll(0, 0, 0, 0.174, () => {
        for (let [y, h, w, c] of [
          [1.337, 2.736, 1.028, enamel],
          [2.887, 0.384, 1.092, signal],
          [3.221, 0.331, 1.032, hullBlue],
          [3.53, 0.312, 1.004, pearl],
          [3.711, 0.131, 0.938, navy],
        ])
          obj(DISC, 0, y, 0, w * 3.384, h, w * 2.323, c, 0.057, 0.36, 0.37, 1);
        for (let g of LR) at(0, 2.015, g * 1.224, g === 1 ? 0 : PI, () => bnl(0, 0, 0, 0.625, 0.274));
        for (let j = 0; j < 8; j++) box(-0.78 + j * 0.222, 3.778, 0, 0.054, 0.055, 1.519, steel);
        box(0, 0.849, 0, 3.344, 0.207, 2.363, hullDark);
        for (let k = -3; k <= 3; k++) bevel(0.242 * k, 1.111, 0, 0.124, 0.047, 2.367, azure, 0.603);
      }),
    );
  }
  at(-11.064, 0, 0, 0, () => {
    drum(0, 1.164, 0, 0.411, 2.358, chrome);
    drum(0, 3.679, 0, 0.087, 3.28, pearl);
    for (let j = 0; j < 3; j++) {
      drum(0, 2.713 + j * 0.463, 0, 0.348 - j * 0.061, 0.111, navy);
      drum(0, 2.757 + j * 0.463, 0, 0.286 - j * 0.061, 0.131, glowIce, 0.861);
    }
    ovoid(0, 5.308, 0, 0.171, 0.211, 0.171, 0xff2446, 1.6);
  });
  // Art-deco side lettering on the arch over the rear decks.
  at(-7.051, 0.216, 0, 0, () => {
    for (let s of LR) {
      bar([0.163, 0, s * 3.918], [-0.357, 3.229, s * 2.086], 0.224, pearl, 0, 0.204, BEVEL);
      bar([0.163, 0, s * 3.672], [-0.357, 3.229, s * 1.964], 0.109, azure, 0.63);
    }
    bevel(-0.314, 3.279, 0, 0.67, 0.259, 4.781, hullLight);
    bevel(-0.314, 3.151, 0, 0.517, 0.069, 4.062, glowIce, 0.753);
  });
}
function starfield(t, c) {
  const time = t * 0.241;
  for (let i = 0; i < (lowQuality() ? 489 : 1249); i++) {
    const q = noise1(1257 + i),
      a = TAU * noise1(i + 47),
      k = 0.34 + 0.53 * noise1(i * 198),
      d = 16.331 + 55.28 * noise1(i + 503),
      p = [mod(202 * noise1(3291 + i) - time * k, 82) - 41, 2.369 + d * (0.67 * cos(a) + 0.27), sin(a) > 0 ? d : -d],
      cold = i % 3 ? 0x85aaff : 0xffddbf;
    puff(p, 0.012 + 0.079 * q ** 6, cold, (0.186 + 0.55 * k) * (0.799 + 0.2 * sin(i + t)), 0, 1.01);
    if (i % 32 === 0) splat(p, [0.083, 0.035, 0.072], cold, 0.209, 0.993);
  }
}

// The voids on either end of the curved shell remain visible in an exploded
// view. Use the actual cross section to place conduits and floor inlays.
// Local X points out of the ship, so both ends use the same clearances.
function endCompartment(k, s) {
  const bow = s > 0;
  const y = k ? H1 : 0,
    [beam, rear, front] = profile(y);
  const length = bow ? front : rear,
    tint = k ? 0x4fbfee : 0x53f1d5;
  at(bow ? bulkB : bulkA, y, 0, bow ? 0 : PI, () => {
    const curve = (q, r, y) => [cos(q) * length * r, y, sin(q) * beam * r];
    for (let j = 0; j < 26; j++) {
      const a = PI * (j / 26 - 0.5),
        b = a + PI / 26;
      const inlay = (r, c, raise, e = 0) => bar(curve(a, r, raise), curve(b, r, raise), 0.046, c, e, 0.032);
      inlay(0.963, steel, 0.057);
      inlay(0.908, j % 5 ? tint : pearl, 0.064, 0.627);
      if (j % 2) inlay(0.827, freighter, 0.04);
      if (j % 3 === 0) bar(curve(a, 0.916, 0.087), curve(a, 0.963, 0.087), 0.073, chrome, 0, 0.065);
    }
    for (let side of LR) {
      const z = side * 3.831;
      at(0.115, 0, z, PI / 2, () => {
        bevel(0, 1.332, 0, 0.775, 2.647, 0.109, hullDark);
        for (let i = 0; i < 9; i++) {
          box(0, 0.411 + 0.095 * i, 0.081, 0.593, 0.044, 0.079, steel);
          box((i - 4) * 0.068, 2.32, 0.069, 0.031, 0.106, 0.035, i % 3 ? tint : warmWindow, 0.79);
        }
        bnl(0, 1.853, 0.084, 0.272, 0.176);
      });
    }
    at(0.127, 0, 0, PI / 2, () => hatch(0, 0, 0.031, 1.653, 2.528, k ? '02' : '01', k));
    if (!k && !bow) coolantPlant();
    else if (!k) cargoStack();
    else if (!bow) chargeAlcove();
    else vistaLounge();
  });
}
function coolantPlant() {
  // A pump and its concentric service walk, with four return lines.
  at(1.672, 0, 0, 0, () => {
    drum(0, 0.165, 0, 0.934, 0.319, hullDark, 0, ROUND);
    drum(0, 0.432, 0, 0.872, 0.221, chrome, 0, ROUND);
    drum(0, 1.189, 0, 0.749, 1.412, bilge, 0, ROUND);
    drum(0, 1.32, 0, 0.623, 1.431, azure, 0.271, ROUND);
    for (let j = 0; j < 8; j++) {
      const y = 0.663 + j * 0.163;
      drum(0, y, 0, 0.761, 0.057, j % 2 ? cyan : azure, 0.717, ROUND);
    }
    around(10, () => {
      bevel(0, 1.28, 0.769, 0.132, 1.678, 0.104, steel);
      box(0, 1.312, 0.834, 0.062, 0.724, 0.016, pearl);
    });
    drum(0, 1.968, 0, 0.821, 0.167, freighter, 0, ROUND);
    drum(0, 2.101, 0, 0.699, 0.152, navy, 0, ROUND);
    hoop(0, 2.192, 0, 0.573, glowIce, 0.82, WIRE);
    around(12, () => at(0, 2.19, 0.344, 0.411, () => bevel(0, 0.012, 0, 0.061, 0.065, 0.317, steel)));
    drum(0, 2.231, 0, 0.156, 0.127, chrome);
  });
  for (let side of LR) {
    for (let i = 0; i < 2; i++) {
      const z = side * (1.846 + i * 1.028),
        x = 1.058 - i * 0.227;
      drum(x, 1.082, z, 0.386, 2.079, i ? freighter : hullBlue, 0, ROUND);
      for (let h of [0.184, 0.619, 1.792, 2.085]) drum(x, h, z, 0.409, 0.097, steel);
      drum(x, 2.166, z, 0.278, 0.122, chrome);
      sweep(
        [
          [x, 2.16, z],
          [x, 2.46 + 0.204 * i, z],
          [x + 0.27, 2.566 + 0.204 * i, z * 0.88],
          [1.641 + 0.185 * i, 2.527 + 0.214 * i, 1.121 * side],
          [1.708 + 0.133 * i, 2.074, side * 0.534],
        ],
        0.073,
        i ? chrome : hullBlue,
        0,
        8,
        5,
      );
      pipe([x + 0.416, 0.414, z], [x + 0.416, 1.628, z], 0.023, i ? glowIce : neonMint, 0.67);
    }
  }
}
function cargoStack() {
  for (let s of LR) {
    for (let j = 0; j < 3; j++) {
      const z = s * (1.031 + j * 0.978),
        h = j ? 2 : 3;
      bevel(1.255, 0.157, z, 1.806, 0.256, 0.911, hullDark);
      for (let n = 0; n < h; n++)
        at(1.196, 0.659 + n * 0.755, z, 0, () => {
          const col = [pearl, 0xe48739, freighter][(4 + j + n + s) % 3];
          cut(0, 0, 0, 1.481, 0.714, 0.836, col, 0, 0.433, 0.278, 1);
          for (let a of LR) {
            bevel(0.46 * a, 0, 0, 0.146, 0.729, 0.858, iron);
            box(0.463 * a, 0.37, 0, 0.053, 0.023, 0.51, chrome);
          }
          box(0, 0.367, 0, 0.631, 0.022, 0.379, navy);
          for (let a = 0; a < 5; a++)
            box(0.153 - a * 0.079, 0.386, 0, 0.051, 0.022, 0.231, a === 1 ? warmWindow : pearl, 0.154);
          box(0.744, 0, 0, 0.036, 0.149, 0.401, bilge);
          box(0.768, 0.015, 0, 0.015, 0.061, 0.284, glowIce, 0.642);
        });
    }
  }
  for (let s of LR) {
    bevel(2.184, 0.142, s * 0.451, 1.861, 0.225, 0.083, chrome);
    for (let j = 0; j < 7; j++)
      box(2.179, 0.031, s * (0.685 + 0.178 * j), 0.122, 0.039, 0.094, j % 2 ? azure : cyan, 0.538);
  }
  for (let j = 0; j < 13; j++)
    pipe([1.329 + j * 0.135, 0.143, -0.442], [1.329 + j * 0.135, 0.143, 0.442], 0.057, j % 3 ? steel : chrome);
  bevel(2.634, 0.396, 0, 0.678, 0.391, 0.763, steel);
  bevel(2.634, 0.616, 0, 0.512, 0.063, 0.605, pearl);
  box(2.634, 0.657, 0, 0.136, 0.034, 0.596, signal);
}
function chargeAlcove() {
  for (let side of LR) {
    for (let j = 0; j < 2; j++) {
      const x = j ? 0.988 : 1.614,
        z = side * (1.4 + j * 1.5);
      at(x, 0, z, -PI / 2 - 0.358 * side, () => {
        cut(0, 0.087, 0, 1.394, 0.143, 1.454, steel);
        for (let p of LR) box(0.572 * p, 0.163, 0, 0.054, 0.021, 1.155, neonMint, 0.921);
        at(0, 0.209, 0, 0, () => scale(0.748, () => seat(azure, false, false)));
        beepPost();
      });
    }
  }
  function beepPost() {
    bevel(0, 0.799, -0.736, 0.392, 1.502, 0.213, pearl);
    box(0, 1.286, -0.617, 0.248, 0.258, 0.029, navy);
    for (let i = 0; i < 3; i++) box(0.06 * i - 0.06, 1.28, -0.588, 0.045, 0.149, 0.029, neonMint, 0.823);
  }
}
function vistaLounge() {
  // Window-side banquette, tabletop and drinks dispenser.
  for (let j = -5; j <= 5; j++) {
    const a = j * 0.213,
      x = cos(a) * 3.787,
      z = sin(a) * 3.945;
    at(x, 0, z, -a, () => {
      bevel(0, 0.201, 0, 0.95, 0.373, 0.846, pearl);
      box(-0.478, 0.131, 0, 0.042, 0.065, 0.772, glowIce, 0.777);
      cut(0, 0.455, 0, 0.836, 0.161, 0.801, j % 3 ? 0x2089b5 : 0x2aa3cc);
      cut(0.371, 0.776, 0, 0.184, 0.745, 0.872, 0x235683);
      box(0.336, 1.161, 0, 0.198, 0.049, 0.833, chrome);
    });
  }
  at(2.181, 0, 0, 0, () => {
    drum(0, 0.127, 0, 0.561, 0.196, navy, 0, ROUND);
    drum(0, 0.449, 0, 0.194, 0.611, steel);
    drum(0, 0.771, 0, 0.907, 0.106, pearl, 0, ROUND);
    hoop(0, 0.815, 0, 0.859, cyan, 0.65, WIRE);
    for (let [x, z, c] of [
      [0.236, 0.466, signal],
      [-0.359, -0.119, azure],
      [0.328, -0.26, pink],
    ])
      at(x, 0.933, z, x, () => drink(c));
  });
  for (let s of LR)
    at(0.669, 0, s * 2.173, PI / 2, () => {
      bevel(0, 0.964, 0, 1.251, 1.916, 0.747, hullBlue);
      bevel(0, 1.137, 0.402, 1.109, 1.387, 0.091, enamel);
      bevel(0, 1.487, 0.46, 0.914, 0.509, 0.035, navy);
      bnl(0, 1.496, 0.49, 0.226, 0.649);
      box(0, 0.749, 0.46, 0.894, 0.451, 0.055, bilge);
      for (let j = -1; j <= 1; j++) drum(j * 0.264, 0.962, 0.542, 0.056, 0.176, j ? azure : signal, 0.356);
    });
}
