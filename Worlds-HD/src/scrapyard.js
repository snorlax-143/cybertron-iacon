// The dry riverbed between the towers doubles as the compactor's yard.
const sand = 0xc79762,
  sandstone = 0xab7041,
  dust = 0xd6ac74,
  clay = 0x9f5331,
  sepia = 0x785341,
  cedar = 0x6b4130,
  wallTin = 0x9e8774,
  scrapMetal = [0x754d36, 0x925831, 0xb66a39, 0x83442b, 0xa38c72, 0xc69a6a, 0x755c49, 0x573c32, 0x77534a, 0x536060],
  canLabels = [0xae2528, 0xd4541e, 0x527472, 0x41858c, 0xbf873b, 0x81442b, 0xb69a6a, 0x4e637b];
let bales = [];
function can(c, detail = true) {
  drum(0, 0, 0, 0.093, 0.252, c, 0, ROUND, 0.44, 0.43, 1);
  for (let s of LR) {
    drum(0, s * 0.119, 0, 0.096, 0.014, aluminum, 0, ROUND);
    drum(0, s * 0.134, 0, 0.085, 0.023, patina, 0, ROUND);
    if (detail) {
      drum(0, s * 0.147, 0, 0.083, 0.006, aluminum, 0, ROUND);
      drum(0, s * 0.151, 0.032, 0.026, 0.007, rubber, 0, OCT);
    }
  }
  drum(0, 0.071, 0, 0.094, 0.018, 0xedddba);
  drum(0, -0.072, 0, 0.094, 0.012, 0xd4ae73);
  if (detail) bnl(0, 0.002, 0.098, 0.047, 0.01);
}
function bale(n, fine) {
  cut(0, 0, 0, 0.942, 0.935, 0.937, pick(scrapMetal), 0, 0.72, 0.342, 2);
  for (let i = 0; i < 6; i++) {
    const draw = () => {
      for (let j = 0; j < (fine ? 29 : 9); j++) {
        let x = j < 9 ? ((j % 3) - 1) * 0.309 : rnd(-0.402, 0.403),
          y = j < 9 ? (floor(j / 3) - 1) * 0.309 : rnd(-0.407, 0.409),
          z = j < 9 ? 0.451 : rnd(0.473, 0.496);
        const color = j % 9 === 1 ? pick(canLabels) : pick(scrapMetal);
        roll(x, y, z, rnd(-0.428, 0.428), () =>
          tilt(0, 0, 0, rnd(-0.285, 0.285), () => {
            if (j < 9) box(0, 0, 0, rnd(0.275, 0.347), rnd(0.205, 0.331), rnd(0.05, 0.148), color, 0, 0.614, 0.46, 2);
            else if (j % 11 === 1) {
              puck(0, 0, 0.014, 0.089, 0.068, aluminum, 0, 0.28, 0.402, OCT);
              puck(0, 0, 0.052, 0.066, 0.04, patina, 0, 0.55, 0.37, OCT);
            } else {
              box(0, 0, 0, rnd(0.067, 0.206), rnd(0.021, 0.091), rnd(0.041, 0.079), color, 0, 0.49, 0.504);
              if (j % 3 === 0) box(0, 0.025, 0.031, 0.151, 0.021, 0.038, aluminum);
            }
          }),
        );
      }
      if (fine)
        for (let j of LR) {
          let x = j * 0.292;
          bar([x, -0.481, 0.482], [x + 0.031, 0.066, 0.518], 0.023, oil);
          bar([x + 0.031, 0.066, 0.518], [x - 0.021, 0.492, 0.497], 0.023, patina);
        }
    };
    if (i < 4) at(0, 0, 0, (i * PI) / 2, draw);
    else tilt(0, 0, 0, i === 4 ? PI / 2 : -PI / 2, draw);
  }
}
function makeBales() {
  bales = Array.from({ length: 6 }, (_, i) => prefab(() => bale(i, i < 4)));
}
function stack(x, z, across, deep, n, d, yaw, high = true) {
  at(x, 0, z, yaw, () => {
    for (let j = 0; j < across; j++)
      for (let k = 0; k < deep; k++) {
        let h = max(1, round(n + rnd(-n * 0.59, 1.1)));
        for (let f = 0; f < h; f++) {
          let a = (j - across * 0.5 + 0.5) * d,
            b = (k - (deep - 1) * 0.5) * d;
          let detail = high && k === deep - 1 && f < 4;
          at(
            a + rnd(-0.035, 0.035),
            d * (f + 0.489),
            b + rnd(-0.044, 0.044),
            (floor(rnd(4, 8)) * PI) / 2 + rnd(-0.066, 0.066),
            () => {
              if (high) scale(d * 0.99, pick(detail ? bales.slice(0, 4) : bales.slice(4)));
              else {
                cut(0, 0, 0, d * 0.983, d * 0.996, d * 0.986, pick(scrapMetal), 0, 0.842, 0.128, 2);
                if (k === deep - 1) {
                  for (let m = 0; m < 4; m++)
                    box(
                      rnd(-0.351, 0.356) * d,
                      rnd(-0.316, 0.324) * d,
                      d * 0.468,
                      d * rnd(0.19, 0.46),
                      d * rnd(0.068, 0.411),
                      d * rnd(0.094, 0.152),
                      pick(scrapMetal),
                      0,
                      0.62,
                      0.31,
                      2,
                    );
                }
              }
            },
          );
        }
      }
  });
}
function eroded(x, z) {
  const v = hypot(x, z * 0.89);
  return (
    smooth(3.6, 15, v) *
      (0.193 + 0.37 * sin(x * 0.674 + z * 0.384) * sin(x * 0.643 - z * 0.458) + 0.128 * cos(x * 2.021 + z)) -
    0.012
  );
}
function sandBasin() {
  const side = 77,
    d = 0.58,
    grid = [];
  for (let i = 0; i <= side; i++) {
    let row = [];
    grid.push(row);
    for (let j = 0; j <= side; j++) {
      let x = d * (i - side * 0.5) + rnd(-0.144, 0.145),
        z = d * (j - side * 0.5) + rnd(-0.153, 0.144);
      row.push([x, eroded(x, z), z]);
      if (i * j) {
        const a = grid[i - 1][j - 1],
          b = grid[i - 1][j],
          c = row[j],
          e = row[j - 1],
          p = tint(sand, rnd(0.968, 1.026));
        tri(a, b, c, p, 0, 0.912, 0.022, 2);
        tri(a, c, e, p, 0, 0.922, 0.027, 2);
      }
    }
  }
  drum(0, -0.712, 0, 99, 0.196, sand, 0, DISC, 0.936, 0.034, 2);
  for (let i = 0; i < 3700; i++) {
    let a = rnd(0, TAU),
      r = rnd(1.64, 13.13),
      x = cos(a) * r,
      z = sin(a) * r,
      h = eroded(x, z);
    if (abs(x) < 2.79 && z < 2.689 && z > -3.21 && rnd() < 0.734) continue;
    let k = rnd(0.013, 0.116) * (r < 3 ? 0.452 : 1) * (0.5 + 0.9 * rnd() ** 3),
      c = tint(pick([sand, dust, sepia, wallTin, clay, patina]), rnd(0.845, 1.068));
    at(x, h + rnd(-0.012, 0.014), z, a * 2.17, () =>
      obj(i % 4 ? BOX : ROCK, 0, 0, 0, k * (i % 2 ? 1 : 2), k * 0.51, k, c, 0, 0.933, 0.131, 2),
    );
  }
  // Parallel imprints left on the hard pan.
  for (let j = 0; j < 68; j++) {
    const z = -0.91 - j * 0.127,
      x = -1.471 + 0.009 * j - 0.00078 * j * j;
    for (let s of LR) {
      const y = eroded(x + s * 0.667, z);
      if (y < -0.018 || y > 0.057) continue;
      at(x + s * 0.667, y + 0.003, z, j * 0.0093, () => {
        box(0, 0, 0, 0.304, 0.005, 0.072, 0x9d6b46, 0, 0.88, 0.021, 2);
        box(0, 0.003, 0, 0.233, 0.003, 0.047, 0xb98054, 0, 0.88, 0.021, 2);
      });
    }
  }
}
function rubbish(x, z, r, n, h = 0.4) {
  for (let j = 0; j < n; j++) {
    let a = rnd(0, TAU),
      u = sqrt(rnd()),
      v = rnd(0.107, 0.566),
      y = h * (1 - u * u) * rnd(0.05, 0.79),
      c = pick(scrapMetal);
    const px = x + cos(a) * u * r,
      pz = z + sin(a) * u * r;
    at(px, y + eroded(px, pz), pz, rnd(0, PI), () =>
      tilt(0, 0, 0, rnd(-0.65, 0.65), () =>
        roll(0, 0, 0, rnd(-1.04, 1.04), () => {
          if (j % 19 === 0) scale(0.77 + rnd() * 0.644, () => can(pick(canLabels), false));
          else if (j % 9 === 0) drum(0, 0, 0, v * 0.44, v * 0.74, c, 0, OCT, 0.686, 0.454, 2);
          else if (j % 16 === 1) {
            hoop(0, 0, 0, v * 0.61, rubber, 0, TIRE);
            drum(0, 0, 0, v * 0.417, v * 0.186, oxide, 0, ROUND);
          } else if (j % 6)
            box(0, 0, 0, v * 1.645, v * rnd(0.11, 0.532), v * rnd(0.316, 1.294), c, 0, 0.737, 0.389, 2);
          else obj(ROCK, 0, 0, 0, v, v * 0.66, v * 0.821, pick([dust, sand, patina]), 0, 0.868, 0.066, 2);
        }),
      ),
    );
  }
}
function salvage() {
  stack(-4.159, 1.18, 2, 2, 2, 0.736, 0.362);
  stack(-5.359, -0.454, 3, 2, 4, 0.699, 0.39);
  stack(4.888, 0.425, 3, 2, 3, 0.721, -0.656);
  stack(5.196, 2.364, 2, 1, 2, 0.818, -0.626);
  stack(-0.842, -6.799, 4, 3, 3, 0.811, 0.22);
  for (let [x, z, r, n, h] of [
    [-3.776, 1.913, 1.055, 61, 0.45],
    [-3.761, 3.575, 1.462, 131, 0.517],
    [3.79, 2.411, 1.155, 106, 0.49],
    [5.433, -1.271, 1.366, 72, 0.572],
    [-2.476, -2.476, 0.869, 77, 0.38],
    [-0.631, -4.871, 1.302, 93, 0.469],
    [5.389, 4.947, 1.764, 118, 0.654],
    [-5.86, -0.082, 1.121, 54, 0.43],
    [-1.123, 5.448, 1.477, 58, 0.258],
  ])
    rubbish(x, z, r, n, h);
  for (let i = 0; i < 21; i++) {
    const a = (TAU * (i + 0.157)) / 21,
      r = rnd(11.171, 16.61);
    stack(sin(a) * r, cos(a) * r, floor(rnd(3, 6)), 2, floor(rnd(2, 9)), rnd(0.734, 1.118), a + PI, false);
  }
  for (let j = 0; j < 31; j++) {
    const x = rnd(-5.851, 6.282),
      z = rnd(-5.369, 5.756);
    if (abs(x) < 2.48 && z < 2.33 && z > -3.255) continue;
    at(x, eroded(x, z) + 0.08, z, rnd(0, TAU), () =>
      tilt(0, 0, 0, rnd(1.25, 1.66), () => scale(rnd(0.671, 1.433), () => can(pick(canLabels), true))),
    );
  }
}

function highrise(h, w, d, trash) {
  const c = pick(trash ? scrapMetal : [0x886a59, 0x625152, 0x685550, 0x8e6a51, 0x795845]);
  const tiers = floor(rnd(2, 5));
  for (let j = 0; j < tiers; j++) {
    const y = (h * j) / tiers,
      a = h / tiers,
      sz = 1 - j * 0.116;
    bevel(0, y + a * 0.5, 0, w * sz, a, d * sz, tint(c, rnd(0.8, 1.16)), 0, 0.776, 0.131, trash ? 2 : 1);
    if (!trash) {
      let s = ceil(a * 0.64);
      for (let l = 0; l < s; l++) {
        bevel(0, y + (a * (l + 0.617)) / s, 0, w * sz + 0.065, 0.436, d * sz + 0.065, tint(c, 0.51), 0, 0.511, 0.399);
        box(0, y + (a * (l + 0.353)) / s, 0, w * sz + 0.168, 0.115, d * sz + 0.168, c);
      }
      for (let i = 0; i < 6; i++)
        box(w * sz * (i * 0.191 - 0.478), y + a * 0.5, 0, 0.122, a, d * sz + 0.093, tint(c, 0.894));
      for (let i = 0; i < 4; i++)
        box(0, y + a * 0.5, d * sz * (i * 0.3 - 0.45), w * sz + 0.096, a, 0.106, tint(c, 0.944));
    } else {
      for (let l = 0; l < a; l += 0.871) {
        let x = w * sz,
          z = d * sz;
        bevel(
          rnd(-0.091, 0.083),
          y + l + 0.377,
          rnd(-0.143, 0.108),
          x * rnd(0.918, 1.085),
          0.812,
          z * rnd(0.971, 1.107),
          pick(scrapMetal),
          0,
          0.662,
          0.326,
          2,
        );
        box(0, y + l + 0.782, 0, x * 1.027, 0.097, z * 1.039, tint(c, 0.472));
        for (let i = 0; i < 5; i++) {
          box(
            x * (i * 0.199 - 0.396),
            y + l + 0.393,
            0,
            x * 0.183,
            0.727,
            z * rnd(1.073, 1.283),
            pick(scrapMetal),
            0,
            0.846,
            0.134,
            2,
          );
        }
      }
    }
  }
  if (trash) {
    for (let j = 0; j < 7; j++)
      box(
        rnd(-0.257, 0.251) * w,
        h,
        rnd(-0.227, 0.251) * d,
        0.882,
        rnd(0.266, 2.11),
        0.821,
        pick(scrapMetal),
        0,
        0.732,
        0.134,
        2,
      );
  } else if (rnd() < 0.37) {
    drum(0, h + 0.633, 0, 0.462, 1.321, patina);
    drum(0, h + 2.512, 0, 0.056, 4.081, oil);
  }
}
function skyway() {
  const start = [-15, 5.4, -16],
    end = [16, 4.37, 3];
  const q = (k) => [
    lerp(start[0], end[0], k) + 3.206 * sin(PI * k),
    lerp(start[1], end[1], k),
    lerp(start[2], end[2], k) - 3.913 * sin(PI * k),
  ];
  for (let i = 0; i < 24; i++) {
    if (i === 14 || i === 15) continue;
    let a = q(i / 24),
      b = q((i + 1) / 24);
    if (i % 3 === 0) {
      let p = [a[0], 0, a[2]];
      bar(p, a, 0.961, sepia, 0, 0.774, CUT);
      for (let s of LR) bar(mix(p, a, 0.682), V(a, [s * 1.263, 0, -s * 0.461]), 0.364, patina);
    }
    look(a, b, (l) =>
      tilt(0, 0, 0, i === 13 ? 0.267 : i === 16 ? -0.126 : 0, () => {
        bevel(0, 0, l / 2, 2.832, 0.486, l + 0.164, wallTin, 0, 0.823, 0.095, 2);
        box(0, 0.248, l / 2, 2.738, 0.076, l + 0.059, patina);
        for (let s of LR) {
          box(s * 1.311, 0.399, l / 2, 0.194, 0.324, l + 0.193, wallTin);
          box(s * 1.358, 0.771, l / 2, 0.107, 0.088, l + 0.171, oil);
          box(s * 1.358, 0.621, l / 2, 0.063, 0.466, 0.078, oxide);
        }
        if (i === 13 || i === 16)
          for (let j = 0; j < 11; j++)
            pipe(
              [rnd(-1, 1), 0, l * 0.46],
              [rnd(-1, 1), -0.514, i === 13 ? l + rnd(0, 0.985) : -rnd(0, 0.81)],
              0.023,
              oxide,
            );
      }),
    );
  }
}
function skyline() {
  for (let i = 0; i < 87; i++) {
    const a = (TAU * i) / 87,
      r = rnd(20.8, 40.77),
      g = (i + 0.5) % 5 === 0.5,
      h = 6 + sqrt(rnd()) * (g ? 23 : 13);
    at(r * sin(a), -0.746, r * cos(a), a + PI + rnd(-0.373, 0.472), () =>
      roll(0, 0, 0, i % 16 ? 0.0 : 0.139, () => highrise(h, rnd(2.2, 5.83), rnd(2, 4.71), i % 3 === 0)),
    );
  }
  for (let [x, z, a] of [
    [-9.3, -7.5, 0.711],
    [8.708, -7.22, -0.27],
    [8.66, 6.762, -2.211],
    [-4.21, 9.184, 2.55],
  ]) {
    at(x, 0, z, a, () => {
      bevel(0, 0.728, 0, 5.59, 1.461, 2.782, clay, 0, 0.715, 0.15, 2);
      for (let i = 0; i < 3; i++) {
        let h = rnd(4, 12.316);
        obj(TAPER, i * 1.353 - 1.33, h / 2, 0, 1.104, h, 1.104, sepia, 0, 0.731, 0.137, 2);
        for (let j = 0; j < 5; j++)
          drum(i * 1.353 - 1.33, h - j * 0.391, 0, 0.414 + j * 0.013, 0.189, j % 2 ? oxide : wallTin);
      }
    });
  }
  skyway();
}
function billboard() {
  for (let s of LR) {
    const a = [1.62 * s, 4.904, 0];
    pipe([1.62 * s, 0, 0], a, 0.147, cedar);
    pipe([1.62 * s, 0.138, -1.38], mix(a, [1.62 * s, 0, 0], 0.236), 0.061, patina);
    for (let j = 0; j < 3; j++) bar([s * 1.62, 0.182 + j, 0], [-s * 1.62, 1.238 + j, 0], 0.073, cedar);
  }
  roll(0, 4.67, 0, -0.105, () => {
    bevel(0, 0, 0, 4.95, 2.48, 0.186, oil, 0, 0.54, 0.362, 1);
    box(0, 0, 0.104, 4.806, 2.318, 0.071, 0xae3e26, 0, 0.65, 0.225, 2);
    box(0, 0.031, 0.149, 4.588, 2.021, 0.041, 0xe5b369, 0, 0.69, 0.079, 2);
    for (let i = 0; i < 9; i++) box(-2.119 + i * 0.53, 0, -0.121, 0.132, 2.551, 0.086, patina);
    for (let s of LR) bevel(0, 0.872 * s, -0.198, 4.978, 0.122, 0.122, oxide);
    bnl(-1.118, 0.071, 0.222, 0.798, 0.094);
    type('BUY', 0.851, 0.434, 0.198, 0.48, 0x532819, 0.024);
    type('LARGE', 0.911, -0.156, 0.202, 0.464, 0x8e271b, 0.023);
    type('EVERY DAY', 0.911, -0.671, 0.199, 0.171, rubber, 0.021);
    for (let i = 0; i < 154; i++) {
      const s = pick(LR),
        x = rnd(-2.253, 2.249),
        y = s * (0.998 - rnd() ** 4 * 0.803);
      roll(x, y, 0.179 + 0.000041 * i, rnd(0, 2), () =>
        box(0, 0, 0, rnd(0.012, 0.086), rnd(0.02, 0.204), 0.014, pick(scrapMetal), 0, 0.772, 0.137, 2),
      );
    }
    for (let j = 0; j < 4; j++) {
      let x = (j - 1.51) * 1.312;
      pipe([x, 1.112, -0.179], [x, 1.36, 0.531], 0.048, patina);
      tilt(x, 1.348, 0.533, 0.581, () => {
        bevel(0, 0, 0, 0.419, 0.169, 0.287, oil);
        box(0, -0.091, 0, 0.363, 0.037, 0.218, ivory, 0.34);
      });
    }
  });
}
function lampPost(x, z, a, h) {
  at(x, 0, z, a, () =>
    roll(0, 0, 0, a * 0.084, () => {
      drum(0, 0.388, 0, 0.124, 0.79, oxide);
      drum(0, h / 2, 0, 0.049, h, patina);
      sweep(
        [
          [0, h - 0.441, 0],
          [0, h, 0],
          [0.39, h + 0.199, 0],
          [1.451, h + 0.302, 0],
        ],
        0.047,
        patina,
        0,
        8,
        4,
      );
      bevel(1.419, h + 0.295, 0, 0.656, 0.117, 0.27, oil);
      bevel(1.415, h + 0.225, 0, 0.561, 0.066, 0.212, 0xffde87, 0.543);
    }),
  );
}
function ride() {
  bevel(0, 0.304, 0, 2.204, 0.476, 4.97, oil);
  for (let s of LR) {
    for (let q of LR) {
      roll(s * 1.062, 0.463, q * 1.722, (s * PI) / 2, () => {
        hoop(0, 0, 0, 0.392, rubber, 0, TIRE);
        drum(0, 0, 0, 0.341, 0.153, oil);
        drum(0, -0.089, 0, 0.274, 0.143, aluminum);
        drum(0, -0.171, 0, 0.161, 0.047, oxide);
      });
    }
  }
  bevel(0, 0.774, 0, 2.219, 0.629, 4.94, 0xb47923, 0, 0.656, 0.341, 2);
  bevel(0, 1.238, -0.39, 2.126, 0.577, 2.791, ochre, 0, 0.687, 0.312, 2);
  for (let s of LR) {
    for (let j = 0; j < 3; j++) {
      const z = j * 1.116 - 1.38;
      box(0, 1.37, z, 2.166, 0.572, 0.865, 0x363033);
      bar([s * 1.076, 1.092, z - 0.437], [s * 0.926, 1.872, z - 0.437], 0.082, ochre);
    }
    puck(s * 0.766, 0.771, 2.486, 0.166, 0.113, patina);
    puck(s * 0.766, 0.771, 2.549, 0.121, 0.062, sand);
    puck(s * 0.939, 0.76, 2.507, 0.059, 0.061, 0xa9321e);
    for (let j = 0; j < 4; j++)
      bar([0.225 * s, 1.13, 1.561 + j * 0.196], [0.844 * s, 1.096, 1.561 + j * 0.196], 0.042, oxide);
  }
  tilt(0, 1.457, 1.161, -0.308, () => {
    bevel(0, 0, 0, 2.131, 0.816, 0.124, ochre);
    for (let s of LR) box(0.491 * s, 0, 0.038, 0.907, 0.666, 0.085, 0x47403c);
  });
  bevel(0, 1.902, -0.312, 2.106, 0.168, 3.101, 0xbd721f);
  box(0, 0.659, 2.495, 1.047, 0.452, 0.122, rubber);
  for (let j = 0; j < 9; j++) box((j - 4) * 0.11, 0.636, 2.556, 0.051, 0.387, 0.077, patina);
  bevel(0, 0.41, 2.553, 2.282, 0.154, 0.318, aluminum);
  type('TAXI', 0, 1.698, 1.398, 0.118, 0xe9bf72, 0.031);
}

const bulbsYard = [];
function garland(a, b, h, n) {
  let prev = a;
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      p = V(mix(a, b, u), [0, -4 * u * (1 - u) * h, 0.061 * sin(u * 9.4)]);
    if (i) pipe(prev, p, 0.015, rubber, 0, HEX);
    prev = p;
    if (i === n || !i) continue;
    const c = [0xff5f36, 0x32d9ff, 0xf5ad43, 0x94fd59, 0xff668d, 0xffcb58][i % 6];
    tilt(...p, rnd(-0.27, 0.27), () => {
      drum(0, -0.048, 0, 0.026, 0.098, oil, 0, OCT);
      ovoid(0, -0.122, 0, 0.081, 0.11, 0.083, c, 0.813, 0.214, 0.296, 0, LOBE);
      bulbsYard.push([pt(0, -0.132, 0), c]);
    });
  }
}
function keepsakes() {
  // The cargo shelter opens towards the clearing. Bottles, lamps, spares,
  // cutlery and a little display all remain visible from inside.
  for (let s of LR) {
    bevel(s * 2.341, 1.923, -0.621, 0.149, 3.149, 3.533, oxide, 0, 0.626, 0.416, 2);
    bevel(s * 2.249, 1.953, 1.162, 0.239, 3.352, 0.276, ochre, 0, 0.641, 0.31, 1);
    for (let j = 0; j < 10; j++) box(s * 2.413, 1.91, -2.23 + j * 0.348, 0.105, 3.082, 0.152, j % 2 ? patina : sepia);
    for (let j = 0; j < 4; j++) box(s * 2.063, 0.659 + j * 0.777, -0.779, 0.351, 0.096, 2.593, wallTin);
  }
  bevel(0, 1.919, -2.317, 4.771, 3.014, 0.211, 0x573326, 0, 0.655, 0.172, 2);
  bevel(0, 3.473, -0.594, 4.928, 0.197, 3.696, sepia, 0, 0.616, 0.271, 2);
  bevel(0, 0.409, -0.594, 4.93, 0.379, 3.728, cedar);
  for (let j = -7; j <= 7; j++) bevel(j * 0.309, 3.584, -0.578, 0.137, 0.052, 3.566, patina);
  for (let j = 0; j < 3; j++) {
    let y = 0.621 + j * 0.797;
    bevel(0, y, -1.736, 4.249, 0.103, 0.781, patina);
    for (let i = -6; i <= 6; i++) {
      const u = i * 0.286,
        x = u + rnd(-0.021, 0.029),
        h = rnd(0.155, 0.448),
        c = pick([...canLabels, 0x238090, 0xccb552]);
      at(x, y + 0.062, -1.684, rnd(-0.228, 0.229), () => {
        if (j === 1 && i === 0) return;
        if ((i + 2 * j) % 3 === 1) {
          drum(0, h * 0.479, 0, 0.096, h, c, 0.014, OCT, 0.329, 0.393);
          drum(0, h * 1.211, 0, 0.036, h * 0.464, c, 0, OCT);
          drum(0, h * 1.487, 0, 0.042, 0.03, aluminum, 0, OCT);
          drum(0, h * 0.484, 0, 0.098, 0.071, dust);
        } else if (i % 4 === 1) {
          puck(0, 0.179, 0, 0.139, 0.192, brass);
          puck(0, 0.179, 0.118, 0.112, 0.052, ivory);
          puck(0.006, 0.18, 0.154, 0.028, 0.013, oil);
          box(0.004, 0.225, 0.157, 0.015, 0.079, 0.011, oil);
        } else if (i % 2 === 0) bevel(0, h * 0.5, 0, 0.245, h, 0.37, c, 0, 0.562, 0.26, 1);
        else at(0, 0.164, 0, 0, () => can(c, false));
      });
    }
  }
  for (let s of LR) {
    roll(s * 1.932, 0.286, -0.699, (s * PI) / 2, () => {
      drum(0, 0, 0, 0.342, 0.937, rubber, 0, ROUND);
      for (let j = 0; j < 23; j++) at(0, 0, 0, (j * TAU) / 23, () => box(0, 0, 0.359, 0.065, 0.991, 0.112, patina));
    });
    drum(s * 1.844, 0.93, 0.412, 0.291, 0.678, 0x395b63);
    drum(s * 1.844, 1.277, 0.41, 0.308, 0.064, aluminum);
    for (let j = 0; j < 7; j++)
      tilt(1.853 * s + j * 0.043 - 0.144, 1.306, 0.44 + rnd(-0.157, 0.149), rnd(-0.203, 0.233), () => {
        drum(0, 0.178, 0, 0.017, 0.371, chrome, 0, HEX);
        ovoid(0, 0.414, 0, 0.086, 0.155, 0.029, silver);
      });
  }
  // Screen and recorder.
  bevel(0.245, 0.906, -0.756, 1.342, 0.684, 0.746, 0x492918, 0, 0.454, 0.208, 2);
  bevel(0.244, 1.261, -0.724, 1.481, 0.086, 0.91, cedar);
  bevel(0.245, 1.708, -0.662, 1.294, 0.855, 0.519, 0x2f2725);
  bevel(0.147, 1.708, -0.384, 0.934, 0.676, 0.09, 0xa08d79);
  bevel(0.139, 1.708, -0.327, 0.837, 0.564, 0.041, 0x224c57, 0.277, 0.225, 0.337);
  for (let i = 0; i < 2; i++) puck(0.734, 1.872 - 0.185 * i, -0.383, 0.063, 0.107, chrome);
  for (let j = 0; j < 5; j++) box(0.143, 1.489 + 0.052 * j, -0.295, 0.81 - j * 0.134, 0.033, 0.014, 0x578b9b, 0.361);
  type('HELLO', 0.142, 1.811, -0.298, 0.129, 0xffdea6, 0.842);
  pipe([0.25, 2.146, -0.696], [-0.331, 2.673, -0.656], 0.024, wallTin);
  pipe([0.25, 2.146, -0.696], [0.613, 2.729, -0.722], 0.019, patina);
  tilt(0, 0.52, 1.241, 0.31, () => {
    bevel(0, 0, 0.839, 3.081, 0.124, 1.82, patina, 0, 0.642, 0.472, 1);
    for (let j = 0; j < 12; j++) box(0, 0.076, 0.081 + j * 0.144, 3.023, 0.032, 0.068, oil);
  });
  garland([-2.246, 3.326, 1.317], [0.446, 3.212, 1.302], 0.341, 9);
  garland([0.446, 3.212, 1.302], [2.319, 3.384, 1.319], 0.492, 7);
  for (let s of LR) garland([2.291 * s, 3.33, 1.3], [2.357 * s, 1.276, 1.401], 0.094, 6);
  bnl(0, 2.123, -2.458, 0.738, 0.131);
  at(0, 2.179, -2.468, PI, () => {
    bnl(0, 0.012, 0, 0.854, 0.078);
    type('WASTE ALLOCATION', 0, -1.118, 0.023, 0.193, ivory, 0.053);
  });
  // Broken tread lines and exposed road wheels on the parked transport.
  for (let j = 0; j < 4; j++)
    roll(-2.383, 0.252, -1.868 + j * 0.749, PI / 2, () => {
      drum(0, 0.072, 0, 0.389, 0.384, oil, 0, ROUND);
      drum(0, 0.291, 0, 0.269, 0.168, oxide);
      drum(0, 0.387, 0, 0.126, 0.081, patina, 0, HEX);
    });
}
function oldEarth() {
  makeBales();
  section('扬尘谷地', sandBasin);
  section('压缩砖堆与废料', salvage);
  section('城市断面与废高架', skyline);
  section('收藏车厢', () => at(-5.114, 0, -5.391, 0.419, keepsakes));
  section('旧日广告牌', () => at(0.157, 0, -8.631, 0.119, billboard));
  section('计程车残骸', () => at(6.981, -0.253, -3.117, -0.835, () => roll(0, 0, 0, -0.146, ride)));
  section('旧街道', () => {
    lampPost(-3.626, 2.336, 1.063, 3.872);
    lampPost(6.476, -0.694, 2.401, 4.056);
    lampPost(-2.311, -5.917, -1.716, 4.727);
    lampPost(6.467, 4.246, 1.922, 4.156);
    at(2.96, 0, 6.777, -2.266, () => scale(0.69, ride));
    at(-6.528, 0, 4.328, 1.933, () => scale(0.59, billboard));
  });
}
