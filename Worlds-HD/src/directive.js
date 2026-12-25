// Physical rig shared by the two chapters. Forward = +Z. All distances are
// in the same unit, including the clamps of the retrieval ship.
// Unlike orb(), every body drawing uses overall width / height / depth.
function ovoid(x, y, z, width, height, depth, ...finish) {
  orb(x, y, z, width * 0.5, height * 0.5, depth * 0.5, ...finish);
}
const enamel = 0xf7fafb,
  pearl = 0xd8e6ee,
  carbon = 0x0a1020,
  monitor = 0x0c1b30,
  laserBlue = 0x22cdff,
  signal = 0xd32033,
  wornYellow = 0xf6ad21,
  ochre = 0xce7610,
  oxide = 0x834324,
  rubber = 0x2a2322,
  oil = 0x3a312d,
  patina = 0x776455,
  aluminum = 0xb9ada1,
  hubcap = 0xaaa498;
const between = (a, x, b) => clamp((x - a) / (b - a)),
  cue = (t, keys) => {
    let p = keys[0];
    for (let j = 1; j < keys.length; j++) {
      let q = keys[j];
      if (t < q[0]) return lerp(p[1], q[1], smooth(p[0], q[0], t));
      p = q;
    }
    return p[1];
  };
function where(p, yaw, [x, y, z]) {
  return V(p, [x * cos(yaw) + z * sin(yaw), y, z * cos(yaw) - x * sin(yaw)]);
}
function localPoint(p, yaw, q) {
  return where(O, -yaw, sub(q, p));
}
function puck(x, y, z, r, d, c, e = 0, rough = 0.36, metal = 0.52, id = DISC) {
  tilt(x, y, z, PI / 2, () => drum(0, 0, 0, r, d, c, e, id, rough, metal));
}
function bezel(x, y, z, r, c, e = 0, id = HOOP) {
  tilt(x, y, z, PI / 2, () => hoop(0, 0, 0, r, c, e, id));
}
function bnl(x, y, z, r, shine = 0) {
  at(x, y, z, 0, () =>
    scale(r, () => {
      puck(0, 0, 0, 1, 0.066, ivory, shine * 0.6);
      puck(0, 0, 0.039, 0.94, 0.039, 0xd81d32, shine * 0.8);
      roll(0, 0, 0.072, 0.095, () => {
        bevel(0, 0, 0, 2.46, 0.785, 0.06, 0x233c87, shine * 0.45);
        for (let s of LR) box(0, s * 0.375, 0.034, 2.39, 0.037, 0.022, ivory, shine);
        roll(0, 0, 0.058, -0.095, () => {
          type('B', -0.666, 0.012, 0, 0.64, white, shine);
          type('N', 0, -0.052, 0, 0.455, white, shine);
          type('L', 0.633, 0.012, 0, 0.636, white, shine);
        });
      });
    }),
  );
}
// Surface of a parametric patch. Differential normals are evaluated once,
// including across the angle seam, then shared by every instance.
function skin(nx, ny, fn, reverse = false) {
  const buf = [],
    h = 0.00004,
    v = (i, j) => {
      let a = i / nx,
        b = j / ny,
        A = sub(fn(a + h, b), fn(a - h, b)),
        B = sub(fn(a, b + h), fn(a, b - h));
      // Finite differences amplify the last bit of libm near the poles.
      // Round a unit vector once before it reaches either Float32 stream.
      const normal = norm(reverse ? cross(B, A) : cross(A, B));
      return [fn(a, b), normal.map((x) => Math.round(x * 1e6) / 1e6)];
    };
  let row = Array.from({ length: nx + 1 }, (_, i) => v(i, 0));
  for (let j = 1; j <= ny; j++) {
    let next = Array.from({ length: nx + 1 }, (_, i) => v(i, j));
    for (let i = 0; i < nx; i++) {
      const [a, m] = row[i],
        [b, n] = row[i + 1],
        [c, o] = next[i + 1],
        [d, p] = next[i];
      if (reverse) {
        face(buf, a, c, b, m, o, n);
        face(buf, a, d, c, m, p, o);
      } else {
        face(buf, a, b, c, m, n, o);
        face(buf, a, c, d, m, o, p);
      }
    }
    row = next;
  }
  return shape(buf);
}
function solid(id, c, e = 0, r = 0.38, m = 0.38) {
  obj(id, 0, 0, 0, 1, 1, 1, c, e, r, m);
}
function curveProfile(rows, j, t) {
  // Cubic radial section with monotone tangents keeps lips rounded.
  const a = clamp(t, 0, 0.99999999) * (rows.length - 1),
    i = floor(a),
    u = a - i;
  const A = rows[max(i - 1, 0)][j],
    B = rows[i][j],
    C = rows[i + 1][j],
    E = rows[min(i + 2, rows.length - 1)][j];
  const slope = (l, r) => (l * r > 0 ? (2 * l * r) / (l + r) : 0);
  return (
    B + (C - B) * u * u * (3 - 2 * u) + slope(B - A, C - B) * u * (1 - u) ** 2 - slope(C - B, E - C) * u * u * (1 - u)
  );
}
function spindle(rows, n = 36, l = 26, a0 = 0, a1 = TAU) {
  return skin(n, l, (u, v) => {
    const a = lerp(a0, a1, u),
      b = clamp(v, 0.00003, 0.99997),
      r = curveProfile(rows, 1, b);
    return [
      sin(a) * r,
      curveProfile(rows, 0, b),
      cos(a) * curveProfile(rows, 2, b) + (rows[0].length > 3 ? curveProfile(rows, 3, b) : 0),
    ];
  });
}
// Raised, flaked paint. These spots are bound to the part, never to the camera.
function chips(x, y, z, w, h, n, id = 0, col = oxide) {
  for (let i = 0; i < n; i++) {
    const r = (j) => noise1(90461 + id * 631 + i * 11 + j),
      s = r(2) < 0.5 ? -1 : 1;
    let a = r(4),
      X = x + w * (r(0) - 0.5),
      Y = y + h * (r(1) - 0.5);
    if (a < 0.4) Y = y + h * s * (0.481 - 0.062 * r(5));
    else if (a < 0.7) X = x + w * s * (0.476 - 0.05 * r(5));
    roll(X, Y, z + 0.00012 * i, (r(3) - 0.5) * 3, () => {
      const d = 0.006 + 0.033 * r(6) ** 3;
      box(0, 0, 0, d * 0.36, d, 0.0035, dye(col, oil, 0.59 * r(7)), 0, 0.82, 0.08);
      if (d > 0.023) box(0.006, 0.004, 0.0008, d * 0.35, d * 0.59, 0.0038, aluminum);
    });
  }
}
const treadData = (() => {
  // Exact common tangents of different-sized drive and return wheels. The
  // contact run is horizontal. Arc-length parameterization locks belt speed.
  const R = 0.258,
    r = 0.135,
    L = 0.738,
    y0 = 0.304,
    z0 = -0.327,
    theta = PI / 2 - 2 * Math.atan((R - r) / L),
    straight = hypot(L + (r - R) * cos(theta), (r - R) * (1 + sin(theta))),
    l1 = L,
    l2 = L + r * (theta + PI / 2),
    l3 = l2 + straight,
    length = l3 + R * (PI * 1.5 - theta);
  function point(d) {
    d = mod(d, length);
    if (d < l1) return [y0 - R, z0 + d, 0];
    if (d < l2) {
      const a = (d - l1) / r - PI / 2;
      return [y0 - R + r + r * sin(a), z0 + L + r * cos(a), -a - PI / 2];
    }
    if (d < l3) {
      const u = (d - l2) / straight;
      return [
        lerp(y0 - R + r + r * sin(theta), y0 + R * sin(theta), u),
        lerp(z0 + L + r * cos(theta), z0 + R * cos(theta), u),
        -theta - PI / 2,
      ];
    }
    const a = theta + (d - l3) / R;
    return [y0 + R * sin(a), z0 + R * cos(a), -a - PI / 2];
  }
  // The belt path, wheel rotation and clearance probes share one drive.
  const count = 34,
    pitch = length / count;
  const origin = (s) => [s * 0.667, 0, 0.011];
  const run = (s, q) => (q.track || 0) + s * 0.615 * (q.steer || 0);
  return { R, r, L, y0, z0, point, length, count, pitch, origin, run };
})();
function tracks(s, run) {
  const { R, r, L, y0, z0, point } = treadData;
  const steelWheel = (y, z, r, j) => {
    roll(0, y, z, (-s * PI) / 2, () =>
      at(0, 0, 0, (-s * run) / r, () => {
        drum(0, 0, 0, r, 0.238, rubber, 0, ROUND, 0.68, 0.12);
        for (let g of LR) {
          drum(0, g * 0.115, 0, r * 0.91, 0.033, j ? patina : oxide, 0, ROUND);
          drum(0, g * 0.133, 0, r * 0.7, 0.025, j ? oil : 0x503b2d);
          drum(0, g * 0.15, 0, r * 0.42, 0.04, j ? hubcap : 0xbf8049, 0, OCT);
          if (g > 0) {
            drum(0, 0.18, 0, r * 0.27, 0.035, oil, 0, HEX);
            around(j ? 6 : 10, () => {
              box(0, 0.146, r * 0.598, r * 0.12, 0.016, r * 0.375, j ? patina : 0x9f6843);
              drum(0, 0.162, r * 0.8, r * 0.044, 0.018, aluminum, 0, HEX);
            });
          }
        }
      }),
    );
  };
  steelWheel(y0, z0, R - 0.014, 0);
  steelWheel(y0 - R + r, z0 + L, r - 0.008, 1);
  for (let i = 0; i < 2; i++) steelWheel(0.131, -0.011 + i * 0.185, 0.078, 2);
  at(0, 0.248, 0, 0, () => {
    bar([0, 0.056, -0.324], [0, -0.066, 0.417], 0.165, oil, 0, 0.107);
    bar([-0.02 * s, -0.042, -0.05], [0, 0.122, -0.208], 0.168, patina, 0, 0.06);
  });
  const { count, pitch } = treadData;
  for (let i = 0; i < count; i++) {
    const [y, z, a] = point(i * pitch - run);
    tilt(0, y, z, a, () => {
      box(0, 0, 0, 0.295, 0.046, pitch * 1.04, rubber, 0, 0.79, 0.16);
      cut(0, -0.026, 0, 0.317, 0.029, pitch * 0.846, i % 5 === 0 ? 0x55453a : 0x40383a, 0, 0.64, 0.24);
      box(0, -0.042, 0.003, 0.281, 0.01, 0.018, i % 4 ? patina : hubcap);
      pipe([-0.157, 0.006, 0], [0.157, 0.006, 0], 0.0151, patina, 0, HEX);
    });
  }
}

// Wall-E's door really clears the opening. The back plate is a separate
// carriage, so loose objects enter, get pressed, and leave the same box.
function frameW() {
  bevel(0, 0.268, -0.018, 1.02, 0.134, 0.885, oil);
  bevel(0, 0.353, -0.031, 1.008, 0.108, 0.894, ochre, 0, 0.6, 0.36, 1);
  bevel(0, 0.409, -0.021, 0.886, 0.041, 0.896, steel);
  box(0, 0.652, -0.436, 0.92, 0.62, 0.079, rubber);
  bevel(0, 0.991, -0.015, 1.071, 0.176, 0.923, ochre, 0, 0.52, 0.32, 14);
  bevel(0, 0.914, 0, 1.05, 0.082, 0.96, patina);
  for (let s of LR) {
    let x = s * 0.467;
    bevel(x, 0.669, -0.009, 0.104, 0.635, 0.901, ochre, 0, 0.54, 0.32, 14);
    bevel(x, 0.656, 0.449, 0.117, 0.63, 0.088, oxide);
    box(x, 0.66, 0.497, 0.076, 0.594, 0.017, wornYellow);
    for (let q of [-1, 1]) {
      pipe([x + q * 0.048, 0.346, 0.471], [x + q * 0.048, 0.917, 0.471], 0.016, patina);
      puck(x, 0.656 + q * 0.25, 0.512, 0.015, 0.024, oil, 0, 0.3, 0.45, HEX);
    }
    bevel(s * 0.533, 0.799, -0.009, 0.082, 0.233, 0.843, oil);
    for (let h of [-0.34, 0.336]) bevel(x + s * 0.085, 0.639, h, 0.059, 0.638, 0.095, oxide);
    for (let g of [-1, 1])
      pipe([x + s * 0.082, 0.805 + g * 0.087, -0.397], [x + s * 0.082, 0.805 + g * 0.087, 0.391], 0.025, hubcap);
    bevel(s * 0.278, 1.079, 0, 0.316, 0.034, 0.76, patina);
    for (let j = -2; j <= 2; j++) bevel(s * 0.278, 1.098, j * 0.134, 0.272, 0.021, 0.116, 0x393b42, 0, 0.35, 0.48);
    bevel(s * 0.469, 1.067, -0.018, 0.126, 0.059, 0.816, aluminum);
    for (let j = 0; j < 7; j++) box(s * 0.469, 1.097, -0.317 + j * 0.099, 0.076, 0.013, 0.05, oil);
  }
  // Riveted heat exchanger and charging socket on the back.
  at(0, 0.69, -0.496, PI, () => {
    bevel(0, 0, 0, 0.976, 0.681, 0.076, ochre, 0, 0.53, 0.38, 1);
    bevel(-0.083, 0.041, 0.044, 0.657, 0.449, 0.02, oxide);
    box(-0.084, 0.041, 0.061, 0.586, 0.417, 0.021, oil);
    for (let i = 0; i < 11; i++)
      tilt(-0.084, -0.132 + i * 0.0347, 0.081, -0.31, () =>
        box(0, 0, 0, 0.544, 0.017, 0.046, i % 3 ? patina : oxide),
      );
    bnl(0.348, -0.128, 0.053, 0.075);
    puck(0.347, 0.11, 0.06, 0.084, 0.03, rubber);
    puck(0.347, 0.11, 0.076, 0.055, 0.024, aluminum);
    puck(0.347, 0.11, 0.091, 0.04, 0.013, ink);
    type('BNL  /  14', 0, -0.265, 0.051, 0.04, rubber, 0);
    chips(0, 0, 0.041, 0.96, 0.66, 23, 8);
  });
  // Solar monitor, warning jewel and old mechanical switches.
  bevel(0, 0.989, 0.465, 0.83, 0.178, 0.072, aluminum);
  box(-0.183, 0.989, 0.506, 0.433, 0.141, 0.04, oil);
  box(-0.233, 0.989, 0.531, 0.283, 0.106, 0.023, 0x191e21);
  for (let i = 0; i < 11; i++) box(-0.353 + i * 0.024, 0.99, 0.547, 0.01, 0.087, 0.008, 0x59534a);
  for (let j = 0; j < 2; j++)
    puck(-0.052, 1.018 - j * 0.058, 0.539, 0.023, 0.031, j ? chrome : signal, j ? 0 : 0.416);
  bevel(0.14, 0.989, 0.511, 0.182, 0.155, 0.037, rubber);
  box(0.139, 0.982, 0.532, 0.119, 0.12, 0.021, 0x251e0e);
  for (let i = 0; i < 5; i++)
    box(0.139, 0.944 + i * 0.019, 0.551, 0.088, 0.014, 0.015, i === 4 ? 0xccef69 : 0xcdff25, i === 4 ? 0.42 : 1.18);
  bevel(0.32, 0.993, 0.518, 0.125, 0.128, 0.036, 0x26201b);
  puck(0.321, 0.993, 0.548, 0.042, 0.021, patina);
  puck(0.321, 0.993, 0.566, 0.024, 0.021, signal, 0.91);
  for (let x of [-0.46, 0.461])
    for (let y of [0.313, 0.982]) puck(x, y, 0.505, 0.031, 0.025, aluminum, 0, 0.42, 0.36, HEX);
}
function doorW() {
  bevel(0, -0.247, 0, 0.814, 0.523, 0.064, 0x9e541f, 0, 0.52, 0.26, 14);
  bevel(0, -0.248, 0.031, 0.771, 0.472, 0.022, wornYellow, 0, 0.49, 0.28, 14);
  bevel(0, -0.236, -0.038, 0.722, 0.417, 0.023, oil);
  for (let i = 0; i < 7; i++) box(-0.303 + i * 0.101, -0.241, -0.051, 0.071, 0.354, 0.019, patina);
  for (let s of LR) {
    bevel(s * 0.378, -0.249, 0.051, 0.043, 0.493, 0.025, oxide);
    for (let y of [-0.454, -0.055]) puck(s * 0.338, y, 0.057, 0.014, 0.02, oil, 0, 0.3, 0.42, HEX);
    box(0, -0.248 + s * 0.226, 0.047, 0.704, 0.018, 0.016, ochre);
  }
  for (let j = -2; j <= 2; j++)
    pipe([j * 0.154 - 0.069, 0, 0], [j * 0.154 + 0.069, 0, 0], 0.027, j % 2 ? patina : aluminum);
  chips(0, -0.247, 0.046, 0.706, 0.439, 39, 3);
  type('WALL', -0.101, -0.337, 0.064, 0.116, 0x1e1b19, 0, false, 1.03, 0.907);
  puck(0.132, -0.341, 0.064, 0.012, 0.011, oil);
  puck(0.241, -0.337, 0.06, 0.088, 0.017, 0xda1e18, 0.063);
  type('E', 0.241, -0.337, 0.079, 0.098, ivory, 0.084);
  bevel(0, -0.09, 0.066, 0.242, 0.05, 0.036, 0x9e591d);
  box(0, -0.092, 0.088, 0.17, 0.025, 0.009, oil);
}
function caution(x, y, z, w, h, n = 3) {
  box(x, y, z, w, h, 0.016, 0xe4d9c0);
  for (let i = 0; i < n; i++) {
    let a = x - w * 0.5 + (w * (i + 0.018)) / n,
      b = a + (0.506 * w) / n,
      c = a + (0.444 * w) / n,
      d = b + (0.444 * w) / n;
    panel(
      [a, y - h * 0.5, z + 0.009],
      [b, y - h * 0.5, z + 0.009],
      [d, y + h * 0.5, z + 0.009],
      [c, y + h * 0.5, z + 0.009],
      rubber,
    );
  }
}
function claw(s, grip) {
  bevel(0, 0, 0, 0.115, 0.171, 0.196, patina, 0, 0.56, 0.62, 1);
  bevel(0.025 * s, -0.001, 0.024, 0.06, 0.158, 0.162, aluminum);
  for (let q of LR) {
    tilt(0, q * 0.055, 0.074, q * (grip * 0.185 - 0.11), () => {
      bevel(-s * 0.023, 0, 0.101, 0.169, 0.074, 0.236, hubcap, 0, 0.53, 0.62, 1);
      box(-s * 0.108, 0, 0.112, 0.016, 0.05, 0.193, rubber);
      bevel(-s * 0.052, 0, 0.211, 0.138, 0.071, 0.048, patina);
    });
    pipe([-0.065 * s, q * 0.055, 0.053], [0.075 * s, q * 0.055, 0.053], 0.031, rubber);
    pipe([0.071 * s, q * 0.055, 0.053], [0.084 * s, q * 0.055, 0.053], 0.019, aluminum, 0, HEX);
  }
  at(-s * 0.081, 0, -0.039, -s * (0.46 + 0.956 * grip), () => {
    bevel(0, 0, 0.06, 0.054, 0.117, 0.166, aluminum);
    bevel(0.012 * s, 0, 0.145, 0.073, 0.115, 0.048, oil);
  });
}
function reach(s, hand, grip, travel) {
  const base = [s * 0.609, 0.803, 0.098 + travel],
    name = sideName(s);
  mount(name + '上臂', base, () => {
    at(...base, 0, () => {
      bevel(0, 0, 0, 0.174, 0.202, 0.366, oxide);
      roll(0, 0, 0.037, (-s * PI) / 2, () => {
        drum(0, 0.008, 0, 0.093, 0.198, patina);
        drum(0, 0.111, 0, 0.075, 0.029, aluminum);
        drum(0, 0.132, 0, 0.043, 0.018, rubber, 0, HEX);
        drum(0, 0.145, 0, 0.024, 0.016, hubcap, 0, HEX);
      });
    });
    const v = norm(sub(hand, base));
    look(base, hand, (l) => {
      bevel(0, 0, l * 0.326, 0.175, 0.166, l * 0.651, wornYellow, 0, 0.54, 0.34, 14);
      bevel(0, 0, l * 0.319, 0.179, 0.128, l * 0.612, ochre);
      at(0.093 * s, 0, l * 0.344, (s * PI) / 2, () => caution(0, 0, 0, l * 0.476, 0.122, 3));
      bevel(0, 0, l * 0.604, 0.198, 0.179, 0.056, patina);
      for (let q of LR)
        pipe([0.008 * s, q * 0.042, l * 0.565], [0.008 * s, q * 0.042, l], 0.029, aluminum, 0, OCT, 0.254, 0.697);
    });
    mount(name + '手腕', hand, () => at(...hand, -s * 0.055, () => claw(s, grip)));
  });
}

// A pair of tapered castings with a recessed lens on the inside of each.
const cameraHousing = LR.map((s) => {
  let rows = [
    [-0.255, 0.005],
    [-0.25, 0.45],
    [-0.212, 0.79],
    [-0.162, 0.887],
    [0.113, 0.93],
    [0.153, 1],
    [0.184, 0.991],
    [0.19, 0.94],
    [0.182, 0.88],
    [0.171, 0.01],
  ];
  return skin(42, 19, (u, v) => {
    let a = u * TAU,
      k = curveProfile(rows, 1, clamp(v, 0.00003, 0.99997)),
      x = cos(a),
      y = sin(a);
    return [
      Math.sign(x) * abs(x) ** 0.84 * 0.24 * k,
      Math.sign(y) * abs(y) ** 0.91 * (0.181 + 0.027 * x * s) * k,
      curveProfile(rows, 0, v),
    ];
  });
});
function scope(s, shy) {
  const ix = s === 1 ? 1 : 0,
    caseID = cameraHousing[ix];
  obj(caseID, 0, 0, -0.006, 1, 1, 0.963, 0x665449, 0, 0.55, 0.53, 1);
  obj(caseID, 0, 0, 0.015, 0.944, 0.941, 0.949, hubcap, 0, 0.44, 0.58, 14);
  obj(caseID, 0, 0, 0.031, 0.874, 0.88, 0.907, 0xa69581, 0, 0.51, 0.46, 14);
  puck(0.052 * s, 0, -0.225, 0.121, 0.048, oil);
  puck(0.052 * s, 0, -0.252, 0.086, 0.021, patina);
  for (let j = 0; j < 6; j++) box(0.052 * s, 0.068 - 0.024 * j, -0.267, 0.102, 0.011, 0.017, rubber);
  for (let k of LR) {
    puck(0.154 * s, 0.103 * k, 0.201, 0.013, 0.023, oil, 0, 0.32, 0.41, HEX);
    puck(0.154 * s, 0.103 * k, 0.215, 0.006, 0.006, aluminum, 0, 0.53, 0.5, HEX);
    box(0.057 * s, 0.153 * k, -0.023, 0.125, 0.023, 0.256, patina);
  }
  at(-0.048 * s, 0.018, 0.193, -s * 0.025, () => {
    puck(0, 0, 0.002, 0.159, 0.034, oil);
    bezel(0, 0, 0.025, 0.143, 0x242025);
    puck(0, 0, 0.023, 0.129, 0.029, 0x1e1c20);
    bezel(0, 0, 0.039, 0.124, patina);
    for (let j = 0; j < 3; j++) bezel(0, 0, 0.049 + 0.006 * j, 0.106 - 0.01 * j, j ? 0x232434 : 0x2c4856, 0, WIRE);
    ovoid(0, 0, 0.049, 0.217, 0.217, 0.081, 0x223349, 0.01, 0.172, 0.38, 0, BALL);
    ovoid(-0.008 * s, -0.009, 0.079, 0.15, 0.149, 0.04, 0x090a12, 0.01, 0.187, 0.129, 0, BALL);
    // A crescent-shaped polished reflector under the lens, two glints in it.
    for (let j = 0; j < 11; j++) {
      const a = (j - 5) * 0.152;
      roll(0, 0, 0, a, () => bevel(0, -0.086, 0.078, 0.014, 0.013, 0.008, 0x6289a4, 0.135));
    }
    ovoid(-0.046, 0.043, 0.096, 0.036, 0.027, 0.013, 0xe5faff, 0.82, 0.25, 0.26);
    ovoid(0.046, -0.025, 0.097, 0.013, 0.013, 0.009, white, 0.66);
    roll(0, 0, 0.061, 0.34 * s, () => box(0, 0.117, 0.005, 0.07, 0.01, 0.009, hubcap));
    if (shy > 0.01) {
      for (let q of LR)
        tilt(0, -0.116 * q, 0.058, -0.23 * q, () => cut(0, 0.05 * q * shy, 0, 0.182, 0.112 * shy, 0.032, patina));
    }
  });
  at(0, 0.173, -0.025, 0, () => {
    bevel(0, 0, 0, 0.157, 0.038, 0.224, 0x6c4933);
    for (let i = 0; i < 3; i++) box(0, 0.022, -0.059 + i * 0.051, 0.117, 0.013, 0.021, patina);
  });
  at(s * 0.215, 0, -0.023, (s * PI) / 2, () => {
    puck(0, 0, 0, 0.079, 0.028, patina);
    puck(0, 0, 0.014, 0.052, 0.038, 0x805239);
    puck(0, 0, 0.035, 0.034, 0.022, oil, 0, 0.36, 0.42, HEX);
  });
}
function binoculars(t, q) {
  const start = [0, 1.089, -0.039],
    h = q.head || [0, 1.577, 0.071],
    hinge = [0, (h[1] + 1.064) * 0.5, h[2] * 0.324 - 0.093];
  mount('颈轴', start, () => {
    drum(0, 1.094, -0.039, 0.148, 0.065, rubber);
    drum(0, 1.135, -0.039, 0.095, 0.058, patina);
    for (let s of LR) {
      const delta = [s * 0.059, 0, 0],
        a = V(start, delta),
        b = V(hinge, delta),
        c = V(h, delta);
      pipe(a, b, 0.042, oxide);
      pipe(b, c, 0.029, aluminum, 0, ROUND);
      pipe(mix(a, b, 0.3), mix(a, b, 0.79), 0.056, ochre);
      const v = V(a, [s * 0.041, 0, 0.077]),
        w = V(b, [s * 0.013, 0.064, 0.032]);
      pipe(v, w, 0.02, chrome);
      pipe(v, mix(v, w, 0.59), 0.032, oil);
    }
    bar(hinge, h, 0.107, oil, 0, 0.104, CUT);
    for (let p of [hinge, h]) {
      pipe(V(p, [-0.106, 0, 0]), V(p, [0.106, 0, 0]), 0.066, patina, 0, ROUND);
      for (let s of LR) pipe(V(p, [s * 0.098, 0, 0]), V(p, [s * 0.127, 0, 0]), 0.039, oil, 0, HEX);
    }
    mount('头部', h, () =>
      at(...h, q.pan || 0, () =>
        tilt(0, 0, 0, q.pitch || 0, () =>
          roll(0, 0, 0, q.cant || 0, () => {
            bevel(0, 0, -0.053, 0.251, 0.18, 0.246, oil);
            bevel(0, 0.069, -0.053, 0.24, 0.078, 0.24, patina);
            puck(0, 0.059, 0.079, 0.042, 0.04, oxide);
            for (let s of LR) {
              let a = [s * 0.067, 0.022, 0.012];
              mount(sideName(s) + '眼', a, () =>
                roll(...a, -s * (q.brow ?? 0.247), () =>
                  at(0.215 * s, 0, 0, -s * (q.vergence ?? 0.036), () => scope(s, q.shy || 0)),
                ),
              );
            }
          }),
        ),
      ),
    );
  });
}
let fixedBody, fixedDoor;
function tooling() {
  fixedBody = prefab(frameW);
  fixedDoor = prefab(doorW);
}
const compressionHinge = [0, 0.926, 0.481];
function wallE(t, q) {
  const grip = q.grip || 0;
  for (let s of LR) {
    const p = treadData.origin(s);
    mount(sideName(s) + '履带', [p[0], 0.281, p[2]], () => at(...p, 0, () => tracks(s, treadData.run(s, q))));
  }
  mount('压缩箱', [0, 0.332, 0], () =>
    tilt(0, 0.332, 0, q.lean || 0, () =>
      at(0, -0.332, 0, 0, () => {
        fixedBody();
        bounceBox(0, 0.687, 0, 1.03, 0.771, 0.914, wornYellow);
        mount('推板', [0, 0.641, -0.348], () => {
          bevel(0, 0.651, -0.321 + (q.push || 0) * 0.707, 0.8, 0.445, 0.085, patina);
          for (let i = -2; i <= 2; i++)
            box(i * 0.146, 0.649, -0.265 + (q.push || 0) * 0.707, 0.066, 0.379, 0.047, oil);
        });
        const hinge = compressionHinge;
        mount('箱门', hinge, () => tilt(...hinge, -(q.door || 0) * 1.67, fixedDoor));
        for (let s of LR) {
          const hand = q.palms
            ? q.palms[s === 1 ? 1 : 0]
            : [s * 0.655, 0.739 + 0.019 * sin(t * 1.711 + s), 0.628 + 0.04 * s];
          reach(s, hand, grip, q.slide || 0);
        }
        binoculars(t, q);
      }),
    ),
  );
}

const shellRows = [
    [0.015, 0.002, 0.002, -0.051],
    [0.042, 0.088, 0.09, -0.049],
    [0.132, 0.168, 0.169, -0.04],
    [0.342, 0.261, 0.263, -0.025],
    [0.557, 0.336, 0.329, -0.006],
    [0.803, 0.394, 0.375, 0.008],
    [1.01, 0.425, 0.394, 0.01],
    [1.144, 0.434, 0.403, 0.008],
    [1.175, 0.426, 0.392, 0.009],
    [1.188, 0.401, 0.365, 0.009],
    [1.165, 0.004, 0.003, 0.003],
  ],
  tailSkin = spindle(shellRows.slice(0, 5), 48, 17),
  backSkin = spindle(shellRows.slice(4), 42, 21, 0.929, TAU - 0.929),
  lidSkin = spindle(shellRows.slice(4), 26, 21, -0.927, 0.927),
  finSkin = spindle(
    [
      [-0.925, 0.001, 0.001, -0.092],
      [-0.884, 0.038, 0.07, -0.081],
      [-0.748, 0.062, 0.122, -0.049],
      [-0.471, 0.083, 0.153, -0.005],
      [-0.224, 0.09, 0.17, 0.021],
      [-0.065, 0.079, 0.137, 0.008],
      [0.014, 0.047, 0.086, 0.004],
      [0.041, 0.001, 0.001, 0.002],
    ],
    22,
    23,
  );
function headSurface(u, v, r = 1) {
  const a = u * TAU,
    b = (v - 0.5) * PI,
    z = sin(b);
  return [
    r * 0.456 * cos(b) * sin(a) * (1 + 0.142 * z),
    r * 0.401 * z,
    r * 0.431 * cos(b) * cos(a) * (1 + 0.157 * z),
  ];
}
const dome = skin(54, 34, (u, v) => headSurface(u, clamp(v, 0.00002, 0.99998))),
  visor = skin(
    58,
    12,
    (u, v) => {
      const a = u * TAU,
        f = 1 - v * 0.99994;
      return headSurface(sin(a) * 0.168 * f, 0.452 + cos(a) * 0.222 * f, 1.013);
    },
    true,
  );
function visorDepth(x, y) {
  const k = y / 0.401,
    b = 1 + 0.142 * k;
  return 0.431 * (1 + 0.157 * k) * sqrt(max(0, 1 - k * k - (x * x) / (0.456 * 0.456 * b * b)));
}
function led(s, t, q) {
  const k = 1 - clamp(q.blink || 0),
    ease = q.joy || 0;
  const x = s * 0.156 + (q.dx || 0),
    y = -0.046 + (q.dy || 0),
    on = q.lit ?? 1;
  if (on < 0.01) return;
  const c = dye(0x0085fc, 0x23e5ff, 0.32 + 0.31 * on),
    e = (0.603 + 0.076 * cos(t * 3)) * on;
  // Horizontal phosphor rows follow the curved glass, including the glances.
  for (let j = -7; j <= 7; j++) {
    let b = j / 7.71,
      width = sqrt(1 - b * b) * (0.108 + 0.005 * s),
      h = (0.097 - 0.04 * ease) * k,
      py = y + b * h,
      segments = 6;
    if (k < 0.056 && j) continue;
    for (let n = 0; n < segments; n++) {
      const u = ((n + 0.5) / segments) * 2 - 1,
        px = x + width * u,
        sy = py + 0.042 * ease * (0.5 - u * u) + (q.slant || 0) * u * s;
      at(px, sy, visorDepth(px, sy) + 0.0095, px * 2.06, () =>
        tilt(0, 0, 0, 0.14 - sy * 2.82, () => {
          roll(0, 0, 0, (q.slant || 0) * s * 9 - 0.664 * u * ease, () =>
            box(0, 0, 0, width * 0.403, max(0.004, h * 0.098), 0.0036, c, e * (1 - 0.19 * abs(b)), 0.164, 0.22),
          );
        }),
      );
    }
  }
  puff([x, y, visorDepth(x, y) + 0.042], 0.149, laserBlue, 0.121 * on, 0);
  splat([x, y, visorDepth(x, y) + 0.03], [0.077, 0.061, 0.022], 0x237bff, 0.161 * on, 0.53);
}
function leafBadge(t, k) {
  let c = dye(0x64f087, 0xb7ff65, k);
  at(0, 0.914, 0.403, 0, () =>
    tilt(0, 0, 0, 0.114, () => {
      puck(0, 0, 0, 0.093, 0.012, 0x345c47, 0.213 * k);
      bezel(0, 0, 0.006, 0.087, c, 1.3 * k);
      bar([-0.003, -0.051, 0.011], [0.008, 0.034, 0.011], 0.009, c, k * 1.69);
      for (let s of LR)
        roll(0.024 * s, 0.021 + 0.018 * s, 0.011, -s * 0.96, () => ovoid(0, 0, 0, 0.031, 0.065, 0.012, c, k * 1.65));
      splat([0, 0, 0.062], [0.092, 0.092, 0.05], 0x41ff67, k * 0.23, 1);
    }),
  );
}
function eve(t, q) {
  const awake = q.lit ?? 1,
    wing = q.wing || 0,
    open = q.open || 0,
    scan = q.scan || 0;
  mount('机身', [0, 0.805, 0], () => {
    solid(tailSkin, enamel, 0.034, 0.257, 0.145);
    solid(backSkin, enamel, 0.034, 0.257, 0.145);
    drum(0, 1.179, 0.006, 0.169, 0.092, 0x212838, 0, ROUND);
    if (open > 0.001) {
      ovoid(0, 0.868, -0.015, 0.746, 0.599, 0.624, 0x283b48, 0, 0.367, 0.423, 0, BALL);
      for (let j = 0; j < 4; j++)
        bezel(0, 0.889, 0.254 - j * 0.033, 0.179 + j * 0.02, j % 2 ? chrome : cyan, j % 2 ? 0 : 0.53);
    }
    const p = [0, 0.557, 0.32];
    mount('休眠舱门', p, () =>
      tilt(...p, open * 1.233, () =>
        at(...mul(p, -1), 0, () => {
          solid(lidSkin, enamel, 0.034, 0.25, 0.145);
          if (q.leaf > 0.004) leafBadge(t, q.leaf);
        }),
      ),
    );
    bounceOrb(0, 0.763, 0, 0.396, 0.675, 0.371, enamel);
    if (scan > 0.01) {
      splat([0, 1.014, 0.421], [0.06, 0.04, 0.044], 0x12a2ff, 0.81 * scan, 1);
      puff([0, 1.015, 0.447], 0.089, 0x328bff, 0.81 * scan, 0);
    }
    for (let s of LR) {
      const joint = [s * 0.51, 1.062, -0.01];
      const lift = (q.lift || 0) + s * (q.asym || 0);
      mount(sideName(s) + '上臂', joint, () =>
        roll(...joint, s * (wing + s * (q.wag || 0) - 0.353), () =>
          tilt(0, 0, 0, -lift, () => {
            solid(finSkin, enamel, 0.029, 0.271, 0.185);
            if (q.fingers) {
              mount(sideName(s) + '手指', [0, -0.861, 0], () => {
                for (let j = -1; j <= 1; j++)
                  tilt(0, -0.86, j * 0.04, -j * 0.589 * q.fingers, () =>
                    ovoid(0, -0.086, 0, 0.039, 0.241, 0.054, pearl, 0.02, 0.32),
                  );
              });
            }
          }),
        ),
      );
    }
    const h = [0, 1.543 + 0.006 * cos(t * 1.435), 0.027];
    mount('头部', h, () =>
      at(...h, q.pan || 0, () =>
        tilt(0, 0, 0, q.pitch || 0, () =>
          roll(0, 0, 0, q.cant || 0, () => {
            solid(dome, enamel, 0.032, 0.23, 0.165);
            solid(visor, 0x070c16, 0, 0.137, 0.19);
            bounceOrb(0, 0, 0, 0.44, 0.392, 0.416, pearl);
            for (let s of LR) led(s, t, q);
            for (let i = 0; i < 6; i++) {
              let x = -0.222 + i * 0.016,
                y = 0.105 + i * 0.006;
              ovoid(x, y, visorDepth(x, y) + 0.009, 0.022, 0.008, 0.004, 0x405068, 0.055, 0.154, 0.625, 0, LOBE);
            }
          }),
        ),
      ),
    );
  });
}
const oldBootSpout = spindle(
  [
    [0.039, 0.115, 0.124, -0.053],
    [0.156, 0.137, 0.15, -0.063],
    [0.224, 0.12, 0.134, -0.098],
    [0.289, 0.12, 0.135, -0.078],
    [0.342, 0.111, 0.124, -0.063],
    [0.353, 0.127, 0.14, -0.064],
    [0.393, 0.127, 0.14, -0.066],
    [0.399, 0.119, 0.128, -0.066],
  ],
  28,
  19,
);
const petal = skin(12, 14, (u, v) => {
  let w = u * 2 - 1,
    r = sin(v * PI);
  return [w * r * 0.061, v * 0.194, r * 0.043 * (1 - 0.69 * abs(w)) + 0.012 * v * v];
});
function boot(t, breeze = 0.15, sprout = 1) {
  bevel(0, 0.025, 0.016, 0.293, 0.056, 0.569, 0x34261e);
  ovoid(0, 0.094, 0.128, 0.304, 0.184, 0.396, 0x9f5835, 0, 0.68, 0.057, 2);
  for (let j = 0; j < 7; j++) box(0, 0.009, 0.264 - j * 0.034, 0.234, 0.021, 0.017, 0x2c2221);
  for (let s of LR) {
    ovoid(0, 0.04, 0.056, 0.309, 0.063, 0.526, 0x45271c);
    box(0.143 * s, 0.047, 0.026, 0.018, 0.033, 0.349, oil);
  }
  solid(oldBootSpout, 0x84462a, 0, 0.696, 0.129);
  drum(0, 0.36, -0.066, 0.117, 0.04, 0x2e241a, 0, ROUND);
  hoop(0, 0.388, -0.065, 0.129, 0x693725);
  for (let i = 0; i < 4; i++) {
    let z = 0.163 - i * 0.035,
      y = 0.152 + i * 0.052;
    for (let s of LR) {
      puck(s * 0.078, y, z - 0.02, 0.014, 0.023, brass);
      pipe([s * 0.077, y, z], [s * -0.077, y + 0.044, z - 0.037], 0.006, 0xd7b077);
    }
  }
  let tip = [0.052, 0.303, 0],
    sway = breeze * sin(t * 2.1) + 0.06 * cos(t * 3.244);
  basis([0, 0.376, -0.064], X, mul(Y, sprout), Z, () =>
    roll(0, 0, 0, sway, () => {
      sweep([[0, 0, 0], [0.028, 0.113, 0], [0.021, 0.206, 0], tip], 0.0082, 0x80be32, 0.13, 7, 4, 0.63, 0.03);
      for (let j = 0; j < 3; j++) {
        const s = j === 0 ? 1 : -1,
          h = j === 2 ? 0.152 : 0.291;
        at(h < 0.27 ? 0.022 : 0.05, h, 0, j === 2 ? -0.94 : 0.072, () =>
          roll(0, 0, 0, -s * (j === 1 ? 0.883 : 1.24) + s * 0.09 * sin(t * 3 + j), () =>
            tilt(0, 0, 0, 0.151, () => {
              const a = j === 2 ? 0.63 : j === 0 ? 0.93 : 1;
              obj(petal, 0, 0, 0, a, a, a, j === 0 ? 0x7fe73c : 0x51bb25, 0.164, 0.464, 0.06, 4);
              sweep(
                [
                  [0, 0, 0],
                  [0, 0.099 * a, 0.043 * a],
                  [0, 0.19 * a, 0.014 * a],
                ],
                0.0033,
                0xbbf655,
                0.27,
                5,
                3,
              );
            }),
          ),
        );
      }
    }),
  );
}
