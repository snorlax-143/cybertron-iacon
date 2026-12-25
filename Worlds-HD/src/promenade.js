// Deck fittings. Each floor has its own uninterrupted circulation path.
// The lift travels outside the hull, in front of the cut edges of both floors.
const liftX = 6.492,
  liftZ = 5.984;
function route(x, z, l, w, c, y = 0.061, n = 0, forward = 1) {
  box(x, y, z, l, 0.009, w, 0x132849, 0, 0.223, 0.337);
  for (let s of LR) box(x, y + 0.008, z + s * (w * 0.5 - 0.047), l, 0.011, 0.038, c, 0.927);
  if (n)
    for (let j = 0; j < n; j++) {
      let p = x - l * 0.5 + (l * (j + 0.49)) / n;
      for (let s of LR)
        bar(
          [p - 0.079 * forward, y + 0.012, z + s * 0.131],
          [p + 0.058 * forward, y + 0.012, z],
          0.044,
          c,
          0.712,
          0.023,
        );
    }
}
function hatch(x, y, z, w, h, id, bright) {
  at(x, y, z, 0, () => {
    bevel(0, h * 0.5, 0, w + 0.164, h + 0.059, 0.228, iron);
    for (let s of LR) {
      cut(s * w * 0.233, h * 0.491, 0.095, w * 0.454, h * 0.937, 0.198, bright ? pearl : freighter);
      box(0.489 * w * s, h * 0.506, 0.13, 0.042, h * 0.784, 0.016, glowIce, 1.116);
      box(0.249 * w * s, h * 0.644, 0.201, w * 0.207, 0.196, 0.018, navy);
      box(0.271 * w * s, h * 0.655, 0.213, w * 0.159, 0.084, 0.019, bright ? poolBlue : warmWindow, 0.611);
    }
    bevel(0, h * 0.958, 0.214, w * 0.601, 0.054, 0.037, glowIce, 1.1);
    if (id) type(id, -w * 0.203, h * 0.41, 0.211, 0.116, navy, 0.07);
    for (let j = 0; j < 6; j++) box(0.06 * w + j * 0.056, h * 0.404, 0.211, 0.029, 0.122, 0.013, hullDark, 0.05);
  });
}
function elevatorMast(extra) {
  for (let s of LR) {
    let x = liftX + s * 1.847;
    // Sleeves remain connected when the decks spread for inspection.
    if (extra > 0.003) {
      bevel(x, 3.777 + extra * 0.5, 5.019, 0.182, extra + 0.344, 0.238, freighter);
      box(x, 3.861 + extra * 0.5, 5.156, 0.042, extra + 0.192, 0.039, glowIce, 0.779);
      bevel(x, 3.833 + extra, 5.032, 0.257, 0.231, 0.301, chrome);
      for (let j = 0; j < 14; j++) {
        const y = 3.93 + j * 0.269;
        if (y < 3.787 + extra) box(x + s * 0.074, y, 5.149, 0.035, 0.092, 0.04, j % 4 ? iron : sun, 0.226);
      }
    }
    bar([x, 0, 4.214], [x, 0, 5.188], 0.164, freighter, 0, 0.191, CUT);
    bevel(x, 1.871, 5.019, 0.263, 4.171, 0.361, navy);
    box(x, 1.898, 5.214, 0.109, 4.041, 0.037, freighter);
    box(x, 1.898, 5.238, 0.046, 3.56, 0.018, cyan, 0.96);
    for (let j = 0; j < 16; j++)
      box(x + 0.094 * s, j * 0.213 + 0.194, 5.207, 0.051, 0.122, 0.057, j % 4 ? steel : sun, j % 4 ? 0.06 : 0.566);
  }
}
function cage(t, k) {
  bevel(0, -0.049, 0.092, 3.59, 0.223, 1.751, freighter);
  bevel(0, 0.012, 0.071, 3.464, 0.131, 1.728, navy);
  box(0, 0.081, 0.074, 3.256, 0.014, 1.659, 0x37567b, 0.054, 0.24, 0.452, 12);
  for (let s of LR) {
    bevel(1.648 * s, 0.017, 0.131, 0.179, 0.159, 1.701, chrome);
    box(1.629 * s, 0.11, 0.128, 0.039, 0.016, 1.59, cyan, 0.89);
    bevel(1.715 * s, 0.301, -0.611, 0.152, 0.994, 0.531, pearl);
    box(1.713 * s, 0.304, -0.325, 0.099, 0.683, 0.031, hullDark);
    box(1.713 * s, 0.085 + k * 0.42, -0.3, 0.102, 0.218, 0.016, 0x4edfff, 1.122);
    pipe([1.557 * s, 0.067, 0.78], [1.557 * s, 0.602, 0.78], 0.028, chrome);
    pipe([1.557 * s, 0.602, 0.78], [1.557 * s, 0.602, -0.541], 0.028, silver);
    box(0.816 * s, -0.029, 0.97, 1.185, 0.057, 0.029, cyan, 0.861);
  }
  box(0, 0.089, 0.809, 3.036, 0.012, 0.044, glowIce, 0.692);
  const dock = 1 - phase(t, 21.926, 22.184, 25.298, 25.592);
  for (let j = 0; j < 2; j++)
    bevel(0, 0.032 + j * 0.032, -0.506 - dock * (0.379 + 0.477 * j), 3.287, 0.033, 0.598, j ? steel : chrome);
}
function servoPods() {
  for (let j = 0; j < 7; j++) {
    let x = -8.021 + 2.511 * j;
    at(x, 0, -3.672, 0, () => {
      bevel(0, 1.317, 0, 2.37, 2.693, 0.706, freighter, 0, 0.413, 0.418, 1);
      bevel(0, 1.28, 0.371, 2.201, 2.276, 0.169, pearl);
      if (j < 4 || j === 6) hatch(0, 0.067, 0.448, 1.759, 2.191, 'E 0' + (1 + j), j % 2 === 0);
      else {
        bevel(0, 1.319, 0.453, 1.515, 2.139, 0.21, navy);
        for (let s of LR) {
          box(0.593 * s, 1.432, 0.583, 0.049, 1.82, 0.043, azure, 0.949);
        }
        at(0, 0.42, 0.685, 0, () =>
          scale(0.711, () => {
            solid(tailSkin, pearl, 0.11, 0.325, 0.294);
            solid(lidSkin, pearl, 0.106, 0.253, 0.253);
            solid(backSkin, pearl, 0.118, 0.291, 0.341);
            at(0, 1.537, 0.027, 0, () => {
              solid(dome, enamel, 0.115, 0.314, 0.21);
              solid(visor, navy, 0.026, 0.312, 0.218);
            });
          }),
        );
        drum(0, 0.28, 0.622, 0.483, 0.253, iron);
        hoop(0, 0.412, 0.633, 0.422, cyan, 0.919);
        puck(0, 2.523, 0.514, 0.069, 0.093, signal, 1.047);
      }
      for (let s of LR) box(s * 1.101, 1.437, 0.472, 0.054, 1.884, 0.019, coldLamp, 0.581);
    });
  }
}
const coldLamp = 0xc1d7ff;
function serviceDeck() {
  sectionFloor(0);
  reactors();
  bevel(0, 0.025, 0.052, 19.413, 0.05, 8.979, 0x687b9d, 0, 0.336, 0.421, 12);
  for (let i = 0; i < 16; i++) {
    const x = (i - 7.5) * 1.207;
    for (let j = 0; j < 6; j++) {
      const z = (j - 2.5) * 1.36;
      bevel(x, 0.048, z, 1.187, 0.019, 1.331, j % 3 ? 0x425373 : 0x435c7d, 0, 0.183, 0.382, 12);
    }
  }
  servoPods();
  for (let s of LR) {
    const x = 8.778 * s;
    for (let k = 0; k < 4; k++) bevel(x + 0.109 * s, 1.662, k * 1.66 - 2.144, 1.267, 2.842, 1.479, hullDark);
    at(x, 1.408, -0.561, (-s * PI) / 2, () => bnl(0, 0, 0.616, 0.814, 0.489));
  }
  // Recessed launch bed and rail for the manipulator.
  bevel(-6.121, 0.122, -0.097, 5.956, 0.27, 3.467, navy);
  for (let i = 0; i < 12; i++) {
    const x = -8.611 + i * 0.467;
    bevel(x, 0.21, -0.041, 0.347, 0.288, 3.314, i % 2 ? iron : steel);
    box(x, 0.248, 1.658, 0.211, 0.11, 0.016, i % 3 ? glowIce : warmWindow, 1);
  }
  for (let s of LR) {
    box(-6.1, 0.382, s * 1.026, 5.851, 0.093, 0.174, chrome);
    box(-6.1, 0.429, s * 1.026, 5.497, 0.012, 0.052, azure, 0.88);
    bevel(0, 2.969, 2.417 + s * 0.216, 17.914, 0.218, 0.121, iron);
    box(0, 2.875, 2.417 + s * 0.216, 17.639, 0.071, 0.041, glowIce, 0.746);
  }
  for (let j = 0; j < 21; j++) {
    let x = j * 0.873 - 8.76;
    box(x, 2.983, -0.434, 0.211, 0.107, 3.181, steel);
    box(x, 2.919, -0.434, 0.127, 0.039, 2.981, 0x9bbdff, 0.96);
  }
  route(-0.199, 3.227, 17.449, 1.211, neonMint, 0.068, 13, 1);
  route(0.878, 0.127, 6.961, 1.009, azure, 0.068, 6, -1);
  at(liftX, 0, 3.763, PI / 2, () => route(0, 0, 1.786, 3.441, glowIce, 0.092));
  at(1.097, 0.072, 1.504, 0, () => tilt(0, 0, 0, -PI / 2, () => type('CLEAN ZONE', 0, 0, 0, 0.38, 0xc4dded, 0.257)));
  for (let i = 0; i < 5; i++) {
    const x = -8.681 + i * 1.331;
    box(x, 0.084, 4.211, 0.966, 0.013, 0.076, 0xffad45, 0.787);
    for (let j = 0; j < 6; j++)
      at(x - 0.393 + j * 0.142, 0.073, 4.036, 0.475, () => box(0, 0, 0, 0.037, 0.022, 0.207, ivory));
  }
  for (let i = 0; i < 3; i++) {
    const x = 6.434 + i * 0.751;
    bevel(x, 0.472, -2.281, 0.664, 0.805, 0.736, silver);
    caution(x, 0.539, -1.9, 0.551, 0.113, 6);
  }
}
function retailLogo(id, a, b) {
  // Symbols are modelled as little product sculptures on bevelled sign trays.
  bevel(0, 0, 0, 1.962, 2.151, 0.205, navy);
  bevel(0, 0, 0.121, 1.836, 2.006, 0.077, a, 0.407, 0.25, 0.247);
  for (let s of LR) box(s * 0.88, 0, 0.177, 0.026, 1.917, 0.024, b, 0.956);
  type(['DRINK', 'BNL', 'EAT', 'BLUE', 'FUN', 'BUY', 'POP'][id], 0, 0.674, 0.191, 0.286, ivory, 0.951, false, 0.937);
  if (id % 3 === 0)
    at(0.006, -0.063, 0.23, -0.139, () => roll(0, 0, 0, 0.289, () => scale(3.173, () => drink(b, true))));
  if (id % 3 === 1) bnl(0, -0.026, 0.254, 0.464, 0.722);
  if (id % 3 === 2) {
    at(0, -0.043, 0.331, 0, () =>
      roll(0, 0, 0, -0.241, () => {
        for (let s of LR) ovoid(0, s * 0.176, 0, 1.02, 0.317, 0.732, 0xffb33b, 0.374);
        for (let j = -1; j <= 1; j++)
          drum(0, j * 0.089, 0, 0.544, 0.066, [0x96e636, 0x812811, 0xff4829][j + 1], 0.276);
        for (let i = 0; i < 14; i++)
          ovoid(
            0.38 * cos(i * 3.639),
            0.228 + 0.091 * noise1(i * 121),
            0.261 * sin(i * 3.633),
            0.039,
            0.046,
            0.044,
            sun,
            0.492,
          );
      }),
    );
  }
  type('BUY N LARGE', 0, -0.793, 0.187, 0.122, b, 0.93);
}

const promotions = [
  [0xad1a55, 0xffb451],
  [0x1e67c4, 0x87f3ff],
  [0x7120c5, 0xff6598],
  [0x1798b5, 0xc1ffef],
  [0xd53737, 0xffeb73],
  [0x3751ba, 0x98eaff],
  [0xc6227f, 0xffcc84],
];
function concourse() {
  sectionFloor(1);
  at(0, H1, 0, 0, () => {
    bevel(0, 0.021, 0, 19.437, 0.045, 9.47, 0x647b9c, 0, 0.203, 0.54, 12);
    for (let j = 0; j < 7; j++) {
      let x = (j - 3) * 2.679;
      const [a, b] = promotions[j];
      at(x, 0, -3.946, 0, () => {
        bevel(0, 1.411, 0, 2.623, 2.849, 0.978, deckTint, 0, 0.347, 0.296, 1);
        bevel(0, 1.32, 0.526, 2.42, 2.657, 0.099, deepBlue);
        bevel(0, 0.348, 0.719, 2.423, 0.674, 0.486, navy);
        for (let row = 0; row < 4; row++) {
          box(0, 0.097 + row * 0.121, 0.958, 2.284, 0.039, 0.113, chrome);
          for (let i = -4; i <= 4; i++)
            box(i * 0.237, 0.163 + row * 0.121, 0.976, 0.198, 0.077, 0.123, (row + i) % 3 ? b : a, 0.223);
        }
        at(0, 1.731, 0.69, 0, () => retailLogo(j, a, b));
        for (let s of LR) {
          bevel(s * 1.21, 1.542, 0.733, 0.219, 3.117, 0.437, pearl);
          box(s * 1.21, 1.574, 0.956, 0.048, 2.918, 0.037, b, 0.913);
          bevel(s * 1.213, 2.961, 0.784, 0.155, 0.161, 1.342, azure, 0.482);
        }
      });
    }
    for (let j = 0; j < 18; j++) {
      const x = (j - 8.5) * 1.031;
      box(x, 3.069, -0.416, 0.107, 0.219, 5.241, pearl);
      box(x, 2.951, -0.416, 0.071, 0.034, 4.953, glowIce, 0.807);
      if (j % 4 === 0) {
        for (let s of LR) {
          bar([x, 0.047, -2.812], [x, 1.825, -2.812], 0.136, hullDark, 0, 0.216, CUT);
          bar([x, 1.794, -2.812], [x + s * 0.749, 3.057, -2.364], 0.121, hullLight, 0, 0.111, CUT);
        }
      }
    }
    for (let s of LR) {
      at(9.477 * s, 0, 0, (-PI / 2) * s, () => {
        hatch(-1.48, 0.013, 0, 2.588, 2.896, 'A 10', true);
        hatch(1.67, 0.013, 0, 2.769, 2.896, 'A 11', true);
      });
      bevel(0, 2.923, s * 2.312 - 0.329, 18.688, 0.153, 0.21, navy);
      box(0, 2.829, s * 2.312 - 0.329, 18.649, 0.037, 0.143, s > 0 ? cyan : pink, 0.91);
    }
    for (let j = 0; j < 3; j++) {
      let z = -1.844 + 1.621 * j;
      route(0.0, z, 18.702, 1.562, j === 1 ? 0xff69ac : poolBlue, 0.053, 11, j % 2 ? 1 : -1);
    }
    for (let j = 0; j < 9; j++) {
      const x = (j - 4) * 1.961;
      for (let s of LR) {
        if (x > 4 && s > 0) continue;
        bevel(x, 0.083, 3.361 + s * 0.331, 1.927, 0.08, 0.615, pearl, 0.029, 0.218, 0.272);
        box(x, 0.133, 3.361 + s * 0.331, 1.329, 0.013, 0.052, steel);
      }
    }
    at(liftX, 0, 4.234, PI / 2, () => route(0, 0, 1.2, 3.472, cyan, 0.061));
    // Escalator housings and lanterns along the near edge.
    for (let j = 0; j < 17; j++) {
      let x = j * 0.871 - 9.012;
      bevel(x, 0.263, 4.538, 0.071, 0.493, 0.111, chrome);
      if (j % 2 === 0) box(x, 0.42, 4.547, 0.107, 0.152, 0.143, warmWindow, 0.584);
    }
    bar([-9.219, 0.516, 4.541], [4.719, 0.516, 4.541], 0.048, silver);
    bar([-9.219, 0.267, 4.541], [4.719, 0.267, 4.541], 0.027, azure, 0.621);
  });
}
function parasol(x, z, c, r = 1) {
  at(x, 0.027, z, 0, () =>
    scale(r, () => {
      drum(0, 0.084, 0, 0.28, 0.121, pearl);
      drum(0, 0.795, 0, 0.034, 1.591, chrome);
      for (let i = 0; i < 14; i++) {
        let a = (i * TAU) / 14,
          b = ((i + 1) * TAU) / 14,
          col = i % 2 ? ivory : c;
        const p = (u, h, l) => [sin(u) * l, h, cos(u) * l];
        tri([0, 1.787, 0], p(a, 1.661, 0.582), p(b, 1.661, 0.582), col, 0.075, 0.562, 0.132);
        panel(
          p(a, 1.661, 0.582),
          p(a, 1.466, 0.855),
          p(b, 1.466, 0.855),
          p(b, 1.661, 0.582),
          col,
          0.082,
          0.61,
          0.134,
        );
        panel(
          p(a, 1.466, 0.855),
          p(a, 1.367, 0.858),
          p(b, 1.367, 0.858),
          p(b, 1.466, 0.855),
          col,
          0.125,
          0.573,
          0.113,
        );
        if (!(i % 2)) pipe([0, 1.33, 0], p(a, 1.622, 0.633), 0.014, hullLight);
      }
      ovoid(0, 1.797, 0, 0.084, 0.099, 0.084, hullDark);
    }),
  );
}
function sunbed(x, z, r, c) {
  at(x, 0, z, r, () => {
    for (let s of LR) bevel(s * 0.209, 0.168, 0, 0.078, 0.261, 1.133, freighter);
    bevel(0, 0.327, 0.122, 0.585, 0.089, 1.327, ivory);
    tilt(0, 0.53, -0.481, -0.642, () => {
      bevel(0, 0, 0, 0.582, 0.762, 0.096, pearl);
      bevel(0, 0, 0.056, 0.481, 0.699, 0.057, c);
    });
    bevel(0, 0.391, 0.147, 0.47, 0.049, 1.096, c);
    bevel(0, 0.71, -0.537, 0.497, 0.184, 0.128, ivory);
  });
}
function palm(x, z, h, a) {
  at(x, 0, z, a, () => {
    drum(0, 0.292, 0, 0.432, 0.517, hullDark, 0, DISC);
    drum(0, 0.51, 0, 0.466, 0.142, pearl);
    drum(0, 0.604, 0, 0.393, 0.083, 0x36232c);
    sweep(
      [
        [0, 0.543, 0],
        [0.057, h * 0.492, 0.068],
        [0.023, h * 0.728, 0.069],
        [0.059, h, 0.028],
      ],
      0.072,
      0x864724,
      0,
      9,
      4,
    );
    for (let j = 0; j < 8; j++) drum(0.046, 0.65 + ((h - 0.773) * j) / 8, 0.061, 0.086, 0.045, 0x9e6844, 0, OCT);
    around(13, (j) => {
      let v = j * 0.673,
        r = 0.711 + 0.312 * noise1(j * 839),
        lift = 0.356 + 0.431 * cos(v),
        c = [0x30bb81, 0x188058, 0x49c467, 0x1da56f][j % 4];
      let leaf = (p, t) => [
        0.133 * p * sin(PI * t),
        h + lift * t + 0.205 * sin(t * PI) - t * t * 0.506 - 0.079 * abs(p) * sin(PI * t),
        r * t,
      ];
      for (let i = 0; i < 7; i++)
        for (let s of LR) {
          let f = i / 7,
            k = (i + 1) / 7;
          panel(
            leaf(0, f),
            leaf(s, f + 0.026),
            leaf(s, k),
            leaf(0, k),
            s > 0 ? c : tint(c, 0.728),
            0.083,
            0.524,
            0.038,
            4,
          );
        }
    });
  });
}
function pool() {
  // Nested ellipses and two genuinely curved swimming tracks.
  for (let [h, w, d, c, m] of [
    [0.066, 9.53, 5.915, hullDark, 0],
    [0.126, 9.316, 5.709, pearl, 0],
    [0.177, 8.91, 5.361, 0x2c88cb, 0],
    [0.224, 8.663, 5.15, 0x12c4e6, 8],
  ])
    obj(DISC, -1.846, h, 0.078, w, 0.087, d, c, m === 8 ? 0.194 : 0.041, m === 8 ? 0.157 : 0.343, 0.281, m);
  for (let i = 0; i < 34; i++) {
    let a = (i * TAU) / 34;
    at(-1.846 + 4.534 * sin(a), 0.216, 0.078 + 2.719 * cos(a), atan2(2.719 * sin(a), 4.534 * cos(a)), () => {
      box(0, 0, 0, 0.138, 0.043, 0.11, i % 4 ? glowIce : 0xffc466, 0.789);
    });
  }
  for (let j = 0; j < 3; j++) {
    for (let s of LR) {
      const x = -1.791 + j * 0.661 + 0.342 * s;
      sweep(
        [
          [x, 0.177, 2.872],
          [x, 0.507, 2.773],
          [x, 0.518, 2.445],
          [x, 0.376, 2.346],
          [x, 0.261, 2.371],
        ],
        0.029,
        chrome,
        0,
        8,
        4,
      );
    }
  }
  for (let i = 0; i < 6; i++) {
    let x = -5.841 + i * 1.745;
    parasol(x, -3.441, i % 2 ? 0x179ced : 0xff6037, 0.853);
    sunbed(x + 0.477, -3.233, 0, i % 2 ? ocean : cerise);
    sunbed(x - 0.229, -3.217, 0, i % 2 ? ocean : cerise);
    if (i % 2 === 0) parasol(x + 0.433, 3.673, i % 4 ? 0xff6f39 : 0x189eff, 0.854);
    sunbed(x - 0.063, 3.51, PI, i % 3 ? ocean : cerise);
  }
  for (let [x, z, h, a] of [
    [-6.267, 2.312, 2.546, 0.416],
    [-6.371, -2.193, 2.991, 1.176],
    [2.133, -2.474, 2.471, 0.336],
    [2.502, 2.444, 2.264, 1.635],
  ])
    palm(x, z, h, a);
}

const bridgePoint = [8.128, H2, -0.166];
function helm() {
  bevel(0, 0.137, 0.074, 8.413, 0.293, 7.774, navy);
  bevel(0.342, 0.266, 0.107, 8.482, 0.204, 7.273, freighter, 0, 0.428, 0.33, 1);
  for (let j = 0; j < 4; j++) {
    let r = 2.031 - j * 0.174;
    drum(0, 0.373 + j * 0.047, 0, r, 0.087, j % 2 ? hullDark : navy, 0, DISC);
    hoop(0, 0.423 + j * 0.047, 0, r * 0.938, j === 2 ? azure : steel, j === 2 ? 0.759 : 0, WIRE);
  }
  bevel(0.416, 1.671, -3.048, 7.996, 2.69, 0.329, hullDark);
  bevel(0.416, 1.922, -2.853, 7.735, 1.775, 0.089, navy);
  for (let j = 0; j < 8; j++) {
    const x = -2.834 + j * 0.914;
    bevel(x, 1.899, -2.788, 0.811, 1.122, 0.096, j === 5 ? hullBlue : deepBlue, 0.232);
    box(x, 1.916, -2.723, 0.578, 0.055, 0.03, glowIce, 0.953);
    for (let l = 0; l < 6; l++)
      box(x, 1.616 + l * 0.036, -2.716, 0.31 + 0.273 * noise1(j * 56 + l), 0.012, 0.023, l % 3 ? ocean : cyan, 0.91);
    if (j % 2 === 0) bnl(x, 2.18, -2.618, 0.144, 0.316);
    else type('AUTO', x, 2.183, -2.627, 0.112, cyan, 0.962);
  }
  for (let s of LR) {
    tilt(2.764 * s, 0.849, 0.431, -0.36, () => {
      bevel(0, 0, 0, 0.751, 0.594, 3.213, navy);
      box(0, 0.312, 0, 0.636, 0.083, 3.118, hullBlue);
      for (let j = 0; j < 8; j++)
        box(0, 0.365, -1.226 + j * 0.347, 0.471, 0.016, 0.153, j % 5 ? cyan : signal, 0.896);
    });
    for (let j = -2; j <= 1; j++) {
      const p = [3.188 * s, 0.317, j * 1.367];
      bar(p, [s * 2.944, 3.287, p[2] - 0.475], 0.168, hullLight, 0, 0.236, CUT);
      bar(p, [s * 2.888, 3.293, p[2] - 0.553], 0.072, deepBlue, 0.796);
    }
  }
  for (let i = -2; i < 3; i++) {
    const a = i * 0.329;
    at(1.422 + 1.738 * sin(a), 0.876, 0.542 + 1.736 * cos(a), a, () => {
      bevel(0, 0, 0, 0.632, 0.376, 0.511, navy);
      tilt(0, 0.312, 0, -0.931, () => {
        bevel(0, 0, 0, 0.588, 0.551, 0.083, iron);
        box(0, 0, 0.057, 0.521, 0.464, 0.037, deepBlue, 0.541);
        for (let j = -2; j <= 2; j++)
          box(0, 0.061 * j, 0.083, 0.353 + 0.067 * sin(i + j), 0.033, 0.016, (i + j) % 3 ? cyan : 0xff9c87, 0.847);
      });
    });
  }
  // Curved roof, ceiling rail, observation slit and nameplate.
  for (let [y, w, d, c] of [
    [3.178, 8.39, 7.973, hullDark],
    [3.313, 8.571, 7.942, pearl],
    [3.451, 8.142, 7.414, hullLight],
    [3.559, 7.491, 6.409, freighter],
  ])
    obj(DISC, 0.131, y, 0, w, 0.166, d, c, 0.068, 0.37, 0.391, 1);
  box(-0.961, 3.06, 0, 0.331, 0.131, 4.278, chrome);
  box(-0.966, 2.982, 0, 0.089, 0.042, 4.188, azure, 0.987);
  for (let s of LR) box(s * 1.44, 3.051, 0, 0.185, 0.098, 5.829, glowIce, 0.87);
  bevel(0.361, 0.559, 3.292, 6.995, 0.466, 0.477, pearl);
  type('AXIOM', 0.443, 0.559, 3.555, 0.312, hullBlue, 0.084, false, 1.469, 1.241);
  bevel(0, 2.917, 3.401, 5.917, 0.134, 0.144, navy);
  box(0, 2.832, 3.413, 5.718, 0.039, 0.098, glowIce, 1.137);
  for (let s of LR) bar([2.753 * s, 0.498, 3.218], [2.356 * s, 3.101, 3.036], 0.122, pearl, 0, 0.173, CUT);
  drum(0.55, 3.78, 0.12, 0.726, 0.408, chrome, 0, DISC);
  ovoid(0.55, 4.084, 0.12, 1.34, 1.16, 1.34, hullLight, 0.088, 0.219, 0.361, 1, BALL);
  drum(1.531, 4.227, 0.53, 0.053, 1.511, chrome);
  drum(1.531, 5.007, 0.53, 0.083, 0.146, red, 0.991);
  for (let s of LR) {
    at(0.124, 1.952, s * 2.802, s > 0 ? 0 : PI, () => {
      // Framed canopy. Its forward glass is peeled back with the hull.
      if (s < 0) bnl(0, 0, 0.416, 0.789, 0.366);
    });
  }
}
function canopy() {
  at(...bridgePoint, 0, () => {
    for (let i = -2; i <= 2; i++)
      tilt(i * 1.027, 1.747, 3.204, -0.119, () => {
        bevel(0, 0, 0, 1.031, 2.176, 0.164, 0x153355, 0.136, 0.121, 0.44, 7);
        bevel(0.508, 0, 0.088, 0.052, 2.192, 0.063, pearl);
        box(0, 0.839, 0.103, 0.872, 0.026, 0.021, cyan, 0.966);
      });
    bnl(0, 1.649, 3.482, 0.62, 0.535);
  });
}
function sundeck() {
  sectionFloor(2);
  at(0, H2, 0, 0, () => {
    signTower();
    pool();
    for (let s of LR)
      segments(
        s,
        (a, b, part) => {
          const extra = (h) => [0, h, 0],
            p = a(H2, -0.233),
            q = b(H2, -0.233),
            count = part ? 1 : 24;
          p[1] = q[1] = 0;
          for (let i = 0; i < count; i++) {
            let r = mix(p, q, i / count);
            bar(r, V(r, extra(0.561)), 0.043, chrome);
          }
          for (let j = 1; j <= 2; j++)
            bar(
              V(p, extra(j * 0.264)),
              V(q, extra(j * 0.264)),
              0.046,
              j === 2 ? pearl : azure,
              j === 2 ? 0.054 : 0.423,
            );
        },
        'all',
        14,
      );
    at(-1.489, 0.312, -4.089, 0, () => {
      for (let x of [-4.688, -1.601, 1.599, 4.687]) {
        bar([x, 0, 0], [x, 2.023, 0], 0.112, hullLight);
        bar([x, 1.518, 0], [x + 0.441, 2.022, 0], 0.083, freighter);
      }
      bevel(0, 1.993, 0, 11.63, 0.134, 0.612, hullLight);
      box(0, 1.989, 0.342, 11.595, 0.049, 0.065, cyan, 0.838);
    });
    // The tip of the raised bow.
    for (let j = 0; j < 4; j++) {
      bevel(13.544 + j * 0.19, 0.236 + j * 0.115, 0.157, 2.018 - j * 0.187, 0.161, 3.788 - j * 0.486, hullLight);
      box(13.757 + j * 0.19, 0.325 + j * 0.115, 0.16, 0.183, 0.052, 3.317 - j * 0.486, j % 2 ? deepBlue : chrome);
    }
  });
  at(...bridgePoint, 0, helm);
}
