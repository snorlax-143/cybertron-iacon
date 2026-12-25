// Dry volcanic basin. The two banks are bounded meshes, with a fissure running between them.
const lime = 0x9bf22b,
  chart = 0xb4ff4e,
  olive = 0x54892d,
  leaf = 0x7fb631,
  violet = 0x54218b,
  purple = 0x331865,
  vio = 0x8651ce,
  smoke = 0x273348,
  slate = 0x445375,
  tin = 0x9cabc1,
  snow = 0xdce5eb,
  amber = 0xf8b936,
  yellow = 0xffd762,
  chili = 0xc72a32,
  coal1 = 0x121827,
  sky = 0x37b5ff,
  laser = 0xff2668;
let headD, torsoD;

const cliffEdge = (z) => 0.54 + 0.348 * sin(z * 0.8) + 0.084 * sin(z * 5.9);
function sand() {
  const basalt = [0x6e3c38, 0x70403a, 0x5d3740, 0x975543],
    sandstone = [0xb55d3f, 0xd8814c, 0xb76c46, 0xd97840];
  const peaks = [0x705269, 0x986663, 0x84524b, 0x9f6449];
  drum(0, -2.03, 0, 21.98, 0.53, 0xff501d, 1, DISC, 0.4, 0.05, 15);
  for (let s of LR) {
    let prev;
    for (let j = 0; j <= 119; j++) {
      let z = -20 + j * 0.331,
        x = cliffEdge(z) + s * (0.479 + sin(z * 0.93) * 0.104),
        o = s * (16.3 + 1.31 * cos(z * 0.44) + rnd(-0.51, 0.51));
      let side = [
        [x + s * 0.631, -3.2, z],
        [x + s * 0.19, -2.62, z],
        [x + s * 0.235, -1.37, z],
        [x - s * 0.087, -0.53, z],
        [x, -0.13, z],
        [x + s * 0.082, -0.025, z],
        [o * 0.68, -0.026, z],
        [o, rnd(-0.41, 0.18), z],
        [o * 1.052, -0.98, z],
        [o * 0.934, -3.42, z],
      ];
      if (prev)
        for (let u = 1; u < side.length; u++)
          panel(
            prev[u - 1],
            side[u - 1],
            side[u],
            prev[u],
            u === 6 ? 0xb88159 : u === 5 || u === 7 ? 0xc07c4a : u <= 3 ? pick(basalt) : pick(sandstone),
            0,
            0.76,
            0.08,
            u === 6 ? 2 : 11,
          );
      if (j % 4 === 0) {
        let a = rnd(0.64, 3.2),
          b = rnd(0.54, 0.85);
        obj(HEX, x + s * 0.16, -1.83, z, b * 0.81, a * 0.778, b, pick(basalt), 0, 0.83, 0.08, 11);
      }
      if (j % 7 === 0) {
        let x0 = x + s * 0.02;
        for (let n = 0; n < 5; n++) {
          let xx = x0 + s * rnd(0.26, 0.8),
            zz = z + rnd(-0.22, 0.37);
          bar([x0, -0.015, z], [xx, -0.015, zz], 0.029, 0x713931, 0.0, 0.04);
          x0 = xx;
          z = zz;
        }
      }
      prev = side;
    }
  }
  for (let i = 0; i < 1240; i++) {
    let z = rnd(-16, 13),
      x = rnd(-16, 16);
    if (abs(x - cliffEdge(z)) < 0.56) continue;
    let r = 0.031 + pow(rnd(), 5) * 0.21;
    at(x, -0.037, z, rnd(0, 5), () =>
      obj(ROCK, 0, 0, 0, r * 1.7, r * 0.73, r, pick([0xa96041, 0xd39a69, 0xa5694e, 0xb27248]), 0, 0.96, 0, 11),
    );
  }
  // The ridges are closed, irregular, stratified columns. Their scale falls off at the camera approaches.
  for (let i = 0; i < 152; i++) {
    let a = i * 2.399,
      back = i >= 49,
      r = back ? rnd(43, 91) : rnd(22, 38);
    let h = (back ? rnd(8, 27) : rnd(3, 16)) * (0.71 + 0.35 * cos(a * 4 + 0.8));
    if (!back) h *= 0.57 + 0.57 * abs(sin(a));
    else h *= 0.64 + 0.62 * abs(sin(a));
    let x = r * sin(a),
      z = r * cos(a),
      w = back ? rnd(5, 15) : rnd(2.1, 6.2);
    if (abs(x) < 10 && z > 0 && !back) h *= 0.63;
    at(x, -3.88, z, a, () =>
      roll(0, 0, 0, rnd(-0.22, 0.22), () => {
        const layers = back ? 4 : 6,
          c = pick(peaks);
        let ring0;
        const row = Array.from({ length: 9 }, () => rnd(0.8, 1.22));
        for (let j = 0; j <= layers; j++) {
          let k = j / layers,
            b = w * (1 - pow(k, 1.24) * (0.59 + 0.23 * sin(i * 1.838))),
            rim = row.map((v, p) => [
              sin((p * TAU) / 9) * b * v + k * h * 0.11,
              h * k + (rnd(-0.085, 0.085) * h) / layers,
              cos((p * TAU) / 9) * b * v,
            ]);
          if (ring0)
            for (let l = 0; l < 9; l++) {
              let m = (l + 1) % 9;
              panel(
                rim[l],
                rim[m],
                ring0[m],
                ring0[l],
                dye(c, j === layers ? 0xf09b60 : pick(sandstone), back ? 0.16 : rnd(0.23, 0.62)),
                0,
                0.77,
                0.025,
                11,
              );
              if (j === layers) tri(rim[l], rim[m], [h * 0.11, h * 1.016, 0], pick(sandstone), 0, 0.92, 0, 11);
            }
          ring0 = rim;
        }
        if (!back)
          for (let n = 0; n < 9; n++) {
            at(0, 0, 0, n * 2.39, () => {
              const height = h * rnd(0.53, 1.21),
                albedo = pick([...basalt, ...sandstone]);
              erodedPillar(9 * i + n, w * 0.864, w * 0.215, height, h * 0.219 - height * 0.5, albedo);
            });
          }
      }),
    );
  }
  drum(0, -5.12, 0, 108, 2.19, 0x694446, 0, DISC, 0.84, 0.1, 11);
  for (let j = 0; j < 46; j++) {
    let z = rnd(-17, 17),
      x = rnd(-16, 16);
    if (abs(x) < 11 && abs(z) < 8) continue;
    let r = rnd(0.22, 1.46);
    at(x, -0.17, z, rnd(0, TAU), () => {
      obj(ROCK, 0, 0, 0, r * 1.8, r * 0.86, r, pick(sandstone), 0, 0.88, 0, 11);
      for (let i = 0; i < 4; i++)
        obj(ROCK, rnd(-r, r), 0.015, rnd(-r, r), r * 0.36, r * 0.39, r * 0.77, pick(basalt), 0, 0.88, 0, 11);
    });
  }
  // Bent girders and severed pipe racks keep the scale legible from behind.
  for (let s of LR)
    at(s * 11, 0.04, -8.51, s * 0.49, () => {
      for (let i = -2; i <= 2; i++) {
        let H = 2.9 - abs(i) * 0.41;
        for (let a of LR) bar([i * 1.18, 0, 0.82 * a], [i * 1.18, H, 0.38 * a], 0.14, 0x744344);
        for (let v of LR) if (i < 2) bar([i * 1.18, 0, 0.83 * v], [(i + 1) * 1.18, 2.23, 0.37 * v], 0.077, steel);
        box(i * 1.18, 2.25, 0, 0.21, 0.15, 1.56, iron);
      }
      for (let j of LR) {
        pipe([-3.25, 2.45, 0.34 * j], [3.26, 2.45, 0.34 * j], 0.275, 0x996045, 0, ROUND);
        for (let i = -2; i < 3; i++)
          pipe([1.18 * i, 2.45, 0.34 * j], [1.18 * i + 0.17, 2.45, 0.34 * j], 0.325, steel);
      }
    });
}
function ventPlate(x, y, z, w, h, n = 4, c = smoke, col = steel) {
  cut(x, y, z, w, h, 0.072, c);
  for (let i = 0; i < n; i++)
    box(x, y + (-0.4 + (0.8 * i) / (n - 1)) * h, z + 0.041, w * 0.833, (0.42 * h) / n, 0.055, col);
}
function wheel(x, y, z, r, d, c = olive) {
  tilt(x, y, z, PI / 2, () => {
    drum(0, 0, 0, r, d, ink, 0, DISC, 0.74, 0.09);
    around(20, () => box(0, 0, r, r * 0.21, d, 0.075 * r, coal1, 0, 0.68, 0.08));
    drum(0, d * 0.47, 0, r * 0.687, d * 0.192, smoke, 0, DISC);
    drum(0, d * 0.571, 0, r * 0.528, d * 0.104, c, 0, OCT);
    drum(0, d * 0.65, 0, 0.221 * r, d * 0.12, steel, 0, HEX);
    around(6, () => bolt(0, d * 0.644, r * 0.397, 0.048 * r, chrome));
  });
}
function badge(x, y, z, r, c = vio) {
  at(x, y, z, 0, () =>
    scale(r, () => {
      relief(
        [
          [-0.98, 0.86],
          [0, 0.39],
          [0.98, 0.86],
          [0.85, -0.263],
          [0, -1.063],
          [-0.85, -0.263],
        ],
        0,
        0.104,
        c,
      );
      for (let s of LR) {
        relief(
          [
            [0.149 * s, 0.25],
            [0.791 * s, 0.611],
            [0.69 * s, 0.11],
            [0.291 * s, -0.071],
          ],
          0.07,
          0.036,
          purple,
        );
        bar([0.151 * s, -0.121, 0.102], [0.151 * s, -0.632, 0.102], 0.074, purple);
      }
    }),
  );
}
function buildHelmet() {
  cut(0, 0.053, -0.054, 1.68, 1.684, 1.36, ink);
  cut(0, 0.201, 0.14, 1.573, 1.446, 1.502, smoke);
  relief(
    [
      [-0.846, 0.31],
      [-0.671, -0.488],
      [-0.409, -0.976],
      [0.344, -0.976],
      [0.687, -0.493],
      [0.811, 0.28],
      [0.517, 0.881],
      [-0.518, 0.881],
    ],
    0.894,
    0.361,
    ink,
  );
  relief(
    [
      [-0.62, 0.22],
      [-0.543, -0.445],
      [-0.263, -0.821],
      [0.263, -0.821],
      [0.543, -0.445],
      [0.62, 0.22],
      [0.392, 0.587],
      [-0.392, 0.587],
    ],
    1.041,
    0.221,
    tin,
  );
  for (let s of LR) {
    cut(s * 0.787, -0.223, 0.117, 0.35, 1.182, 1.212, coal1);
    box(s * 0.756, -0.247, 0.746, 0.231, 0.763, 0.152, slate);
    relief(
      [
        [s * 0.56, -0.247],
        [s * 0.32, -0.5],
        [s * 0.239, -0.798],
        [s * 0.556, -0.597],
      ],
      1.181,
      0.062,
      steel,
    );
    relief(
      [
        [0.141 * s, 0.443],
        [s * 0.112, 0.933],
        [s * 0.58, 0.851],
        [s * 0.853, 0.323],
      ],
      1.055,
      0.12,
      steel,
    );
  }
  relief(
    [
      [-0.737, 0.208],
      [-0.503, -0.062],
      [0, -0.149],
      [0.503, -0.062],
      [0.737, 0.208],
      [0.623, 0.401],
      [-0.59, 0.401],
    ],
    1.213,
    0.174,
    ink,
  );
  relief(
    [
      [-0.669, 0.218],
      [-0.464, -0.01],
      [0, -0.087],
      [0.464, -0.01],
      [0.669, 0.218],
      [0.54, 0.335],
      [-0.535, 0.335],
    ],
    1.314,
    0.067,
    0xff173a,
    1.33,
    0.18,
    0.29,
  );
  bar([-0.419, 0.141, 1.361], [0.442, 0.141, 1.361], 0.061, 0xff7865, 1.69);
  hull(
    [
      [1.116, -0.155, 0.105, 0.196],
      [1.369, -0.174, 0.073, 0.15],
      [1.415, -0.247, 0.111, 0.077],
    ],
    snow,
  );
  relief(
    [
      [-0.336, -0.496],
      [-0.159, -0.419],
      [0.159, -0.423],
      [0.317, -0.526],
      [0.086, -0.503],
      [-0.166, -0.491],
    ],
    1.178,
    0.054,
    ink,
  );
  cut(0, -0.701, 1.158, 0.374, 0.244, 0.117, steel);
  relief(
    [
      [-0.836, 0.318],
      [0.836, 0.318],
      [0.559, 0.969],
      [-0.511, 0.969],
    ],
    1.139,
    0.226,
    slate,
  );
  relief(
    [
      [-0.53, 0.402],
      [0.53, 0.402],
      [0.292, 0.98],
      [-0.332, 0.98],
    ],
    1.272,
    0.117,
    chrome,
  );
  cut(0, 0.944, 0.443, 0.529, 0.197, 1.414, steel);
  for (let s of LR) for (let i = 0; i < 3; i++) box(s * 0.742, -0.122 - i * 0.137, 0.843, 0.173, 0.054, 0.036, ink);
}
function buildChest() {
  cabDetail();
  cut(0, 0, 0, 4.213, 2.552, 2.325, olive);
  bevel(0, 0.364, 0.086, 4.444, 1.777, 2.427, lime);
  cut(0, 1.145, 0.03, 3.711, 0.563, 2.29, chart);
  bevel(0, -1.375, 0, 3.244, 0.826, 1.845, coal1);
  for (let s of LR) {
    let rev = (p) => p.map(([x, y]) => [x * s, y]);
    relief(
      rev([
        [0.02, 0.586],
        [0.759, 0.589],
        [2.529, 1.212],
        [2.374, 0.049],
        [1.08, -0.94],
        [0, -1.322],
      ]),
      1.208,
      0.316,
      purple,
    );
    relief(
      rev([
        [0.287, 0.279],
        [2.472, 1.113],
        [2.272, 0.591],
        [0.543, -0.348],
      ]),
      1.417,
      0.188,
      violet,
    );
    bar([0.85 * s, 0.324, 1.571], [2.223 * s, 0.897, 1.571], 0.054, vio);
    relief(
      rev([
        [0.83, -0.523],
        [2.22, 0.366],
        [2.021, -0.062],
        [1.076, -0.852],
      ]),
      1.434,
      0.117,
      0x48207c,
    );
    cut(s * 1.984, 0.61, 0.37, 0.617, 1.446, 1.751, lime);
    cut(s * 1.999, 1.384, 0.45, 0.424, 0.112, 1.87, chart);
    at(s * 1.466, -0.82, -0.3, PI, () => wheel(0, 0, 0.92, 0.613, 0.42));
    cut(s * 0.821, 0.51, -1.224, 1.434, 1.94, 0.73, leaf);
    ventPlate(0.762 * s, -1.324, 0.992, 0.87, 0.427, 4, ink, slate);
  }
  cut(0, -0.238, 1.446, 1.604, 1.905, 0.389, purple);
  cut(0, -0.193, 1.663, 1.377, 1.74, 0.113, violet);
  badge(0, -0.108, 1.747, 0.494, 0xbe8ede);
  for (let j of LR) box(j * 0.574, -0.849, 1.726, 0.293, 0.084, 0.058, vio);
  // Crane rails pivot out of the vehicle deck behind the shoulders.
  at(0, 0, -1.634, PI, () => {
    cut(0, 0, 0, 4.136, 0.884, 0.55, violet);
    ventPlate(0, 0, 0.331, 2.064, 0.664, 6);
    for (let i = -1; i <= 1; i++) box(i, 0.63, 0.129, 0.5, 0.429, 0.34, slate);
  });
  at(1.857, 0.136, -1.27, 0, () =>
    roll(0, 0, 0, -0.499, () => {
      cut(0, 1.921, 0, 0.773, 4.62, 0.59, leaf);
      cut(0, 3.937, 0, 0.562, 2.345, 0.45, lime);
      for (let j = 0; j < 5; j++) box(0, 0.514 + j * 0.602, 0.314, 0.493, 0.137, 0.064, olive);
      drum(0, 5.14, 0, 0.269, 0.22, ink);
      pipe([0, 5.14, -0.235], [0, 2.353, -0.462], 0.032, ink);
      cut(0, 2.421, -0.5, 0.37, 0.438, 0.296, amber);
      for (let s of LR) pipe([s * 0.283, 0.096, 0.12], [s * 0.283, 2.956, 0.12], 0.072, chrome);
    }),
  );
}

function limbDev(s, hip, knee, foot, soleYaw) {
  // Left and right shins visibly retain their separate mixer and loader chassis.
  mount(sideName(s) + '大腿', hip, () => {
    frame(hip, knee, (h) => {
      cut(0, h * 0.51, 0, 0.968, h, 1.034, smoke);
      cut(0, h * 0.48, 0, 1.073, h * 0.849, 1.154, lime);
      for (let k of LR) bar([k * 0.415, h * 0.144, -0.61], [k * 0.415, h * 0.791, -0.61], 0.09, chart);
      box(0, h * 0.506, -0.588, 0.453, h * 0.547, 0.057, leaf);
      for (let a of LR) pipe([a * 0.33, 0, 0.53], [a * 0.33, h, 0.53], 0.13, steel, 0, ROUND);
    });
    mount('小腿', knee, () => {
      at(...knee, 0, () => {
        cut(0, 0, 0, 1.375, 0.89, 1.499, purple);
        at(s * 0.671, 0, 0, (s * PI) / 2, () => hub(0, 0, 0, 0.432, 0.24, steel, violet));
      });
      frame(foot, knee, (h) => {
        cut(0, h * 0.47, 0, 1.28, h * 0.975, 1.466, olive);
        if (s > 0) {
          drum(0, h * 0.503, 0.215, 0.869, h * 0.578, purple, 0, DISC);
          drum(0, h * 0.768, 0.206, 0.831, h * 0.228, violet, 0, TAPER);
          tilt(0, h * 0.18, 0.197, PI, () => drum(0, 0, 0, 0.854, h * 0.242, violet, 0, TAPER));
          for (let j of [0.283, 0.643]) drum(0, h * j, 0.218, 0.894, 0.087, 0x251641, 0, DISC);
          for (let j of LR) cut(j * 0.637, h * 0.444, -0.765, 0.292, h, 0.676, lime);
        } else {
          bevel(0, h * 0.493, 0.128, 1.598, h * 0.844, 1.592, lime);
          cut(0, h * 0.683, 0.773, 1.236, h * 0.391, 0.663, chart);
          ventPlate(0, h * 0.67, 1.14, 0.84, 0.68, 5, olive, leaf);
          for (let j of LR) {
            pipe([j * 0.974, h * 0.114, 0.43], [j * 0.974, h * 0.805, 0.25], 0.123, steel, 0, ROUND);
            pipe([j * 0.974, h * 0.09, 0.43], [j * 0.974, h * 0.492, 0.34], 0.187, leaf);
          }
        }
        for (let j of LR)
          at(j * 0.857, 0, 0, (j * PI) / 2, () => {
            for (let k of [0.13, 0.826]) wheel(0, h * k, 0.036, 0.51, 0.37, leaf);
          });
        cut(0, h * 0.939, -0.07, 1.561, h * 0.188, 1.623, leaf);
      });
      mount('足甲', foot, () => {
        at(foot[0], foot[1] - 0.936, foot[2], soleYaw, () => {
          bounceBox(0, 0.469, 0.421, 1.865, 0.875, 2.616, lime);
          bevel(0, 0.201, 0.374, 1.996, 0.37, 2.882, coal1);
          for (let k = 0; k < 10; k++) cut(0, 0.026, -0.893 + k * 0.282, 1.951, 0.104, 0.239, 0x1b2031);
          if (s === 1) {
            cut(0, 0.812, 0.992, 1.923, 1.183, 1.713, lime);
            cut(0, 1.478, 0.886, 1.963, 0.159, 1.658, chart);
            for (let k of LR) {
              box(k * 0.43, 1.119, 1.862, 0.754, 0.48, 0.074, 0x3a2863, 0.034, 0.18, 0.58, 7);
              box(k * 0.728, 0.694, 1.872, 0.297, 0.186, 0.09, yellow, 0.346);
            }
            ventPlate(0, 0.639, 1.886, 0.976, 0.474);
            box(0, 0.286, 1.952, 2.02, 0.279, 0.188, steel);
          } else {
            cut(0, 0.7, 0.039, 1.798, 0.896, 1.666, leaf);
            for (let j of LR) {
              bar([j * 0.77, 1.21, 0.173], [j * 0.77, 0.57, 1.5], 0.27, lime);
              cut(j * 0.959, 0.519, 1.51, 0.206, 0.737, 1.14, chart);
            }
            tilt(0, 0.5, 1.531, -0.433, () => bevel(0, 0, 0, 1.987, 0.926, 0.402, lime));
            bevel(0, 0.166, 1.78, 2.131, 0.236, 0.718, leaf);
            for (let j = -2; j <= 2; j++) bevel(j * 0.453, 0.128, 2.178, 0.193, 0.171, 0.441, chart);
          }
          for (let j of LR) at(j * 0.944, 0.636, -0.367, (j * PI) / 2, () => wheel(0, 0, 0, 0.588, 0.294));
        });
      });
    });
  });
}
function grub(s, k) {
  bevel(0, -0.216, 0, 1.267, 0.906, 0.884, purple);
  cut(0, -0.216, 0.371, 1.092, 0.71, 0.237, violet);
  for (let i = 0; i < 4; i++)
    roll(s * (i - 1.5) * 0.315, -0.643, 0, (1 - k) * (0.117 * i - 0.151), () => {
      let finger = (j) => {
        const curl = smooth(0.051 * i + 0.029 * j, 0.764 + 0.052 * i + 0.032 * j, k);
        let h = 0.482 - 0.081 * j;
        mount(j ? '指节 ' + (j + 1) : ['食指', '中指', '无名指', '小指'][i], O, () => {
          tilt(0, 0, 0, -(0.134 + 0.904 * curl + 0.163 * j), () => {
            cut(0, -h * 0.471, 0, 0.304, h * 0.961, 0.381, j === 1 ? purple : violet);
            box(0, -0.13, -0.195, 0.225, 0.064, 0.026, vio);
            if (j < 2) at(0, -h, 0, 0, () => finger(j + 1));
          });
        });
      };
      finger(0);
    });
  mount('拇指', [-s * 0.709, -0.304, 0.132], () => {
    roll(-s * 0.709, -0.304, 0.132, -s * 0.62, () => {
      cut(0, -0.229, 0.012, 0.361, 0.6, 0.387, violet);
      tilt(0, -0.488, 0, -1.226, () => cut(0, -0.23, 0, 0.365, 0.497, 0.452, purple));
    });
  });
}
function upperDev(s, a, b, c, fist, lock = 0) {
  mount(sideName(s) + '上臂', a, () => {
    frame(a, b, (d) => {
      drum(0, d * 0.5, 0, 0.716, d, 0x292f3a, 0, OCT);
      cut(0, d * 0.378, 0, 1.52, d * 0.833, 1.82, lime);
      for (let v of LR) box(v * 0.427, d * 0.42, -0.92, 0.233, d * 0.54, 0.09, olive);
      for (let j = 0; j < 4; j++) drum(0, d * (0.75 + 0.061 * j), 0, 0.702, 0.143, j % 2 ? steel : smoke, 0, OCT);
      at(-s * 0.687, d * 0.316, 0, (-s * PI) / 2, () => {
        cut(0, 0, 0, 1.723, d * 0.9, 0.721, olive);
        for (let k of LR) {
          for (let j = 0; j < 7; j++) box(k * 0.745, (j - 3) * 0.306, 0.398, 0.212, 0.183, 0.176, coal1);
          bar([k * 0.445, -0.906, 0.401], [k * 0.445, 0.944, 0.401], 0.105, leaf);
        }
        for (let j = 0; j < 3; j++) wheel(0, (j - 1) * 0.602, 0.492, 0.299, 0.179, lime);
      });
    });
    mount('肩甲', a, () => {
      at(...a, 0, () => {
        cut(0, 0.046, 0, 1.984, 1.876, 2.008, leaf);
        bevel(0, 0.38, 0, 2.045, 1.489, 2.09, lime);
        cut(0, 1.153, 0, 1.879, 0.172, 1.959, chart);
        if (s < 0) {
          cut(0, 0.664, 0.865, 1.84, 1.5, 0.628, lime);
          box(0, 0.759, 1.206, 1.49, 0.711, 0.097, 0x371b54, 0.044, 0.2, 0.47, 7);
          box(0.499, 0.758, 1.266, 0.11, 0.761, 0.067, lime);
          box(0, 1.471, 0.82, 1.964, 0.157, 0.977, chart);
          ventPlate(0, 0.071, 1.196, 1.131, 0.366, 3, olive, leaf);
        } else {
          tilt(0, 0.337, 0.923, -0.286, () => {
            cut(0, 0, 0, 1.953, 1.027, 0.606, lime);
            ventPlate(0, 0.017, 0.349, 1.286, 0.622, 5, olive, leaf);
            for (let j = -2; j <= 2; j++) box(0.386 * j, -0.576, 0.163, 0.202, 0.279, 0.333, chart);
          });
          cut(0, 1.19, -0.631, 1.646, 1.083, 0.977, lime);
          box(0, 1.338, -0.128, 1.318, 0.537, 0.044, purple);
        }
        at(s * 1.013, 0, 0, (s * PI) / 2, () => hub(0, 0, 0, 0.697, 0.343, olive, purple));
      });
    });
    mount('前臂', b, () => {
      at(...b, 0, () => orb(0, 0, 0, 0.831, 0.83, 0.831, smoke, 0, 0.38, 0.58));
      frame(b, c, (d) => {
        bounceBox(0, 0.5 * d, 0, 1.575, d, 1.494, smoke);
        armourService(s, d, 1.81, olive);
        cut(0, d * 0.5, 0, 1.504, d, 1.453, ink);
        for (let i = 0; i < 5; i++) {
          let r = 1.837 - i * 0.089;
          cut(0, d * (0.121 + 0.18 * i), 0, r, d * 0.174, r, i === 1 ? 0x35405a : 0x28314b, 0, 0.35, 0.59, 1);
        }
        cut(0, d * 0.918, 0, 1.55, d * 0.192, 1.589, purple);
        for (let x of LR) box(x * 0.423, d * 0.3, -0.889, 0.242, 0.073, 0.083, 0xff5c29, 0.32);
        mount('手部', [0, d, 0], () => {
          at(0, d, 0, PI, () =>
            tilt(0, 0, 0, PI, () => {
              if (lock === 0) return grub(s, fist);
              surfaceFrame(O, mix(M[1], Y, lock), mix(M[2], [-0.38, 0, 0.925], lock), () => grub(s, fist));
            }),
          );
        });
      });
    });
  });
}

let eyes = [],
  mouths = [],
  bodyHit,
  bootHit,
  giantArm,
  headPoint,
  focusRex,
  wingTip;
function giant(t, u) {
  const k = constructionPose(t, u);
  const { root, prepare, smash, grunt, recoil, lean, swat, reach, dy } = k;
  eyes = [];
  at(...root, k.yaw, () => {
    for (let s of LR) {
      const { hip, foot, knee, step, yaw } = legRig(k, s);
      limbDev(s, hip, knee, foot, yaw);
      if (s === 1) bootHit = pt(...V(knee, [0, 0, 0.735]));
      const dust = u - step.strike;
      if (dust >= 0 && dust < 0.677)
        wavefront(
          [foot[0], 0.139, foot[2]],
          Y,
          1.12 + 2.06 * dust,
          0.211,
          0xe09564,
          0.493 * (1 - dust / 0.677),
          0,
          31,
          0.382,
        );
      mount(sideName(s) + '大腿/小腿', knee, () => {
        at(...knee, 0, () => {
          bounceOrb(0, 0, 0, 0.926, 0.817, 0.915, leaf);
          if (s === 1) scorch(0, 0.018, 0.841, u - 16.515, 0.611);
        });
      });
    }
    cut(0, 5.466 + dy, 0, 3.461, 1.267, 2.19, leaf);
    for (let s of LR) {
      cut(s * 0.87, 5.473 + dy, 1.067, 1.493, 1.233, 0.431, lime);
      cut(s * 0.87, 5.451 + dy, 1.279, 1.202, 0.954, 0.096, olive);
      cut(s * 0.87, 5.464 + dy, 1.354, 0.987, 0.742, 0.11, chart);
    }
    mount('胸腔', [0, 5.783 + dy, 0], () => {
      tilt(0, 5.783 + dy, 0, k.bend, () =>
        at(0, 2.119, 0, k.turn, () => {
          bounceBox(0, 0, 0, 4.206, 2.823, 2.576, lime);
          scorch(...chestImpact, u - arrivalAt, 0.853);
          scorch(0.423, -0.256, 1.792, u - 35.218, 0.731);
          torsoD();
          bodyHit = pt(0, 0.04, 1.787);
          mount('头部', [0, 1.906, 0.301], () => {
            at(0, 2.566, 0.301, 0.146 * sin(t * 0.97) + 0.036 + 0.45 * reach, () =>
              tilt(0, 0, 0, 0.215 + prepare * 0.174 - 0.234 * recoil, () => {
                cut(0, -0.91, -0.122, 1.039, 0.653, 0.955, slate);
                headD();
                bounceBox(0, 0.042, 0.143, 2.151, 2.246, 2.031, smoke);
                headPoint = pt(0, 0, 0.774);
                for (let s of LR) eyes.push(pt(s * 0.356, 0.147, 1.437));
                light(0, 0.154, 1.684, 1.87, 0xff1038, 0.607 + 2 * prepare);
              }),
            );
          });
          for (let s of LR) {
            const { a, b, c, fist, tip, lock } = constructionArm(k, s);
            upperDev(s, a, b, c, fist, lock);
            if (s < 0) giantArm = pt(...tip);
          }
        }),
      );
    });
  });
}

// Three jaw rigs share the same pin, but use different cranial profiles and dentition.
const uFire = (u) => phase(u, 33.94, 34.96, 38.3, 39.91);
function dexEye(s, x, y, z, size) {
  at(s * x, y, z, (s * PI) / 2, () =>
    roll(0, 0, 0, s * 0.161, () => {
      relief(
        [
          [-size, 0.025],
          [-size * 0.549, -size * 0.537],
          [size * 0.968, -0.019],
          [size * 0.535, size * 0.296],
        ],
        0,
        0.103,
        ink,
      );
      relief(
        [
          [-size * 0.77, 0.012],
          [-size * 0.513, -size * 0.39],
          [size * 0.814, -0.023],
          [size * 0.469, size * 0.19],
        ],
        0.063,
        0.066,
        0xff3025,
        1.079,
      );
    }),
  );
}
function skull(typ, open) {
  let rex = typ === 0,
    triH = typ === 1,
    steg = typ === 3;
  const c = rex ? slate : amber,
    L = rex ? 2.36 : triH ? 1.921 : 1.59,
    w = rex ? 0.718 : triH ? 0.675 : 0.451,
    h = rex ? 0.581 : triH ? 0.507 : 0.394;
  hull(
    [
      [-0.619, 0.236, w * 0.826, 0.454],
      [-0.27, 0.349, w, h],
      [0.538, 0.316, w * 1.027, h * 0.961],
      [L * 0.854, 0.161, w * 0.793, h * 0.684],
      [L, 0.121, w * 0.638, h * 0.492],
    ],
    c,
  );
  neckServo(typ, w, h, L, open);
  if (rex) {
    cut(0, h * 0.93, 0.241, 1.194, 0.748, 1.426, slate);
    for (let s of LR) {
      at(s * 0.649, 0.305, 1.459, (PI / 2) * s, () => {
        cut(0, 0, 0, 1.123, 0.47, 0.046, iron);
        ventPlate(0.224 * s, 0, 0.031, 0.502, 0.254, 3, coal1, tin);
      });
      box(0.276 * s, 0.397, 2.03, 0.113, 0.132, 0.211, ink);
    }
    for (let i = 0; i < 5; i++) cut(0, 0.937, 0.045 + i * 0.144, 0.62, 0.096, 0.085, iron);
    at(0, h * 0.79, L * 0.677, 0, () => tilt(0, 0, 0, 0.12, () => cut(0, 0, 0, 1.068, 0.17, 0.936, tin)));
  } else {
    at(0, h * 1.335, L * 0.42, 0, () => tilt(0, 0, 0, -PI * 0.392, () => badge(0, 0, 0, 0.222, chili)));
  }
  for (let s of LR) {
    dexEye(s, w * 1.044, h * 0.691, triH ? 0.631 : 0.318, rex ? 0.435 : 0.333);
    at(w * s, 0.021, -0.132, (PI / 2) * s, () => hub(0, 0, 0, rex ? 0.319 : 0.234, 0.127, steel, sky));
    at(w * 0.58 * s, 0.175, L * 0.971, (PI / 2) * s, () => orb(0, 0, 0, 0.143, 0.051, 0.044, ink));
    if (!steg)
      for (let i = 0; i < 9; i++) {
        let z = L * (0.245 + 0.081 * i),
          x = s * w * (1 - 0.041 * i) * 0.918;
        pipe([x, -0.077, z], [x, -0.324 - 0.077 * (i % 3 === 1), z + 0.041], 0.084, white, 0, CONE);
      }
  }
  if (triH) {
    for (let s of LR) {
      sweep(
        [
          [s * 0.483, 0.494, 0.046],
          [s * 0.787, 1.126, 0.574],
          [s * 0.866, 1.438, 1.477],
          [s * 0.782, 1.629, 2.109],
        ],
        (f) => 0.211 * (1 - f) + 0.012,
        snow,
        0,
        10,
        4,
      );
      pipe([0.423 * s, 0.466, -0.001], [0.569 * s, 0.711, 0.214], 0.236, tin, 0, ROUND);
      tilt(1.078 * s, 0.639, -0.538, 0.46, () => orb(0, 0, 0, 0.237, 0.669, 0.216, tin));
    }
    pipe([0, 0.412, 1.588], [0, 0.949, 1.932], 0.157, yellow, 0, CONE);
    tilt(0, 0.246, -0.547, -0.283, () => {
      obj(OCT, 0, 0, 0, 2.65, 0.33, 2.429, tin);
    });
    tilt(0, 0.412, -0.569, PI / 2 - 0.174, () => {
      drum(0, 0, 0, 1.296, 0.288, tin, 0, OCT);
      drum(0, 0.133, 0, 1.034, 0.156, chili, 0, OCT);
      around(9, (i) => {
        if (i > 2 && i < 7) pipe([0, 0, 1.112], [0, 0, 1.574], 0.125, silver, 0, CONE);
      });
    });
  }
  mount('下颌', [0, -0.124, -0.113], () => {
    tilt(0, -0.124, -0.113, 0.133 + 0.551 * open, () => {
      hull(
        [
          [-0.194, -0.138, w * 0.841, 0.246],
          [0.43, -0.281, w * 0.954, 0.19],
          [L * 0.87, -0.256, w * 0.741, 0.178],
          [L * 1.016, -0.201, w * 0.634, 0.128],
        ],
        rex ? steel : yellow,
      );
      cut(0, -0.089, L * 0.484, w * 1.227, 0.105, L * 0.783, 0x521f34);
      if (!steg)
        for (let s of LR)
          for (let i = 0; i < 8; i++) {
            let z = L * (0.266 + 0.092 * i);
            pipe(
              [s * w * (0.821 - i * 0.036), -0.184, z],
              [s * w * (0.821 - i * 0.036), 0.013, z + 0.021],
              0.069,
              snow,
              0,
              CONE,
            );
          }
    });
  });
  mouths[typ] = pt(0, -0.142 - 0.432 * open, L * 0.986);
  if (rex) focusRex = pt(0, 0.13, 0.631);
}
function dinoLeg(s, a, foot, l, big, color, turn = 0) {
  a[1] = min(a[1], foot[1] + sqrt(max(0.02, (1.928 * l) ** 2 - (a[0] - foot[0]) ** 2 - (a[2] - foot[2]) ** 2)));
  let knee = ik(a, foot, l, l * 0.932, [s * 0.13, 0, 1]);
  mount(sideName(s) + (big ? '腿' : a[2] > 0 ? '前腿' : '后腿'), a, () => {
    for (let j = 0; j < 2; j++) {
      let A = j ? knee : a,
        B = j ? foot : knee;
      mount(j ? '小腿' : '大腿甲', A, () => {
        frame(A, B, (d) => {
          let r = j ? 0.47 : 0.548;
          if (big || j) armourService(s, d, 0.873);
          cut(0, d * 0.524, 0, r * 1.456, d * 0.986, r * 1.695, j ? color : slate);
          pipe([s * 0.28, 0.082, 0.384], [s * 0.28, d, 0.274], 0.113, chrome, 0, ROUND);
          cut(s * 0.276, d * 0.421, 0, 0.397, d * 0.956, 0.771, big ? slate : color);
          if (big || !j) cut(0, d * 0.462, -0.27, r * 1.59, d * 0.86, r * 1.369, j ? steel : tin);
          for (let k = 0; k < 3; k++) box(0, d * (0.374 + k * 0.147), -0.624, 0.458, 0.058, 0.075, slate);
        });
      });
    }
    for (let joint of [a, knee]) {
      mount(joint === a ? '大腿甲' : '小腿', joint, () => {
        at(...joint, 0, () => {
          orb(0, 0, 0, 0.433, 0.412, 0.557, iron);
          at(0.383 * s, 0, 0, (s * PI) / 2, () => {
            let r = joint === a ? (big ? 0.761 : 0.589) : 0.298;
            tilt(0, 0, 0, PI / 2, () => {
              drum(0, 0, 0, r, 0.277, big ? slate : color, 0, DISC);
              drum(0, 0.152, 0, r * 0.734, 0.091, iron, 0, DISC);
              drum(0, 0.218, 0, r * 0.466, 0.078, steel, 0, OCT);
              drum(0, 0.28, 0, r * 0.21, 0.087, chrome, 0, HEX);
              around(6, () => bolt(0, 0.19, r * 0.813, r * 0.053));
            });
          });
        });
      });
    }
    mount('小腿/趾爪', foot, () => {
      at(foot[0], foot[1] - 0.106, foot[2] + 0.153, s * 0.114 + turn, () => {
        cut(0, 0, 0, 0.943, 0.494, 1.039, color);
        for (let i = -1; i < 2; i++)
          at(0.307 * i, -0.087, 0.322, 0.08 * i, () => {
            hull(
              [
                [-0.221, 0, 0.151, 0.172],
                [0.288, 0.009, 0.159, 0.198],
                [0.729, -0.067, 0.094, 0.077],
              ],
              big ? tin : yellow,
            );
          });
      });
    });
  });
}
function spineTail(t, typ, w, swing) {
  let stego = typ === 3,
    base = 0;
  function bone(j) {
    let r = w * (1 - 0.139 * j),
      d = typ === 0 ? 0.785 : typ === 2 ? 0.71 : 0.56;
    mount('尾节 ' + (j + 1), O, () => {
      at(
        0,
        0,
        0,
        0.084 * sin(t * 1.898 - 0.48 * j) + swing * 0.234 + 0.121 * settlePulse(t, 22.17 + j * 0.073, 10.041, 2.11),
        () =>
          tilt(0, 0, 0, typ === 0 ? 0.11 : -0.053 + 0.037 * sin(t * 2 - j), () => {
            hull(
              [
                [-d, r * 0.024, r * 0.76, r * 0.79],
                [-0.14, 0, r, r],
                [0.076, 0, r * 0.938, r * 0.926],
              ],
              j > 4 || (stego && j > 2) ? yellow : j % 2 ? steel : chrome,
            );
            pipe([0, 0, -0.211], [0, 0, -0.327], r * 1.02, slate, 0, OCT);
            if (stego && j >= 3 && j <= 5) {
              for (let k of LR)
                pipe([0.076 * k, r * 0.535, -0.331], [k * 0.742, 1.296 - j * 0.047, -0.918], 0.159, yellow, 0, CONE);
            }
            if (stego && j < 3) reliefSpine(0, r * 0.88, -0.23, 0.76 - 0.12 * j);
            if (j < 6) at(0, 0, -d, 0, () => bone(j + 1));
          }),
      );
    });
  }
  bone(0);
}
function reliefSpine(x, y, z, h) {
  at(x, y, z, PI / 2, () =>
    scale(h, () => {
      relief(
        [
          [-0.387, -0.236],
          [-0.532, 0.587],
          [-0.193, 1.206],
          [0.295, 0.94],
          [0.441, 0.367],
          [0.337, -0.218],
        ],
        0,
        0.213,
        amber,
      );
      relief(
        [
          [-0.329, 0.093],
          [-0.308, 0.544],
          [-0.121, 0.994],
          [0.26, 0.745],
          [0.291, 0.167],
        ],
        0,
        0.246,
        yellow,
      );
    }),
  );
}
function rexRecoil(u) {
  return phase(u, 21.5, 22.96, 23.127, 25.33);
}
function rex(t, u) {
  const rush = phase(u, 12.71, 15.991, 16.625, 18.51),
    knock = rexRecoil(u),
    jaw = phase(u, 18.93, 20.321, 21.056, 22.717),
    roar = phase(u, 11.1, 12.571, 13.023, 14.76);
  const k = rush + knock + jaw,
    drive = rush * 1.844 + jaw * 2.069 - 0.943 * knock,
    fire = uFire(u);
  const { x, z, yaw } = rexBase(u);
  const run = clamp(k * 2.71) * (1 - fire);
  const shock = settlePulse(u, 22.264, 11.64, 2.483);
  at(x, knock * 1.38, z, yaw, () => {
    let y =
      2.284 +
      0.064 * sin(t * 1.949) +
      0.088 * cos(4 * PI * gaits.dinosaur.hz * u) * run -
      0.21 * phase(u, 24.282, 24.851, 25.316, 25.874) +
      0.091 * shock;
    bounceBox(0, y + 0.38, 0, 1.916, 2.315, 3.274, slate);
    for (let s of LR) {
      const f = clawPose(0, s, 0, u, run, knock);
      dinoLeg(s, [s * 0.966, y, 0.026], f.p, 1.196, true, slate, f.yaw);
      if (u - f.when < 0.571 && run > 0.26 && knock < 0.041) {
        const p = V(f.p, [0, -0.295, 0.236]);
        wavefront(
          p,
          Y,
          0.412 + (u - f.when) * 2.608,
          0.137,
          0xe39a57,
          0.361 * (1 - (u - f.when) / 0.571) * run,
          0,
          22,
          0.531,
        );
      }
    }
    mount('躯干', [0, y, 0], () => {
      tilt(0, y, 0, 0.203 * rush - 0.36 * knock - 0.071 * shock - 0.31 * roar + 0.106 * jaw, () => {
        tilt(0, 0.692, 0, -0.813, () =>
          hull(
            [
              [-1.724, 0, 0.801, 0.836],
              [-0.94, 0, 1.131, 1.211],
              [0.44, 0, 1.25, 1.278],
              [1.38, 0, 1.219, 1.07],
              [1.805, 0, 0.854, 0.83],
            ],
            [tin, tin, slate, slate, chili, chili, slate, tin],
          ),
        );
        bevel(0, 1.008, 1.09, 1.746, 1.825, 0.407, yellow);
        for (let s of LR) {
          bevel(0.981 * s, 1.516, 0.094, 0.41, 1.566, 1.349, chili);
          mount(sideName(s) + '前爪', [s * 1.281, 1.347, 0.701], () => {
            at(s * 1.281, 1.347, 0.701, s * 0.263, () => {
              at(0, 0, 0, (PI / 2) * s, () => hub(0, 0, 0, 0.481, 0.371, tin, blue));
              tilt(0, 0, 0, 0.576 - 0.37 * jaw, () => {
                cut(0, -0.434, 0.325, 0.368, 0.892, 0.487, steel);
                cut(0, -0.823, 0.781, 0.422, 0.367, 0.916, amber);
                for (let i of LR) pipe([0.128 * i, -0.88, 1.146], [0.161 * i, -0.89, 1.65], 0.097, snow, 0, CONE);
              });
            });
          });
        }
        at(0, -0.279, -0.957, 0, () => tilt(0, 0, 0, -0.403, () => spineTail(t, 0, 0.888, 0.087)));
        const angle = -0.873 + 0.128 * sin(t * 1.63) + 0.326 * rush + 0.249 * jaw - 0.236 * fire;
        mount('颈部', [0, 1.982, 0.763], () => {
          tilt(0, 1.982, 0.763, angle, () => {
            hull(
              [
                [-0.738, 0, 0.945, 0.831],
                [-0.121, 0, 1.014, 0.876],
                [1.489, 0, 0.725, 0.689],
                [1.811, 0, 0.637, 0.631],
              ],
              amber,
            );
            for (let j = 0; j < 3; j++)
              pipe([0, 0, 0.276 + j * 0.453], [0, 0, 0.349 + j * 0.453], 0.959 - 0.081 * j, 0xbb7219, 0, OCT);
            for (let s of LR) bar([s * 0.721, 0.503, 0.175], [s * 0.583, 0.409, 1.584], 0.107, yellow);
            mount('头部', [0, 0, 1.786], () => {
              tilt(0, 0, 1.786, -angle - 0.219 - 0.242 * roar + 0.111 * rush - 0.071 * fire, () =>
                skull(0, clamp(0.126 + 0.09 * sin(2.44 * t) + fire + roar + pulse(u, 19.6, 0.81) + rush * 0.644)),
              );
            });
          });
        });
      });
    });
  });
}

function quadDino(t, u, typ) {
  const tr = typ === 1,
    br = typ === 2;
  const { x, z, yaw, run, scale: size } = dinoBase(typ, u);
  let fire = uFire(u - 0.19 * typ),
    h = tr ? 1.661 : br ? 1.925 : 1.638,
    stride = clamp(run * (1 - run) * 5.48);
  at(x, 0, z, yaw, () =>
    scale(size, () => {
      let y = h + 0.047 * sin(t * 2.244 + typ) + 0.056 * cos(u * TAU * gaits.dinosaur.hz * 1.92) * stride;
      bounceBox(0, y, 0, 2.273, 1.762, 3.83, br ? tin : slate);
      for (let s of LR)
        for (let j of LR) {
          const f = clawPose(typ, s, j, u, stride);
          dinoLeg(
            s,
            [s * 0.943, y + j * 0.056, j * 1.173],
            f.p,
            br ? 0.918 : 0.742,
            false,
            br ? steel : amber,
            f.yaw,
          );
        }
      at(0, y, 0, 0, () => {
        hull(
          [
            [-2.285, 0.016, 0.78, 0.642],
            [-1.386, 0.15, 1.084, 1.111],
            [0.185, 0.214, 1.188, 1.186],
            [1.299, 0.175, 1.134, 0.981],
            [1.944, 0.091, 0.693, 0.782],
          ],
          [typ === 3 ? chili : tin, tin, steel, slate, slate, steel, tin, tin],
        );
        for (let s of LR) {
          at(s * 1.143, 0.323, 0, (s * PI) / 2, () => {
            cut(0, 0.234, 0, 1.224, 0.693, 0.143, br ? 0x73869e : typ === 3 ? chili : slate);
            ventPlate(0, 0.291, 0.103, 0.847, 0.39, 4, iron, chrome);
            cut(0, -0.136, 0, 1.132, 0.133, 0.121, amber);
            for (let k of LR) {
              box(0.71 * k, 0.366, 0, 0.063, 0.658, 0.097, steel);
              box(0.872 * k, 0.392, 0, 0.069, 0.499, 0.081, steel);
            }
          });
        }
        for (let j = -1; j < 2; j++)
          pipe([0, 0.134, j * 0.864], [0, 0.134, j * 0.864 + 0.093], 1.181 - abs(j) * 0.097, slate, 0, OCT);
        if (typ === 3)
          for (let j = -2; j <= 2; j++)
            for (let k of LR)
              reliefSpine(0.224 * k, 1.184 - abs(j) * 0.098, j * 0.743 + k * 0.24, 1.154 - 0.116 * abs(j));
        else
          for (let k of LR) {
            cut(0.481 * k, 1.21, 0.363, 0.292, 0.443, 1.147, br ? yellow : chili);
            cut(0.481 * k, 1.381, 0.356, 0.18, 0.186, 0.763, br ? gold : amber);
          }
        at(0, 0.091, -1.964, 0, () => spineTail(t, typ, 0.695, typ === 3 ? 0.531 * sin(u * 0.858) : 0.13));
        if (br) {
          const tip = [0.371 * sin(t), 4.924 + 0.261 * sin(1.2 * t) - fire * 0.33, 2.698 + fire * 0.919],
            path = [[0, 0.025, 1.228], [0, 0.751, 2.06], [0, 2.231, 2.428], [0, 3.56, 2.348], tip];
          mount('颈部', path[0], () => {
            sweep(path, (s) => 0.819 - 0.327 * s, steel, 0, 12, 4);
            for (let j = 0; j < 9; j++) {
              let k = (j + 0.452) / 10;
              pipe(spline(path, k), spline(path, k + 0.038), 0.827 - 0.31 * k, j > 5 ? amber : tin, 0, ROUND);
            }
            pipe(spline(path, 0.777), tip, 0.572, amber, 0, ROUND);
            mount('头部', tip, () => {
              tilt(...tip, 0.038 + 0.09 * sin(t * 1.641) - 0.163 * fire, () =>
                skull(typ, clamp(0.244 + 0.154 * sin(t * 2.32) + fire)),
              );
            });
          });
        } else {
          mount('头部', [0, 0.155, 1.712], () => {
            at(0, 0.155, 1.712, 0.083 * sin(t * 1.51 + typ), () =>
              tilt(0, 0, 0, (tr ? -0.169 : 0.216) + 0.11 * sin(t * 2 + typ) - fire * 0.606 + 0.167 * run, () =>
                skull(typ, clamp(0.13 + fire + 0.12 * sin(t * 2))),
              ),
            );
          });
        }
      });
    }),
  );
}

function flying(t) {
  let a = (t * PI) / 11.5 + 0.23,
    g = phase(t, 23.42, 26.96, 28.616, 31.693),
    join = uFire(t - 1);
  let c = [-3.264 + 4.348 * sin(a), 10.816 + 0.705 * sin(a * 2.87), -4.61 - 4.791 * cos(a)];
  c = mix(c, [-3.981 + (t - 26) * 1.617, 6.18 + 0.176 * (27.373 - t) ** 2, 3.584 + 2.816 * cos(0.95 * t)], g);
  const peel = phase(t, 27.324, 29.119, 29.562, 31.473);
  c = V(c, [-0.783 * peel, -1.194 * peel, -2.728 * peel]);
  c = mix(c, [-2.893 + sin(a), 10.41, -0.319], join);
  return c;
}
function bird(t, u) {
  flightFrame(t, u, () => {
    hull(
      [
        [-1.117, 0, 0.283, 0.216],
        [-0.343, 0, 0.694, 0.472],
        [0.561, 0, 0.668, 0.426],
        [1.17, 0, 0.333, 0.252],
      ],
      slate,
    );
    cut(0, 0.243, 0.417, 0.883, 0.593, 1.236, chili);
    mount('头部', [0, 0, 1.011], () => {
      hull(
        [
          [0.858, 0.133, 0.273, 0.217],
          [1.372, 0.136, 0.431, 0.35],
          [2.376, 0.047, 0.231, 0.19],
          [2.823, 0.021, 0.034, 0.045],
        ],
        amber,
      );
      pipe([0, 0.154, 1.47], [0, 0.93, 0.487], 0.226, chili, 0, CONE);
    });
    for (let s of LR) {
      mount('头部', [0, 0, 1.011], () => {
        dexEye(s, 0.397, 0.17, 1.44, 0.216);
      });
      if (s > 0) bounceBox(0, 0, 0.176, 1.372, 0.839, 2.467, slate);
      wingFrame(t, s, () => {
        mount(sideName(s) + '翼', O, () => {
          tilt(0, 0, 0, PI / 2, () => {
            const p = (a) => a.map(([x, y]) => [x * s, y]);
            relief(
              p([
                [0, -0.58],
                [0.076, 0.64],
                [1.63, 0.341],
                [3.842, -1.058],
                [2.662, -0.861],
                [1.321, -0.833],
              ]),
              0,
              0.174,
              silver,
            );
            relief(
              p([
                [0.632, 0.429],
                [1.615, 0.276],
                [3.628, -0.955],
                [1.583, -0.578],
              ]),
              -0.1,
              0.089,
              tin,
            );
            relief(
              p([
                [1.57, 0.37],
                [3.991, -1.036],
                [2.854, -0.593],
                [1.368, 0.258],
              ]),
              -0.063,
              0.131,
              chili,
            );
            for (let j = 0; j < 3; j++)
              bar([(0.723 + j * 0.38) * s, -0.711, -0.173], [(1.616 + j * 0.38) * s, -0.53, -0.173], 0.041, iron);
          });
          const x = 0.979 * s;
          mount('翼下挂架', [x, -0.236, 0], () => {
            pipe([x, -0.236, -0.998], [x, -0.236, 0.098], 0.202, slate, 0, ROUND);
            pipe([x, -0.236, -0.999], [x, -0.236, -1.133], 0.119, orange, 0.733);
            pipe([x, -0.236, 0.055], [x, -0.236, 0.146], 0.222, steel, 0, ROUND);
            pipe([x, -0.236, 0.136], [x, -0.236, 0.152], 0.159, ink, 0, ROUND);
            if (s > 0 || u < releasedAt || u > 32.341)
              mount('导弹', [x, -0.236, 0.1], () => {
                at(x, -0.236, 1.314 - (s < 0 && u > 32 ? 1 - smooth(32.341, 33.421, u) : 0) * 1.27, 0, warhead);
              });
          });
          if (s < 0) wingTip = pt(x, -0.236, 1.314);
        });
      });
      mount(sideName(s) + '脚爪', [s * 0.412, -0.184, -0.82], () => {
        cut(s * 0.412, -0.184, -1.113, 0.417, 0.371, 0.818, tin);
        for (let k of LR)
          pipe(
            [s * 0.392 + k * 0.113, -0.228, -1.49],
            [s * 0.392 + k * 0.113, -0.414, -1.879],
            0.113,
            yellow,
            0,
            CONE,
          );
      });
    }
    mouths[4] = pt(0, 0.019, 2.784);
  });
}
function stream(a, b, w, q, c, t) {
  if (q < 0.004) return;
  let end = mix(a, b, smooth(0, 0.331, q)),
    W = w * sqrt(q);
  pipe(a, end, W * 0.344, c, 1.86, ROUND);
  pipe(a, end, W * 0.224, white, 3.933, OCT);
  const v = norm(sub(end, a)),
    n = norm(cross(v, Z)),
    j = cross(n, v);
  for (let i = 0; i < 24; i++) {
    let f = mod(i / 24 + t * 0.981, 1),
      r = W * (1.08 + 0.441 * sin(41 * f + t * 14)) * (0.36 + 1.244 * f);
    let p = mix(a, end, f),
      ang = noise1(i + 138) * TAU;
    if (w > 0.19) {
      let a1 = ang + t * 4.74;
      let v = V(p, V(mul(n, cos(a1) * r * 0.89), mul(j, sin(a1) * r * 0.89)));
      puff(v, 1.019 * r, 0xff430c, 1.52 * q, 1, 1.042 + 0.74 * f, a1);
      puff(V(v, mul(j, noise1(i) * f * 0.411)), 0.281 * r, 0xffd05b, q * 2.009, 1, 1.7, a1);
    }
    p = V(p, V(mul(n, r * 0.477 * cos(ang)), mul(j, r * 0.548 * sin(ang))));
    puff(p, r, c, 0.771 * q, 2);
    if (i % 6 === 0 && w > 0.23) puff(p, r * 1.37, yellow, 0.479 * q);
  }
  exhaleGas(a, end, v, W, q, t, c);
  puff(end, W * 4.35, c, 1.296 * q, 2);
  puff(a, W * 3.28, 0xff9535, 0.982 * q, 2);
  light(...end, 3.818, c, q * 3.737);
  light(...a, 2.25, c, 1.826 * q);
}
function explosion(p, u, k = 1, axis = Y, code = 719) {
  if (u < 0 || u > 3.33) return;
  detonation(p, u, k, axis, code);
  if (u > 1.97) return;
  let flash = exp(-4.42 * u);
  light(...V(p, [0, 0.95, 0]), k * 6.15, orange, 8.12 * flash);
  puff(p, 5.68 * k * (0.296 + u), orange, 4.27 * flash);
  for (let i = 1; i <= 73; i++) {
    let roll = noise1(i) * TAU,
      r = k * (0.513 + noise1(i + 27) * 2.855),
      x = r * cos(roll),
      z = r * sin(roll),
      q = [x * u, 1.283 + noise1(i + 76) * 5.91, z * u];
    let a = V(p, [q[0], q[1] * u - 5.39 * u * u, q[2]]);
    if (a[1] < 0.03) continue;
    if (i % 4 === 0) at(...a, 0, () => obj(ROCK, 0, 0, 0, 0.123 * k, 0.241 * k, 0.191 * k, 0x6a3730, 0.19));
    else {
      puff(a, 0.151 * k, 0xffad47, 2.681 * (1 - u * 0.746), 1, 2.613, atan2(-x, q[1] - 10 * u));
      puff(a, 0.331, orange, flash * 0.951);
    }
  }
  for (let i = 1; i < 30; i++) {
    let a = i * 2.39996,
      r = k * (0.45 + u * 2.3) * noise1(i + 147),
      q = V(p, [r * cos(a), 0.08 + u * (1.4 + noise1(i + 558) * 2.91), r * sin(a)]);
    puff(
      q,
      k * (1.227 + u * 0.77),
      dye(0xffb048, 0x875d51, smooth(0.07, 0.541, u)),
      0.23 * (1 - smooth(0.22, 1.41, u)),
      3,
    );
  }
}
function fireStage(t, u) {
  const q = phase(u, 3.35, 4.25, 6.18, 6.9),
    aim = laserSpot(u);
  for (let i = 0; i < 2; i++) stream(eyes[i], V(aim, [(i - 0.5) * 0.362, 0, 0]), 0.146, q, 0xf842fa, t);
  for (let time of [4.03, 5.14, 6.066]) explosion(laserSpot(time), u - time, 0.604, Y, round(time * 689));
  const hit = (time, part, size, axis) => {
    const h = u - time;
    if (h >= 0 && h < 3.33) {
      const p = hitPoint(t - h, time, part);
      explosion(p, h, size, axis, round(time * 89));
    }
  };
  hit(10.946, 'smash', 1.047, Y);
  hit(16.515, 'shin', 0.762, [-1, 0.45, 0.21]);
  hit(22.287, 'swat', 0.547, [-0.73, 0.17, 0.53]);
  if (u >= releasedAt && u < arrivalAt) {
    const p = missile(t, u),
      v = missileAxis(t, u),
      flame = missilePlume(t, u);
    look(p, V(p, v), warhead);
    puff(flame, 0.451, 0xffdd89, 1.47, 2);
    light(...flame, 1.865, 0xff8331, 1.491);
    wake((h) => missilePlume(h, h + u - t), t, min(u - releasedAt, 0.742), 23, 0.147, 0xff9c48, 0.689, 1.011, 0.352);
  }
  hit(arrivalAt, 'chest', 1.02, [-1, 0.383, 0.779]);
  for (let i = 0; i < 5; i++) {
    let f = uFire(u - i * 0.258);
    if (i === 4) {
      if (f > 0.01) stream(mouths[i], headPoint, 0.097, f, 0x64dfff, t);
      continue;
    }
    let c = [0xff6b23, 0xffad35, 0xff5445, 0xffb845][i],
      dst = i === 3 ? bootHit : i === 2 ? headPoint : bodyHit;
    stream(
      mouths[i],
      V(dst, [0.18 * sin(17 * t + i), 0.243 * cos(12 * t) + 0.183 * i, 0.09]),
      i === 0 ? 0.356 : 0.221,
      f,
      c,
      t + 0.22 * i,
    );
  }
  for (let k = 0; k < 4; k++)
    hit(35.218 + k * 1.042, k === 2 ? 'shin' : 'chest', k === 2 ? 0.982 : 0.537, [-1, 0.671, 0.493]);
}
let event = null;
function timeOf(t) {
  if (tour) return t;
  if (event != null) return mod(32.92 + t - eventAt, 46);
  return t % 46;
}
function compose(t, camera) {
  const u = timeOf(t);
  mouths = [];
  section('大力神', () => giant(t, u));
  section('钢锁', () => rex(t, u));
  for (let i = 1; i < 4; i++) section(scene.roles[i + 1], () => quadDino(t, u, i));
  section('飞标', () => bird(t, u));
  fireStage(t, u);
  battleAir(t, u, camera);
  for (let j = 0; j < 5; j++) light(0.4, -0.493, -8 + 4 * j, 3.416, orange, 1.756 + 0.218 * sin(t * 5 + j));
  for (let i = 0; i < (low ? 123 : 263); i++) {
    let u = mod(noise1(i + 674) + t * (0.22 + 0.313 * noise1(i)), 1),
      z = 18 * (noise1(i + 79) - 0.5),
      x = cliffEdge(z) + 0.4 * sin(t * 1.47 + i) + u * 0.5;
    puff([x, -0.578 + u * 4.156, z], 0.121 * noise1(i + 633), orange, (1 - u) * 1.95, 1, 2, 0.143 * sin(t + i));
  }
  for (let j = 0; j < 66; j++) {
    let u = mod(t * 0.135 + noise1(j + 73), 1);
    puff([rnd(-12, 12) + 4.36 * u, u * 1.073, rnd(-8, 6)], 1.826, 0xefbd8a, 0.078 * sin(PI * u), 3);
  }
}
function shake(c, t) {
  let amp =
    0.068 *
    (pulse(t, 10.989, 0.335) +
      pulse(t, 16.628, 0.251) +
      pulse(t, 22.446, 0.221) +
      pulse(t, 29.318, 0.21) +
      pulse(t, 38.37, 0.31));
  c.eye = V(c.eye, [amp * sin(77 * t), amp * cos(56 * t), 0]);
  return c;
}
function defaultCam(i, t) {
  let u = timeOf(t);
  if (i === 1) return view([-5.67, 3.851, 0.238], 19, 17, 20.97, 41);
  if (i === 2) return view([5.21, 7.964, -0.36], -36, -10, 12.045, 37);
  if (i === 3)
    return view([-3.531 + 1.824 * phase(u, 12.71, 15.991, 16.625, 18.51), 4.728, -0.124], 21, 8, 12.242, 36);
  if (i === 4) return view([0, 2.371, 0], 48, 31, 29.913, 45);
  if (i === 5) return view(flying(u), -28 + u * 14, 27 + 7 * cos(u * 0.381), 10.732, 40);
  return view([-0.95, 5.442, 0], 1.5, 13, 28.081, 37.95);
}
function movie(t) {
  return shake(
    sequence(t, [
      [0, '裂谷两岸', (u) => view([-0.893, 5.326, 0.234], lerp(-9, 6, u), 16 - 10 * u, 30.982 - 3.866 * u, 39)],
      [
        2.411,
        '红光锁定',
        (u) => ({ ...view([4.83, 9.841, -0.176], -45 + u * 14, -7, 9.618 - u * 0.736, 39), aperture: 1.62 }),
      ],
      [3.531, '破坏光束', (u) => view([1.358, 4.624, -0.358], -28 + 19 * u, 6 + 10 * u, 21.421, 41)],
      [6.785, '大力神', (u) => view([4.761, 7.942, 0.04], -31 + 7 * u, -9 - 4 * u, 12.51 + 5.116 * u, 39)],
      [9.766, '重击', (u) => view([1.71, 4.116, 1.12], 1 + 15 * u, 18 - 12 * u, 18.52 + 1.661 * u, 42)],
      [10.536, '拳落岩层', (u) => shotOverRift(t, t), [0.611, 0.241]],
      [12.3, '铁渣冲锋', (u) => view([-3.332 + 4.214 * u, 2.011, 3.134], 8 - 13 * u, 7, 13.93, 39)],
      [
        15.91,
        '重心转移',
        (u) => ({ ...view([2.111, 2.875, 1.786], -7 + u * 28, 7, 12.33 + u * 0.766, 46), bank: -4 + 4 * u }),
      ],
      [17.3, '钢锁迎战', (u) => view([-2.812 + 3.234 * u, 4.873, 0.067], 12 - 11 * u, 9, 14.934 + 1.704 * u, 38)],
      [
        18.892,
        '咬合',
        (u) => ({ ...view([0.175, 5.391, -0.476], 10 - 8 * u, 3 - u * 5, 12.443 - 2.146 * u, 38), aperture: 1.447 }),
      ],
      [21.211, '反击', (u) => view([-0.713, 4.412, 0.714], -14 - 9 * u, 8, 21.854 + u * 2.447, 40)],
      [
        24,
        '飞标俯冲',
        (u) => {
          let p = flying(t);
          return view(
            mix(p, [1.5, 6.33, 0.098], smooth(0.514, 1, u)),
            11 - 27 * u,
            18 - 13 * u,
            11.851 + u * 7.812,
            39,
          );
        },
      ],
      [
        27.162,
        '翼下离架',
        (u) => {
          let aim = t <= arrivalAt ? missile(t, t) : hitPoint(t, t, 'chest');
          return { ...view(aim, -35 - 34 * u, 6 + u * 9, 7.213 + u * 2.932, 41), bank: 6 - 10 * u, aperture: 1.472 };
        },
      ],
      [29.326, '熔岩之上', (u) => view([-0.176, 3.961, 0.283], -36 + 36 * u, 27 - 8 * u, 29.303 - 4.723 * u, 41)],
      [33.531, '机器恐龙齐射', (u) => view([-0.827, 5.127, 0.297], -10 + 21 * u, 11 + 7 * u, 27.594, 40)],
      [35.713, '失衡支撑', (u) => view([3.869, 4.124, 1.22], -11 + u * 26, 5 + 6 * u, 19.76, 44)],
      [37.861, '五路合击', (u) => view([-0.51, 5.428, 0.347], 13 - u * 12, 17 + u * 8, 29.132 + u * 2.23, 39)],
      [40.543, '余烬', (u) => view([-0.321, 4.073, 0.473], 14 + 14 * u, 17 + u * 8, 25.612 + 5.851 * u, 41)],
    ]),
    t,
  );
}
return {
  ink: true,
  overview: () => view([-0.674, 4.674, 0], 10, 28, 30.721, 41),
  flightSpeed: 10,
  roles: ['大力神', '钢锁', '铁渣', '淤泥', '嚎叫', '飞标'],
  track(i, t) {
    const u = timeOf(t);
    if (!i) {
      const k = constructionPose(t, u);
      const target = inConstruction(k, () => pt(0, -0.94, 0.493));
      return view(target, -29 + (0.149 * k.turn) / D, 12, 22.383, 43);
    }
    if (i === 5) {
      // Drop to the flyer's level to keep the strike clear of the jaws below.
      const dive = phase(u, 23.4, 27.2, 29.7, 33.75);
      return view(flying(u), -34 + 9 * sin(u * 0.321) + 31 * dive, 21 + 6 * cos(u * 0.263) - 11 * dive, 13.52, 44);
    }
    // Leave room for the raised neck and follow the airborne recoil of the largest biped.
    const { x, z, yaw } = dinoBase(i - 1, u);
    const f = [0, 1.157, 0.534, 0.632, 0.359][i];
    // Orbit behind the airborne pass instead of letting the wings cover the head.
    const crossOver = i === 1 ? phase(u, 21.9, 25.62, 28.7, 33.76) : 0;
    const target = [x + sin(yaw) * f, [0, 4.182 + 1.38 * rexRecoil(u), 2.16, 4.658, 1.926][i], z + cos(yaw) * f];
    return view(
      target,
      [0, 18, 28, -31, -36][i] + 6 * sin(t * 0.518) - 64 * crossOver,
      [0, 18, 21, 36, 25][i] + 11 * crossOver,
      [0, 15.92, 10.627, 18.346, 10.61][i],
      43,
    );
  },
  shadow: [20, 18, 69],
  center: [0, 4, 0],
  near: 0.101,
  minPitch: 1,
  maxDist: 52,
  make() {
    section('熔岩峡谷', sand);
    section('山脊和岩台', additionalScenery);
    section('裂隙边缘的熔壳', faultLips);
    headD = prefab(buildHelmet);
    torsoD = prefab(buildChest);
  },
  frame: compose,
  view: defaultCam,
  tour: movie,
  env: (t) => ({
    dir: [-0.738, 0.66, -0.347],
    sun: 0xffd7b0,
    hemi: 0xacc8ff,
    under: 0xb07668,
    zenith: 0x0c1d51,
    horizon: 0x465eab,
    haze: 0x616599,
    fog: [0.018, 26, 4, 16],
    sky: 0.702,
    reflectivity: 0.791,
    key: 2.082,
    cloud: 0.437,
    beam: 0.00238,
    grade: [1.033, 0.992, 1.023, 1.064],
    filter: [0.119, 0.218, 3.28, 0.451],
  }),
  reset() {
    event = null;
  },
  activate() {
    event = 1;
    return '五路齐攻';
  },
  tap() {
    return true;
  },
};
