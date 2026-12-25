// Rainport / South quay. Alleys, station and avenue are true 3D blocks with open side streets.
const black = 0x0a101e,
  navy = 0x0f1a2e,
  midnight = 0x152537,
  gun = 0x253349,
  bluegrey = 0x354558,
  zinc = 0x667185,
  tin = 0x8293a4,
  fogblue = 0x7793b9,
  deep = 0x1a2a40,
  oxide = 0x663a35,
  cherry = 0xee2c45,
  scarlet = 0xff2b36,
  rose = 0xfc1e76,
  magenta = 0xff1998,
  iris = 0xac54ff,
  cobalt = 0x315eff,
  dawn = 0x638fff,
  ice = 0x96faff,
  turq = 0x12f7eb,
  lemon = 0xffd321,
  melon = 0xf96f27,
  ember = 0xff5020,
  pearl = 0xffebc4,
  amber = 0xffad40,
  azure = 0x21baff;
const palette = [turq, azure, rose, magenta, scarlet, amber, ice, iris],
  warmRed = 0xff493a;
const lamps = [],
  crossing = -14.635,
  stationDeck = 6.065;
function lamp(x, y, z, r, c, k) {
  lamps.push([...pt(x, y, z), r, c, k]);
}
function duct(start, end, d, col = zinc) {
  pipe(start, end, d, col, 0, ROUND, 0.329, 0.72, 1);
}
function cable(points, r = 0.027, col = black, e = 0, steps = 5) {
  sweep(points, r, col, e, 6, steps, 0.521, 0.306);
}
function corner(x, y, z, w, h, d, col, e = 0.9, g = 0.041) {
  for (let s of LR) {
    box(x + s * w * 0.5, y, z, g, h, d, col, e);
    box(x, y + s * h * 0.5, z, w + g, g, d, col, e);
  }
}
function flatType(text, x, y, z, h, col, e = 1.13) {
  at(x, y, z, 0, () => tilt(0, 0, 0, -PI / 2, () => type(text, 0, 0, 0, h, col, e)));
}
function icon(x, y, z, r, c, k = 1.23) {
  at(x, y, z, 0, () =>
    scale(r, () => {
      tilt(0, 0, 0, PI / 2, () => {
        hoop(0, 0, 0, 0.89, c, k);
        hoop(0, -0.026, 0, 1.011, c, k, WIRE);
      });
      for (let i of LR) bar([i * 0.452, -0.142, 0], [0, 0.423, 0], 0.094, c, k, 0.115, HEX);
      box(0, -0.348, 0, 1.06, 0.091, 0.079, c, k);
    }),
  );
}
function poster(text, x, y, z, size, hue, support, vertical = true, two = false, energy = 1.236, sub = null) {
  let n = Array.from(text).length,
    hanzi = !!han[text[0]],
    d = (n - 1) * (hanzi ? 1.27 : 0.991) + 1.718;
  let w = size * (vertical ? 1.828 : d),
    h = size * (vertical ? d : sub ? 2.117 : 1.686),
    depth = clamp(0.351 * size, 0.113, 0.489);
  bevel(x, y, z, w, h, depth, support, 0, 0.252, 0.56);
  for (let s of LR) {
    if (s === -1 && !two) continue;
    at(x, y, z + s * depth * 0.5, s < 0 ? PI : 0, () => {
      cut(0, 0, 0.012, w * 0.951, h * 0.961, 0.063, black);
      corner(0, 0, 0.062, w - 0.18 * size, h - 0.188 * size, 0.056, hue, energy * 0.486, size * 0.045);
      type(text, 0, sub ? 0.182 * size : 0, 0.103, size, hue, energy, vertical);
      if (sub) type(sub, 0, -0.684 * size, 0.094, 0.211 * size, pearl, energy * 0.796, false, 1.096);
      for (let j of LR)
        for (let q of LR)
          box(
            j * (w * 0.5 - 0.133 * size),
            q * (h * 0.5 - 0.101 * size),
            0.116,
            size * 0.091,
            size * 0.069,
            0.041,
            chrome,
            0.317,
          );
    });
  }
  if (two)
    for (let s of LR) {
      box(x + s * w * 0.504, y, z, 0.038, h * 0.896, 0.061, hue, 0.681);
      box(x, y + s * h * 0.503, z, w * 0.86, 0.03, 0.063, hue, 0.683);
    }
}
function tower(x, z, w, d, b, hue, depth, mark = 0) {
  let color = pick([0x13283f, 0x102033, 0x193453, 0x212741, 0x1e3350, 0x251c39]);
  at(x, 0, z, atan2(-x, -z - 3), () => {
    let floors = depth ? 2 : 3,
      H = 0;
    for (let j = 0; j < floors; j++) {
      let s = j === 0 ? 0.74 : j === 1 ? 0.22 : 0.083,
        h = s * b;
      let a = w * (1 - 0.135 * j),
        k = d * (1 - 0.146 * j);
      plate(0, H + 0.5 * h, 0, a, h, k, color, 0, 0.328, 0.477, 9);
      for (let i of LR) {
        box(i * 0.378 * a, H + 0.51 * h, k * 0.49, 0.077 * a, h * 0.996, d * 0.14, navy);
        if (j === 0 || !depth) box(i * 0.36 * a, H + 0.52 * h, k * 0.566, 0.011 * a, 0.911 * h, d * 0.014, hue, 0.56);
        plate(i * a * 0.5, H + 0.5 * h, 0, 0.082 * a, h * 0.973, k * 0.46, deep, 0, 0.374, 0.481, 9);
      }
      plate(0, H + h - 0.34, 0, a * 1.055, 0.572, k * 1.067, bluegrey);
      plate(0, H + h - 0.583, 0, a * 1.067, 0.11, k * 1.087, hue, 0.677);
      if (!depth) {
        for (let m = 1; m < 4; m++) box(0, H + h * 0.25 * m, k * 0.504, a * 0.744, 0.26, 0.299, midnight);
        for (let i of LR) box(i * a * 0.49, H + h * 0.51, k * 0.368, 0.235, h * 0.832, 0.134, 0xff355a, 0.795);
      }
      H += h;
    }
    for (let l = 0; l < (depth ? 1 : 4); l++) {
      let h = rnd(2.64, 8.776),
        x = rnd(-0.33, 0.33) * w;
      pipe([x, H, 0], [x, H + h, 0], rnd(0.089, 0.209), gun, 0, TAPER);
      box(x, H + h, 0, 0.193, 0.267, 0.197, scarlet, 2.164);
    }
    if (mark) {
      let v = min(w * 0.55, b * 0.153);
      icon(0, b * 0.61, d * 0.564, v * 0.41, hue, 0.775);
    }
  });
}
function city() {
  for (let i = 0; i < 213; i++) {
    let x = rnd(-106, 106),
      z = rnd(-112, 101),
      w = rnd(7, 17),
      d = rnd(8, 15),
      h = rnd(32, 96);
    if ((abs(x) < 25 && abs(z) < 62) || hypot(x, z) < 32) continue;
    tower(x, z, w, d, h, pick(palette), true);
  }
  for (let s of LR)
    for (let j = 0; j < 11; j++) {
      let x = s * rnd(23, 32),
        z = -63 + j * 12.3;
      if (abs(z - crossing) < 7.76) continue;
      tower(x, z, rnd(9, 15), rnd(9, 12), rnd(30, 74), pick(palette), false, j % 4 === 1);
    }
  for (let s of LR) {
    tower(0.5, s * 68, 17.3, 15.1, 48, azure, false, true);
    tower(-12.1, s * 56, 9, 12, 38, scarlet, false);
    tower(12.7, s * 60, 13, 10, 56, turq, false, true);
  }
}
function street() {
  // Pavement grooves and grates run parallel to the drainage channel and rise above the bitumen.
  box(0, -0.3, 0, 192, 0.524, 171, 0x111c29, 0, 0.352, 0.134, 6);
  box(0, -0.128, 0, 10.34, 0.256, 136, 0x282e39, 0, 0.194, 0.241, 6);
  box(0, -0.128, crossing, 131, 0.242, 13.39, 0x292c36, 0, 0.206, 0.237, 6);
  for (let s of LR)
    for (let j = -29; j <= 29; j++) {
      let z = j * 2.073;
      if (abs(z - crossing) < 6.53) continue;
      box(s * 7.281, 0.037, z, 4.294, 0.252, 2.06, gun, 0, 0.314, 0.22, 6);
      box(s * 5.221, 0.091, z, 0.273, 0.212, 2.047, bluegrey, 0, 0.545, 0.183, 12);
      for (let k of LR) {
        box(s * 6.581, 0.166, z + k * 0.52, 0.038, 0.018, 1.019, midnight);
        box(s * 6.295, 0.165, z + k * 0.491, 2.224, 0.006, 0.023, black);
      }
      if (j % 3 === 0) {
        box(s * 5.027, 0.012, z, 0.273, 0.017, 1.253, black);
        for (let i = 0; i < 12; i++)
          box(s * 5.021, 0.028, z - 0.566 + i * 0.101, 0.25, 0.029, 0.029, zinc, 0, 0.283, 0.73, 1);
        for (let i of LR) box(s * 5.08, 0.115, z + i * 0.783, 0.022, 0.064, 0.241, j % 2 ? amber : turq, 0.975);
      }
      const color = j % 4 ? 0xe29837 : 0xffcb5e;
      box(s * 4.741, 0.009, z, 0.057, 0.019, 2.05, color, 0.047, 0.272, 0.221, 6);
      box(s * 4.624, 0.008, z, 0.043, 0.016, 2.038, 0x746244, 0.013, 0.291, 0.273, 6);
      if (j % 2 === 0) box(s * 0.051, 0.009, z, 0.053, 0.019, 1.389, 0xffbb44, 0.096, 0.241, 0.167, 6);
      if (j % 6 === 2)
        for (let k = 0; k < 4; k++) box(s * 4.466, 0.018, z - 0.53 + k * 0.31, 0.146, 0.019, 0.105, amber, 0.629);
      if (j % 8 === 0) {
        drum(s * 3.956, 0.011, z, 0.36, 0.026, midnight, 0, ROUND);
        for (let k = -3; k <= 3; k++)
          box(s * 3.956, 0.027, z + k * 0.075, 0.62 - 0.025 * k * k, 0.011, 0.032, bluegrey);
      }
    }
  for (let z of [-19.54, -8.011, 12.767, 33.11]) {
    let u = z < -10 ? -1 : 1;
    for (let j = -8; j <= 8; j++) box(j * 0.594, 0.017, z, 0.382, 0.012, 1.743, 0xa3b2b2, 0.022, 0.252, 0.27, 6);
    box(0, 0.013, z + u * 1.228, 9.15, 0.019, 0.163, 0xcad0bb, 0.057, 0.296, 0.282, 6);
  }
  // Enamel directional arrows are also wet and capable of carrying reflected signage.
  for (let z of [-43, -29, -4.157, 6.514, 18.174, 29.346])
    for (let s of LR) {
      at(2.441 * s, 0.02, z, s === 1 ? PI : 0, () => {
        const p = 0x929ba4;
        box(0, 0, -0.413, 0.14, 0.009, 1.189, p, 0.03, 0.285, 0.23, 6);
        for (let j of LR)
          panel(
            [j * 0.48, 0.001, 0.047],
            [0, 0.001, 0.927],
            [0, 0.001, 0.66],
            [j * 0.297, 0.001, 0.067],
            p,
            0.023,
            0.293,
            0.182,
            6,
          );
      });
    }
}
function cylinders(x, y, z, n = 2) {
  for (let i = 0; i < n; i++) {
    const dx = x + i * 0.392,
      col = i % 2 ? gun : oxide;
    drum(dx, y + 0.433, z, 0.182, 0.847, col, 0, ROUND, 0.336, 0.492, 1);
    drum(dx, y + 0.822, z, 0.127, 0.18, ink);
    for (let k of [0.213, 0.642]) drum(dx, y + k, z, 0.188, 0.062, amber, 0.142, ROUND);
    box(dx, y + 0.911, z, 0.207, 0.192, 0.112, zinc);
  }
}
function ventilator(x, y, z, r) {
  at(x, y, z, 0, () =>
    scale(r, () => {
      bevel(0, 0, 0, 2.209, 2.139, 0.944, gun, 0, 0.497, 0.526, 1);
      tilt(0, 0, 0.487, PI / 2, () => {
        drum(0, 0, 0, 0.907, 0.087, zinc, 0, DISC);
        drum(0, 0.037, 0, 0.797, 0.082, black, 0, ROUND);
        around(8, () => at(0, 0.081, 0.472, -0.46, () => bevel(0, 0, 0, 0.37, 0.077, 0.589, bluegrey)));
        drum(0, 0.154, 0, 0.226, 0.141, tin, 0, DISC);
        for (let a of [0.361, 0.526, 0.691, 0.846]) hoop(0, 0.168, 0, a, zinc, 0, WIRE);
      });
      for (let i = -3; i <= 3; i++) box(0, i * 0.262, 0.698, 1.867, 0.041, 0.064, iron);
      box(0.742, 0.912, 0.497, 0.319, 0.056, 0.081, scarlet, 0.826);
    }),
  );
}
function aircon(x, y, z, s = 1) {
  at(x, y, z, 0, () =>
    scale(s, () => {
      box(0, 0, 0, 1.926, 0.922, 0.477, bluegrey, 0, 0.313, 0.719, 1);
      ventilator(0.429, 0, 0.105, 0.467);
      for (let j = 0; j < 6; j++) box(-0.462, 0.263 - j * 0.1, 0.26, 0.756, 0.061, 0.057, black);
      for (let q of LR) {
        box(q * 0.811, -0.48, 0, 0.081, 0.113, 0.927, iron);
        box(q * 0.811, -0.348, -0.287, 0.097, 0.76, 0.138, gun);
      }
      box(-0.672, 0.391, 0.261, 0.482, 0.038, 0.061, 0xff5a33, 0.781);
    }),
  );
}
function wallPipe(x, y, z, h, w = 0.074) {
  duct([x, y, z], [x, y + h, z], w);
  for (let j = 1; j < h; j += 2.48) {
    drum(x, y + j, z, w * 1.438, 0.119, midnight, 0, OCT);
    box(x, y + j, z - w, 0.123, 0.067, 0.319, gun);
  }
}
function windowUnit(x, y, z, w, h, color, on = 0.794) {
  at(x, y, z, 0, () => {
    bevel(0, 0, 0, w + 0.261, h + 0.258, 0.131, navy);
    box(0, 0, 0.072, w, h, 0.101, color, on, 0.231, 0.325, 7);
    for (let i of LR) box(i * 0.251 * w, 0, 0.137, 0.036, h, 0.04, gun);
    box(0, 0.183 * h, 0.138, w, 0.039, 0.055, midnight);
    box(0, -h * 0.497, 0.115, w + 0.178, 0.099, 0.328, bluegrey);
  });
}

function storefront(k, lit) {
  const left = k % 2 ? -1 : 1;
  windowUnit(1.876 * left, 1.847, 0.241, 3.573, 2.281, lit, 0.224);
  box(-1.852 * left, 1.67, 0.185, 3.454, 3.146, 0.22, black);
  for (let j = 0; j < 14; j++) {
    const y = 0.352 + j * 0.206;
    box(-1.852 * left, y, 0.348, 3.12, 0.185, 0.147, j % 3 ? gun : bluegrey, 0, 0.427, 0.71, 1);
    box(-1.852 * left, y - 0.088, 0.421, 3.15, 0.019, 0.045, navy);
  }
  for (let i = 0; i < 3; i++) {
    let dx = (0.734 + i * 1.146) * left;
    for (let j = 0; j < 5; j++) box(dx, 1.24 + j * 0.239, 0.384, 0.94, 0.062, 0.134, navy);
  }
  const title = ['VOLT-9', 'NOVA', 'TAXI', 'OPEN 24', 'NORTH', 'Y-TECH', 'LOOP', 'PORT 7', 'NIGHT', 'O2'][k % 10];
  poster(title, 0, 3.978, 0.658, 0.622, lit, navy, false, false, 1.199);
  bevel(0, 3.367, 1.056, 8.537, 0.239, 2.226, gun);
  box(0, 3.257, 2.078, 8.347, 0.058, 0.085, lit, 0.889);
  for (let s of LR) {
    box(s * 2.748, 3.214, 1.691, 1.828, 0.037, 0.157, ice, 1.016);
    cable(
      [
        [s * 3.776, 5.24, 0.311],
        [s * 3.747, 4.65, 1.191],
        [s * 3.722, 3.498, 2.117],
      ],
      0.037,
      steel,
    );
  }
  if (k % 3 !== 0) cylinders(3.117 * left, 0.162, 0.921);
  if (k % 3 === 1) {
    for (let s of LR) box(s * 3.787, 1.647, 0.406, 0.134, 2.794, 0.151, lit, 0.779);
    poster('OPEN', left * 1.931, 2.019, 0.559, 0.409, lit, navy, false);
  }
  lamp(0, 3.348, 2.039, 5.931, lit, 3.318);
}
function facade(s, z, k, detail, lit) {
  at(s * 9.167, 0, z, (-s * PI) / 2, () => {
    const col = pick([0x29283b, 0x1c2a45, 0x243447, 0x293552, 0x282838]);
    box(0, 3.612, -4.126, 8.986, 7.224, 8.369, col, 0, 0.447, 0.592, 1);
    const h = rnd(11.6, 28.7),
      m = rnd(0.1, 0.951);
    box(0, 6.484 + h * 0.5, -4 - m, 8.896, h, 8.626, col, 0, 0.293, 0.577, 9);
    for (let q of LR) {
      box(q * 4.221, h * 0.44 + 3, -0.314, 0.489, h + 5.411, 1.547, navy);
      box(q * 3.984, h * 0.5 + 2.167, 0.477, 0.098, h + 3.797, 0.124, k % 2 ? gun : zinc);
      if (detail) {
        wallPipe(q * 4.122, 0.18, 0.661, 11.1, 0.137);
        wallPipe(q * 3.785, 4.994, 0.627, 9.011, 0.081);
      }
    }
    for (let i = 0; i < 5; i++) {
      const y = 5.011 + i * 3.117;
      if (y > h + 4.8) continue;
      box(0, y - 0.168, 0.106, 8.96, 0.461, 1.79, deep);
      box(0, y + 0.112, 0.181, 8.885, 0.084, 1.829, zinc);
      if (i === 4 || i === 0 || i === 2)
        box(0, y - 0.211, 1.048, 8.697, 0.068, 0.09, i === 0 ? lit : ice, i === 0 ? 0.944 : 0.382);
      if (i < 4 && detail) {
        for (let j = -1; j <= 1; j++) {
          let on = rnd(),
            color = pick([0x78ddff, 0xff8754, 0xffce81, 0xa69aea, 0x6e97ce]);
          windowUnit(
            j * 2.577,
            y + 1.454,
            0.223,
            2.193,
            1.798,
            on < 0.334 ? 0x11192a : color,
            on < 0.334 ? 0 : rnd(0.08, 0.58),
          );
        }
        if ((k + i) % 2 === 0) {
          box(0, y + 0.272, 0.869, 8.054, 0.212, 1.645, gun);
          for (let j = 0; j < 15; j++) box(-3.762 + j * 0.536, y + 0.862, 1.542, 0.043, 1.057, 0.049, iron);
          for (let j = 0; j < 2; j++) box(0, y + 0.822 + j * 0.542, 1.536, 7.93, 0.055, 0.062, bluegrey);
        }
        if (i === 1 || i === 3) aircon((i === 1 ? 1 : -1) * 2.568, y + 0.83, 1.044, 1.016);
      }
    }
    for (let j = 0; j < 4; j++) {
      let h1 = rnd(2.3, 8.5);
      plate(j * 1.957 - 3, 6 + h + h1 * 0.5, -3.1, rnd(0.92, 2.258), h1, 5.61, gun, 0, 0.489, 0.494, 9);
      if (j % 2) box(j * 1.957 - 3, 6 + h + h1, -0.39, 0.243, 0.142, 0.179, rose, 1.193);
    }
    const market = s > 0 && k === 4,
      club = s < 0 && k === 4;
    if (market || club) {
      if (market) stall();
      else garage();
    } else if (detail) storefront(k, lit);
    else {
      windowUnit(0, 2.041, 0.347, 6.884, 2.743, gun, 0.09);
      box(0, 3.764, 0.372, 7.769, 0.312, 0.86, lit, 0.7);
    }
    if (detail) {
      const site = market
        ? [-0.843, 7.469, 3.293]
        : club
          ? [-1.422, 6.236, 2.878]
          : [s * (k % 2 ? -2.952 : 2.931), 6.32, 2.547];
      for (let j of LR) {
        const width = site[2] + 0.564;
        box(site[0], site[1] + j * 1.913, width * 0.483, 0.151, 0.117, width, zinc);
        bar([site[0], site[1] + j * 1.413, 0.529], [site[0], site[1] + j * 1.911, 2.229], 0.077, iron);
      }
      at(...site, (s * PI) / 2, () => {
        const labels = ['七区', '電光', '雨港', '南港', '夜食堂', '霓虹', '零点', '七区', '酒店', '南港'];
        let title = k === 4 && s < 0 ? '霓虹' : k === 5 && s > 0 ? '酒店' : labels[k % 10],
          color = club ? turq : market ? scarlet : lit;
        poster(title, 0, 0, 0, market ? 1.207 : 0.973, color, bluegrey, true, true, 1.196);
        if (k === 4) lamp(0, -1.18, 0.752, 6.423, color, 3.812);
      });
      if (k !== 4)
        at(-s * 2.424, 10.783, 1.118, s * 0.119, () =>
          poster(k % 2 ? '07' : '夜', 0, 0, 0, 1.82, lit, gun, false, true, 0.858),
        );
      if (k % 2 === 0 && !market)
        at(s * 2.712, 2.77, 2.94, (s * PI) / 2, () =>
          poster('24', 0, 0, 0, 0.558, s === 1 ? amber : magenta, navy, false, true, 1.295),
        );
      aircon(-s * 2.679, 5.832, 1.099, 1.062);
      for (let i = 0; i < 3; i++)
        cable(
          [
            [-4.215, 5.782 + i * 0.16, 1.291],
            [-1.731, 5.032 + i * 0.107, 1.782],
            [1.493, 4.907 + i * 0.071, 1.814],
            [4.322, 6.412 + i * 0.141, 0.9],
          ],
          0.021 + 0.012 * i,
        );
    }
  });
}
function blocks() {
  const zones = [-51.632, -42.632, -33.632, -24.632, -4.656, 4.344, 13.344, 22.344, 31.344, 40.344, 49.344];
  for (let s of LR) {
    for (let k = 0; k < zones.length; k++) {
      const c = (
        s > 0
          ? [rose, turq, azure, iris, scarlet, turq, amber, magenta, ice, azure, rose]
          : [amber, ice, rose, turq, azure, rose, magenta, azure, rose, turq, ice]
      )[k];
      facade(s, zones[k], k, k >= 2 && k <= 8, c);
    }
    for (let k of [0, 1]) {
      let y = 9.771 + k * 2.546;
      at(s * 11.58, y, crossing + 5.694, PI, () => {
        poster(k ? 'PORT 07' : '零点', 0, 0, 0, k ? 0.633 : 1.742, k ? ice : magenta, gun, false, false, 1.18);
      });
    }
    for (let m = 0; m < 8; m++) {
      let z = -37.205 + m * 10.73;
      if (abs(z - crossing) < 6.76 || (s === 1 && abs(z + 3) < 3.733)) continue;
      pole(s * 5.685, z, s, m);
    }
    for (let j = 0; j < 6; j++)
      if (j !== 2)
        for (let i of LR)
          at(s * 5.457, 0.175, -6.945 + 5.433 * j + i * 0.671, 0, () => {
            if (s > 0 && abs(-6.945 + 5.433 * j + i * 0.671 + 4.66) < 5.14) return;
            drum(0, 0.376, 0, 0.109, 0.746, gun, 0, OCT);
            for (let k of [0.17, 0.51, 0.635])
              drum(0, k, 0, 0.115, 0.056, k > 0.39 ? amber : zinc, k > 0.39 ? 0.752 : 0, OCT);
            drum(0, 0.74, 0, 0.111, 0.09, zinc, 0, OCT);
          });
  }
}
function pole(x, z, s, j) {
  at(x, 0.142, z, (-s * PI) / 2, () => {
    let hue = j % 3 === 0 ? 0xff9853 : 0x8adcff;
    drum(0, 0.792, 0, 0.144, 1.75, navy, 0, OCT);
    drum(0, 2.786, 0, 0.083, 5.299, iron, 0, OCT);
    for (let k of [0.491, 0.631, 1.392, 3.746]) drum(0, k, 0, 0.156, 0.074, k < 1 ? amber : zinc, 0.138, OCT);
    bar([0, 4.816, 0], [0, 5.647, 0.611], 0.154, zinc);
    box(0, 5.62, 1.278, 0.186, 0.169, 1.677, iron);
    bevel(0, 5.574, 2.041, 0.464, 0.198, 1.102, gun);
    box(0, 5.436, 2.098, 0.362, 0.087, 0.874, hue, 1.268);
    lamp(0, 5.236, 2.102, 7.42, hue, 1.782);
    if (j % 2 === 1) {
      box(0, 2.213, 0, 0.3, 0.452, 0.287, gun);
      for (let s of LR) box(0, 2.271, s * 0.167, 0.101, 0.166, 0.033, scarlet, 0.711);
    }
  });
}
function overLines() {
  at(-6.137, 14.793, -7.37, 0.624, () => {
    poster('2077', 0, 0, 0, 1.742, 0xff3473, gun, false, true, 1.124, 'RAINPORT');
    for (let s of LR) box(s * 2.451, 0, -1.167, 0.17, 0.24, 2.351, gun);
  });
  for (let j = 0; j < 9; j++) {
    let z = -44 + j * 10.26;
    if (abs(z - crossing) < 4) continue;
    let y = j === 4 ? 16.963 : 11.145 + 2.33 * sin(j * 2.41);
    for (let i = 0; i < 4; i++) {
      let offset = i * 0.229;
      cable(
        [
          [-8.557, y + 1.126, z + offset],
          [-4.694, y - 0.787 + i * 0.072, z + offset + 0.571],
          [-0.246, y - 1.177 + 0.291 * sin(i * 2.67), z + offset - 0.49],
          [5.951, y - 0.431 + offset, z + offset - 0.74],
          [8.73, y + 1.056, z + 0.182 + offset],
        ],
        0.023 + (i % 3) * 0.021,
      );
    }
  }
  for (let x of LR)
    for (let j = 0; j < 2; j++)
      for (let k = -2; k <= 2; k++) {
        if (k === -1) continue;
        cable(
          [
            [x * 7.377, 6.42, k * 16 - 8],
            [x * (6.83 + j * 0.3), 5.59 - j * 0.27, k * 16 - 3.12],
            [x * 7.16, 5.76 + j * 0.181, k * 16 + 4],
            [x * 7.335, 6.433, k * 16 + 8],
          ],
          0.063,
        );
      }
}
