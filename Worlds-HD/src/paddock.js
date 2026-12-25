// Two miners at the front of the grid. Assembly coordinates are shared by
// the helmet, nested ocular mechanisms and the dialogue/jaw articulation.
function driverFace(id, t, gaze, strain) {
  const grey = id === 1,
    shell = grey ? 0x414350 : 0x18396e,
    rim = grey ? 0x848997 : 0x456caa,
    brow = grey ? 0x282b32 : 0x1a4386,
    cheek = grey ? 0x8b8780 : 0xb4b8bf,
    skin = grey ? 0xa8a59e : 0xc8c5bf,
    iris = grey ? 0xff9826 : 0x389aff,
    hot = grey ? 0xffd784 : 0x8fefff;
  const lookAt = smooth(0.046, 0.332, abs(gaze));
  // Undercut ear guards, temple casings and rear collar.
  hull(
    [
      [-0.39, 0.224, 0.184, 0.215],
      [-0.264, 0.232, 0.356, 0.382],
      [0.071, 0.233, 0.418, 0.393],
      [0.275, 0.263, 0.362, 0.323],
    ],
    shell,
    0,
    0.31,
    0.76,
    1,
  );
  for (let r = 0; r < 6; r++) {
    const k = r / 5;
    cut(0, 0.055 + 0.064 * r, -0.375 - (1 - k) * 0.011, 0.418 - 0.055 * abs(3 - r), 0.047, 0.109, r % 2 ? rim : ink);
  }
  hull(
    [
      [0.092, 0.212, 0.29, 0.28],
      [0.278, 0.204, 0.334, 0.306],
      [0.364, 0.2, 0.28, 0.269],
      [0.402, 0.181, 0.162, 0.22],
    ],
    skin,
    0,
    0.37,
    0.57,
  );
  for (const s of LR) {
    // Multi-layer cheek facets leave a small dark line around the jaw.
    relief(
      [
        [s * 0.066, 0.147],
        [s * 0.123, 0.219],
        [s * 0.29, 0.238],
        [s * 0.253, 0.074],
        [s * 0.154, -0.055],
        [s * 0.104, 0.01],
      ],
      0.38,
      0.053,
      cheek,
      0,
      0.31,
      0.64,
      0.12,
    );
    relief(
      [
        [s * 0.153, 0.163],
        [s * 0.298, 0.248],
        [s * 0.28, 0.148],
        [s * 0.185, 0.063],
      ],
      0.411,
      0.021,
      skin,
      0,
      0.33,
      0.55,
    );
    bar([s * 0.25, 0.129, 0.408], [s * 0.146, -0.009, 0.416], 0.012, iron);
    bar([s * 0.289, 0.16, 0.374], [s * 0.234, 0.022, 0.378], 0.019, bronzeRace);
    bevel(0.333 * s, 0.142, 0.095, 0.115, 0.522, 0.438, brow);
    at(0.378 * s, 0.179, 0.008, (s * PI) / 2, () => {
      relief(
        [
          [-0.259, -0.284],
          [-0.34, 0.016],
          [-0.17, 0.305],
          [0.212, 0.247],
          [0.292, -0.131],
          [0.114, -0.283],
        ],
        0,
        0.142,
        shell,
        0,
        0.35,
        0.74,
      );
      hub(0, 0.019, 0.077, 0.183, 0.067, rim, iris);
      for (let j = 0; j < 4; j++) box(-0.173 + 0.012 * j, 0.056 - j * 0.052, 0.086, 0.135, 0.022, 0.028, iron);
      for (let j of LR) cut(0.16 * j, -0.19, 0.083, 0.049, 0.049, 0.03, chrome);
    });
    if (grey) {
      roll(s * 0.357, 0.029, -0.021, s * 0.218, () => bevel(0, 0, 0, 0.204, 0.417, 0.593, 0x555763));
      for (let j = 0; j < 3; j++) cut(s * (0.34 + j * 0.011), 0.023 - j * 0.061, 0.302, 0.095, 0.039, 0.041, rim);
    } else {
      tilt(0.366 * s, 0.444, -0.046, -0.159, () => {
        bevel(0, 0, 0, 0.135, 0.383, 0.31, shell);
        bevel(0, 0.262, -0.051, 0.071, 0.393, 0.102, 0x2b507e);
        box(0, 0.228, 0.004, 0.019, 0.294, 0.024, 0x8fb0cc);
        for (let j = 0; j < 3; j++) box(0.055 * s, 0.093 - 0.051 * j, 0.027, 0.052, 0.017, 0.137, ink);
      });
    }
    // Eye wells, bevels, iris rings and lids articulated independently.
    roll(s * 0.162, 0.265, 0.402, s * (grey ? 0.111 : 0.152), () => {
      bevel(0, 0, 0, 0.242, 0.105, 0.094, 0x142439);
      cut(0, -0.003, 0.038, 0.211, 0.063, 0.031, iris, 0.52, 0.2, 0.49);
      at(0.022 * sin(t * 2.8 + id) + 0.022 * lookAt * Math.sign(gaze), 0, 0.056, 0, () => {
        tilt(0, 0, 0, PI / 2, () => {
          drum(0, 0, 0, 0.046, 0.018, ink, 0, ROUND);
          drum(0, 0.009, 0, 0.039, 0.015, iris, 1.476, ROUND);
          drum(0, 0.018, 0, 0.019, 0.011, hot, 1.773, ROUND);
          drum(0.012, 0.025, 0.012, 0.009, 0.008, white, 3, HEX);
        });
      });
      const blink = pow(max(0, cos(t * 2.04 + id * 3.171)), 166);
      bevel(0, 0.068 - 0.045 * blink, 0.071, 0.248, 0.043 + 0.042 * blink, 0.041, cheek);
      box(0, -0.048, 0.048, 0.186, 0.012, 0.016, chrome);
      puff([0, 0, 0.063], 0.159, iris, 0.093 * (1 - blink), 0, 0.363, PI * 0.5);
    });
    const eyebrow = grey ? 0.346 : 0.363 + 0.012 * strain;
    bar([s * 0.042, 0.316, 0.481], [s * 0.299, eyebrow, 0.451], 0.047, brow, 0, 0.038, CUT);
    bevel(s * 0.097, 0.127, 0.418, 0.057, 0.029, 0.027, cheek);
  }
  hull(
    [
      [0.407, 0.222, 0.051, 0.123],
      [0.466, 0.169, 0.041, 0.082],
      [0.5, 0.145, 0.033, 0.031],
    ],
    skin,
    0,
    0.328,
    0.58,
  );
  // A moving chin, cheek pistons and a narrow lip seam.
  const exhale = 0.016 + 0.012 * strain + 0.008 * sin(8.7 * t + id);
  cut(0, 0.055, 0.415, 0.192, 0.023 + exhale, 0.037, 0x242135);
  bar([-0.109, 0.041, 0.426], [0.109, 0.041, 0.426], 0.011, iron);
  at(0, -exhale, 0, 0, () => {
    hull(
      [
        [0.178, -0.031, 0.154, 0.104],
        [0.381, -0.022, 0.137, 0.109],
        [0.437, -0.021, 0.108, 0.077],
      ],
      cheek,
    );
    bevel(0, -0.047, 0.427, 0.194, 0.085, 0.053, skin);
    cut(0, 0.035, 0.439, 0.156, 0.017, 0.022, steel);
    for (const s of LR) bar([s * 0.15, -0.037, 0.368], [0.243 * s, 0.07, 0.349], 0.034, slate);
  });
  if (grey) {
    // Graphite, bell-shaped miner helmet with layered temple vents.
    obj(DISC, 0, 0.406, 0.012, 0.913, 0.102, 0.903, 0x252838, 0, 0.37, 0.69);
    obj(TAPER, 0, 0.537, -0.001, 0.941, 0.273, 0.968, shell, 0, 0.333, 0.724, 1);
    bevel(0, 0.388, 0.323, 0.751, 0.127, 0.316, 0x353741);
    box(0, 0.317, 0.457, 0.614, 0.018, 0.035, rim);
    for (let i = 0; i < 5; i++)
      bar([-0.244, 0.442 + i * 0.035, 0.29 - i * 0.015], [0.244, 0.442 + i * 0.035, 0.29 - i * 0.015], 0.021, steel);
    for (let s of LR)
      for (let i = 0; i < 4; i++) cut(0.359 * s, 0.482 + i * 0.033, 0.168 - i * 0.018, 0.077, 0.017, 0.247, ink);
  } else {
    for (let s of LR) {
      relief(
        [
          [s * 0.04, 0.329],
          [s * 0.332, 0.368],
          [s * 0.411, 0.459],
          [s * 0.338, 0.614],
          [s * 0.135, 0.661],
          [s * 0.04, 0.484],
        ],
        0.332,
        0.184,
        brow,
        0,
        0.255,
        0.71,
      );
      bar([s * 0.079, 0.377, 0.428], [s * 0.305, 0.412, 0.427], 0.027, rim);
      for (let j = 0; j < 3; j++)
        bar([s * 0.146, 0.529 + j * 0.037, 0.43], [s * (0.278 - j * 0.021), 0.532 + j * 0.034, 0.43], 0.014, ink);
    }
    hull(
      [
        [-0.34, 0.452, 0.104, 0.089],
        [-0.104, 0.59, 0.151, 0.165],
        [0.181, 0.6, 0.127, 0.177],
        [0.372, 0.515, 0.099, 0.17],
        [0.454, 0.427, 0.073, 0.088],
      ],
      shell,
      0,
      0.27,
      0.64,
      1,
    );
    bevel(0, 0.524, 0.447, 0.116, 0.22, 0.066, rim);
    for (let j = 0; j < 4; j++) cut(0, 0.476 + 0.043 * j, 0.484, 0.084, 0.019, 0.019, 0x142743);
    bevel(0, 0.405, 0.471, 0.082, 0.039, 0.032, chrome);
  }
}
const bronzeRace = 0xb08248;
function driverTorso(id, c, c2, h, cycle, q, t) {
  // The hood folds flat against the rib cage on the last latch.
  const grey = id === 1,
    trim = id >= 2 ? c : grey ? 0xb5b1a9 : 0xdb372c;
  const weight = smooth(0.35, 0.92, q);
  at(0, h + 0.024, 0.382, 0.083 * cycle.arm * weight, () =>
    scale(max(0.015, q), () => {
      for (const s of LR) {
        const pt0 = [0.134 * s, -0.222, 0.115];
        tilt(s * 0.339, 0.077, 0.106, -0.186, () => {
          relief(
            [
              [-0.282, -0.162],
              [-0.204, -0.274],
              [0.177, -0.257],
              [0.267, 0.084],
              [0.215, 0.291],
              [-0.186, 0.297],
              [-0.268, 0.13],
            ].map(([a, b]) => [a * s, b]),
            0.047,
            0.273,
            trim,
            0,
            0.24,
            0.65,
            0.113,
          );
          bevel(0, 0.062, 0.188, 0.438, 0.29, 0.044, id >= 2 ? dye(c2, ink, 0.343) : grey ? 0x727986 : 0x9b2025);
          bevel(0, 0.056, 0.212, 0.39, 0.247, 0.026, id >= 2 ? dye(c, c2, 0.393) : grey ? 0x999ca4 : 0xd5362d);
          box(0, 0.158, 0.228, 0.348, 0.019, 0.017, id >= 2 ? cars[id][2] : grey ? chrome : 0xf97155, 0.12);
          for (let j of LR) bolt(0.181 * j, 0.153, 0.193, 0.022, steel);
          if (id >= 2) {
            if (s > 0) {
              cut(0, 0.039, 0.232, 0.238, 0.159, 0.021, ink);
              number(id + 1, 0, 0.041, 0.247, 0.107, ivory, 0.27);
            } else if (id % 3 === 1) {
              for (let i = -1; i < 2; i++)
                roll(0.094 * i, 0.033, 0.238, -0.181, () => cut(0, 0, 0, 0.057, 0.142, 0.02, steel));
            } else {
              bar([-0.151, -0.01, 0.24], [0.103, 0.073, 0.24], 0.038, c2, 0, 0.021, PLATE);
              bar([-0.143, 0.046, 0.24], [0.111, 0.127, 0.24], 0.022, cars[id][2], 0.33, 0.018);
            }
          }
          bevel(0, 0.314, 0.033, 0.387, 0.115, 0.326, coal);
          for (let j = 0; j < 3; j++) box(0, 0.281 + j * 0.028, 0.206, 0.352, 0.013, 0.031, iron);
        });
        bar(pt0, [0.625 * s, -0.191, 0.176], 0.062, steel, 0, 0.089, CUT);
        pipe([s * 0.32, -0.216, 0.069], [s * 0.367, -0.642, 0.018], 0.056, chrome, 0, ROUND);
        pipe([s * 0.345, -0.449, 0.053], [s * 0.398, -0.693, 0.031], 0.074, ink, 0, HEX);
        for (let j = 0; j < 3; j++) cut(s * 0.55, -0.33 - j * 0.129, 0.027, 0.125, 0.11, 0.346, j === 1 ? c : iron);
      }
      hub(0, -0.121, 0.189, 0.16, 0.063, bronzeRace, id >= 2 ? cars[id][2] : grey ? solar : 0x70d4fc);
      for (let i = 0; i < 4; i++)
        box(0, -0.358 - i * 0.084, 0.122, 0.477 - i * 0.034, 0.053, 0.065, i % 2 ? iron : chrome);
      for (let s of LR) bar([0.226 * s, -0.19, 0.176], [0.051 * s, -0.394, 0.17], 0.047, al);
      cut(0, -0.826, 0.159, 0.554, 0.193, 0.17, c2);
      cut(0, -0.826, 0.257, 0.353, 0.151, 0.051, bronzeRace);
      box(0, -0.826, 0.286, 0.263, 0.034, 0.012, solar, 0.36);
    }),
  );
}
function sprintPhase(id, t) {
  return gaitClock(gaits.runner, t * gaits.runner.hz + 0.38 * id);
}
function bootTrack(id, t, s) {
  const offset = 0.38 * id + (s === 1 ? 0 : 0.5);
  return railFoot(gaits.runner, t, offset, (h) => {
    const v = calc(id, h);
    return { p: along(v.a, v.x + s * 0.411, 0.183, -0.045), up: v.a.y, forward: v.a.z };
  });
}
function wristPose(id, t, s, H, q) {
  const z = sprintPhase(id, t - 0.031);
  const opposite = s * z.arm,
    k = opposite * 0.724;
  const drive = smooth(0.15, 0.83, q),
    wind = sin(PI * q);
  const a = [s * (0.914 + 0.067 * wind), H + 0.158, -0.057 + q * 0.08];
  const ready = [s * 0.726, H - 0.214, 0.576],
    fist = [s * (1.058 - 0.221 * opposite + 0.167 * wind), H - 0.429 + 0.596 * opposite, 0.552 + k];
  const c = mix(ready, fist, drive);
  const b = ik(a, c, 0.772, 0.798, [s * 0.343, -0.424, -1]);
  return [a, b, c];
}
function punchGlove(id, s, hand, cycle, q) {
  at(...hand, -s * 0.13, () =>
    scale(q, () =>
      tilt(0, 0, 0, -0.083 - 0.274 * s * cycle.arm, () => {
        const hue = id > 1 ? dye(cars[id][1], iron, 0.364) : id === 1 ? 0x666b74 : 0x264c89;
        bevel(0, 0, 0.037, 0.369, 0.427, 0.381, coal);
        bevel(s * 0.138, 0, 0.096, 0.173, 0.398, 0.371, hue);
        for (let j = 0; j < 4; j++) {
          const y = -0.157 + 0.104 * j;
          const tip = 0.217 + 0.024 * sin(j * 1.07);
          cut(0, y, tip, 0.344, 0.094, 0.142, iron);
          cut(0.071 * s, y, tip + 0.056, 0.157, 0.072, 0.054, j % 2 ? steel : chrome);
          cut(-s * 0.129, y, tip - 0.053, 0.106, 0.089, 0.172, slate);
          bevel(s * 0.226, y, 0.087, 0.046, 0.06, 0.213, steel);
        }
        roll(-s * 0.17, 0.112, 0.212, s * 0.71, () => bevel(0, 0, 0, 0.148, 0.213, 0.242, shield));
        box(s * 0.231, 0.041, -0.047, 0.014, 0.246, 0.047, brass);
      }),
    ),
  );
}
function runningSole(id, foot, footfall, colour) {
  surfaceFrame(foot, footfall.up, footfall.forward, () =>
    tilt(0, 0, 0, footfall.toe, () => {
      hull(
        [
          [-0.351, 0.051, 0.211, 0.191],
          [0.053, 0.069, 0.286, 0.212],
          [0.577, -0.044, 0.274, 0.114],
        ],
        colour,
      );
      cut(0, -0.115, 0.141, 0.56, 0.102, 0.846, ink);
      for (let j = 0; j < 4; j++) bevel(0, -0.156, -0.195 + 0.211 * j, 0.549, 0.033, 0.149, coal);
      const alum = id > 1 ? dye(colour, chrome, 0.414) : id === 1 ? 0x9da1a9 : 0x35568e;
      bevel(0, -0.008, 0.552, 0.486, 0.12, 0.09, alum);
      box(0, 0.015, 0.603, 0.35, 0.025, 0.012, chrome);
      for (let j of LR) {
        cut(j * 0.254, 0.008, 0.221, 0.068, 0.164, 0.528, alum);
        frame([0.226 * j, 0.011, -0.194], [0.226 * j, 0.048, 0.26], (h) =>
          box(0, h / 2, 0.007, 0.09, h, 0.059, iron),
        );
      }
    }),
  );
}
// Rims, headlamp optics, electro-plated seams and a pit number on the fender.
function coachwork(id, s, c, c2, ill, q, H) {
  const f = 1 - smooth(0.032, 0.79, q),
    hi = tint(c, 1.15);
  if (f > 0.015)
    at(0.711 * s, 0.632 + 0.37 * q, 0.067, 0, () =>
      scale(f, () => {
        at(0.26 * s, 0, 0, (s * PI) / 2, () => {
          relief(
            [
              [-0.69, -0.026],
              [-0.43, -0.216],
              [0.54, -0.211],
              [0.692, 0.056],
              [0.147, 0.144],
            ],
            0,
            0.084,
            0x192839,
            0,
            0.218,
            0.69,
          );
          relief(
            [
              [-0.566, -0.029],
              [-0.409, -0.159],
              [0.229, -0.15],
              [0.369, 0.043],
              [-0.197, 0.086],
            ],
            0.044,
            0.057,
            c,
            0,
            0.211,
            0.69,
          );
          number(id + 1, -0.147, -0.044, 0.079, 0.159, ivory, 0.274);
          for (let j = 0; j < 4; j++)
            roll(0.282 + j * 0.057, -0.073, 0.077, -0.315, () => box(0, 0, 0, 0.023, 0.142, 0.032, steel));
          box(0, -0.202, 0.062, 1.045, 0.015, 0.031, ill, 0.87);
          cut(-0.394, 0.149, -0.016, 0.477, 0.074, 0.156, c2);
        });
        cut(0.126 * s, 0.241, 0.467, 0.073, 0.051, 0.566, c2);
        bar([s * 0.004, 0.367, 0.277], [s * 0.215, 0.339, 0.158], 0.035, chrome);
        bevel(s * 0.217, 0.346, 0.114, 0.17, 0.083, 0.241, c);
        bevel(s * 0.217, 0.344, -0.008, 0.133, 0.053, 0.041, 0x385167, 0, 0.09, 0.86, 7);
        for (let j = 0; j < 3; j++) cut(0.104 * s, 0.051, 0.892 + j * 0.093, 0.171, 0.029, 0.066, hi);
      }),
    );
  if (id < 4) {
    tilt(0.791 * s, 0.659 + q * 1.761, 0.966 - 0.696 * q, q * 0.42, () => {
      for (let j = 0; j < 4; j++) {
        let dx = s * (0.135 - 0.09 * j);
        bevel(dx, -0.039, 0.686, 0.069, 0.049, 0.017, ivory, 0.97 - 0.792 * q);
        cut(dx, -0.04, 0.697, 0.043, 0.021, 0.014, white, 1.38 * (1 - q));
      }
      for (let i = 0; i < 3; i++)
        cut(0.215 * s, 0.004, 0.213 + i * 0.104, 0.058, 0.082, 0.061, i === 1 ? steel : ink);
      bar([s * 0.192, 0.067, -0.37], [s * 0.174, 0.112, 0.348], 0.032, chrome);
    });
  }
}

// Ribbed viaducts above the spectator stands. Neither their footings nor
// the split mezzanines occupy the track. The open inner span clears the boom.
function upperCity() {
  for (const [u, level, w] of [
    [0.061, null, 3.8],
    [0.09, 17.6, 3.9],
    [0.252, null, 5.6],
    [0.278, 18.42, 3.5],
    [0.466, 20.4, 4.2],
    [0.706, null, 4.93],
    [0.726, 19.83, 4.2],
    [0.854, 17.7, 4.7],
  ]) {
    const a = route(u);
    // One service link below each double crossing. The elevated line
    // no longer eclipses all four rows of racers at the same time.
    const y = level ?? -13.8 - a.p[1];
    at(...a.p, atan2(a.z[0], a.z[2]) + 0.21, () => {
      for (let s of LR) {
        const x = s * (u < 0.12 ? 19.28 : 14.42);
        interchange(26.37, y, w, s);
        const height = y + 20 + a.p[1];
        bevel(x, y - height * 0.5, 0, 3.1, height, w * 1.129, 0x353242, 0, 0.384, 0.723, 1);
        for (let k of LR) {
          bevel(x + k * 0.811, y - height * 0.51, w * 0.608, 0.633, height, 0.434, k === s ? bronzeRace : steel);
          box(x + k * 0.814, y - height * 0.51, w * 0.666, 0.081, height, 0.033, 0xfbbf77, 0.428);
          bar(
            [x - s * 0.997, y - 6.31, k * w * 0.411],
            [s * 7.153, y - 0.55, k * w * 0.411],
            1.231,
            0x745b46,
            0,
            0.713,
            CUT,
          );
          bar(
            [x - s * 0.997, y - 5.818, k * w * 0.415],
            [s * 7.153, y - 0.29, k * w * 0.415],
            0.148,
            0xebbb74,
            0.441,
            0.904,
            CUT,
          );
        }
        for (let j = 0; j < 6; j++) cut(x, y - 2 - j * 0.564, w * 0.624, 1.04, 0.254, 0.181, 0x182434);
      }
      for (let k of LR) {
        box(0, y + 0.577, w * 0.348 * k, 51, 0.033, 0.081, ivory, 0.262);
        for (let j = -10; j <= 10; j++) {
          box(2.12 * j, y + 0.599, w * 0.089 * k, 1.692, 0.033, 0.051, solar, 0.615);
          bevel(2.12 * j + 0.282, y + 0.631, w * 0.231 * k, 0.974, 0.116, 0.613, 0x1a2433);
        }
      }
      cut(0, y, 0, 54, 1.13, w, 0x34364a, 0, 0.316, 0.68, 1);
      for (let s of LR) {
        box(0, y, s * w * 0.495, 53, 0.68, 0.36, 0x967047);
        box(0, y - 0.168, s * w * 0.556, 53, 0.157, 0.068, 0xffc86a, 0.776);
        box(0, y - 0.706, s * w * 0.375, 47, 0.254, 0.418, coal);
      }
      for (let i = -14; i <= 14; i++) {
        bevel(i * 1.54, y - 0.81, 0, 0.218, 0.363, w * 0.988, steel);
        box(i * 1.54, y - 1.006, 0, 0.065, 0.069, w * 0.728, 0xffd290, 0.136);
        for (let s of LR) bevel(i * 1.54, y + 0.61, s * w * 0.466, 1.497, 0.535, 0.22, 0x2d3848);
      }
    });
  }
  // Longitudinal bypass visible through the holes under the circuit.
  for (let j = 0; j < 2; j++) {
    let p;
    for (let i = 0; i <= 136; i++) {
      const a = (i / 136) * TAU;
      const b = [-4 + (37 + j * 19) * cos(a), -8.77 + 3.26 * sin(a * 2.0 + j * PI), (19 + 11.724 * j) * sin(a)];
      if (p) {
        const r = norm([cos(a), 0, sin(a)]);
        bar(p, b, 3.64, 0x293342, 0, 1.282, CUT);
        for (const s of LR) bar(V(p, mul(r, s * 1.403)), V(b, mul(r, s * 1.403)), 0.219, j ? peach : teal, 0.973);
      }
      p = b;
    }
  }
  for (const u of [0.992, 0.017, 0.056, 0.089]) {
    pose(u, 0, 0, () => {
      for (let s of LR)
        at(15.492 * s, 8.24, 0, (-s * PI) / 2, () => {
          for (let j = -3; j <= 3; j++) {
            const col = j % 3 ? 0xf69f4a : fuel;
            box(j * 0.79, 0, 0, 0.713, 0.922, 0.211, ink);
            for (let k = 0; k < 3; k++)
              box(j * 0.79, 0.189 - 0.172 * k, 0.136, 0.411 + 0.057 * k, 0.064, 0.071, col, 0.412);
            box(j * 0.79, 0.427, 0, 0.688, 0.051, 0.448, al);
          }
        });
    });
  }
}
// Long-exposure wheel spray is resolved at a distance where an individual
// tyre is less than a pixel. Sample old racing lines, even across the lap seam.
function fromStands(t, strength) {
  if (!strength) return;
  for (let j = 0; j < 6; j++) {
    const id = j % 3,
      c = [0xffb641, 0x32ecff, 0xf05861][id];
    const head = calc(j, t);
    const p = along(head.a, head.x, 1.163 + head.q * 1.264);
    splat(p, [0.794, 0.639, 0.901], c, 0.397 * strength, 1.77, head.a.z);
    const length = j < 3 ? 0.399 : 0.322;
    wake(
      (h) => {
        const q = calc(j, h);
        return along(q.a, q.x, 0.601, -1.48);
      },
      t,
      length,
      11,
      j < 3 ? 0.438 : 0.322,
      c,
      strength * (j < 3 ? 0.946 : 0.635),
      2.743,
      0.091,
    );
    for (const k of LR) {
      const a = along(head.a, k * 5.687, 0.736);
      splat(a, [0.341, 1.791, 0.447], c, strength * 0.317, 1.727, head.a.z);
    }
  }
}
function rallyAir(t, a) {
  const night = afterglow(t);
  // A distant stratified city, amber sidelight high and cool exhaust low.
  for (let i = 0; i < (low ? 92 : 205); i++) {
    const h = i * 1489 + 18;
    const b = TAU * noise1(h),
      r = 18 + noise1(h + 3) * 79;
    const y = -10 + noise1(h + 4) ** 2 * 34;
    const c = y < 2 ? 0x6c97b4 : dye(0xffcf91, 0xd2838b, night);
    const pos = [r * sin(b) + sin(i + t * 0.161) * 3.152, y + 0.61 * cos(t * 0.084 + i), r * cos(b)];
    const away = dist(a.p, pos);
    splat(
      pos,
      [4.78 + 5.1 * noise1(h + 2), 1.15 + 1.62 * noise1(h + 1), 6.46],
      c,
      (0.064 + 0.158 * noise1(h + 7)) * smooth(7, 26, away),
      0.149,
      [0.123 * sin(i), 1, 0.173 * cos(i)],
    );
  }
  // Dropships, traffic and contrails at three altitudes.
  for (let i = 0; i < 18; i++) {
    const s = i % 2 === 1 ? -1 : 1,
      k = i * 1.896 + t * 0.116 * s,
      r = 41 + 12 * (i % 4);
    const alt = i % 3 === 0 ? -5.83 : 24 + 5.63 * sin(i * 53.5);
    at(-4 + r * cos(k), alt, r * 0.755 * sin(k), atan2(-s * sin(k), s * 0.755 * cos(k)), () => {
      const c = i % 4 ? teal : solar;
      cut(0, 0, 0, 0.928, 0.468, 2.812, i % 2 ? 0x464968 : 0x9d876d);
      for (let j of LR) {
        cut(0.481 * j, 0, -0.284, 0.316, 0.276, 1.67, coal);
        wisp([0.437 * j, 0, -0.984], [0.437 * j, 0, -6.211], 0.143, c, 0.379, 1.94);
        puff([0.437 * j, 0, -1.161], 0.331, c, 0.86, 2);
      }
    });
  }
}
function raceHeat(t, i, r) {
  const { a, x, q, acc } = r,
    c = cars[i][2];
  const coast = 1 - smooth(0.024, 0.74, q);
  for (let s of LR) {
    // Mist is shed from the tyre contact in the OLD track frame.
    if (coast > 0.004) {
      const bend = clamp(abs(a.bend) * 2.7 + 0.14 + acc * 0.73);
      for (let j = 0; j < (i < 4 ? 14 : 6); j++) {
        const k = 1917 * i + 113 * j + 47 * s;
        const f = mod(t * 1.937 + noise1(k + 51), 1);
        const then = calc(i, t - 0.37 * f);
        const p = along(then.a, then.x + s * (0.892 + 0.19 * f), 0.097 + 0.413 * f * noise1(k + 4), -1.152);
        const flow = eddy(...p, t * 0.8);
        const size = (0.049 + 0.181 * f) * (0.8 + noise1(k) * 0.52);
        splat(
          V(p, mul(flow, 0.225 * f)),
          [size, 0.172 + 0.38 * f, size * 0.886],
          dye(0xcdcacc, c, 0.193),
          coast * bend * 0.219 * (1 - f) ** 1.23,
          0.095,
          then.a.z,
        );
      }
      if (i < 6)
        wake(
          (h) => {
            const v = calc(i, h);
            return along(v.a, v.x + s * 0.746, 0.566, -1.772);
          },
          t,
          0.23 + 0.121 * acc,
          10,
          0.097 + 0.038 * acc,
          c,
          0.86 * coast,
          2.21 + 0.55 * acc,
          0.141,
        );
      if (i < 3) {
        const p = along(a, x + s * 0.363, 0.528, 1.686);
        wisp(p, V(p, V(mul(a.z, 1.845), mul(a.y, -0.336))), 0.115, 0xa2deff, 0.267 * coast, 0.752);
        if (s === 1) light(...V(p, mul(a.z, 0.82)), 1.961, 0xa0d1ff, 0.72 * coast);
      }
    }
    if (q > 0.421 && i < 6) {
      const foot = bootTrack(i, t, s);
      const at = foot.start,
        delta = t - at;
      if (delta < 0.23) {
        const plant = bootTrack(i, at + 0.0001, s);
        const p = V(plant.p, mul(plant.up, -0.113));
        const v = norm(V(mul(plant.forward, -1), mul(plant.up, 0.318)));
        if (calc(i, at).q > 0.85)
          eject(p, v, delta, 0.569, 16, i * 971 + round(at * 37), 0xffad41, 0xb7ad91, 13, 0.18);
      }
      if (i < 3)
        wake(
          (h) => {
            const v = calc(i, h),
              g = sprintPhase(i, h),
              H = 0.566 + v.q * (1.573 + g.rise * 0.77);
            const [, , p] = wristPose(i, h, s, H, v.q);
            const twist = g.weight * 0.047 * v.q;
            return along(
              v.a,
              v.x + p[0] * cos(twist) - p[1] * sin(twist),
              0.008 + sin(v.q * PI) * 0.242 + p[1] * cos(twist) + p[0] * sin(twist),
              p[2],
            );
          },
          t,
          0.094,
          5,
          0.052,
          c,
          0.21 * smooth(0.55, 0.964, q),
          1.12,
          0.27,
        );
    }
  }
}

// A warning band travels across the retaining rails and fans into a hot
// shear layer on the outside bank. Avoid a full-frame flash on passage.
function redShear(t, lead) {
  const f = phase(t, 29.25, 29.92, 32.24, 33.43);
  if (f <= 0) return;
  const u = lead.s + (16 - (t - 29.25) * 5.886) / lengthM;
  for (let l = 0; l < 24; l++) {
    let a = route(u + (l - 10) * 0.0029),
      b = route(u + (l - 9) * 0.0029);
    let v = f * sin((l * PI) / 24) ** 0.64;
    const y = 1.224 + 0.796 * sin(t * 3.74 + l * 0.23),
      x = 4.694 - 0.355 * sin(l * 0.671 + t * 3.33);
    let p = along(a, x, y),
      q = along(b, x, y + 0.081);
    wisp(p, q, 0.677, 0xff1836, 0.76 * v, 1.31);
    for (let j = 0; j < 5; j++) {
      let h = (j - 2) * 0.47;
      let c = along(a, x - 0.23 * sin(l + j * 0.617), y + h);
      let end = V(c, V(mul(a.z, -1.093), mul(a.y, 0.14 * sin(l + j))));
      wisp(c, end, 0.085, j % 2 ? 0xff1745 : 0xff715b, 0.91 * v, 2.24);
    }
    if (l % 5 === 2) light(...p, 5.78, 0xff123e, v * 5.577);
    const r = along(a, x, 0.132);
    for (let j = 0; j < 3; j++) {
      const stage = mod(t * 2.23 + j * 0.417 + l * 0.193, 1);
      const p = V(r, V(mul(a.x, -stage * 1.097), mul(a.y, 1.724 * stage)));
      wisp(p, V(p, mul(a.z, -0.72)), 0.027, 0xff7948, v * (1 - stage), 3.1);
    }
  }
}
function runnerLeg(id, t, s, q, cycle) {
  const footfall = bootTrack(id, t, s),
    hip = [s * 0.353, 1.307 + cycle.rise * 0.84, -0.024];
  let local = unpoint(footfall.p);
  const f = smooth(0.274, 0.97, q);
  const raw = mix([s * 0.417, 0.185, -0.041], local, f);
  if (!footfall.stance) raw[0] = s * max(0.236, s * raw[0]);
  const foot = footfall.stance ? raw : limitReach(hip, raw, 1.606, 0.121);
  const knee = ik(hip, foot, 0.79, 0.818, [0.038 * s, 0, 1]);
  return { hip, knee, foot, footfall };
}
function interchange(x, y, w, s) {
  // Closed terminals and anchored stays at the ends of the express link.
  at(s * x, y, 0, 0, () => {
    drum(0, -0.174, 0, 0.74 * w, 1.8, 0x465260, 0, OCT);
    drum(0, -0.368, 0, 0.751 * w, 0.104, teal, 0.609, OCT);
    drum(0, -1.246, 0, 0.41 * w, 1.537, iron, 0, TAPER);
    drum(0, -1.761, 0, 0.37 * w, 0.189, solar, 0.557, OCT);
    bevel(0, 0.96, 0, 4.474, 2.181, w * 1.216, 0x4f4650);
    bevel(0, 2.104, 0, 4.944, 0.326, w * 1.228, bronzeRace);
    bevel(0, 2.281, 0, 4.388, 0.126, w * 1.119, slate);
    for (let k of LR) {
      box(1.21 * s, 1.242, k * w * 0.614, 1.64, 0.761, 0.058, iron);
      for (let j = -5; j <= 5; j++)
        box(0.328 * j, 1.056, k * w * 0.626, 0.252, 0.481, 0.062, j % 4 ? 0xffc263 : teal, 0.561);
      bar([-0.4 * s, -0.971, k * w * 0.398], [-s * 6.817, -6.147, k * w * 0.315], 0.766, iron, 0, 0.416, BEVEL);
    }
    cut(0, 2.833, 0, 1.098, 1.241, w * 0.756, steel);
    for (let i = -3; i <= 3; i++) box(0, 3.373 + i * 0.001, i * w * 0.096, 1.155, 0.221, 0.143, ink);
    cut(0.242 * s, 4.993, 0, 0.192, 3.214, 0.167, bronzeRace);
    box(0.242 * s, 6.629, 0, 0.211, 0.291, 0.166, 0xff7654, 1.013);
  });
}
function minerCam(t, u, id, close = false) {
  const v = calc(id, t),
    z = close ? 2.671 - u * 0.322 : 3.963 - 0.668 * u;
  const k = close ? 0.549 - 0.968 * u : 1.217 - 0.386 * u;
  const lift = (close ? 1.663 : 0.62) + v.q * 1.784;
  const eye = along(v.a, v.x + k, lift, z);
  const focus = along(v.a, v.x, 0.728 + v.q * (close ? 2.372 : 1.661), 0.373);
  return {
    eye,
    target: focus,
    lockEye: true,
    aperture: close ? 2.19 : 1.334,
    bank: (v.a.bank / D) * 0.7 + lerp(-2.1, 1.47, u),
    fov: close ? 36.42 : 48.3,
  };
}
function footDolly(t, u) {
  const h = calc(0, t),
    ahead = route(h.s + (3.335 + 0.397 * u) / lengthM),
    eye = along(ahead, h.x - 0.641 + 0.52 * u, 0.895 + 0.282 * u);
  return {
    eye,
    target: along(h.a, h.x, 0.657 + 0.227 * u, 0.026),
    bank: (h.a.bank * 0.67) / D,
    lockEye: true,
    aperture: 1.692,
    fov: 44,
  };
}
