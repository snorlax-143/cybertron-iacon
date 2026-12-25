// Arc-length sampled course. Each cross-section carries a banked orthogonal basis.
// The rail, runners, tyres, gate foundations and chase dolly all use this same table.
const knots = [
  [-29, 2, 32],
  [-6, 2, 34],
  [18, 2.6, 32],
  [39, 5, 22],
  [46, 11, 3],
  [39, 13, -17],
  [21, 5, -29],
  [4, 1, -24],
  [-12, 6, -11],
  [-27, 10, -17],
  [-34, 11, -33],
  [-52, 7, -31],
  [-60, 3, -11],
  [-51, 1, 13],
];
const path = [],
  N = 2048;
let lengthM = 0,
  emitters = [];
for (let j = 0; j <= N; j++) {
  let p = spline(knots, j / N, true);
  if (j) lengthM += dist(p, path[j - 1].p);
  path.push({ p, d: lengthM });
}
function axis(u) {
  let d = mod(u, 1) * lengthM,
    l = 0,
    h = N;
  while (h - l > 1) {
    const m = (l + h) >> 1;
    if (path[m].d <= d) l = m;
    else h = m;
  }
  return mix(path[l].p, path[h].p, (d - path[l].d) / (path[h].d - path[l].d));
}
function route(u) {
  const p = axis(u),
    z = norm(sub(axis(u + 0.0016), axis(u - 0.0016))),
    r = norm(cross(Y, z)),
    up = cross(z, r);
  let bend = dot(sub(norm(sub(axis(u + 0.013), p)), norm(sub(p, axis(u - 0.013)))), r);
  let bank = clamp(-bend * 0.97, -0.536, 0.536);
  let x = V(mul(r, cos(bank)), mul(up, sin(bank))),
    y = cross(z, x);
  return { p, x, y, z, bank, bend };
}
const along = (a, x, y, z = 0) => V(a.p, V(mul(a.x, x), V(mul(a.y, y), mul(a.z, z))));
function pose(u, x, y, f) {
  const a = route(u);
  return basis(along(a, x, y), a.x, a.y, a.z, () => f(a));
}
const blueblack = 0x112139,
  slate = 0x314361,
  shield = 0x63728a,
  al = 0x91a9bb,
  milk = 0xe3eaff,
  solar = 0xffc253,
  peach = 0xff9357,
  fuchsia = 0xfb3372,
  teal = 0x21eedb,
  sea = 0x25c0ed,
  violet = 0x9873ff,
  fuel = 0x63ffd1;
const cars = [
  [0xc41f2d, 0x234881, solar],
  [0xa6a8ad, 0x424554, 0xffb15a],
  [0x1b73da, 0xdff4ff, 0xff9736],
  [0xffab1d, 0x215173, 0x51d3fc],
  [0x2a9a93, 0x22496a, 0xffdd68],
  [0xb0328c, 0xffe8bc, cyan],
  [0xf66823, 0x2c436e, cyan],
  [0x79aeeb, 0x2351a2, peach],
  [0x1d8269, 0xd6ac65, teal],
  [0x333256, 0xdf5d8c, fuchsia],
  [0xfdcd35, 0x893831, peach],
  [0xe1eafd, 0x2574ae, sea],
];
function number(num, x, y, z, h, c, e = 1) {
  const mask = [119, 36, 93, 109, 46, 107, 123, 37, 127, 111];
  const a = String(num);
  at(x, y, z, 0, () =>
    scale(h, () => {
      for (let i = 0; i < a.length; i++) {
        let dx = (i - (a.length - 1) * 0.5) * 0.712;
        let bits = mask[+a[i]];
        for (let j = 0; j < 7; j++)
          if (bits & (1 << j)) {
            let centre = [0, -0.262, 0.262, 0, -0.262, 0.262, 0][j];
            let y = [0.5, 0.25, 0.25, 0, -0.25, -0.25, -0.5][j];
            let horiz = j % 3 === 0;
            plate(dx + centre, y, 0, horiz ? 0.468 : 0.098, horiz ? 0.091 : 0.377, 0.073, c, e);
          }
      }
    }),
  );
}
function arrow(x, y, z, w, d, c, e = 0.91) {
  for (let s of LR) bar([x + s * w * 0.5, y, z - d * 0.5], [x, y, z + d * 0.5], w * 0.146, c, e, 0.035, BOX);
}
function raceway() {
  let count = 392,
    a = route(0);
  for (let j = 1; j <= count; j++) {
    let k = j - 1,
      u = (j - 0.5) / count,
      b = route(j / count);
    function ribbon(x, y, v, w, c, emit = 0, r = 0.4, m = 0.52, kind = 0) {
      panel(along(a, x, y), along(a, v, w), along(b, v, w), along(b, x, y), c, emit, r, m, kind);
    }
    ribbon(-5.58, 0, 5.58, 0, k % 12 ? 0x464958 : 0x60616a, 0, 0.321, 0.553, 12);
    ribbon(-5.616, -0.583, 5.616, -0.583, 0x15243b);
    for (let s of LR) {
      ribbon(5.55 * s, -0.582, 5.55 * s, 0.19, slate);
      ribbon(4.296 * s, 0.011, 5.531 * s, 0.011, k % 4 === 0 ? 0xb18d56 : 0x273b54);
      ribbon(s * 5.516, 0.23, s * 5.793, 0.426, shield);
      ribbon(5.79 * s, 0.42, 5.896 * s, 0.819, blueblack);
      ribbon(5.892 * s, 0.817, 5.628 * s, 0.817, k % 8 ? chrome : slate);
      ribbon(5.612 * s, 0.15, 5.612 * s, 0.3, k % 12 < 7 ? teal : peach, 0.752);
      ribbon(4.663 * s, 0.027, 4.722 * s, 0.027, solar, 0.46);
      ribbon(4.298 * s, 0.017, 4.352 * s, 0.017, ivory, 0.173);
      ribbon(s * 1.51, 0.012, s * 1.553, 0.012, ink);
      if (k % 6 < 3) ribbon(s * 1.602, 0.021, s * 1.676, 0.021, solar, 0.62);
      if (k % 8 < 2) ribbon(s * 5.041, 0.021, s * 5.532, 0.021, solar, 0.737);
      if (k % 3 === 0) ribbon(5.635 * s, 0.656, 5.641 * s, 0.736, teal, 0.787);
    }
    if (j % 2 === 0)
      pose(u, 0, 0, () => {
        for (let s of LR) {
          bevel(s * 5.491, 0.446, 0, 0.548, 0.872, 1.496, slate);
          box(s * 5.381, 0.75, 0, 0.34, 0.243, 1.132, j % 4 ? iron : shield);
          box(s * 5.451, 0.922, 0, 0.286, 0.073, 0.593, k % 6 === 1 ? teal : solar, 0.72);
          if (j % 10 === 0) {
            box(s * 5.925, 1.276, 0, 0.31, 3.21, 0.379, blueblack);
            box(s * 5.757, 1.935, 0, 0.16, 1.954, 0.237, sea, 0.988);
          }
        }
        if (j % 4 === 0) {
          box(0, -0.622, 0, 11.92, 0.439, 0.72, slate);
          box(0, -0.908, 0, 9.43, 0.19, 0.536, blueblack);
          box(0, -1.047, 0, 7.322, 0.07, 0.187, peach, 0.743);
          for (let s of LR) box(s * 5.377, -0.862, 0, 0.448, 0.668, 2.5, blueblack);
        }
      });
    if (j % 16 === 0) {
      let q = along(b, 0, -0.67);
      at(...q, atan2(b.z[0], b.z[2]), () => {
        for (let s of LR) {
          bar([s * 0.65, -6, 0], [s * 4.66, 0, 0], 0.674, 0x30465e, 0, 1.21, CUT);
          bar([s * 0.95, -4.7, 0.619], [s * 4.59, 0, 0.641], 0.133, solar, 0.23);
        }
        cut(0, -3, 0, 2.32, 5.553, 1.618, slate);
        for (let m = 0; m < 3; m++) box(0, -2.29 - m * 0.754, 0.86, 1.288, 0.151, 0.22, peach, 0.27);
        drum(0, -5.971, 0, 1.669, 1.428, iron, 0, OCT);
        drum(0, -(q[1] + 27) * 0.5 - 4, 0, 1.266, q[1] + 27, blueblack, 0, OCT);
        for (let i of LR) box(i * 0.843, -9, 1.22, 0.138, 10.76, 0.167, teal, 0.47);
      });
    }
    a = b;
  }
  for (let u of [0.013, 0.173, 0.307, 0.485, 0.586, 0.742, 0.874, 0.969])
    for (let i = 0; i < 4; i++) {
      pose(u + i * 0.0043, 0, 0.058, () => {
        for (let lane = -1; lane <= 1; lane++) {
          let x = lane * 3.222;
          for (let s of LR) {
            let col = i % 2 ? 0x38b6b1 : teal;
            panel(
              [x, 0.01, 0.46],
              [x + s * 1.194, 0.01, -0.223],
              [x + s * 1.194, 0.01, -0.492],
              [x, 0.01, 0.138],
              col,
              1.013,
              0.31,
              0.43,
            );
          }
        }
      });
    }
  for (let u of [0.115, 0.223, 0.449, 0.676, 0.891]) {
    for (let j = 0; j < 5; j++)
      pose(u + j * 0.007, 0, 0, () => {
        for (let s of LR) {
          at(s * 5.87, 1.591, 0, (-s * PI) / 2, () => {
            cut(0, 0, 0, 1.914, 1.558, 0.31, blueblack);
            for (let v of LR)
              bar([0.549 * s, v * 0.566, 0.201], [-0.455 * s, 0, 0.201], 0.366, teal, 1.09, 0.173, PLATE);
          });
        }
      });
  }
}
function gate(u, c, num, finish = false) {
  pose(u, 0, 0, () => {
    // Partially buried portal. No thin geometry is allowed to cross the running lanes.
    for (let j = -9; j < 9; j++) {
      let a = (j * PI) / 18,
        b = ((j + 1) * PI) / 18;
      const p = (a, r, z) => [sin(a) * r, cos(a) * r + 0.22, z];
      for (let [r, d, col, e, z] of [
        [6.273, 0.91, slate, 0, 0.072],
        [5.99, 0.194, iron, 0, 0.142],
        [5.796, 0.144, c, 1.19, 0.331],
        [6.67, 0.164, champagne(), 0.12, 0.682],
        [6.811, 0.117, solar, 0.473, 0.792],
      ]) {
        let w = r === 6.273 ? 1.41 : 0.354;
        let x = p(a, r, z),
          y = p(b, r, z);
        bar(x, y, d, col, e, w, PLATE);
      }
      roll(0, 0.22, 0, -(a + b) * 0.5, () => {
        cut(0, 6.656, 0.717, 1.077, 0.741, 0.581, blueblack);
        box(0, 6.648, 1.021, 0.691, 0.139, 0.061, c, 1.295);
        if (j % 2 === 0) box(0, 6.459, -0.711, 0.547, 0.417, 0.042, gold, 0.717);
      });
    }
    for (let s of LR) {
      bevel(s * 6.36, 0.741, 0, 1.718, 3.375, 2.802, iron);
      plate(s * 6.344, 1.746, 0.317, 1.396, 2.002, 2.312, brass);
      box(s * 6.32, 1.847, 1.512, 0.921, 1.034, 0.144, blueblack);
      number(finish ? 5 : num, s * 6.324, 1.834, 1.602, 0.575, c, 0.933);
      for (let j = 0; j < 3; j++) box(s * 6.344, 1.211 - j * 0.258, 1.49, 1.237, 0.118, 0.132, c, 0.754);
      for (let z of LR) box(s * 5.787, 0.553, z * 2.48, 0.526, 0.923, 2.635, slate);
    }
    bevel(0, 8.12, 0.068, 6.461, 2.019, 1.021, ink);
    for (let k of LR)
      at(0, 8.095, k * 0.625, k === 1 ? 0 : PI, () => {
        bevel(0, 0, 0, 6.131, 1.746, 0.276, blueblack);
        number(finish ? 5000 : num, 0, 0, 0.175, 1.284, c, 1.324);
        for (let s of LR)
          for (let j = 0; j < 2; j++) {
            bar([s * (2.174 + j * 0.293), -0.466, 0.16], [s * (2.55 + j * 0.293), 0.574, 0.16], 0.108, solar, 0.969);
          }
      });
    if (finish)
      for (let i = -10; i < 10; i++)
        for (let j = -1; j <= 1; j++)
          box((i + 0.5) * 0.513, 0.053, j * 0.46, 0.511, 0.039, 0.462, (i + j) % 2 ? milk : ink);
    emitters.push({ u, c });
  });
}
function champagne() {
  return 0xbf8543;
}
function tube() {
  for (let j = 0; j < 48; j++) {
    let u = 0.307 + j * 0.00239,
      a = route(u),
      b = route(u + 0.0024);
    for (let i = -8; i < 8; i++) {
      let x = (i * PI) / 16,
        y = ((i + 1) * PI) / 16;
      const p = (base, v, r = 6.78) => along(base, r * sin(v), r * cos(v) + 0.049);
      // Open slots between the magnetic ribs keep the pack visible from above.
      const slot = j > 1 && j < 46 && j % 5 !== 0 && i >= -5 && i < 4;
      if (!slot) panel(p(a, x), p(a, y), p(b, y), p(b, x), i % 3 ? 0x29374a : 0x131f33, 0, 0.32, 0.58);
      if (slot && (i === -5 || i === 3)) {
        const v = i < 0 ? x : y;
        pipe(p(a, v), p(b, v), 0.125, 0xb25736, 0, HEX);
        pipe(p(a, v, 6.91), p(b, v, 6.91), 0.059, 0xff6132, 1.28, HEX);
      }
      if (j % 5 === 0)
        bar(p(a, x, 6.724), p(a, y, 6.724), 0.556, i % 3 ? brass : solar, i % 3 ? 0 : 0.585, 0.361, PLATE);
      if (i % 5 === 0 && j % 8 !== 0) pipe(p(a, x, 6.634), p(b, x, 6.634), 0.113, i > 0 ? 0xff715f : solar, 1.216);
    }
  }
}
function audience() {
  for (let side of LR) {
    for (let j = 0; j < 32; j++) {
      const u = 0.96 + j * 0.00629;
      pose(u, 0, 0, () => {
        let base = side < 0 ? 9.22 : 10.71;
        for (let r = 0; r < 10; r++) {
          let y = 1.17 + r * 0.63,
            x = side * (base + r * 0.98);
          box(x, y - 0.59, 0, 1.111, 1.02, 2.662, slate);
          if (r % 4 === 0) box(x - side * 0.5, y - 0.36, 0, 0.095, 0.101, 2.575, r % 8 ? teal : solar, 0.891);
          for (let i = 0; i < 4; i++) {
            let col = pick([steel, al, iron, slate, solar, red, 0x529dac, teal]),
              d = (i - 1.5) * 0.619 + 0.097 * (r % 2);
            let h = rnd(0.316, 0.672);
            box(x, y + h * 0.47, d, 0.245, h, 0.365, dye(col, coal, 0.31));
            box(x, y + h, d, 0.231, 0.226, 0.21, pick([steel, iron, blueblack, ivory]));
            box(x - side * 0.131, y + h, d, 0.042, 0.064, 0.178, (r + j + i) % 3 ? 0x86c6cd : solar, 0.336);
            if (rnd() < 0.292)
              bar([x, y + 0.272, d + 0.166], [x - side * 0.247, y + h + 0.216, d + 0.302], 0.068, col);
          }
        }
        if (j % 4 === 0) {
          box(side * (base + 10), 2, 0, 2.072, 15, 1.048, blueblack);
          bar([side * (base + 10), 9.77, 0], [side * (base + 3.1), 10.58, 0], 0.693, brass);
          box(side * (base + 9.36), 7.382, 0, 0.136, 4.871, 0.248, fuchsia, 0.86);
        }
        // Broken awning slats and service hatches read from the aerial camera.
        const deck = side * (base + 7.786);
        box(deck, 10.118, 0, 8.014, 0.517, 2.618, slate);
        for (let k = 0; k < 3; k++) {
          const x = deck + (k - 1) * side * 2.44;
          box(x, 10.423, 0, 2.39, 0.097, 1.868, k === 2 ? 0x384c69 : 0x212f48, 0, 0.28, 0.745, 1);
          for (let l of LR) box(x, 10.486, l * 0.675, 2.28, 0.039, 0.037, 0x708eac);
          box(x, 10.491, -0.38, 1.849, 0.036, 0.113, j % 8 < 4 ? solar : teal, 0.395);
        }
        if (j % 4 === 0) {
          box(deck, 10.55, 1.088, 8.14, 0.279, 0.294, champagne());
          box(deck - side * 3.781, 10.715, 1.088, 0.562, 0.087, 0.268, ivory, 0.631);
        }
        box(side * (base + 3.778), 10.073, 0, 0.171, 0.228, 2.586, solar, 1.246);
      });
    }
  }
}
function pylon(x, y, z, w, h, col, lit, type) {
  at(x, y, z, atan2(-x, -z), () => {
    let count = type === 0 ? 1 : type === 1 ? 2 : 3;
    for (let i = 0; i < count; i++) {
      let H = h * (i ? 0.11 + 0.07 * i : 0.73),
        a = w * (1 - 0.174 * i),
        b = i === 0 ? 0 : h * (i === 1 ? 0.73 : 0.911);
      plate(0, b + H * 0.5, 0, a, H, a * 0.83, col, 0, 0.4, 0.36, 9);
      if (type) {
        for (let j of LR) {
          box(j * a * 0.427, b + H * 0.54, a * 0.34, a * 0.15, H * 0.937, a * 0.174, i ? steel : shield);
          box(j * a * 0.439, b + H * 0.596, a * 0.434, 0.089 * a * 0.63, H * 0.776, a * 0.03, lit, 0.527);
        }
        plate(0, b + H - 0.49, 0, a * 1.061, 0.866, a * 0.89, ink);
        plate(0, b + H - 0.19, 0, a * 1.075, 0.121, a * 0.901, lit, 0.51);
      }
    }
    let H = type === 2 ? h * 1.156 : type === 1 ? h * 0.91 : h * 0.729;
    if (type === 2) {
      obj(WEDGE, 0, H + 1.17, 0, w * 0.577, 2.54, w * 0.423, al);
      pipe([0, H, 0], [0, H + w * 1.28, 0], 0.127, solar, 0.165);
      box(0, H + w * 1.28, 0, 0.201, 0.42, 0.173, peach, 1.688);
    }
    if (type >= 1 && h > 32) {
      plate(0, h * 0.552, w * 0.429, w * 0.592, h * 0.24, 0.28, ink);
      for (let j = 0; j < 7; j++)
        box(0, h * 0.61 - j * 0.68, w * 0.474, 0.68 + 0.21 * (j % 3), 0.334, 0.194, lit, 0.564);
    }
  });
}
function capital() {
  at(-0.7, -11, 1.93, 0.15, () => {
    for (let i = 0; i < 3; i++) {
      drum(0, 3 + i * 3.38, 0, 10.1 - i * 0.79, 4.02, slate, 0, DISC);
      ring(10.25 - i * 0.79, 4 + i * 3.38, 0.353, 0.23, solar, 0.826, 48, 8);
    }
    for (let j = 0; j < 8; j++)
      at(0, 0, 0, (TAU * j) / 8, () => {
        at(0, 6.65, 6, 0, () =>
          tilt(0, 0, 0, -0.113, () => {
            let h = j % 2 ? 17.7 : 21.747;
            cut(0, h * 0.5, 0, 3.563, h, 3.172, steel);
            cut(0, h * 0.51, 1.577, 2.76, h * 0.941, 0.641, blueblack);
            for (let s of LR) {
              cut(s * 1.739, h * 0.497, 0.321, 0.494, h * 1.068, 2.649, al);
              box(s * 0.864, h * 0.539, 1.913, 0.141, h * 0.769, 0.122, teal, 0.59);
            }
            for (let k = 0; k < 13; k++)
              box(0, h * 0.731 - k * 0.775, 1.986, 1.069, 0.227, 0.073, solar, k % 4 ? 0.783 : 0.23);
          }),
        );
      });
    drum(0, 20, 0, 3.979, 29.749, al, 0, OCT);
    ring(3.979, 27, 0.391, 0.572, solar, 0.752, 48);
    around(10, (i) => {
      let h = 19.386 + 4.364 * sin(i * 4.765);
      cut(0, 18 + h * 0.531, 3.237, 1.969, h, 1.462, i % 2 ? ivory : al);
      cut(0, 18 + h * 0.513, 3.961, 0.932, h * 0.945, 0.153, slate);
      box(0, 18 + h * 0.556, 4.087, 0.259, h * 0.771, 0.156, solar, 1.142);
    });
    drum(0, 37, 0, 2.632, 9.242, brass, 0, TAPER);
    drum(0, 42, 0, 1.736, 5.497, ivory, 0, OCT);
    drum(0, 46, 0, 0.261, 8.663, solar, 1.299, ROUND);
    tilt(0, 35.3, 0, 0.418, () => {
      ring(7.25, 0, 0.368, 0.442, brass);
      ring(7.52, 0, 0.089, 0.291, solar, 1.011);
    });
  });
  for (let i = 0; i < 472; i++) {
    let a = i * 2.399,
      x = rnd(-130, 130),
      z = rnd(-120, 120),
      w = rnd(3, 10);
    if (hypot(x, z) < 14) continue;
    if (
      path.some(
        (p, i) => i % 16 === 0 && hypot(p.p[0] - x, p.p[2] - z) < (z > 20 && abs(x) < 44 ? 19 : 8.21) + w * 0.71,
      )
    )
      continue;
    const near = hypot(x, z) < 76;
    pylon(
      x,
      -25,
      z,
      w,
      near ? rnd(22, 57) : rnd(34, 104),
      pick([0x35485c, 0x4c5868, 0x223e58, 0x706565, 0x686580]),
      pick([teal, solar, peach, fuchsia, sea]),
      near ? pick([1, 2, 2]) : pick([0, 0, 1]),
    );
  }
  for (let i = 0; i < 170; i++) {
    let x = rnd(-73, 78),
      z = rnd(-73, 70),
      h = rnd(8, 25);
    plate(x, -31 + h * 0.5, z, 5.83, h, 5.987, slate, 0, 0.513, 0.446, 9);
    box(x, -31 + h, z, 5.292, 0.346, 5.381, shield);
  }
  drum(0, -31.2, 0, 176, 1.418, 0x162136, 0, DISC);
}

// Each runner's windshield, split nose, four wheels, turbine pods and dorsal fin have
// continuous transforms. Chassis lift and foot contact are functions of one latch value.
function turbine(x, y, z, r, c, ill, t) {
  tilt(x, y, z, -PI / 2, () => {
    drum(0, 0, 0, r, r * 0.927, blueblack, 0, DISC, 0.29, 0.72);
    drum(0, 0.466 * r, 0, r * 0.882, r * 0.23, c, 0, DISC, 0.266, 0.683);
    drum(0, 0.606 * r, 0, r * 0.778, r * 0.25, ink, 0, DISC);
    at(0, 0.717 * r, 0, t * 3.1, () => {
      around(8, () => box(0, 0, r * 0.59, r * 0.163, 0.023, r * 0.321, steel, 0.172));
      hoop(0, 0.025, 0, r * 0.807, ill, 0.969);
    });
    drum(0, 0.757 * r, 0, r * 0.44, r * 0.136, ill, 1.462, DISC);
  });
}
function tyre(x, y, z, r, s, c, k, t, f) {
  at(x, y, z, (s * PI) / 2, () =>
    roll(0, 0, 0, (-s * t * 13.806) / 0.397, () => {
      tilt(0, 0, 0, PI / 2, () => {
        const d = r * 0.888;
        drum(0, 0, 0, r, d, 0x10121e, 0, DISC, 0.57, 0.073);
        for (let i of LR) drum(0, i * d * 0.403, 0, r * 1.013, d * 0.12, 0x242835, 0, ROUND, 0.57, 0.17);
        drum(0, d * 0.496, 0, r * 0.832, d * 0.091, steel, 0, DISC);
        drum(0, d * 0.57, 0, r * 0.76, d * 0.091, blueblack, 0, DISC);
        at(0, d * 0.608, 0, 0.284, () =>
          around(6, () => {
            box(0, 0, r * 0.397, r * 0.087, d * 0.098, r * 0.54, c);
            box(0.036 * r, 0, r * 0.367, 0.07 * r, 0.11 * d, 0.31 * r, chrome);
          }),
        );
        hoop(0, d * 0.628, 0, r * 0.681, k, 0.897, WIRE);
        drum(0, d * 0.727, 0, r * 0.304, d * 0.28, c, 0, OCT);
        drum(0, d * 0.891, 0, r * 0.121, d * 0.107, k, 0.847, HEX);
      });
    }),
  );
}
function pilotHead(c, c2, ill, id) {
  cut(0, 0.154, 0.03, 0.648, 0.657, 0.592, ink);
  hull(
    [
      [-0.331, 0.199, 0.293, 0.343],
      [-0.216, 0.247, 0.417, 0.42],
      [0.229, 0.243, 0.41, 0.391],
      [0.331, 0.254, 0.298, 0.306],
    ],
    c2,
  );
  relief(
    [
      [-0.331, 0.408],
      [-0.245, 0.064],
      [-0.107, -0.092],
      [0.134, -0.092],
      [0.262, 0.052],
      [0.328, 0.399],
      [0.211, 0.549],
      [-0.21, 0.54],
    ],
    0.318,
    0.107,
    silver,
  );
  for (let s of LR) {
    cut(0.354 * s, 0.162, 0.063, 0.153, 0.408, 0.542, c2);
    at(s * 0.429, 0.224, 0.096, (s * PI) / 2, () => hub(0, 0, 0, 0.154, 0.071, silver, cyan));
    relief(
      [
        [0.027 * s, 0.266],
        [0.085 * s, 0.166],
        [0.283 * s, 0.236],
        [0.308 * s, 0.359],
      ],
      0.394,
      0.034,
      ink,
    );
    relief(
      [
        [0.043 * s, 0.255],
        [0.106 * s, 0.214],
        [0.245 * s, 0.263],
        [0.269 * s, 0.309],
      ],
      0.422,
      0.026,
      cyan,
      2.17,
    );
    relief(
      [
        [0.01 * s, 0.309],
        [0.339 * s, 0.359],
        [0.423 * s, 0.571],
        [0.131 * s, 0.618],
      ],
      0.382,
      0.126,
      c2,
    );
    if (id % 2 === 0) tilt(s * 0.354, 0.476, -0.041, -0.323, () => cut(0, 0, 0, 0.089, 0.54, 0.15, chrome));
  }
  hull(
    [
      [0.37, 0.176, 0.056, 0.129],
      [0.461, 0.128, 0.047, 0.058],
    ],
    snowColor,
  );
  cut(0, 0.562, 0.226, 0.159, 0.336, 0.394, colWhite(id, c2));
  box(0, 0.043, 0.418, 0.184, 0.029, 0.024, iron);
  cut(0, -0.079, 0.324, 0.239, 0.079, 0.128, al);
  // Each helmet has a different keel, a recessed vent and a small optical
  // assembly. Race markings are actual surfaces and remain readable from both sides.
  const accents = [cyan, solar, ill][id % 3];
  bevel(0, 0.571, 0.417, 0.074, 0.134, 0.02, ink);
  box(0, 0.58, 0.43, 0.039, 0.079, 0.014, accents, 0.62);
  for (const s of LR) {
    cut(s * 0.133, 0.245, 0.441, 0.053, 0.036, 0.012, 0xd0fcff, 0.96);
    bar([s * 0.268, 0.183, 0.401], [s * 0.175, 0.049, 0.385], 0.026, chrome, 0, 0.024, PLATE);
    cut(s * 0.314, 0.128, 0.307, 0.062, 0.127, 0.162, c2);
    for (let n = 0; n < 3; n++) {
      roll(s * 0.243, 0.103 - n * 0.029, 0.393, -s * 0.24, () => box(0, 0, 0, 0.071, 0.013, 0.022, slate));
      box(s * 0.357, 0.437 - n * 0.049, -0.153, 0.074, 0.026, 0.094, iron);
    }
    tilt(s * 0.229, 0.587, -0.042, -0.19, () => {
      cut(0, 0, 0, 0.138, 0.113, 0.417, id % 3 ? c : c2);
      box(0, 0.014, 0.219, 0.095, 0.019, 0.021, accents, 0.48);
    });
    if (id % 3 === 1) {
      roll(s * 0.321, 0.067, 0.33, s * 0.251, () => bevel(0, 0, 0, 0.076, 0.232, 0.094, c));
    }
    if (id % 3 === 2) {
      tilt(s * 0.36, 0.425, -0.103, -0.434, () => cut(0, 0, 0, 0.078, 0.25, 0.136, c));
    }
  }
  if (id % 3 === 0) {
    cut(0, 0.009, 0.403, 0.269, 0.138, 0.059, c2);
    for (let j = -2; j <= 2; j++) cut(j * 0.043, 0.015, 0.436, 0.022, 0.081, 0.014, ink);
  } else {
    box(0, -0.019, 0.403, 0.151, 0.017, 0.012, ink);
    bevel(0, -0.082, 0.381, 0.139, 0.052, 0.026, c2);
  }
}
const snowColor = 0xe2ebeb;
function colWhite(i, c) {
  return i % 2 ? c : chrome;
}
function racer(id, t, u, hp, boost, velocity) {
  let [c, c2, ill] = cars[id],
    cycle = sprintPhase(id, t),
    stride = cycle.arm,
    q = hp;
  let H = 0.566 + q * (1.573 + cycle.rise * 0.77),
    jump = sin(q * PI) * 0.242,
    runner = q > 0.02;
  const hi = tint(c, 1.258);
  at(0, jump, 0, 0, () => {
    bounceBox(0, H * 0.918, 0, 1.42, 0.641 + q * 0.237, 3.149 - 2.131 * q, c);
    if (q > 0.78) bounceOrb(0, H + 0.961, 0.121, 0.391, 0.418, 0.338, c2);
    mount('胸架/动力甲', [0, H, 0], () => {
      if (q > 0.04) driverTorso(id, c, c2, H, cycle, q, t);
    });
    // The full-width diffuser folds vertically into the backpack.
    mount('底盘', [0, H - 0.212 * q, -0.669 * q], () => {
      tilt(0, H - 0.212 * q, -0.669 * q, -q * 1.601, () =>
        scale(1 - 0.373 * q, () => {
          hull(
            [
              [-1.658, 0.0, 0.581, 0.239],
              [-0.904, 0.031, 0.77, 0.34],
              [0.792, 0.014, 0.739, 0.274],
              [1.563, -0.103, 0.569, 0.196],
              [1.783, -0.16, 0.443, 0.078],
            ],
            [c, hi, c, slate, ink, slate, c, c],
          );
          hull(
            [
              [-1.621, -0.2, 0.692, 0.103],
              [-0.624, -0.224, 0.847, 0.154],
              [1.617, -0.256, 0.853, 0.103],
              [1.928, -0.278, 0.823, 0.074],
            ],
            blueblack,
          );
          bevel(0, -0.309, 1.868, 1.831, 0.094, 0.211, steel);
          box(0, -0.344, 1.901, 1.429, 0.036, 0.205, ill, 0.834);
          at(0, 0.021, -1.693, PI, () => {
            cut(0, 0.021, 0.01, 1.079, 0.356, 0.167, ink);
            for (let j of LR) {
              cut(j * 0.348, 0.071, 0.091, 0.311, 0.134, 0.061, c2);
              box(j * 0.346, 0.091, 0.128, 0.27, 0.044, 0.04, fuchsia, 1.14);
              for (let k = 0; k < 4; k++) box(j * (0.227 + 0.082 * k), -0.057, 0.122, 0.052, 0.082, 0.064, chrome);
            }
            number(id + 1, 0, 0, 0.099, 0.201, solar, 0.483);
          });
          for (let j = -2; j <= 2; j++) box(j * 0.166, -0.267, -1.559, 0.046, 0.276, 0.449, ink);
          for (let j = 0; j < 5; j++) box(0, -0.124 + j * 0.059, 1.779, 0.68, 0.025, 0.033, j === 4 ? al : ink);
          for (let s of LR)
            bar([s * 0.48, -0.185, 1.477], [s * 0.661, -0.198, 1.908], 0.104, chrome, 0, 0.133, PLATE);
        }),
      );
    });
    mount('座舱', [0, H + 0.288 + q * 0.013, -0.187 - 0.735 * q], () => {
      tilt(0, H + 0.288 + q * 0.013, -0.187 - 0.735 * q, q * 1.86, () =>
        scale(1 - 0.351 * q, () => {
          hull(
            [
              [-0.973, -0.018, 0.426, 0.189],
              [-0.559, 0.205, 0.604, 0.284],
              [0.153, 0.216, 0.527, 0.312],
              [0.692, 0.059, 0.441, 0.194],
              [0.985, -0.081, 0.363, 0.083],
            ],
            0x091a31,
            0.003,
            0.166,
            0.55,
            7,
          );
          for (let s of LR) {
            bar([s * 0.489, 0.424, -0.471], [s * 0.407, 0.053, 0.884], 0.074, c);
            bar([s * 0.367, 0.523, 0.119], [s * 0.28, 0.247, 0.762], 0.042, hi);
            bar([s * 0.28, 0.247, 0.762], [s * 0.216, 0.053, 0.944], 0.039, hi);
            bar([s * 0.558, 0.354, -0.51], [s * 0.508, 0.289, 0.197], 0.038, al);
            bar([s * 0.489, 0.423, -0.478], [s * 0.457, 0.193, -0.86], 0.084, c);
            bar([s * 0.474, 0.141, 0.742], [s * 0.541, 0.219, 0.466], 0.028, sea, 0.89);
          }
          cut(0, 0.519, -0.361, 0.806, 0.147, 0.732, c);
          box(0, 0.599, -0.344, 0.152, 0.022, 0.605, ivory);
          if (id % 3 === 1)
            tilt(0, 0.563, -0.465, -0.182, () => {
              cut(0, 0, 0, 0.438, 0.224, 0.682, c2);
              box(0, 0, 0.341, 0.318, 0.124, 0.048, ink);
            });
          if (id % 3 === 2) for (let s of LR) bar([s * 0.348, 0.462, -0.58], [s * 0.524, 0.096, 0.745], 0.08, c2);
        }),
      );
    });
    // Front armour rotates into the two clavicle panels.
    for (let s of LR) {
      mount(sideName(s) + '车身包围', [s * 0.7, H, -0.3], () => {
        coachwork(id, s, c, c2, ill, q, H);
      });
      const folded = smooth(0.12, 0.96, q);
      tilt(
        s * (0.339 + 0.024 * q),
        H - 0.053 * q,
        0.948 - 0.436 * q - 0.47 * folded,
        -q * 0.311 + 0.454 * folded,
        () =>
          scale(1 - 0.167 * q - 0.371 * folded, () => {
            mount(sideName(s) + '前罩', O, () => {
              const arch = id % 3 === 0 ? 0 : id % 3 === 1 ? 1 : -1;
              hull(
                [
                  [-0.576, 0, 0.294, 0.237],
                  [-0.148, 0.101 + arch * 0.059, 0.333, 0.273],
                  [0.757, 0.056, 0.287, 0.154],
                  [0.883, -0.005, 0.282, 0.085],
                ],
                c,
              );
              if (arch === 1)
                tilt(0, 0.259, 0.197, 0.271, () => {
                  cut(s * 0.126, 0.01, -0.056, 0.24, 0.142, 0.865, c2);
                  for (let j = 0; j < 4; j++) box(s * 0.121, 0.091, 0.281 - j * 0.15, 0.17, 0.015, 0.083, shield);
                });
              if (arch === -1)
                tilt(0, 0.24, 0.31, 0.117, () => {
                  cut(s * 0.158, 0.027, 0, 0.151, 0.162, 0.92, c);
                  box(s * 0.151, 0.108, 0, 0.051, 0.02, 0.868, c2);
                });
              tilt(0, 0.314 + 0.031 * arch, 0.192, 0.18 + 0.057 * arch, () => {
                bevel(-s * 0.082, 0, 0, 0.143, 0.038, 1.004, id % 2 === 0 ? milk : c2);
                box(-s * 0.212, 0.003, 0, 0.041, 0.036, 1.033, solar, 0.23);
              });
              for (let j = 0; j < 3; j++)
                slant(s * 0.209, 0.153, -0.173 - j * 0.144, -0.41, 0.108, 0.085, 0.098, ink);
              cut(0, 0.004, 0.857, 0.524, 0.166, 0.1, ink);
              cut(0, 0.039, 0.926, 0.471, 0.066, 0.052, id % 2 ? 0x70f6ff : 0xb0efff, 0.811 - 0.433 * q);
              for (let j of LR) box(j * 0.227, 0.033, 0.961, 0.017, 0.105, 0.027, shield);
              if (id < 3) {
                for (let j = 0; j < 3; j++)
                  bar(
                    [s * (0.123 + j * 0.057), -0.078, 0.904],
                    [s * (0.129 + j * 0.057), -0.018, 0.909],
                    0.019,
                    chrome,
                    0,
                    0.024,
                    PLATE,
                  );
                puff([0, 0.033, 0.96], 0.108, cyan, 0.31, 0);
                puff([0, 0.037, 0.98], 0.117, sea, 0.22, 0, 3.372, PI / 2);
              }
            });
          }),
      );
      if (runner) {
        const { hip, foot, knee, footfall } = runnerLeg(id, t, s, q, cycle);
        at(0, 0.466 * (1 - q), 0, 0, () =>
          scale(max(0.008, q), () => {
            mount(sideName(s) + '大腿', hip, () => {
              frame(hip, knee, (d) => {
                cut(0, d * 0.461, 0, 0.452, d * 0.912, 0.527, iron);
                box(0.211 * s, d * 0.46, 0, 0.098, d * 0.558, 0.357, silver);
                cut(0, d * 0.52, -0.224, 0.323, 0.543, 0.242, milk);
              });
              mount('小腿', knee, () => {
                frame(knee, foot, (d) => {
                  cut(0, d * 0.526, 0, 0.539, d * 0.872, 0.561, c2);
                  cut(0, d * 0.513, -0.286, 0.398, d * 0.812, 0.163, dye(c2, al, 0.487));
                  for (let j = 0; j < 3; j++) box(0, d * (0.456 + j * 0.167), -0.391, 0.297, 0.045, 0.054, ink);
                });
                mount('足甲', foot, () => {
                  runningSole(id, foot, footfall, c2);
                });
                {
                  at(...knee, (s * PI) / 2, () => hub(0, 0, 0.197, 0.203, 0.093, chrome, ill));
                  frame(foot, knee, (h) => {
                    for (let k of LR) {
                      pipe([k * 0.198, 0.136, 0.246], [k * 0.198, h * 0.748, 0.259], 0.028, chrome, 0, OCT);
                      pipe([k * 0.198, 0.14, 0.246], [k * 0.198, h * 0.463, 0.253], 0.048, ink, 0, OCT);
                    }
                    box(0, h * 0.49, 0.278, 0.174, h * 0.557, 0.056, al);
                    for (let j = 0; j < 3; j++) box(0, h * (0.321 + j * 0.117), 0.312, 0.158, 0.035, 0.023, ink);
                  });
                }
              });
            });
          }),
        );
        const a = mix([s * 0.764, 0.38, 1.173], V(knee, [0.223 * s, 0.003, 0.066]), q);
        mount(sideName(s) + '大腿/小腿/前轮', a, () => {
          tyre(...a, 0.369 - 0.126 * q, s, c, ill, t, q);
        });
        const [armBase, elbow, wrist] = wristPose(id, t, s, H, q);
        mount(sideName(s) + '上臂', armBase, () => {
          frame(armBase, elbow, (d) => {
            cut(0, d * 0.51, 0, 0.462 * q, d, 0.435 * q, iron);
            drum(0, d * 0.193, 0, 0.281 * q, 0.273, al, 0, OCT);
          });
          mount('前臂', elbow, () => {
            frame(elbow, wrist, (d) => {
              cut(0, d * 0.466, 0, 0.465 * q, d * 0.91, 0.463 * q, c);
              cut(0, d * 0.43, 0.195 * q, 0.272 * q, d * 0.718, 0.176 * q, c2);
            });
            mount('手部', wrist, () => {
              punchGlove(id, s, wrist, cycle, q);
            });
            {
              at(...elbow, (PI / 2) * s, () => scale(q, () => hub(0, 0, 0.213, 0.227, 0.149, chrome, ill)));
              frame(elbow, wrist, (d) => {
                for (let i = 0; i < 4; i++)
                  box(s * 0.234 * q, d * (0.281 + i * 0.108), 0, 0.061 * q, 0.056, 0.281 * q, steel);
                drum(0, d * 0.814, 0, 0.244 * q, 0.057, chrome, 0, OCT);
                drum(0, d * 0.915, 0, 0.186 * q, 0.142, coal, 0, ROUND);
              });
            }
          });
        });
      } else
        mount(sideName(s) + '前轮', [s * 0.766, 0.38, 1.173], () =>
          tyre(s * 0.766, 0.38, 1.173, 0.369, s, c, ill, t, 0),
        );
      let shoulder = [s * (0.742 + 0.176 * q), lerp(0.575, H + 0.224, q), lerp(-0.943, 0.013, q)];
      mount(sideName(s) + '肩甲', shoulder, () => {
        at(...shoulder, 0, () =>
          tilt(0, 0, 0, 1.122 * q, () => {
            hull(
              [
                [-0.791, 0, 0.28, 0.19],
                [-0.491, 0.048, 0.337, 0.321],
                [0.439, 0.013, 0.32, 0.329],
                [0.852, -0.087, 0.227, 0.147],
              ],
              c,
            );
            cut(0, 0.294, -0.3, 0.481, 0.152, 0.682, hi);
            for (let j = 0; j < 4; j++) box(0, 0.368, -0.473 + j * 0.134, 0.345, 0.051, 0.068, ink);
            mount('涡轮', [0, 0, -0.783], () => {
              turbine(0, 0, -0.783, 0.287, al, ill, t);
            });
            if (id % 3 === 0)
              roll(0.244 * s, 0.214, -0.447, -s * 0.33, () => cut(0, 0.164, -0.014, 0.072, 0.499, 0.754, c2));
            for (let j = 0; j < 3; j++) box(s * 0.346, 0.084, -0.185 + j * 0.161, 0.036, 0.193, 0.088, shield);
          }),
        );
      });
      let wheelBack = mix([s * 0.862, 0.421, -0.937], [1.194 * s, H + 0.182, -0.066], q);
      mount(sideName(s) + '肩甲/后轮', wheelBack, () => {
        tyre(...wheelBack, 0.413 - 0.153 * q, s, c2, ill, t, q);
      });
      mount(sideName(s) + '侧裙', [s * 0.781, 0.376 + 0.948 * q, 0], () => {
        tilt(s * 0.781, 0.376 + 0.948 * q, 0, -q * 1.286, () =>
          scale(1 - 0.313 * q, () => {
            cut(0, 0, 0, 0.319, 0.294, 1.386, c2);
            box(s * 0.172, -0.039, 0.135, 0.033, 0.087, 1.302, ill, 0.918);
            for (let j = 0; j < 4; j++)
              bar([s * 0.19, 0.154, 0.427 - j * 0.179], [s * 0.19, 0.002, 0.348 - j * 0.18], 0.057, ink);
          }),
        );
      });
      mount(sideName(s) + '前翼', [s * 0.791, 0.659 + q * 1.761, 0.966 - 0.696 * q], () => {
        tilt(s * 0.791, 0.659 + q * 1.761, 0.966 - 0.696 * q, q * 0.42, () => {
          cut(0, 0.052, 0.056, 0.461, 0.213, 0.873, c);
          cut(0.008, -0.053, 0.491, 0.357, 0.092, 0.334, ink);
          cut(0.008, -0.041, 0.66, 0.327, 0.054, 0.036, id % 2 ? ivory : ill, 0.731 - 0.56 * q);
          box(0.223 * s, 0.083, 0.034, 0.046, 0.046, 0.479, ill, 0.648);
        });
      });
      if (q < 0.82) {
        let e = 0.779 + boost;
        puff([0.749 * s, 0.595, -1.858], 0.364, ill, e * 1.223 * (1 - q), 2);
        puff([0.749 * s, 0.599, -1.973], 0.628, ill, e * 0.62 * (1 - q));
        pipe(
          [s * 0.749, 0.579, -1.717],
          [s * 0.752, 0.579, -2.146 - boost * 0.828],
          0.098,
          ill,
          1.053 * (1 - q),
          CONE,
        );
      }
    }
    // Head nest and spine.
    if (runner) {
      mount('胸架', [0, H - 0.41, 0.084], () => {
        at(0, H + 0.077, 0.084, 0, () =>
          scale(q, () => {
            cut(0, 0.019, 0, 1.326, 0.94, 0.79, c);
            cut(0, -0.645, -0.08, 1.01, 0.674, 0.711, ink);
            for (let j = 0; j < 3; j++)
              cut(0, -0.431 - j * 0.176, 0.319, 0.875 - j * 0.063, 0.135, 0.26, j % 2 ? al : c2);
            bevel(0, -0.973, -0.06, 1.078, 0.457, 0.782, c2);
            cut(0, -0.994, 0.356, 0.581, 0.24, 0.183, solar);
            drum(0, 0.554, 0.115, 0.256, 0.363, coal, 0, OCT);
            for (let j of LR) bar([j * 0.257, 0.433, 0.377], [j * 0.622, 0.47, 0.315], 0.123, silver);
            const glance = phase(t, 3.46, 3.998, 4.21, 4.751) + phase(t, 25.24, 25.807, 26.13, 26.497);
            const aim = (id === 1 ? 1 : -1) * 0.477 * glance + 0.045 * sin(t * 2.89 + id) + 0.037 * cycle.arm;
            mount('头部', [0, 0.653, 0.211], () => {
              tilt(0, 0.653, 0.211, 0.027 + 0.03 * sin(t * 3) + 0.025 * cycle.rise, () =>
                at(0, 0, 0, aim, () =>
                  scale(id < 2 ? 0.965 : 0.916, () =>
                    id < 2 ? driverFace(id, t, aim, abs(stride)) : pilotHead(c, c2, ill, id),
                  ),
                ),
              );
            });
          }),
        );
      });
    }
    mount('扰流板', [0, 0.829 + q * 1.472, -1.245 + q * 0.333], () => {
      tilt(0, 0.829 + q * 1.472, -1.245 + q * 0.333, -0.171 + 0.493 * q, () => {
        for (let s of LR) cut(s * 0.451, 0.111, 0, 0.098, 0.561, 0.263, ink);
        bevel(0, 0.331, 0, 1.799, 0.112, 0.461, c2);
        box(0, 0.342, -0.239, 1.522, 0.046, 0.061, fuchsia, 1.12);
        for (let s of LR) roll(s * 0.861, 0.34, 0, -s * 0.245, () => cut(0, 0, 0.027, 0.07, 0.254, 0.482, c));
      });
    });
  });
}
function slant(x, y, z, a, w, h, d, c) {
  tilt(x, y, z, a, () => box(0, 0, 0, w, h, d, c));
}

let sprint = null;
function make() {
  section('主城天际线', capital);
  section('分层跑道', raceway);
  section('磁力隧道', tube);
  section('观赛席', audience);
  section('上层都市', upperCity);
  gate(0.045, solar, 0, true);
  gate(0.184, teal, 1);
  gate(0.309, orange, 2);
  gate(0.423, sea, 3);
  gate(0.611, solar, 4);
  gate(0.769, fuchsia, 5);
  gate(0.942, teal, 6);
  for (let i of [0, 0.023, 0.067, 0.143, 0.202, 0.394, 0.487, 0.595, 0.647, 0.833, 0.928, 0.954])
    pose(i, 0, 0, () => {
      let s = i > 0.475 ? 1 : -1;
      at(s * 8.82, 1.81, 0, (-s * PI) / 2, () => {
        cut(0, 1.344, 0, 1.687, 7.771, 0.61, slate);
        for (let j of LR) box(j * 0.778, 1.718, 0.354, 0.126, 6.687, 0.078, j > 0 ? peach : cyan, 0.899);
        for (let j = 0; j < 5; j++)
          for (let k of LR)
            bar([k * 0.43, 3.93 - j * 0.753, 0.464], [0, 4.283 - j * 0.753, 0.464], 0.153, teal, 1.222);
      });
    });
}
function burst(t) {
  return max(
    phase(t, 3.81, 4.47, 6.367, 7.22),
    phase(t, 30.46, 31.23, 33.778, 34.533),
    phase(t, 41.89, 42.306, 44.74, 45.77),
    sprint === null || tour ? 0 : phase(t - sprint, 0, 0.21, 2.56, 3.3),
  );
}
function calc(i, t) {
  const row = floor(i / 3),
    lane = [0, -1, 1][i % 3],
    diff = lane * (0.68 + 0.887 * sin(t * 0.658 + i * 1.14)) - 0.57 * abs(lane);
  let s =
    0.006 +
    t / 22.48 +
    (0.206 * sin(t * 1.94 - i * 0.29) +
      diff -
      7.784 * row -
      0.247 * sin(t * 0.757) +
      0.643 * sin(t * 0.97 + i * 5.1)) /
      lengthM;
  if (i === 0) s += (1.941 * burst(t)) / lengthM;
  let u = mod(s, 1),
    a = route(s);
  const x = lane * 3.085 + 0.272 * sin(s * TAU * 3.311 + 0.3 * i) + 0.315 * sin(t * 2.164 + i * 0.22),
    q = phase(u, 0.107, 0.149, 0.194, 0.231) + phase(u, 0.632, 0.679, 0.743, 0.789);
  return { s, a, x, q, i, p: along(a, x, 0.472 + q * 1.321), acc: burst(t) };
}
function lights(t) {
  for (let i = 0; i < (low ? 38 : 84); i++) {
    let k = i % 5,
      u = mod(i * 0.437 + t * (0.018 + 0.006 * k), 1),
      z = -52 + k * 23,
      y = 32.9 + 4.8 * k + sin(t * 0.539 + i);
    at((u - 0.5) * 153, y, z + 1.784 * sin(i * 3.91), k % 2 ? PI / 2 : -PI / 2, () => {
      hull(
        [
          [-1.381, 0, 0.418, 0.171],
          [0.035, 0.042, 0.535, 0.217],
          [1.412, 0.021, 0.22, 0.149],
        ],
        i % 2 ? steel : iron,
      );
      for (let s of LR) box(s * 0.363, 0.016, -1.372, 0.151, 0.133, 0.305, orange, 1.011);
    });
  }
  for (let gate of emitters) {
    let p = route(gate.u);
    for (let j of LR) light(...along(p, j * 4.821, 2.421), 6.6, gate.c, 2.381);
  }
}
function flash(t, a) {
  const { s, x, q } = a,
    h = burst(t),
    count = low ? 41 : 81;
  for (let i = 0; i < count; i++) {
    let u = mod(t * 1.4 + noise1(i * 341), 1),
      dx = 4.824 * (noise1(i + 7) * 2 - 1);
    let r = route(s + (8.616 - u * 17.4) / lengthM),
      y = noise1(i + 714) * 3.2 + 0.104;
    if (abs(dx) < 2.32 && y < 2.366) continue;
    let p = along(r, dx, y);
    let c = i % 3 ? solar : teal;
    puff(p, 0.027, c, 1.142 * sin(u * PI), 1);
    if (h > 0.008 && i % 2) pipe(p, V(p, mul(r.z, -1.521 * h)), 0.0086, c, 0.872 * h, HEX);
  }
  for (let u of [0.045, 0.184, 0.309, 0.423, 0.611, 0.769, 0.942]) {
    let d = mod(s - u + 0.5, 1) - 0.5;
    if (abs(d) > 0.028) continue;
    let p = route(u),
      col = u === 0.769 ? 0xff2e67 : u === 0.045 ? solar : teal;
    for (let j = 0; j < 96; j++) {
      let a = (TAU * j) / 96;
      const k = mod(1.432 * t + noise1(j), 1),
        r = 5.531 - k * 1.881;
      const pos = along(p, r * sin(a), abs(r * cos(a)), k * 6.782);
      puff(pos, 0.042 + k * 0.053, col, sin(k * PI) * 1.822, 2, 2.01, -a);
    }
  }
}
// Spirals follow the aperture in 3D. Maintain an open centre for the entire convoy.
function slipstream(t, a) {
  const power = burst(t),
    amount = max(phase(mod(a.s, 1), 0.26, 0.302, 0.45, 0.476) * (0.318 + 0.68 * afterglow(t)), power * 0.84);
  if (amount < 0.01) return;
  for (let u of [0.309, 0.423, 0.942, 0.184, 0.611, 0.045]) {
    const delta = mod(u - a.s + 0.5, 1) - 0.5;
    let k = amount * phase(delta, -0.069, -0.018, 0.053, 0.124);
    if (k < 0.005) continue;
    const hot = u === 0.423 || u === 0.309,
      lit = hot ? 0xff184d : 0x2cfef6,
      core = hot ? 0xff8252 : 0x9afff5;
    pose(u, 0, 0, () => {
      for (let s of LR) light(4.393 * s, 2.223, 0.2, 6.13, lit, 6.7 * k);
      light(0, 4.985, 0, 5.1, core, 3.83 * k);
      for (let i = 0; i < 6; i++) {
        let prev = null;
        for (let j = 0; j <= 22; j++) {
          let v = j / 22,
            r = 5.685 - 1.04 * sin(PI * v) * k + 0.21 * sin(11 * v - 0.73 * t),
            phi = PI * v;
          let p = [
            r * cos(phi),
            0.44 + r * sin(phi),
            1.683 * sin((i * TAU) / 6 + v * 12.56 + t * 3.91) + 0.387 * cos(3 * phi + t * 4.31),
          ];
          if (prev && i % 2 === 0) pipe(prev, p, 0.056 * k, lit, 1.816 * k, HEX);
          puff(p, 0.486 + 0.482 * k, lit, (i % 2 ? 0.193 : 0.372) * k, 2);
          prev = p;
        }
      }
      for (let j = 0; j < (low ? 98 : 249); j++) {
        let v = mod(t * 0.47 + noise1(j + 947), 1),
          r = 4.551 + noise1(j + 851) * 1.182,
          ang = PI * noise1(j - 931) + 0.154 * sin(t + noise1(j * 3) * TAU) + 0.282 * v;
        const p = [r * cos(ang), 0.274 + r * abs(sin(ang)), (v - 0.48) * 18.46];
        puff(p, 0.028 + noise1(j * 45 + 317) * 0.068, j % 3 ? lit : core, k * 2.51 * sin(v * PI), 1);
        if (j % 7 === 1) pipe(p, V(p, [0, 0.12, 0.723]), 0.019 * k, core, 1.386 * k, HEX);
      }
    });
  }
}
function afterglow(t) {
  return tour ? smooth(18.335, 26.476, t) : phase(mod(t, 44.96), 18.32, 26.47, 38.28, 44.93);
}
function draw(t, camera) {
  section('空中交通', () => lights(t));
  fromStands(t, smooth(17, 52, camera?.eye[1] || 0));
  let a = calc(0, t);
  for (let i = 11; i >= 0; i--) {
    let { s, x, q, acc } = calc(i, t),
      c = cars[i][2],
      info = route(s);
    raceHeat(t, i, calc(i, t));
    pose(s, x, 0.008, () =>
      roll(0, 0, 0, clamp(-info.bend * 0.224, -0.143, 0.143) * (1 - q) + sprintPhase(i, t).weight * 0.047 * q, () => {
        section('车队/' + scene.roles[i], () => racer(i, t, s, q, acc, 1));
        if (i < 4) light(0, 1.14, -1.46, 2.751, c, 1.54 + acc);
      }),
    );
    for (let j of LR) {
      let p = along(info, x + j * 0.743, 0.562, -1.842);
      const fade = 1 - smooth(0.03, 0.756, q);
      if (fade > 0.01)
        for (let k = 1; k <= 12; k++) {
          let u = k / 12,
            v = calc(i, t - u * (0.257 + 0.159 * acc));
          let b = along(v.a, v.x + j * 0.748, 0.561, -1.826);
          if (k < 7) pipe(p, b, 0.043 * (1 - u * 1.52) * fade, c, (1 - u * 1.61) * 1.216 * fade, HEX);
          puff(b, (0.165 + 0.073 * acc) * (1 - u * 0.42), c, 0.844 * fade * (1 - u * u));
          puff(mix(b, p, 0.5), (0.131 + 0.073 * acc) * (1 - u * 0.42), c, 0.892 * fade * (1 - u * u));
          p = b;
        }
      if (q > 0.02) {
        for (let h = 0; h < 6; h++) {
          let w = mod(t * 2.79 + h * 0.173, 1);
          puff(
            along(info, x + j * (0.235 + w * 0.496), 0.081 + sin(w * PI) * 0.247, -0.724 - w * 1.873),
            0.074,
            solar,
            (1 - w) * 1.94 * q,
            1,
            2.9,
            j * 0.371,
          );
        }
      }
    }
  }
  rallyAir(t, a);
  redShear(t, a);
  flash(t, a);
  slipstream(t, a);
  for (let i = 0; i < 12; i++) {
    let a = mod(t * 0.087 + noise1(i + 159), 1);
    puff([sin(i * 2.421) * 25, 12 + 0.933 * sin(i * 1.5), cos(i * 2.421) * 25], 1.722, peach, 0.25 * a);
  }
}
function followCam(t, u = 0, x = 2.86, h = 2.451, z = 7.28, focus = 0.371, fov = 45, rollK = 1) {
  let a = calc(0, t),
    base = lerp(a.x, 0, 0.283);
  // Rear booms stay within the first row's braking gap. Lift early near a folding runner.
  if (z < 0) {
    z = max(-4.426, z);
    x = clamp(x, -1.682, 1.693);
    const q = max(a.q, calc(3, t).q, calc(2, t).q, calc(1, t).q);
    h = max(h, 2.061 + q * 1.049);
    fov = max(54, fov);
  }
  let r = route(a.s + z / lengthM);
  let eye = along(r, clamp(base + x, -4.219, 4.219), h + a.q * 0.973),
    aim = along(route(a.s + focus / lengthM), a.x * 0.724, 0.819 + a.q * 1.039);
  return {
    eye,
    lockEye: true,
    target: aim,
    fov: fov + 2.42 * a.acc,
    bank: ((Math.sign(z) * a.a.bank) / D) * rollK * 0.46 + 1.31 * sin(0.921 * t) * a.acc,
  };
}
function userCam(i, t) {
  let a = calc(0, t);
  if (i === 1) return followCam(t, 0, -3.831, 1.378, 6.701, 0.063, 44);
  if (i === 2) return followCam(t, 0, -1.022, 1.854, 5.886, 0.33, 42);
  if (i === 3) return followCam(t, 0, 0.03, 2.505, -4.526, 0.732, 59);
  if (i === 4) return view([-5.9, 4.7, 1.5], -12.4, 62, 117, 49);
  if (i === 5) return followCam(t, 0, 1.39, 1.844, -4.163, 1.451, 54);
  return followCam(t, 0, -2.415, 2.246, 6.489, -0.24, 46);
}
function raceMovie(t) {
  return sequence(t, [
    [0, '铁堡 5000', (u) => followCam(t, 0, 1.431 + 1.325 * u, 4.279 - 2.45 * u, 11.774 - u * 5.34, -0.413, 47)],
    [3.168, '跑道变形', (u) => followCam(t, 0, -3.12 + u * 3.785, 1.61, 6.489 + u * 0.635, 0.487, 43)],
    [3.861, '并肩 · 回望', (u) => minerCam(t, u, 0, true), [0.81, 0.55]],
    [4.346, '落回轮组', (u) => followCam(t, 0, 1.484 + 0.849 * u, 1.183 + 0.211 * u, 6.732, -0.05, 43), [0.92, 0.2]],
    [5.512, '跃过高架', (u) => followCam(t, 0, -1.663 + u * 1.035, 3.11 - 1.672 * u, -6.735 + 0.625 * u, 0.49, 51)],
    [7.386, '焰色隧道', (u) => followCam(t, 0, -2.442 + 3.174 * u, 1.656, 6.05, 0.648, 46)],
    [9.674, '双车缠斗', (u) => followCam(t, 0, -3.659, 1.353 + u, 5.041 + u * 2.16, -0.261, 53)],
    [
      12.324,
      '悬空发夹弯',
      (u) => {
        let a = calc(0, t);
        return view(a.p, 6 + 51 * u, 69 - 8 * u, 17.451 + u * 2.287, 46);
      },
    ],
    [13.483, '磁环入口', (u) => followCam(t, 0, -1.27 + u * 0.917, 2.91 - 0.62 * u, -4.353, 0.287, 57)],
    [14.937, '鞋底火花', (u) => footDolly(t, u), [0.93, 0.72]],
    [15.687, '跨步冲刺', (u) => followCam(t, 0, 0.585 - 3.21 * u, 1.352 + u * 0.837, 6.073 + 0.374 * u, 0.181, 46)],
    [17.952, '尾焰追踪', (u) => followCam(t, 0, 3.689 - 5.01 * u, 1.836, -6.475, 0.451, 45)],
    [21.181, '铁堡入夜', (u) => view([-5.7, 4.5, 11.9], -48 + u * 14, 54 - u * 8, 105 - u * 12, 48)],
    [23.312, '穿越看台', (u) => followCam(t, 0, -2.194 - u * 1.14, 2.476 + u * 1.103, 7.879, -0.23, 47)],
    [24.526, '双人疾跑', (u) => followCam(t, 0, -2.785 + 2.711 * u, 2.54, 6.112, 0.21, 44)],
    [25.847, '琥珀目光', (u) => minerCam(t, u, 1, true), [0.66, 0.4]],
    [26.526, '搭档交棒', (u) => followCam(t, 0, -0.361 - u * 1.39, 2.073, 6.41 + u * 0.86, -0.165, 46)],
    [27.21, '螺旋坡道', (u) => followCam(t, 0, 1.568 - 1.4 * u, 2.235, -4.35, 1.04, 52)],
    [29.535, '穿越红潮', (u) => followCam(t, 0, -0.178 - u * 1.03, 2.48 - u * 0.16, -4.738, 0.821, 55)],
    [32.71, '上城天际线', (u) => followCam(t, 0, -3.31 + u * 5.923, 2.242 + u * 1.876, 7.12 + u * 3.419, -0.578, 48)],
    [35.683, '悬桥下潜', (u) => followCam(t, 0, 0.75 + 0.71 * u, 1.213, 5.757 + u * 0.442, 0, 45)],
    [36.717, '磁力门', (u) => followCam(t, 0, -1.617 - u * 0.84, 1.984, 5.99, 0.15, 49)],
    [37.836, '肩甲锁紧', (u) => minerCam(t, u, 0), [0.49, 0.834]],
    [38.831, '外弯并线', (u) => followCam(t, 0, 0.783 - 2.14 * u, 1.973, 6.047, 0, 49)],
    [39.887, '最后冲刺', (u) => followCam(t, 0, -1.416, 2.312 + u * 0.756, -5.221, 1.333, 55)],
    [43.316, '光门终点', (u) => followCam(t, 0, -2.3 + u * 3.72, 1.236 + u * 2.829, 5.641 + u * 6.93, 0.041, 46)],
  ]);
}
function env(t, c) {
  const h = smooth(16, 73, c?.eye[1] ?? 0);
  let u = mod(calc(0, t).s, 1),
    p = phase(u, 0.309, 0.324, 0.389, 0.414),
    d = afterglow(t);
  return {
    dir: [-0.647, 0.625, 0.324],
    hemi: dye(0xb6cdf9, 0x7e95ed, d),
    under: dye(0x655566, 0x68527e, d),
    sun: dye(0xffd09b, 0xfda67e, d),
    reflectivity: 0.872,
    sky: 0.669 - 0.027 * d,
    key: 2.184 - 1.061 * d,
    night: d * 0.58,
    zenith: dye(0x3c7292, 0x241a52, d),
    horizon: dye(0xffd796, 0xf18087, d),
    haze: dye(0x768bab, 0x454b79, d),
    cloud: 0.637,
    fog: [lerp(0.0143, 0.00743, h), lerp(15.4, 86, h), 6 + h, 44 + 21 * h],
    filter: [0.112, 0.276, 3.584, 0.496],
    beam: 0.00294 - 0.00249 * h,
    exposure: 0.922,
    grade: [1.057, 1.009, 1.005, 1.018],
  };
}
// Public scene interface
return {
  circuit: true,
  // The four staggered rows reach the same latch at different times.
  forms(i) {
    const row = floor(i / 3);
    return [
      { name: '人形', t: [3.78, 4.4, 5, 5.6][row], enter: [15.38, 15.98, 16.56, 17.12][row], latch: 1 },
      { name: '车形', t: 0.42, enter: 0.42, latch: 0 },
    ];
  },
  latch: (i, t) => calc(i, t).q,
  // The oblique view holds a constant heading while its focus travels
  // with the middle of the grid. The wide preset still surveys the whole course.
  overview(t) {
    const u = 0.006 + t / 22.48 - 9.8 / lengthM;
    const p = mix(mix(axis(u - 0.043), axis(u + 0.043), 0.5), axis(u), 0.56);
    return view(mix([-4, 6, 2], [p[0], p[1] + 2.25, p[2]], 0.867), -32, 56.8, 72.9, 33.4);
  },
  archiveCam: (t) => (abs(t - 3.78) < 0.002 ? view([22, 4.51, 30.5], 101, 18, 14, 48) : null),
  flightSpeed: 20.5,
  roles: ['奥利安', 'D-16', ...Array.from({ length: 10 }, (_, i) => '竞速车手 ' + String(i + 3).padStart(2, '0'))],
  track(i, t) {
    const a = calc(i, t),
      spread = a.q * (1 - a.q);
    // The inside lane shortens over the second crest and through the hairpin.
    // Lift the dolly before the next row closes the gap and stay under the arches.
    const u = mod(a.s, 1);
    const right = i % 3 === 2;
    const rise = right ? phase(u, 0.604, 0.682, 0.803, 0.866) : 0;
    const crest = right ? phase(u, 0.395, 0.441, 0.476, 0.531) : 0;
    const arm = a.x * 0.903 + (right ? -0.481 : 0.481) - 1.21 * rise;
    const height = 2.278 + a.q * 0.921 + rise * (2.425 - 0.465 * a.q) + 1.153 * crest;
    return {
      // Trail the car in its own road frame, including the banking. The
      // unfolded wheel assemblies sweep backwards in the middle of a change.
      eye: along(a.a, arm, height, -4.114 - 0.312 * a.q - 0.814 * spread),
      target: along(a.a, a.x, 0.513 + a.q * 1.369),
      bank: (-a.a.bank / D) * 0.725,
      fov: 71.9 + 2.39 * a.acc + 32 * spread,
      lockEye: true,
    };
  },
  shadow: [74, 74, 176],
  center: [-4, 4, 1],
  near: 0.056,
  minPitch: -6,
  maxDist: 144,
  cut: () => true,
  make,
  frame: draw,
  env,
  view: userCam,
  tour: raceMovie,
  activate(t) {
    sprint = t;
    return '涡轮加力';
  },
  tap() {
    return true;
  },
  reset() {
    sprint = null;
  },
};
