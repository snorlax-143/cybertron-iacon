// The planet's z-axis points through the intake. All the articulation below uses that frame.
const copper = 0xc85a18,
  amber = 0xf49128,
  edge = 0xffbf58,
  bronze = 0x753521,
  gun = 0x263651,
  bluegray = 0x587296,
  al = 0x95adc8,
  pearl = 0xd3e2ef,
  shadow = 0x19263c,
  coal2 = 0x0a1426,
  crimson = 0xb01322,
  hot = 0xff5324,
  jade = 0x61ff54;
let facets = [],
  crown,
  robotHull;

function slot(x, y, z, s, col = ink) {
  cut(x, y, z, s * 0.84, s * 0.26, s * 0.067, col);
  for (let j = -2; j <= 2; j++) box(x + j * s * 0.136, y, z + s * 0.04, s * 0.05, s * 0.151, s * 0.021, steel);
}
function crossDisk(x, y, z, r, c, core, bright = 0.25) {
  tilt(x, y, z, PI / 2, () => {
    drum(0, 0, 0, r, r * 0.23, shadow, 0, DISC);
    drum(0, r * 0.105, 0, 0.88 * r, r * 0.16, c, 0, DISC);
    hoop(0, 0.19 * r, 0, 0.68 * r, ink, 0, HOOP);
    drum(0, r * 0.19, 0, 0.535 * r, 0.12 * r, core, bright, DISC);
    if (r > 0.32) around(8, () => bolt(0, 0.178 * r, r * 0.775, r * 0.043, ivory));
  });
}
function layerPanel(start, end, wide, R, thick, c, em = 0, n = 4, m = 4) {
  const p = (a, b, r) => [r * sin(a) * sin(b), r * sin(a) * cos(b), r * cos(a)];
  const A = (i) => lerp(start, end, i / n),
    B = (j) => wide * (j / m - 0.5);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      let a = A(i),
        b = A(i + 1),
        x = B(j),
        y = B(j + 1);
      const face = (d, co, e) => {
        let U = p(a, x, d),
          V1 = p(a, y, d),
          W = p(b, y, d),
          Q = p(b, x, d);
        tri(U, V1, W, co, e, 0.36, 0.57, 1, norm(U), norm(V1), norm(W));
        tri(U, W, Q, co, e, 0.36, 0.57, 1, norm(U), norm(W), norm(Q));
      };
      face(R, c, em);
      if (thick) face(R - thick, gun, 0);
      if (thick) {
        if (!i || i === n - 1)
          for (let t of [a, b]) {
            if (t === start || t === end)
              panel(p(t, x, R), p(t, y, R), p(t, y, R - thick), p(t, x, R - thick), t === start ? al : iron);
          }
        if (!j || j === m - 1)
          for (let t of [x, y]) {
            if (t === B(0) || t === B(m)) panel(p(a, t, R), p(b, t, R), p(b, t, R - thick), p(a, t, R - thick), gun);
          }
      }
    }
}
function planetaryTile(i, side) {
  internalTile(i, side);
  let base = i % 5,
    front = side === 0,
    alloy = base === 0 || base === 4,
    main = alloy ? amber : al;
  const r = 4.69 + 0.032 * (i % 2),
    w = TAU / 20;
  const intervals = front
    ? [
        [0.318, 0.574, amber],
        [0.58, 0.85, alloy ? copper : edge],
        [0.865, 1.17, main],
        [1.19, 1.402, alloy ? amber : bluegray],
        [1.41, 1.563, al],
      ]
    : [
        [1.58, 1.805, gun],
        [1.816, 2.13, base === 3 ? amber : al],
        [2.15, 2.42, bluegray],
        [2.438, 2.75, main],
        [2.77, 3.075, gun],
      ];
  layerPanel(intervals[0][0] - 0.024, intervals.at(-1)[1] + 0.005, w * 0.999, r - 0.066, 0.16, shadow, 0, 13, 3);
  intervals.forEach(([u, v, c], j) => {
    let R = r + (j === 2 ? 0.073 : 0);
    layerPanel(u, v, w * 0.979, R, 0.103, tint(c, rnd(0.86, 1.08)), 0, 4, 4);
    if (j === 2 || j === 0) layerPanel(u + 0.024, u + 0.048, w * 0.932, R + 0.013, 0, tint(c, 1.26), 0, 1, 4);
    if (j === 2 && !alloy) layerPanel(u + 0.066, v - 0.023, w * 0.787, R + 0.023, 0.037, al, 0, 3, 4);
    const a = (u + v) * 0.5;
    tilt(0, 0, 0, -a, () =>
      at(0, 0, R + 0.025, 0, () => {
        if ((i + j) % 3 === 1) {
          let dim = min(0.6, sin(a) * 0.74);
          slot(0, 0, 0, dim, shadow);
          box(0, dim * 0.2, 0, dim * 0.58, 0.022, 0.021, front ? orange : cyan, 0.49);
        }
        if (j === 2 && (i % 2 === 0 || alloy)) crossDisk(0, 0, -0.034, 0.28, alloy ? gold : chrome, iron, 0);
        if (j !== 2 || i % 2 === 1)
          for (let s of LR)
            box(0.31 * s * sin(a), rnd(-0.13, 0.13), 0.004, 0.025, rnd(0.12, 0.32), 0.026, tint(c, 0.43));
        if (j === 1) for (let f of LR) box(f * 0.19, 0.03, 0.016, 0.065, 0.19, 0.045, orange, 0.88);
        if (j === 3) for (let p = -1; p < 2; p++) box(p * 0.116, -0.25, 0, 0.06, 0.083, 0.036, cyan, 0.57);
      }),
    );
  });
}
function makeCrown() {
  maskPlating();
  // Helmet, recessed eye beds, three-planed face mask and the hooked chin.
  orb(0, 0.18, -0.25, 1.37, 1.43, 1.22, gun, 0, 0.38, 0.62, 1, BALL);
  hull(
    [
      [-1.39, 0.2, 0.62, 0.86],
      [-0.8, 0.23, 1.25, 1.18],
      [0.48, 0.19, 1.26, 1.24],
      [0.94, 0.25, 1.01, 1.06],
      [1.11, 0.13, 0.78, 0.87],
    ],
    bluegray,
  );
  relief(
    [
      [-1.05, 0.43],
      [-0.71, -0.4],
      [-0.34, -1.01],
      [0.34, -1.01],
      [0.71, -0.4],
      [1.05, 0.43],
      [0.72, 0.83],
      [-0.72, 0.83],
    ],
    1.045,
    0.26,
    steel,
  );
  relief(
    [
      [-0.84, 0.46],
      [-0.71, -0.2],
      [-0.33, -0.843],
      [0.33, -0.843],
      [0.71, -0.2],
      [0.84, 0.46],
      [0.49, 0.74],
      [-0.49, 0.74],
    ],
    1.255,
    0.21,
    pearl,
    0,
    0.38,
    0.35,
    0.091,
  );
  for (let s of LR) {
    const mir = (p) => p.map(([x, y]) => [x * s, y]);
    relief(
      mir([
        [0.11, -0.02],
        [0.31, -0.32],
        [0.39, -0.73],
        [0.75, -0.31],
        [0.85, 0.135],
        [0.43, 0.13],
      ]),
      1.357,
      0.117,
      al,
    );
    relief(
      mir([
        [0.39, -0.65],
        [0.88, -0.03],
        [0.75, 0.04],
        [0.44, -0.19],
      ]),
      1.431,
      0.03,
      bluegray,
    );
    relief(
      mir([
        [0.027, 0.19],
        [0.25, 0.002],
        [0.72, 0.114],
        [0.84, 0.484],
        [0.36, 0.505],
      ]),
      1.406,
      0.123,
      coal2,
      0,
      0.58,
      0.12,
      0.027,
    );
    relief(
      mir([
        [0.11, 0.191],
        [0.256, 0.069],
        [0.687, 0.155],
        [0.793, 0.393],
        [0.423, 0.372],
      ]),
      1.473,
      0.038,
      jade,
      1.48,
      0.16,
      0.14,
      0.01,
    );
    relief(
      mir([
        [0.0, 0.19],
        [0.17, 0.215],
        [0.88, 0.506],
        [0.59, 0.83],
        [0.284, 0.693],
      ]),
      1.382,
      0.244,
      silver,
      0,
      0.27,
      0.45,
    );
    relief(
      mir([
        [0.04, 0.24],
        [0.57, 0.865],
        [0.99, 0.41],
        [1.26, 0.64],
        [1.18, 0.996],
        [0.66, 1.39],
        [0.23, 1.33],
      ]),
      1.165,
      0.39,
      amber,
    );
    relief(
      mir([
        [0.79, 0.42],
        [0.84, -0.31],
        [0.52, -0.98],
        [1.16, -0.59],
        [1.38, 0.13],
        [1.3, 0.86],
        [1.057, 0.98],
      ]),
      0.83,
      0.56,
      bluegray,
    );
    relief(
      mir([
        [0.805, -0.166],
        [1.11, 0.09],
        [1.31, 0.02],
        [1.184, -0.56],
        [0.65, -0.918],
      ]),
      1.137,
      0.097,
      gun,
    );
    for (let i = 0; i < 4; i++)
      bar(
        [s * (0.87 + i * 0.067), -0.475 + i * 0.04, 1.204],
        [s * (0.977 + i * 0.067), -0.23 + i * 0.04, 1.204],
        0.029,
        coal2,
      );
    at(s * 1.27, 0.38, -0.02, (s * PI) / 2, () => crossDisk(0, 0, 0, 0.62, iron, amber, 0));
    for (let j = 0; j < 3; j++) cut(1.255 * s, -0.15 - j * 0.205, -0.25, 0.29, 0.141, 1.42, gun);
  }
  hull(
    [
      [1.362, 0.032, 0.139, 0.255],
      [1.5, 0.016, 0.117, 0.223],
      [1.685, -0.105, 0.095, 0.093],
    ],
    silver,
  );
  relief(
    [
      [-0.375, -0.37],
      [-0.196, -0.287],
      [0.19, -0.287],
      [0.375, -0.37],
      [0.245, -0.397],
      [-0.245, -0.397],
    ],
    1.46,
    0.038,
    gun,
  );
  relief(
    [
      [-0.345, -0.467],
      [-0.18, -0.406],
      [0.17, -0.406],
      [0.345, -0.467],
      [0.21, -0.509],
      [-0.22, -0.509],
    ],
    1.46,
    0.08,
    pearl,
  );
  relief(
    [
      [-0.43, -0.492],
      [-0.21, -0.968],
      [0, -1.36],
      [0.21, -0.968],
      [0.43, -0.492],
      [0, -0.66],
    ],
    1.321,
    0.293,
    chrome,
  );
  relief(
    [
      [-0.176, -0.768],
      [0, -1.302],
      [0.176, -0.768],
      [0, -0.632],
    ],
    1.484,
    0.11,
    pearl,
  );
  relief(
    [
      [-0.116, 0.285],
      [0.116, 0.285],
      [0.394, 1.39],
      [0.283, 1.644],
      [-0.24, 1.644],
      [-0.394, 1.39],
    ],
    1.296,
    0.367,
    edge,
  );
  relief(
    [
      [-0.114, 0.515],
      [0.114, 0.515],
      [0.24, 1.49],
      [-0.24, 1.49],
    ],
    1.497,
    0.067,
    amber,
  );
  for (let j = 0; j < 3; j++) box(0, 0.898 + j * 0.182, 1.541, 0.247 + j * 0.03, 0.022, 0.028, bronze);
  for (let s of LR)
    at(s * 0.658, 1.13, -0.26, 0, () => tilt(0, 0, 0, -0.12, () => cut(0, 0, 0, 0.523, 0.43, 1.92, amber)));
}
function horn(s, t) {
  const P = [
    [s * 1.02, 0.31, 0.07],
    [s * 1.6, 0.57, 0.26],
    [s * 2.33, 1.14, 0.38],
    [s * 2.72, 1.86, 0.51],
    [s * 2.92, 2.61, 0.61],
    [s * 2.83, 3.093, 0.67],
    [s * 2.58, 3.362, 0.715],
  ];
  const radius = (f) => 0.413 * pow(1 - f, 0.87) + 0.025;
  sweep(P, radius, amber, 0, 13, 4, 0.28, 0.66);
  for (let i = 0; i < 11; i++) {
    let a = (i / 11) ** 1.14,
      l = spline(P, a),
      r = spline(P, a + 0.013);
    pipe(l, r, radius(a) * 1.032, i < 2 ? bronze : 0x93491d, 0, ROUND);
    if (i < 6) pipe(r, spline(P, a + 0.023), radius(a) * 1.033, edge, 0, ROUND);
  }
}
function buildHull() {
  observatoryHull();
  // Layered spinal core. The front shroud leaves a channel for the power grille.
  for (let i = 0; i < 13; i++) {
    let y = -1.81 + i * 0.48,
      r = 1.33 + 0.42 * smooth(-1, 2, y);
    drum(0, y, 0, r, 0.45, i % 2 ? gun : shadow, 0, DISC);
    drum(0, y + 0.16, 0, r + 0.08, 0.116, i % 2 ? al : bronze, 0, DISC);
  }
  for (let s of LR) {
    for (let i = 0; i < 3; i++)
      pipe(
        [s * (0.65 + i * 0.38), -1, -1.15],
        [s * (1.6 + i * 0.5), 3.74, -0.9],
        0.206,
        i % 2 ? amber : steel,
        0,
        ROUND,
      );
    // Bowed, split chest shells and recessed ports.
    at(1.65 * s, 2.58, 0, 0.073 * s, () =>
      roll(0, 0, 0, -0.212 * s, () => {
        orb(0, 0, -0.17, 1.532, 2.068, 1.61, bluegray, 0, 0.355, 0.65, 1, BALL);
        orb(0, 0.05, 0.138, 1.479, 1.972, 1.698, al, 0, 0.333, 0.62, 1, BALL);
        for (let i of [-1.12, 0.81]) {
          const r = sqrt(1 - (i / 2.02) ** 2) * 1.503;
          obj(HOOP, 0, i, 0.117, r, 0.45, r * 1.147, gun, 0, 0.274, 0.73);
        }
        crossDisk(-s * 0.288, -0.035, 1.719, 0.467, steel, gun, 0);
        crossDisk(-s * 0.288, -0.035, 1.811, 0.27, iron, 0x526b89, 0.07);
        for (let i = 0; i < 3; i++) {
          let y = 1.088 - i * 1.044;
          at(s * 0.7, y, 1.495 - y * y * 0.222, s * 0.44, () =>
            tilt(0, 0, 0, -y * 0.34, () => crossDisk(0, 0, 0, 0.253, gun, ink, 0)),
          );
        }
        slot(-s * 0.248, -1.015, 1.544, 0.64);
        cut(0, 1.72, 0, 2.19, 0.7, 2.26, gun);
        for (let i = 0; i < 5; i++) box(s * 0.14 + i * 0.227 * s, 2.04, 0.1, 0.14, 0.13, 1.4, steel);
      }),
    );
    for (let j = 0; j < 4; j++) {
      let y = 0.05 + j * 0.418;
      at(s * 1.31, y, 0, 0, () =>
        roll(0, 0, 0, s * 0.269, () => {
          cut(0, 0, 0, 1.003, 0.48, 2.25, j % 2 ? gun : bluegray);
          box(0, 0.09, 1.134, 0.66, 0.034, 0.051, chrome);
        }),
      );
    }
    at(s * 1.499, -1.524, 0.09, 0, () =>
      roll(0, 0, 0, s * 0.112, () => {
        cut(0, 0, 0, 1.403, 1.44, 2.47, bluegray);
        bevel(0, 0.125, 1.12, 1.19, 0.91, 0.357, al);
        crossDisk(0, 0.09, 1.263, 0.34, gun, iron, 0);
      }),
    );
  }
  cut(0, 4.19, 0, 5.58, 0.96, 2.87, gun);
  cut(0, 4.53, 0, 4.11, 0.49, 2.861, bluegray);
  for (let f of LR) {
    cut(0.9 * f, 4.66, 0.28, 0.609, 0.49, 2.45, iron);
    cut(0.9 * f, 4.88, 0.19, 0.38, 0.176, 2.03, al);
  }
  drum(0, 4.85, 0, 1.13, 0.919, ink, 0, OCT);
  drum(0, 5.13, 0, 1.23, 0.264, copper, 0, DISC);
  bevel(0, 3.029, 1.461, 1.25, 2.83, 0.856, copper);
  for (let i = 0; i < 6; i++)
    cut(0, 1.866 + i * 0.426, 1.9, 1.421 - i * 0.07, 0.375, 0.324, i % 2 ? amber : 0xdb701e, 0, 0.34, 0.48, 1);
  cut(0, -1.198, 0, 3.62, 1.992, 2.81, gun);
  cut(0, -0.858, 0, 4.06, 0.846, 3.029, amber);
  bevel(0, -1.678, 1.286, 1.69, 1.02, 0.73, steel);
  slot(0, -1.71, 1.67, 1.07);
  for (let s of LR)
    for (let j = 0; j < 7; j++) {
      let y = -0.88 + j * 0.753;
      cut(s * 0.781, y, -1.471, 0.743, 0.626, 0.65, iron);
      box(s * 0.741, y, -1.833, 0.39, 0.156, 0.07, j % 3 ? bronze : orange, j % 3 ? 0 : 1);
    }
}

function palm(s, clench) {
  orb(0, 0.026, -0.012, 0.976, 0.87, 0.715, gun, 0, 0.34, 0.54, 0, BALL);
  cut(0, -0.25, 0.008, 1.745, 1.412, 1.136, al);
  cut(0, -0.111, -0.53, 1.472, 1.02, 0.412, pearl);
  for (let j = 0; j < 3; j++) plate(0, -0.369 + j * 0.298, -0.761, 1.153, 0.061, 0.082, j === 1 ? amber : steel);
  for (let i = 0; i < 4; i++) {
    let q = (i - 1.5) * 0.431,
      l = [0.562, 0.593, 0.55, 0.455][i];
    roll(s * q, -0.826, -0.236, (1 - clench) * q * 0.16 * s, () => {
      function link(j) {
        let h = l * (1 - j * 0.13);
        const curl = smooth(0.053 * i + 0.048 * j, 0.72 + 0.051 * j + 0.049 * i, clench);
        mount(j ? '指节 ' + (j + 1) : ['食指', '中指', '无名指', '小指'][i], O, () => {
          tilt(0, 0, 0, -(0.103 + curl * [0.676, 1.083, 1.145][j]), () => {
            pipe([-0.188, 0, 0], [0.188, 0, 0], 0.183, shadow, 0, ROUND);
            cut(0, -h * 0.5, 0, 0.404, h * 0.922, 0.448, j === 2 ? al : pearl);
            box(0, -h * 0.379, -0.218, 0.281, h * 0.242, 0.054, j === 1 ? chrome : steel);
            for (let f of LR) pipe([0.177 * f, 0, 0], [0.221 * f, 0, 0], 0.112, steel, 0, OCT);
            box(0, -h * 0.618, 0.205, 0.213, h * 0.084, 0.09, gun);
            if (j !== 2) at(0, -h, 0, 0, () => link(j + 1));
          });
        });
      }
      link(0);
    });
  }
  mount('拇指', [s * -0.754, -0.18, 0.37], () => {
    at(s * -0.754, -0.18, 0.37, 0.33 * s, () =>
      roll(0, 0, 0, -0.8 * s, () => {
        cut(0, -0.28, 0.146, 0.531, 0.81, 0.68, al);
        tilt(0, -0.59, 0.17, -1.4, () => {
          cut(0, -0.344, 0, 0.526, 0.73, 0.53, pearl);
          roll(0, -0.641, 0, 0.847 * s, () => cut(0, -0.237, 0, 0.447, 0.56, 0.483, pearl));
        });
      }),
    );
  });
}
function forearm(s, d) {
  pipe(O, [0, d, 0], 0.747, ink, 0, ROUND);
  for (let [i, r, col] of [
    [0.083, 1.012, bronze],
    [0.174, 0.998, amber],
    [0.49, 1.108, copper],
    [0.84, 0.991, amber],
    [0.943, 1, edge],
  ]) {
    drum(0, d * i, 0, r, d * (i === 0.49 ? 0.584 : 0.12), col, 0, OCT, 0.32, 0.59, 1);
  }
  around(8, (i) => {
    const j = i % 2;
    cut(0, 0.489 * d, 1.019, j ? 0.71 : 0.66, 0.659 * d, 0.256, j ? amber : 0xd56921, 0, 0.33, 0.62, 1);
    box(0.228, 0.472 * d, 1.155, 0.02, 0.465 * d, 0.021, bronze);
    if (j) slot(0, 0.684 * d, 1.154, 0.506);
    if (i === 2 || i === 6)
      for (let f of [-1, 0, 1])
        pipe([f * 0.206, 0.412 * d, 1.051], [f * 0.316, -0.06 * d, 1.956 - abs(f) * 0.23], 0.102, amber, 0, CONE);
  });
}
function arm(s, q, power, t, st) {
  const k = transformation(t);
  const pose = giantArmPose(s, t, k),
    { shoulder, elbow, wrist, l } = pose;
  bounceOrb(...shoulder, 1.266, 1.289, 1.29, amber);
  bounceOrb(...wrist, 0.955, 1.23, 0.818, al);
  frame(elbow, wrist, (d) => bounceBox(0, 0.51 * d, 0, 1.827, 0.92 * d, 1.885, amber));
  mount('躯干/' + sideName(s) + '上臂', shoulder, () => {
    for (let f of LR)
      inertialStrut(V(shoulder, [f * 0.48, 0, -0.667]), V(elbow, [f * 0.479, 0, -0.74]), 0.115, power);
    frame(shoulder, elbow, (d) => {
      drum(0, d * 0.5, 0, 0.77, d * 0.998, ink, 0, ROUND);
      for (let j = 0; j < 6; j++)
        drum(0, d * (0.241 + j * 0.113), 0, 0.921, d * 0.104, j % 2 ? copper : amber, 0, OCT);
      for (let j of LR) pipe([j * 0.665, 0, 0.52], [j * 0.665, d * 0.84, 0.52], 0.137, chrome);
    });
    mount('肩甲', shoulder, () => {
      at(...shoulder, 0, () => {
        orb(0, 0, 0, 1.34, 1.19, 1.211, bronze, 0, 0.33, 0.58, 1, BALL);
        roll(0, 0, 0, -0.243 * s, () => {
          cut(0, 0.223, 0, 2.29, 2.235, 2.49, copper);
          cut(s * 0.138, 0.37, 0.041, 2.255, 1.988, 2.62, amber);
          for (let j = 0; j < 4; j++) {
            let x = s * (-0.65 + j * 0.486);
            box(x, 1.351, 0, 0.071, 0.069, 1.929, bronze);
            pipe([x, 1.209, -0.423], [x + s * 0.43, 2.055 + 0.42 * sin(j), -0.931], 0.105, edge, 0, CONE);
          }
          slot(0.13, 0.981, 1.362, 0.723);
          cut(0.08, 0.319, 1.375, 1.62, 0.821, 0.134, 0xda6818);
          bevel(0.08, 0.35, 1.451, 1.427, 0.627, 0.072, amber);
          for (let j = 0; j < 6; j++) box(0.477 * s, 0.131 + j * 0.08, 1.49, 0.379, 0.033, 0.022, bronze);
          for (let j of LR)
            for (let k of LR)
              pipe(
                [0.08 + j * 0.713, 0.318 + k * 0.325, 1.444],
                [0.08 + j * 0.713, 0.318 + k * 0.325, 1.504],
                0.045,
                pearl,
                0,
                HEX,
              );
          at(s * 1.26, 0, 0, (PI / 2) * s, () => crossDisk(0, 0, 0, 0.85, bronze, gold, 0));
        });
      });
    });
    mount('前臂', elbow, () => {
      at(...elbow, 0, () => {
        orb(0, 0, 0, 1, 1, 1, iron);
        at(s * 0.946, 0, 0, (PI / 2) * s, () => crossDisk(0, 0, 0, 0.526, chrome, amber, 0.14));
      });
      frame(elbow, wrist, (d) => forearm(s, d));
      mount('手部', wrist, () => {
        inPalm(s, t, k, () => palm(s, pose.clench));
      });
    });
  });
}
function leg(s, q, t, st) {
  const thigh = [s * 1.173, -1.932, 0.076],
    d = s * st * sin(t * 0.684 + s);
  let knee = mix(
    [s * 1.35, -1.339, -1.853],
    [s * (2.05 + 0.123 * d), -4.713 + 0.398 * s + 0.26 * d, 1.22 + 1.032 * s + 0.53 * d],
    q,
  );
  let foot = mix(
    [s * 1.013, 1.516, -1.212],
    [s * (2.726 + 0.166 * d), -8.135 + 0.53 * s, -0.646 + 1.37 * s + 0.52 * d],
    q,
  );
  mount(sideName(s) + '大腿', thigh, () => {
    frame(thigh, knee, (h) => {
      bounceBox(0, 0.47 * h, 0, 1.754, h, 1.771, copper);
      drum(0, h * 0.49, 0, 0.936, h, ink, 0, OCT);
      drum(0, h * 0.449, 0, 1.073, h * 0.729, amber, 0, OCT, 0.28, 0.53, 1);
      around(6, (i) => {
        cut(0, h * 0.412, 1.007, 0.856, h * 0.65, 0.242, i % 2 ? 0xf7942f : 0xc5571c);
        if (i % 2 === 1) box(0, h * 0.37, 1.136, 0.083, h * 0.391, 0.044, bronze);
      });
      for (let j of [0, 1]) drum(0, h * (0.765 + j * 0.106), 0, 1.102, 0.107, j ? steel : bronze, 0, OCT);
    });
    mount('小腿', knee, () => {
      at(...knee, 0.19 * s, () => {
        orb(0, 0, 0, 1, 1.056, 1.118, ink);
        cut(0, 0, 0.832, 1.636, 1.661, 0.99, bluegray);
        at(s * 1.006, 0, 0, (PI / 2) * s, () => crossDisk(0, 0, 0, 0.674, gun, amber, 0.03));
        cut(0, 0.065, 1.294, 1.382, 1.137, 0.213, al);
        slot(0, 0.161, 1.42, 0.73);
      });
      frame(knee, foot, (h) => {
        bounceBox(0, 0.52 * h, 0, 1.951, h * 0.914, 1.937, bluegray);
        drum(0, h * 0.5, 0, 0.865, h, iron, 0, OCT);
        cut(0, h * 0.53, 0, 2.014, h * 0.845, 2.091, gun, 0, 0.4, 0.59, 1);
        for (let s of LR) {
          cut(s * 0.826, h * 0.59, 0, 0.753, h * 0.844, 2.39, bluegray, 0, 0.29, 0.58, 1);
          for (let i = 0; i < 4; i++) cut(s * 1.199, h * (0.26 + i * 0.157), 0, 0.089, 0.066, 1.607, shadow);
          pipe([s * 1.1, h * 0.644, -0.67], [s * 1.513, 0, -1.29], 0.216, al, 0, CONE);
        }
        cut(0, h * 0.596, 1.154, 0.982, h * 0.743, 0.392, al);
        box(0, h * 0.55, 1.353, 0.18, h * 0.554, 0.053, gun);
        for (let j = 0; j < 3; j++)
          box(0, h * (0.693 + j * 0.061), 1.393, 0.474, 0.096, 0.074, j === 1 ? edge : steel, j === 1 ? 0.52 : 0);
      });
      mount('足部', foot, () => {
        at(...foot, 0.194 * s, () =>
          tilt(0, 0, 0, 0.278 - s * 0.15, () => {
            hull(
              [
                [-1.229, -0.29, 0.924, 0.775],
                [-0.408, -0.272, 1.25, 0.816],
                [1.374, -0.338, 1.212, 0.716],
                [2.468, -0.66, 1.121, 0.354],
              ],
              bluegray,
            );
            bevel(0, -0.942, 0.542, 2.426, 0.394, 3.759, ink);
            for (let j = 0; j < 6; j++) bevel(0, -1.176, -0.913 + j * 0.584, 2.062, 0.177, 0.468, iron);
            for (let s of LR) cut(s * 0.58, -0.59, 2.113, 1.041, 0.812, 1.136, chrome);
            for (let j = 0; j < 4; j++) tilt(0, 0.326, j * 0.395, -0.056, () => box(0, 0, 0, 1.9, 0.192, 0.256, gun));
          }),
        );
      });
    });
  });
}
function splitRing(s, a, b, t) {
  let rad = 8.76;
  for (let f = 0; f < 6; f++) {
    const h = f / 5;
    function pos(u) {
      const theta = ((f + u) * PI) / 6,
        phi = -0.29 + 0.086 * sin(t * 0.28);
      let p = [
        s * rad * sin(theta),
        rad * cos(theta) * sin(phi) + s * 0.248 * sin(theta),
        rad * cos(theta) * cos(phi),
      ];
      let d = 11.4 + 0.69 * sin(h * PI);
      let q = spline(
        [
          [s * 1.68, 3.45, -1.286],
          [s * 4.39, 6.951 - h * 0.82, -2.243],
          [s * (7.562 - h * 0.54), 8.39 - 3.858 * h, -2.82 - h * 1.35],
          [s * (10.62 - h * 1.09), 7.84 - 7.95 * h, -3.58 - h * 2.12],
          [s * (d - 2.58 * h), 5.928 - 11.41 * h + 0.513 * sin(t * 0.513 + f), -4.958 - 2.67 * h],
        ],
        u,
      );
      let k = smooth(0.277 * h + 0.084 * u, 0.811 + 0.101 * h + 0.087 * u, b);
      let x = mix(p, q, k);
      x[0] += s * sin(k * PI) * (5.86 - f * 0.25);
      x[1] += sin(k * PI) * (3.24 - 1.32 * f) + p[0] * a * 0.11 * (1 - b);
      x[2] -= sin(k * PI) * 3.6;
      const wave =
        smooth(0.601, 1, k) *
        u *
        u *
        (0.169 * sin(1.236 * t - 2.734 * u - f * 0.47) + 0.462 * settlePulse(b, 0.719 + 0.094 * u, 39, 10));
      x[2] += wave;
      x[1] += wave * (h - 0.361);
      return x;
    }
    let prev = pos(0);
    mount('环翼 ' + (f + 1), b > 0.75 ? [s * 1.19, 2.34 + b * 0.812, -1.176] : prev, () => {
      if (b > 0.0001) {
        let mount = [s * 1.19, 2.34 + b * 0.812, -1.176];
        const P1 = mix(mount, prev, smooth(0.0, 0.15, b));
        pipe(mount, P1, 0.139, gun, 0, ROUND);
        pipe(mount, mix(mount, P1, 0.495), 0.202, al, 0, ROUND);
        pipe(mix(mount, P1, 0.466), mix(mount, P1, 0.55), 0.222, amber, 0, OCT);
        orb(...P1, 0.193, 0.193, 0.193, iron);
        if (b > 0.61) {
          const w = pos(0.249),
            v = pos(0.046);
          pipe(v, w, 0.192 * smooth(0.61, 0.962, b), copper, 0, ROUND);
          orb(...w, 0.218, 0.218, 0.218, bronze);
        }
      }
      for (let j = 1; j <= 13; j++) {
        let u = j / 13,
          next = pos(u),
          d = mix(prev, next, 0.51),
          r = 0.142 * (1 - 0.69 * b * u);
        wingDrive(prev, next, b, u, s, f, t);
        pipe(prev, next, r, bronze, 0, ROUND);
        pipe(mix(prev, next, 0.05), mix(prev, next, 0.91), r * 1.107, j % 3 ? amber : edge, 0, ROUND);
        if (j % 2 === 0) pipe(mix(prev, next, 0.891), next, r * 1.31, shadow, 0, ROUND);
        if (j === 1 || j === 7) {
          orb(...d, r * 1.713, r * 1.713, r * 1.713, al);
          puff(d, 0.344, orange, 0.98);
        }
        if (b > 0.21 && j > 11) pipe(prev, next, r * 1.19, edge, 0.22 * b, ROUND);
        if (j === 13 && b > 0.4) pipe(next, V(next, [s * 0.069, -0.482 * b, -0.24]), r * 1.34, edge, 0.143, CONE);
        prev = next;
      }
    });
  }
}
function aperture(q, t, flash) {
  const z = 4.615 - q * 2.689,
    y = q * 0.475,
    r = 1 - 0.231 * q;
  at(0, y, z, 0, () =>
    scale(r, () => {
      intakePetals(q, t, flash);
      bounceOrb(0, 0, 0.098, 1.747, 1.747, 0.682, amber, 0.419);
      tilt(0, 0, -0.304, PI / 2, () => {
        for (let [v, R, s, c] of [
          [-0.318, 1.958, 0.911, bronze],
          [0.023, 1.846, 0.454, amber],
          [0.24, 1.563, 0.373, ink],
          [0.37, 1.314, 0.235, crimson],
        ])
          drum(0, v, 0, R, s, c, 0, DISC);
        at(0, 0, 0, t * 0.342 + q * 4, () => {
          gear(1.649, 0.335, 0.229, 30, copper);
          drum(0, 0.462, 0, 1.387, 0.15, ink, 0, DISC);
          ring(1.232, 0.554, 0.089, 0.116, edge, 0.56, 48, 6);
          around(18, (i) => bolt(0, 0.481, 1.476, 0.069, pearl));
        });
        hoop(0, 0.576, 0, 1.061, orange, 0.96);
        hoop(0, 0.601, 0, 0.953, hot, 1.4, WIRE);
        around(
          12,
          (i) => {
            tilt(0, 0.545, 0.823, 0.21 + q * 0.48, () => plate(0, 0, 0, 0.374, 0.171, 0.592, crimson, 0.19));
          },
          t * -0.44,
        );
      });
      orb(
        0,
        0,
        0.543,
        0.857,
        0.857,
        0.409,
        dye(0xffed6b, 0xc00e23, q),
        0.499 - 0.29 * q + flash * 0.693,
        0.24,
        0.12,
        0,
        BALL,
      );
      for (let i of [-1, 0, 1]) {
        const a = i * 0.428;
        bar([a, -0.956, 0.91], [a, 0.956, 0.91], 0.079, edge, 0.09);
        bar([-0.985, a, 0.925], [0.985, a, 0.925], 0.069, edge, 0.09);
      }
      const e = 1.1 + flash * 2 + 0.085 * sin(t * 5);
      light(0, 0, 1.17, 3.61, orange, e * 0.811);
      puff([0, 0, 1.027], 1.56 + flash * 1.51, hot, 0.329 * e);
      puff([0, 0, 1.12], 0.237, edge, e * 0.44, 2, 9.53, PI / 2);
    }),
  );
}

function vault() {
  // A distant machine world and a shallow band of debris establish parallax.
  at(29, -10, -31, 0, () =>
    roll(0, 0, 0, 0.42, () => {
      orb(0, 0, 0, 8.25, 8.25, 8.25, 0x1b3356, 0, 0.69, 0.28, 0, sphere(64, 36));
      for (let j = -8; j <= 8; j++) {
        let y = j * 0.895,
          r = sqrt(8.24 * 8.24 - y * y);
        ring(r, y, 0.16, 0.089, 0x325271, 0, 100);
        around(
          70,
          (i) => {
            let w = (TAU * r) / 70,
              h = rnd(0.095, 0.39),
              c = pick([0x284365, 0x253854, 0x394c63, 0x172f52]);
            plate(0, y, r, w * 0.87, 0.79, h, c);
            if (i % 3 === 0) box(0, y, r + h / 2, w * 0.46, 0.048, 0.075, 0x46b6ea, rnd(0.37, 1.16));
            if (rnd() < 0.185) {
              let k = rnd(0.32, 1.05);
              plate(0, y, r + k / 2, w * 0.558, 0.45, k, c);
              box(0, y, r + k, 0.081, 0.11, 0.15, cyan, 0.96);
            }
          },
          j * 0.283,
        );
      }
      ring(8.64, 0, 0.64, 1.2, 0x192d52, 0, 96);
      ring(9.012, 0.322, 0.048, 0.119, 0x246897, 0.94, 96, 5);
      ring(9.012, -0.322, 0.048, 0.067, 0x3a77a8, 0.52, 96, 3);
    }),
  );
  for (let i = 0; i < 730; i++) {
    let x = rnd(-66, 66),
      z = rnd(-59, -12),
      y = rnd(-32, 32);
    if (abs(x) < 7 && abs(y) < 9) continue;
    let s = 0.047 + pow(rnd(), 8) * 0.92;
    roll(x, y, z, rnd(0, 5), () =>
      obj(
        ROCK,
        0,
        0,
        0,
        s,
        s * rnd(0.618, 1.33),
        s * 0.83,
        pick([0x212844, 0x58638a, 0x392f49, 0x3b4768]),
        0,
        0.7,
        0.22,
        11,
      ),
    );
  }
}
function make() {
  section('星域', vault);
  for (let i = 0; i < 20; i++) facets.push([prefab(() => planetaryTile(i, 0)), prefab(() => planetaryTile(i, 1))]);
  crown = prefab(makeCrown);
  robotHull = prefab(buildHull);
}
let activation = null;
function state(t) {
  if (tour) return smooth(4.35, 31, t) * 0.968 + 0.032 * smooth(31, 32.5, t);
  if (activation) return lerp(activation.start, activation.end, smooth(0, activation.duration, t - activation.at));
  if (shot === 1) return 0;
  if (shot === 2) return 0.51 + 0.108 * sin(t * 0.61);
  if (shot === 3 || shot === 4) return 1;
  let a = mod(t, 32);
  return phase(a, 2.5, 15.8, 24, 31.36);
}
function framePlanet(t) {
  const kinematics = transformation(t);
  emissionNebula(t);
  ionBow(t, kinematics);
  for (let i = 0; i < 2; i++) section(scene.roles[i + 1], () => scout(i, t));
  const q = state(t),
    torso = smooth(0.259, 0.813, q),
    armQ = smooth(0.245, 0.75, q),
    wing = smooth(0.096, 0.952, q),
    drift = smooth(0.638, 0.989, q),
    hipQ = smooth(0.221, 0.73, q),
    neckQ = smooth(0.454, 0.9, q),
    flash = pulse(q, 0.224, 0.052) + pulse(q, 0.859, 0.027),
    power = kinematics.power;
  section('宇宙大帝', () =>
    planetRoot(kinematics, () => {
      rayCage(kinematics, t);
      for (let s of LR)
        mount(sideName(s) + '星环', [s * 1.19, 2.34 + wing * 0.812, -1.176], () => splitRing(s, q, wing, t));
      for (let j = 0; j < 20; j++) {
        let angle = (TAU * (j + 0.5)) / 20;
        for (let l of [0, 1]) {
          let a = smooth(0.021 + 0.06 * (j % 4) + 0.07 * l, 0.752 + 0.1 * l, q),
            b = sin(PI * a);
          roll(0, 0, 0, angle, () => {
            mount('行星外壳/' + (l ? '后' : '前') + '甲 ' + (j + 1), platePivot(l, a), () => {
              sectorHinge(j, l, a, b, t);
              const z = -(l ? 0.56 : 1.2) * a + 0.09 * settlePulse(a, 0.786, 33, 14);
              tilt(0, b * (1.287 + 0.017 * j) + a * (0.26 + 0.68 * cos(angle)), z, -(l ? 0.01 : 1.06) * a, () =>
                scale(1 - (l ? 0.45 : 0.482) * a, facets[j][l]),
              );
            });
          });
        }
      }
      const inner = 1 - smooth(0.28, 0.684, q);
      if (inner > 0.001)
        mount('内核', O, () => {
          scale(inner, () => {
            orb(0, 0, 0, 4.499, 4.499, 4.499, iron, 0, 0.51, 0.46, 0, BALL);
            tilt(0, 0, 0, PI / 2, () => {
              ring(4.482, 0, 0.176, 0.3, amber, 0.14, 96);
              ring(4.513, 0.379, 0.179, 0.131, hot, 0.46, 96, 6);
            });
          });
        });
      // The intake shroud telescopes into the waist. Its two tusks fold around the helmet.
      if (torso > 0.001)
        at(0, (torso - 1) * 1.09, -0.229 * (1 - torso), 0, () =>
          mount('躯干', [0, -1.46, 0], () => scale(0.566 + 0.434 * torso, robotHull)),
        );
      let headY = lerp(1.22, 6.41, neckQ),
        headZ = lerp(1.304, 0.11, neckQ);
      at(0, headY, headZ, -0.11 * sin(t * 0.67) * drift, () =>
        tilt(0, 0, 0, 0.734 * (1 - neckQ) + 0.086 * sin(t * 0.44) * drift, () => {
          if (neckQ > 0.001) {
            mount('躯干/头部', [0, -1.27, 0], () => scale(0.61 + 0.39 * neckQ, crown));
            bounceOrb(0, 0.053, 0, 1.18, 1.36, 1.286, pearl);
          }
          if (neckQ > 0.8) {
            let f = smooth(0.8, 0.955, neckQ);
            for (let s of LR) {
              light(0.38 * s, 0.242, 1.68, 1.062, jade, 0.297 * f);
              puff([0.47 * s, 0.26, 1.537], 0.347, jade, 0.434 * f, 2, 0.45, -s * 0.286);
            }
          }
        }),
      );
      for (let s of LR) {
        let a = smooth(0.013, 0.94, q);
        at(s * (1 - a) * 1.394, lerp(-0.171, headY, a), lerp(3.428, headZ, a), -0.11 * sin(t * 0.67) * drift, () =>
          tilt(0, 0, 0, (1 - a) * 1.521 + 0.086 * sin(t * 0.44) * drift, () =>
            roll(0, 0, 0, s * (1 - a) * 0.63, () =>
              mount('躯干/头部/' + sideName(s) + '犄角', [s * 1.02, 0.31, 0.07], () => horn(s, t)),
            ),
          ),
        );
        if (armQ > 0.0001) scale(0.458 + 0.542 * smooth(0, 0.946, armQ), () => arm(s, armQ, power, t, drift));
        if (hipQ > 0.001) scale(0.794 + 0.206 * hipQ, () => leg(s, hipQ, t, drift));
        if (q > 0.1 && q < 0.94)
          for (let j = 0; j < 40; j++) {
            let a = noise1(j * 71 + 5) * TAU,
              u = mod(t * 0.68 + noise1(j + 34), 1),
              l = 3 + u * 4;
            let p = [s * (2.7 + u * (1 + sin(a) * 2.8)), l * cos(a), 2.49 + u * 3.84 * sin(a)];
            puff(
              p,
              0.104 * (1 - u),
              j % 4 ? orange : cyan,
              3.21 * sin(u * PI) * phase(q, 0.1, 0.23, 0.78, 0.936),
              1,
              1 + u * 2.45,
              a,
            );
          }
      }
      mount('吞噬口', [0, 0, 3.6 * (1 - q)], () => aperture(smooth(0.129, 0.845, q), t, flash));
    }),
  );
  for (let j = 0; j < (low ? 135 : 366); j++) {
    let a = noise1(j + 324) * TAU,
      r = 10.465 + 12.9 * noise1(j + 913),
      x = r * cos(a),
      y = r * sin(a),
      z = -11 + 20 * noise1(j + 547);
    let pos = [x + 0.525 * sin(t * 0.22 + j), y + 0.51 * sin(0.19 * t + j * 0.3), z];
    if (j % 7 === 0)
      roll(...pos, t * 0.226 + j, () => obj(ROCK, 0, 0, 0, 0.196, 0.141, 0.259, iron, 0, 0.7, 0.29, 11));
    else puff(pos, 0.023 + 0.04 * noise1(j - 227), j % 4 ? 0x91c7ff : gold, 1.45);
  }
}
function env(t) {
  return {
    dir: [-0.778, 0.571, 0.316],
    hemi: 0x8ca7da,
    under: 0x856195,
    sky: 0.645,
    sun: 0xffddba,
    key: 1.901,
    night: 1,
    beam: 0,
    haze: 0x243461,
    fog: [0.011, 26, 19, 58],
    reflectivity: 0.871,
    exposure: 0.869,
    filter: [0.123, 0.236, 2.65, 0.526],
    grade: [1.014, 0.992, 1.033, 1.067],
  };
}
function camera(i, t) {
  const q = state(t),
    k = smooth(0.16, 0.98, q);
  switch (i) {
    case 1:
      return view([0, -0.356, 0], -29, 9, 21.563, 39);
    case 2:
      return view([0, 0.361, 0.02], 52, 19, 31.16, 42);
    case 3:
      return view([0, 6.492, 0.24], 15 + 0.91 * sin(t), 2, 10.11, 37);
    case 4:
      return view([0, 0.153, 0.186], -18, -6, 35.67, 39);
    case 5:
      return view([0, 0.47 + q, 0], t * 12, 19 * sin(t * 0.457), lerp(26.76, 35.79, k), 39);
    default:
      return view(
        [0, lerp(-0.54, 0.06, k), 0.18],
        lerp(14, -14, k) + sin(0.34 * t) * 2,
        lerp(8, -6, k),
        lerp(22.94, 35.822, k),
        38.81,
      );
  }
}
function tourCam(t) {
  return sequence(t, [
    [
      0,
      '沉睡的行星',
      (u) => view([0, -0.46, 0.38], lerp(-18, 23, smooth(0, 1, u)), 10 - u * 7, 23.48 - 2.66 * u, 39),
    ],
    [5.62, '吞噬之口', (u) => view([0, 0.27, 3.332], 22 - 34 * u, 3, 11.52 + u * 0.82, 36)],
    [
      8.183,
      '引力束',
      (u) => ({ ...view([0.347, -0.041, 3.291], -65 + u * 16, -18 + u * 7, 9.972 - u * 0.623, 41), aperture: 1.744 }),
    ],
    [9.44, '星环解锁', (u) => view([0, -0.12, 0], 32 + 50 * u, 17 + 6 * sin(u * PI), 26.43 + 4.28 * u, 42)],
    [
      12.891,
      '地壳脱扣',
      (u) => ({ ...view([2.537, 1.296, 2.172], 55 - u * 16, -15 + u * 17, 8.414 + u * 0.981, 44), bank: -8 + u * 4 }),
    ],
    [14.18, '地壳分离', (u) => view([0, 0, 0.51], -47 + 32 * u, -19 + 23 * u, 29.84 + 3.19 * u, 42)],
    [
      16.975,
      '液压连杆',
      (u) => ({
        ...view([-2.891, 0.416, -1.637], -117 - u * 19, 13 - u * 15, 12.721 + u * 1.619, 42),
        bank: 4 - 5 * u,
      }),
    ],
    [18.31, '臂甲展开', (u) => view([3.29, 1.54, 0.384], 19 + 28 * u, 12 - u * 3, 15.1 + u * 3.84, 40)],
    [
      22.55,
      '巨神苏醒',
      (u) =>
        view(
          [0.01, lerp(2.61, 6.24, smooth(0, 0.98, u)), 0.432],
          -25 + 34 * u,
          -6 + 5 * u,
          lerp(18.864, 10.936, smooth(0, 1, u)),
          36,
        ),
    ],
    [
      25.645,
      '翡翠双瞳',
      (u) => ({ ...view([0.018, 6.487, 1.09], 14 - u * 23, -5 + u * 6, 6.841 + 0.493 * u, 35.14), aperture: 1.94 }),
    ],
    [
      27.697,
      '翼根传动',
      (u) => ({ ...view([1.486, 4.528, -1.813], 142 - u * 36, 8 + u * 11, 16.248 + u * 4.536, 40), bank: 8 - 7 * u }),
    ],
    [29.23, '星环化翼', (u) => view([0, 0.38, 0.03], -31 + 35 * u, 9 - 17 * u, 37.57 - 2.56 * u, 40)],
    [32.962, '俯视群星', (u) => view([0.233, 0.116, 0.06], 18 - 9 * u, -29 + u * 14, 31.735 - u * 1.351, 44)],
    [34.842, '蓄力 · 握拳', (u) => transformerLens(t, u), [0.28, 0.882]],
    [
      36.397,
      '破空',
      (u) => ({
        ...view([-1.568, 3.441, 1.976], -21 + 41 * u, -12 + u * 15, 20.31 + u * 5.623, 42),
        bank: 0.313 + 1.77 * settlePulse(t, 36.513, 17, 3.42),
      }),
    ],
    [
      39.48,
      '行星之影',
      (u) =>
        view(
          [0.068, 0.551, 0.03],
          lerp(9, -22, smooth(0, 1, u)),
          -10 + u * 8,
          lerp(33.898, 39.45, smooth(0, 1, u)),
          40,
        ),
    ],
  ]);
}
return {
  space: true,
  forms(i) {
    return i === 0
      ? [
          { name: '巨人', t: 33.484, enter: 16.4, latch: 1 },
          { name: '行星', t: 1.35, enter: 0.1, latch: 0 },
        ]
      : [];
  },
  latch: (i, t) => state(t),
  roles: ['宇宙大帝', '前哨巡航机 · 蓝', '后卫巡航机 · 金'],
  overview: (t) => view([0, 0, 0], 23, 27, lerp(24.48, 37.71, smooth(0.16, 0.969, state(t))), 40),
  flightSpeed: 10,
  track: starTrack,
  shadow: [15.1, 15.1, 46],
  center: [0, 0.45, 0],
  near: 0.123,
  minPitch: -83,
  maxDist: 87,
  make,
  frame: framePlanet,
  view: camera,
  tour: tourCam,
  env,
  reset() {
    activation = null;
  },
  select() {
    activation = null;
  },
  tap() {
    return true;
  },
  detach(t) {
    if (tour || (!activation && shot >= 1 && shot <= 4)) {
      let q = state(t);
      activation = { start: q, end: q, at: t, duration: 1 };
    }
  },
  activate(t, p, mode) {
    const a = state(t),
      end = activation && activation.start !== activation.end ? 1 - activation.end : a > 0.49 ? 0 : 1;
    activation = { start: a, end, at: t, duration: max(0.65, 8.4 * abs(a - end)) };
    if (mode === 'overview' && (free || shot !== 0)) {
      startTransition(0.934);
      free = null;
      shot = 0;
    }
    return end ? '启动变形序列' : '收拢星环';
  },
};
