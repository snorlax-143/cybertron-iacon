const vermilion = 0xb93822,
  mdf = 0x63352a,
  plank = 0xad653b,
  timber = 0x5d2e22;
let lanterns = [],
  stoves = [],
  alleys = [],
  chairs = [],
  signFish;
const lanternShape = lathe(
  [
    [-0.5, 0],
    [-0.5, 0.17],
    [-0.458, 0.23],
    [-0.29, 0.31],
    [-0.126, 0.352],
    [0.128, 0.352],
    [0.309, 0.303],
    [0.447, 0.23],
    [0.5, 0.165],
    [0.5, 0],
  ],
  20,
);
function lantern(x, y, z, size, col) {
  at(x, y, z, 0, () =>
    scale(size, () => {
      obj(lanternShape, 0, 0, 0, 1, 1, 1, col, 0.692, 0.671, 0.062, 3);
      for (let k of LR) drum(0, k * 0.495, 0, 0.181, 0.09, black, 0, ROUND);
      for (let i = -4; i <= 4; i++) {
        let t = i * 0.099;
        hoop(0, t, 0, 0.35 - 0.512 * t * t, 0x9e2812, 0.11, WIRE);
      }
      for (let angle of [0, PI * 0.5, PI, PI * 1.5])
        at(0, 0, 0, angle, () => type('火', 0, 0, 0.359, 0.379, 0x360e0c, 0.024));
      twigCord([0, 0.5, 0], [0, 0.94, 0]);
      twigCord([0, -0.49, 0], [0, -0.71, 0]);
      lamp(0, -0.178, 0, 1.86, col, 2.683);
      lanterns.push([pt(0, 0, 0), size, col]);
    }),
  );
}
function twigCord(p, q) {
  pipe(p, q, 0.016, black, 0, HEX);
}
function soup(x, y, z, k = 0, served = false) {
  at(x, y, z, rnd(-0.14, 0.212), () => {
    drum(0, 0.076, 0, 0.096, 0.106, ivory, 0, TAPER);
    tilt(0, 0.147, 0, PI, () => drum(0, 0, 0, 0.166, 0.142, k ? black : 0xc42d25, 0, TAPER));
    drum(0, 0.214, 0, 0.156, 0.031, 0xd95a16, 0, ROUND);
    hoop(0, 0.231, 0, 0.167, k ? red : ivory);
    for (let i = 0; i < 7; i++)
      orb(
        rnd(-0.11, 0.105),
        0.231,
        rnd(-0.092, 0.093),
        0.028,
        0.008,
        0.035,
        pick([0x9bbc4b, amber, ivory, white]),
        0,
        0.58,
        0,
        3,
        LOBE,
      );
    if (!served)
      for (let s of LR)
        pipe([-0.054 + s * 0.018, 0.23, 0.023], [0.142 + s * 0.036, 0.472, 0.122], 0.007, plank, 0, HEX);
    for (let j = 0; j < 3; j++) {
      const path = [];
      for (let i = 0; i < 8; i++) {
        const a = i * 1.037 + j * 0.642,
          r = 0.087 + 0.019 * cos(i * 2.436 + j);
        path.push([r * sin(a), 0.239 + 0.007 * sin(4 * a), r * cos(a)]);
      }
      sweep(path, 0.0053, 0xffbf54, 0.107, 5, 2, 0.352, 0.036);
    }
    orb(-0.061, 0.241, -0.031, 0.047, 0.012, 0.044, pearl, 0.104, 0.371, 0.016);
    orb(-0.062, 0.254, -0.03, 0.026, 0.012, 0.027, melon, 0.179, 0.337, 0.042);
    stoves.push(pt(0, 0.221, 0));
  });
}
function bottle(x, y, z, h, col, lab) {
  at(x, y, z, 0, () =>
    scale(h, () => {
      drum(0, 0.357, 0, 0.148, 0.694, col, 0, ROUND, 0.13, 0.408);
      drum(0, 0.498, 0, 0.159, 0.273, lab, 0.057, ROUND, 0.51, 0.324);
      drum(0, 0.736, 0, 0.144, 0.16, col, 0, TAPER);
      drum(0, 0.886, 0, 0.069, 0.241, col, 0, ROUND, 0.163, 0.308);
      drum(0, 1.014, 0, 0.08, 0.071, lab, 0, ROUND);
    }),
  );
}
function stool(x, z, r, taken = false) {
  at(x, 0.157, z, r, () => {
    drum(0, 0.035, 0, 0.269, 0.073, navy, 0, ROUND);
    drum(0, 0.396, 0, 0.077, 0.713, tin, 0, ROUND);
    hoop(0, 0.235, 0, 0.239, iron);
    around(4, () => box(0, 0.243, 0.119, 0.026, 0.033, 0.217, zinc));
    drum(0, 0.751, 0, 0.281, 0.104, navy, 0, DISC);
    drum(0, 0.807, 0, 0.273, 0.087, vermilion, 0, DISC, 0.47, 0.148, 3);
    if (taken) chairs.push([pt(0, 0.862, 0), dir(0, 0, 1)]);
  });
}
function stall() {
  box(0, 1.867, 0.161, 8.21, 3.311, 0.514, timber);
  for (let i = -7; i <= 7; i++) box(i * 0.548, 1.972, 0.412, 0.534, 2.959, 0.125, i % 2 ? 0x8b3923 : mdf);
  box(-1.862, 1.993, 0.496, 3.935, 1.745, 0.111, 0xe4672a, 0.467, 0.359, 0.242);
  box(-1.862, 1.958, 0.63, 3.713, 1.534, 0.133, black);
  for (let i = 0; i < 5; i++) {
    const y = 2.5 - i * 0.241;
    type(['MISO', 'SHIO', 'SOBA', 'RICE', 'TEA'][i], -2.992, y, 0.733, 0.142, i % 2 ? amber : pearl, 0.778);
    type(['18', '18', '22', '12', '07'][i], -0.435, y, 0.733, 0.142, turq, 0.992);
    for (let j = 0; j < 8; j++) box(-2.395 + j * 0.18, y, 0.724, 0.05, 0.023, 0.027, 0x7ddbce, 0.463);
  }
  for (let j = 0; j < 3; j++) {
    const y = 1.44 + 0.613 * j;
    box(1.956, y, 0.615, 3.316, 0.078, 0.43, zinc);
    for (let i = 0; i < 13; i++)
      bottle(
        0.491 + i * 0.237,
        y + 0.038,
        0.621,
        rnd(0.284, 0.561),
        pick([0x1b483f, 0x9b4a1f, 0xc8782f, 0x276774]),
        pick([0xffd690, ice, scarlet, white]),
      );
    box(1.944, y + 0.54, 0.738, 3.215, 0.04, 0.093, amber, 1.093);
  }
  for (let j of LR) {
    bevel(j * 3.79, 1.927, 2.755, 0.183, 3.527, 0.207, vermilion);
    box(j * 3.794, 1.891, 2.872, 0.059, 3.128, 0.04, melon, 0.643);
    box(j * 3.714, 0.791, 1.673, 0.25, 1.307, 2.303, mdf, 0, 0.627, 0.1, 2);
    box(j * 3.688, 1.354, 1.742, 0.81, 0.138, 2.474, plank);
    for (let k = 0; k < 3; k++) bottle(j * 3.781, 1.428, 1.341 + 0.167 * k, rnd(0.222, 0.39), 0x3f6c3c, pearl);
  }
  bevel(0, 0.774, 2.544, 7.682, 1.217, 0.47, timber);
  for (let j = -16; j <= 16; j++) box(j * 0.219, 0.752, 2.809, 0.158, 1.01, 0.096, j % 2 ? vermilion : mdf);
  box(0, 0.278, 2.871, 7.54, 0.067, 0.091, melon, 0.987);
  bevel(0, 1.362, 2.649, 7.91, 0.126, 0.996, plank, 0, 0.285, 0.183, 1);
  box(0, 1.316, 3.136, 7.72, 0.057, 0.084, amber, 1.17);
  for (let i = -3; i <= 3; i++) {
    stool(i * 1.036, 3.554, PI, i === -2 || i === 1);
    if (i === 1 || i === -2 || i === 3) soup(i * 1.036, 1.427, 2.818, i > 0, i !== 3);
    else {
      bottle(i * 1.036 - 0.143, 1.434, 2.409, 0.374, 0x5e4c40, 0xf9c665);
      drum(i * 1.036, 1.529, 2.61, 0.074, 0.201, ivory, 0, ROUND);
    }
  }
  for (let j of [1, 2]) {
    drum(-3.206 + j * 0.783, 1.594, 2.208, 0.314, 0.38, zinc, 0, ROUND, 0.31, 0.59, 1);
    drum(-3.206 + j * 0.783, 1.803, 2.208, 0.29, 0.029, 0xe5984a, 0.432, ROUND);
    at(-3.206 + j * 0.783, 1.59, 2.208, 0, () => {
      hoop(0, 0.195, 0, 0.302, tin, 0, WIRE);
      hoop(0, 0.19, 0, 0.319, platinum, 0, WIRE);
      hoop(0, -0.141, 0, 0.316, midnight, 0, WIRE);
      for (const s of LR) {
        sweep(
          [
            [0.184 * s, 0.102, 0.243],
            [0.243 * s, 0.119, 0.295],
            [0.242 * s, 0.119, 0.389],
            [0.181 * s, 0.111, 0.403],
          ],
          0.016,
          platinum,
          0,
          6,
          3,
          0.218,
          0.82,
        );
        for (const a of LR) orb(0.13 * s, 0.035, 0.28 * a, 0.023, 0.023, 0.018, chrome);
      }
      for (let m = 0; m < 12; m++) {
        const a = m * 2.397,
          d = 0.042 + 0.201 * noise1(m * 4 + 381);
        at(d * cos(a), 0.229, d * sin(a), a, () => {
          if (m % 3 === 0) drum(0, 0, 0, 0.027, 0.012, 0x759735, 0, HEX);
          else cut(0, 0, 0, 0.064, 0.017, 0.023, m % 2 ? 0xf7d979 : 0x943d2b);
        });
      }
    });
    stoves.push(pt(-3.206 + j * 0.783, 1.81, 2.208));
  }
  // High service window on the return side facing incoming traffic.
  at(3.927, 2.046, 1.624, PI / 2, () => {
    poster('面', 0, 1.997, 0.288, 1.119, 0xffc44d, oxide, false, false, 1.03, 'SOBA');
    for (let j of LR) lantern(j * 1.117, 0.681, 0, 0.66, 0xff5326);
    poster('OPEN', 0, 0.671, 0.05, 0.302, rose, navy, false, false, 0.893);
  });
  for (let i = -3; i <= 3; i++) {
    const x = 1.008 * i;
    if (i % 2 !== 0) lantern(x, 2.83, 3.262, 0.797, i === 1 ? 0xffab4a : 0xff4019);
    box(x, 3.425, 3.44, 0.974, 0.434, 0.045, i % 2 ? 0x982b1f : 0xbe3722, 0, 0.863, 0.019, 3);
    type(['夜', '食', '堂', '南', '港', '七', '区'][i + 3], x, 3.438, 3.483, 0.295, 0xf4c59a, 0.253);
  }
  tilt(0, 3.842, 1.899, 0.141, () => {
    bevel(0, 0, 0, 8.45, 0.137, 4.24, oxide);
    for (let i = -16; i <= 16; i++) box(i * 0.254, 0.087, 0, 0.092, 0.097, 4.142, vermilion, 0, 0.441, 0.427, 1);
    box(0, -0.034, 2.105, 8.397, 0.162, 0.116, ember, 0.943);
  });
  poster('雨港', 0, 4.928, 1.173, 1.098, amber, oxide, false, false, 0.931);
  poster('SOBA', 2.89, 4.696, 1.173, 0.315, pearl, oxide, false, false, 0.833);
  for (let j of LR) {
    box(j * 2.123, 3.59, 1.894, 2.863, 0.091, 0.206, 0xffcb83, 1.281);
    lamp(j * 2.026, 2.721, 2.841, 5.117, 0xff903a, 2.456);
  }
  lamp(3.908, 2.627, 2.753, 6.78, 0xff5221, 1.917);
}

function machine(x, z, hue, tag) {
  at(x, 0.166, z, 0.027, () => {
    bevel(0, 1.252, 0, 1.286, 2.504, 0.906, hue, 0, 0.367, 0.49, 1);
    box(0, 1.219, 0.446, 1.165, 2.164, 0.063, midnight);
    box(0, 1.673, 0.488, 0.958, 1.351, 0.032, tint(hue, 0.422), 0.486);
    for (let r = 0; r < 4; r++) {
      let v = 1.138 + 0.311 * r;
      box(0, v - 0.038, 0.51, 1.033, 0.039, 0.186, zinc);
      box(0, v - 0.057, 0.617, 0.99, 0.024, 0.044, ice, 0.881);
      for (let j = -3; j <= 3; j++) {
        let col = pick([pearl, melon, scarlet, ice, rose, turq]);
        drum(j * 0.134, v + 0.096, 0.555, 0.051, 0.214, col, 0.119, ROUND);
        drum(j * 0.134, v + 0.197, 0.555, 0.054, 0.019, tin, 0, ROUND);
        box(j * 0.134, v + 0.086, 0.607, 0.044, 0.073, 0.023, white, 0.611);
      }
    }
    box(0, 0.422, 0.504, 0.838, 0.299, 0.071, 0x0b1223);
    corner(0, 0.411, 0.549, 0.759, 0.246, 0.047, hue, 0.671, 0.022);
    type(tag, -0.176, 0.799, 0.545, 0.121, white, 0.742);
    for (let i = 0; i < 3; i++) box(0.106 + i * 0.121, 0.811, 0.536, 0.073, 0.095, 0.027, i ? scarlet : turq, 0.979);
  });
}
function garage() {
  bevel(0, 1.893, 0.271, 8.535, 3.615, 0.361, gun);
  for (let i = -4; i <= 4; i++) box(i * 0.614, 1.722, 0.419, 0.58, 2.949, 0.158, black);
  for (let i = -3; i <= 3; i++) {
    windowUnit(0.81 * i, 1.895, 0.658, 0.576, 2.349, 0x28546d, 0.374);
    for (let k = 0; k < 5; k++) box(0.84 * i, 1.234 + k * 0.266, 0.82, 0.651, 0.16, 0.167, i % 2 ? black : midnight);
    box(0.84 * i, 2.94, 0.857, 0.64, 0.078, 0.093, turq, 0.557);
  }
  for (let i of [-1, 1]) {
    box(i * 3.563, 1.773, 0.761, 0.341, 3.461, 0.547, bluegrey);
    box(i * 3.523, 1.991, 1.017, 0.19, 2.946, 0.046, turq, 0.809);
    lamp(i * 2.181, 2.636, 1.349, 6.551, turq, 2.29);
  }
  box(0, 3.274, 1.523, 8.881, 0.229, 3.187, midnight);
  box(0, 3.175, 3.127, 8.837, 0.088, 0.157, turq, 1.171);
  poster('NOVA', 0, 4.168, 0.75, 0.794, turq, gun, false, false, 1.08, 'ENERGY  24 H');
  for (let i of LR) poster('電', i * 3.081, 4.148, 0.772, 0.956, ice, navy, false, false, 0.812);
  at(-3.65, 0, 1.389, -0.472, () => {
    machine(0, 0, 0x314bc4, 'O2');
    machine(1.441, 0, 0xb82553, 'N-7');
  });
  cylinders(2.433, 0.163, 1.493, 3);
  at(-4.182, 4.072, 2.044, -PI / 2, () => poster('24H', 0, 0, 0, 0.643, turq, navy, false, true, 1.08));
  lamp(-2.544, 1.851, 3.888, 4.586, 0x189aff, 3.154);
  for (let i = -3; i <= 3; i++) box(i * 1.116, 3.103, 2.049, 0.991, 0.058, 0.203, i % 2 ? ice : azure, 0.697);
}
