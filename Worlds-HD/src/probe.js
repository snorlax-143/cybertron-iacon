// The probe carrier is built in launch coordinates, with a three-point
// undercarriage. The Axiom ferry rolls this exact assembly onto its side.
const hullWhite = 0xe8f1f3,
  hullBlue = 0x274285,
  bandBlue = 0x438bd4;
const overShell = spindle(
    [
      [2.32, 0.8, 0.79],
      [2.65, 1.066, 1.05],
      [3.3, 1.36, 1.32],
      [4.3, 1.462, 1.426],
      [5.694, 1.422, 1.4],
      [6.51, 1.321, 1.32],
      [7.384, 1.067, 1.055],
      [7.979, 0.687, 0.702],
      [8.242, 0.309, 0.315],
      [8.284, 0.002, 0.002],
    ],
    52,
    36,
  ),
  footPod = spindle(
    [
      [0.215, 0.422, 0.421],
      [0.34, 0.531, 0.533],
      [0.644, 0.572, 0.598],
      [1.141, 0.533, 0.563],
      [1.824, 0.49, 0.544],
      [2.417, 0.421, 0.501],
      [2.997, 0.288, 0.372],
      [3.449, 0.022, 0.023],
    ],
    28,
    24,
  ),
  podCowl = spindle(
    [
      [1.702, 0.003, 0.003],
      [1.703, 0.667, 0.667],
      [1.853, 0.768, 0.768],
      [2.471, 0.899, 0.899],
      [2.701, 1.054, 1.054],
    ],
    36,
    12,
  );
let carrier;
function chassis() {
  solid(overShell, hullWhite, 0.02, 0.334, 0.318);
  solid(podCowl, hullBlue, 0, 0.432, 0.401);
  for (let i = 0; i < 5; i++) drum(0, 1.711 - 0.055 * i, 0, 0.641 - 0.054 * i, 0.06, i % 2 ? iron : chrome, 0, DISC);
  for (let [y, r, h, col] of [
    [3.4, 1.392, 0.102, bandBlue],
    [3.59, 1.417, 0.17, hullBlue],
    [6.26, 1.385, 0.059, chrome],
    [6.38, 1.355, 0.035, iron],
    [7.19, 1.168, 0.056, bandBlue],
  ]) {
    obj(DISC, 0, y, 0, r * 2, h, r * 1.972, col);
  }
  around(10, (i) => {
    const c = i % 2 === 0;
    tilt(0, 6.73, 1.283, -0.227, () => {
      cut(0, 0, 0, 0.581, 0.493, 0.101, pearl, 0, 0.31, 0.391, 1);
      for (let j = -2; j < 3; j++) box(0.103 * j, 0, 0.058, 0.066, 0.274, 0.023, c ? iron : steel);
      if (c) bevel(0, -0.171, 0.059, 0.435, 0.025, 0.031, cyan, 0.934);
    });
    tilt(0, 4.77, 1.44, 0, () => {
      if (i !== 0) {
        bevel(0, 0, 0, 0.777, 1.887, 0.128, pearl, 0, 0.369, 0.313, 1);
        bevel(0, 0.144, 0.066, 0.646, 1.146, 0.029, hullWhite);
        for (let k = 0; k < 3; k++) bevel(0, -0.612 - 0.086 * k, 0.079, 0.397, 0.047, 0.037, k ? steel : monitor);
        if (i === 5) bnl(0, 0.08, 0.101, 0.282, 0.318);
        for (let s of LR) {
          box(0.357 * s, -0.11, 0.084, 0.024, 1.263, 0.027, chrome);
          for (let j of LR) puck(0.342 * s, 0.837 * j, 0.068, 0.031, 0.037, iron, 0, 0.3, 0.56, HEX);
        }
      }
    });
  });
  for (let i of [-1, 1])
    at(0, 7.342, 0, i > 0 ? 0 : PI, () =>
      tilt(0, 0, 1.093, -0.46, () => {
        puck(0, 0, -0.03, 0.356, 0.103, pearl);
        bnl(0, 0, 0.038, 0.301, 0.33);
      }),
    );
  for (let s of LR) {
    bevel(s * 0.583, 4.428, 1.517, 0.116, 2.883, 0.234, chrome);
    box(s * 0.583, 4.428, 1.631, 0.042, 2.827, 0.031, ink);
    for (let j = 0; j < 8; j++)
      box(s * 0.587, 3.198 + j * 0.33, 1.657, 0.072, 0.142, 0.028, j === 5 ? orange : hullWhite, j === 5 ? 0.61 : 0);
  }
  bevel(0, 4.426, 1.431, 1.142, 2.93, 0.179, iron);
  bevel(0, 4.424, 1.518, 1.024, 2.728, 0.042, monitor);
  for (let j = 0; j < 5; j++) box(0, 3.522 + j * 0.395, 1.551, 0.792, 0.032, 0.018, bandBlue, 0.433);
  type('PROBE  01', 0, 5.725, 1.556, 0.11, white, 0.551);
  for (let s of LR) {
    at(0, 0, 0, s * PI * 0.507, () => {
      bnl(0, 4.733, 1.531, 0.387, 0.041);
      type('AXIOM', 0, 4.111, 1.532, 0.175, hullBlue, 0);
    });
  }
}
const nacelles = Array.from({ length: 3 }, (_, i) => PI + (i * TAU) / 3);
function thruster(t, power, index, flying) {
  const blaze = flying ? 0x49bdff : 0xffbf5e,
    c = flying ? 0xbce5ff : 0xffefd3;
  drum(0, 0.141, 0, 0.441, 0.197, iron, 0, DISC);
  drum(0, 0.036, 0, 0.394, 0.06, monitor);
  drum(0, 0.011, 0, 0.291, 0.04, c, power * 1.91);
  hoop(0, 0.031, 0, 0.333, blaze, 0.29 + 1.03 * power);
  if (power < 0.014) return;
  const length = 1.05 + power * 4.33;
  splat([0, -0.26, 0], [0.24, 0.59, 0.24], c, power * 0.438, 1.189);
  wisp([0, 0, 0], [0, -length * 0.91, 0], 0.216, blaze, power * 0.438, 1.195);
  for (let j = 0; j < (lowQuality() ? 32 : 69); j++) {
    let f = mod(t * 1.667 + noise1(101 + j * 470), 1),
      a = t + 0.461 * j + index,
      r = (0.053 + f * (flying ? 0.186 : 0.551)) * noise1(11 + j * 691),
      p = [cos(a) * r, -0.022 - f * length, sin(a) * r];
    splat(p, [0.056, 0.126 + 0.19 * f, 0.056], j % 4 ? blaze : c, (1 - f) * power * 0.286, 1.09);
    puff(p, 0.02 + 0.046 * (1 - f), c, (1 - f) * power * 0.466, 0);
  }
}
function recovery(t, deploy, power, gate, flying = false) {
  carrier();
  for (let i = 0; i < 3; i++)
    at(0, 0, 0, nacelles[i], () => {
      let z = 1.295 + 0.786 * deploy;
      for (let s of LR) {
        pipe([s * 0.25, 2.212, 0.571], [s * 0.25, 1.611, z], 0.137, iron, 0, ROUND);
        pipe([s * 0.25, 1.785, 0.654], [s * 0.25, 1.377, z], 0.077, silver);
        bar([s * 0.19, 2.124, 0.448], [s * 0.19, 1.562, z], 0.202, chrome, 0, 0.271, CUT);
      }
      tilt(0, 0, z, -0.086 * deploy, () => {
        solid(footPod, hullWhite, 0.035, 0.291, 0.347);
        for (let [y, r, clr, h] of [
          [0.449, 0.568, ink, 0.105],
          [0.674, 0.596, bandBlue, 0.082],
          [0.819, 0.589, hullBlue, 0.156],
          [2.183, 0.513, chrome, 0.056],
        ])
          obj(DISC, 0, y, 0, r * 1.928, h, r * 2.025, clr);
        bevel(0, 1.589, 0.539, 0.32, 0.76, 0.061, hullBlue);
        bevel(0, 1.615, 0.568, 0.153, 0.507, 0.02, laserBlue, 0.751);
        around(6, () => {
          bevel(0, 1.096, 0.53, 0.312, 0.102, 0.059, chrome);
        });
        thruster(t, power, i, flying);
      });
    });
  for (let s of LR) {
    // The shell slides around the capsule. The two locking rails stay put.
    at(0, 0, 0, s * gate * 0.943, () => {
      at(s * 0.326, 4.466, 1.619, 0, () => {
        bevel(0, 0, 0, 0.648, 2.776, 0.283, pearl);
        bevel(0, 0.073, 0.153, 0.551, 2.173, 0.073, hullWhite);
        box(-0.269 * s, 0.012, 0.164, 0.034, 2.341, 0.012, iron);
        for (let j = 0; j < 6; j++) box(0, -0.947 + 0.091 * j, 0.193, 0.341, 0.041, 0.032, steel);
        box(0, 0.851, 0.203, 0.402, 0.075, 0.028, bandBlue, 0.69);
        if (s === 1) type('01', 0, 0.214, 0.203, 0.261, hullBlue, 0.066);
      });
    });
  }
  bounceOrb(0, 5, 0, 1.44, 2.924, 1.406, hullWhite);
}
function grabber(p, grip, elbow = 1.578) {
  // A jointed yoke, able to reach the surface without stretching the fingers.
  const base = [0, 4.36, 1.566],
    a = V(p, [0, 0.786, -0.437]),
    b = mix(a, base, 0.53);
  b[2] = max(b[2], elbow);
  for (let s of LR) {
    const v = [0.183 * s, 0, 0];
    pipe(V(base, v), V(b, v), 0.067, chrome, 0, ROUND);
    pipe(mix(V(base, v), V(b, v), 0.383), V(b, v), 0.088, oil, 0, ROUND);
    bar(V(a, v), V(b, v), 0.084, steel, 0, 0.108, CUT);
  }
  for (let j of [base, b, a]) {
    pipe(V(j, [-0.316, 0, 0]), V(j, [0.316, 0, 0]), 0.105, iron, 0, ROUND);
    for (let s of LR) pipe(V(j, [0.311 * s, 0, 0]), V(j, [0.344 * s, 0, 0]), 0.074, silver);
  }
  for (let s of LR)
    at(...V(a, [s * 0.15, 0, 0]), s * grip * 0.852, () => {
      bar([0, 0, 0], [0.457 * s, 0, 0.231], 0.107, pearl, 0, 0.153, BEVEL);
      bevel(s * 0.458, 0, 0.515, 0.107, 0.137, 0.619, chrome);
      bevel(s * 0.421, 0, 0.782, 0.106, 0.162, 0.079, iron);
      box(s * 0.516, 0, 0.55, 0.018, 0.041, 0.439, cyan, 1);
    });
}
