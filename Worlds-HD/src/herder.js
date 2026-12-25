// The shepherd's free arm, planted crook and foot placement use two-link IK.
const coat = 0x1b6560,
  coatDark = 0x174345,
  vest = 0xcc7131,
  jeans = 0x3e3941,
  boot = 0x563321,
  cheek = 0xcb794e,
  skin = 0xe79764,
  nose = 0xcb694d,
  beard = 0x7b5a48,
  scarf = 0xcb311c,
  edging = 0xfab64b;
const hat = lathe(
  [
    [-0.103, 0],
    [-0.116, 0.196],
    [-0.031, 0.253],
    [0.036, 0.268],
    [0.189, 0.22],
    [0.211, 0.161],
    [0.185, 0.142],
    [0.182, 0],
  ],
  32,
);
const brim = lathe(
  [
    [-0.079, 0],
    [-0.086, 0.28],
    [-0.142, 0.453],
    [-0.132, 0.471],
    [-0.109, 0.473],
    [-0.069, 0.328],
    [-0.047, 0.184],
  ],
  40,
);
const jacket = lathe(
  [
    [-0.5, 0],
    [-0.47, 0.36],
    [-0.454, 0.528],
    [-0.28, 0.484],
    [-0.094, 0.44],
    [0.11, 0.454],
    [0.323, 0.498],
    [0.441, 0.464],
    [0.5, 0.313],
    [0.51, 0],
  ],
  16,
);
const trousers = lathe(
  [
    [-0.5, 0.317],
    [-0.4, 0.371],
    [0.02, 0.463],
    [0.361, 0.484],
    [0.423, 0.439],
    [0.5, 0.394],
  ],
  12,
);
function faceOfKeeper(t, q) {
  const a = herder,
    blink = 1 - 0.968 * pulse(mod(t + 0.97, 5.392), 3.342, 0.068);
  soft(0, -0.025, -0.019, 0.248, 0.274, 0.237, skin, BALL, 3);
  soft(0, -0.116, 0.021, 0.208, 0.189, 0.184, cheek);
  soft(0, 0.023, -0.102, 0.259, 0.244, 0.189, tint(beard, 0.75), ORB, 10);
  soft(0, 0.058, -0.119, 0.269, 0.214, 0.182, beard, ORB, 10);
  for (let s of LR) {
    soft(s * 0.235, -0.029, 0.004, 0.062, 0.091, 0.058, skin);
    soft(s * 0.245, -0.027, 0.047, 0.033, 0.056, 0.018, cheek);
    soft(0.205 * s, 0.058, 0.031, 0.052, 0.157, 0.112, tint(beard, 0.91), LOBE, 10);
    soft(0.182 * s, -0.141, 0.077, 0.072, 0.098, 0.089, tint(beard, 1.082), LOBE, 10);
    soft(0.13 * s, -0.064, 0.158, 0.092, 0.057, 0.049, dye(skin, nose, 0.53));
    at(s * 0.097, -0.011, 0.198, 0.416 * s, () => {
      soft(0, 0, 0, 0.032, 0.049 * blink, 0.018, 0x301c19);
      if (blink > 0.239) orb(-0.008, 0.016, 0.019, 0.0078, 0.0095, 0.006, linen, 0.2, 0.18, 0.03, 0, LOBE);
      roll(0, 0.072 + 0.023 * q, 0, -s * (0.157 + 0.137 * q), () => soft(0, 0, 0, 0.076, 0.024, 0.025, 0x69402d));
    });
    // Small sun creases at the outside of each eye.
    at(s * 0.159, -0.015, 0.154, s * 0.686, () => {
      for (let j of [-1, 1])
        roll(0, j * 0.009, 0, s * j * 0.24, () => soft(0, 0, 0.014, 0.018, 0.0025, 0.005, cheek, LOBE));
    });
  }
  soft(0, -0.065, 0.221, 0.062, 0.056, 0.065, dye(nose, skin, 0.324));
  soft(0, -0.181, 0.066, 0.222, 0.168, 0.185, beard, ORB, 10);
  for (let j = -4; j <= 4; j++) {
    let k = j / 4;
    soft(
      0.17 * k,
      -0.214 + 0.061 * abs(k),
      0.151 - 0.042 * k * k,
      0.069,
      0.12 - 0.023 * abs(k),
      0.096,
      tint(beard, 1.038 + 0.093 * sin(j * 1.835)),
      LOBE,
      10,
    );
  }
  soft(0, -0.168, 0.224, 0.087 - 0.04 * q, 0.035 + 0.01 * q, 0.034, 0x492020);
  soft(0, -0.184, 0.242, 0.043 - 0.022 * q, 0.013, 0.019, 0x9c4d41);
  for (let s of LR)
    roll(0.076 * s, -0.119, 0.221, -s * 0.264, () => {
      soft(0, 0, 0, 0.097, 0.046, 0.049, 0x997361, ORB, 10);
      soft(0.068 * s, -0.016, 0.001, 0.046, 0.044, 0.034, 0x906652, LOBE, 10);
    });
  tilt(0, 0.202, -0.056, -0.152, () =>
    roll(0, 0, 0, 0.081 + 0.022 * sin(t * 2.36), () => {
      obj(brim, 0, 0, 0, 1, 1, 0.951, 0xba7940, 0, 0.878, 0.018, 3);
      obj(hat, 0, 0, 0, 1, 1, 0.938, 0xbd7a38, 0, 0.886, 0.021, 3);
      drum(0, 0.012, 0, 0.267, 0.068, 0x663722, 0, DISC, 0.866, 0.017, 3);
      hoop(0, 0.053, 0, 0.264, edging, 0, WIRE);
      hoop(0, -0.12, 0, 0.46, 0xc88850, 0, WIRE);
      around(28, () => slab(0, 0.015, 0.265, 0.027, 0.011, 0.009, 0xc28954, BOX, 3));
      roll(-0.188, 0.037, 0.155, 0.459, () => {
        twig([0, 0, 0], [0, 0.257, 0], 0.007, linen, HEX);
        soft(0, 0.176, 0, 0.062, 0.136, 0.016, 0x317b70, ORB, 3);
        for (let j = 0; j < 4; j++)
          for (let s of LR)
            twig(
              [0, 0.079 + j * 0.044, 0.017],
              [s * (0.049 - 0.005 * j), 0.127 + j * 0.041, 0.017],
              0.006,
              chaff,
              HEX,
            );
      });
    }),
  );
}
function clothTail(t) {
  const p = (u, v) => [
    0.082 + u * (0.816 + 0.079 * sin(3.12 * t - 0.94 * u)),
    1.55 + 0.082 * v * (1 - 0.26 * u) - 0.349 * u + 0.192 * u * sin(u * 7.51 - t * 3.271) + 0.013 * sin(v * 4.5),
    -0.163 - u * 0.471 + 0.085 * u * sin(7.41 * u - t * 2.57) + v * 0.036,
  ];
  for (let i = 0; i < 28; i++)
    for (let j = 0; j < 3; j++) {
      let a = i / 28,
        b = a + 1 / 28,
        v = j / 1.5 - 1,
        d = (j + 1) / 1.5 - 1;
      panel(p(a, v), p(a, d), p(b, d), p(b, v), i === 24 || i === 26 ? edging : scarf, 0, 0.821, 0.016, 3);
    }
  for (let j = -4; j <= 4; j++)
    twig(p(1, 0.25 * j), p(1.063 + 0.011 * sin(t * 5 + j), 0.25 * j), 0.009, j % 3 ? scarf : chaff, HEX);
}
function bootLeg(leg, s) {
  const { top: a, hinge: mid, joint: b, foot } = leg;
  mount(sideName(s) + '大腿', a, () => {
    for (let [j, k] of [
      [a, mid],
      [mid, b],
    ])
      mount(j === a ? '裤管' : '小腿', j, () => {
        frame(j, k, (d) => {
          obj(trousers, 0, d * 0.487, 0, 0.206, d * 1.153, 0.214, jeans, 0, 0.792, 0.03, 3);
        });
      });
    mount('小腿', mid, () => {
      soft(...mid, 0.098, 0.109, 0.111, jeans);
      frame(b, mid, (d) => {
        drum(0, d * 0.397, 0, 0.099, d * 0.818, boot, 0, ROUND, 0.685, 0.045, 3);
        drum(0, d * 0.71, 0, 0.109, 0.071, 0x845031, 0, DISC, 0.656, 0.062);
        drum(0, d * 0.315, 0, 0.106, 0.051, bark, 0, DISC, 0.668, 0.034);
        slab(0.101 * s, d * 0.326, 0.034, 0.012, 0.045, 0.067, gold);
      });
      mount('靴', b, () => {
        basis(b, foot.x, foot.y, foot.z, () =>
          at(0, 0, 0, s * 0.102, () => {
            soft(0, -0.025, 0.048, 0.102, 0.094, 0.165, boot);
            soft(0, -0.031, 0.149, 0.108, 0.079, 0.127, 0x70422a);
            slab(0, -0.098, 0.079, 0.218, 0.046, 0.363, umber, CUT, 3);
            for (let i = 0; i < 3; i++)
              slab(0, 0.039 + i * 0.018, 0.129 - 0.027 * i, 0.13, 0.016, 0.021, honey, CUT, 3);
          }),
        );
      });
    });
  });
}
function sleeve(start, hand, pole, s, whistle) {
  const elbow = ik(start, hand, 0.326, 0.328, pole);
  mount(sideName(s) + '上臂', start, () => {
    ball(elbow, 0.115, coat, ORB);
    for (let [p, q, r, color] of [
      [start, elbow, 0.133, coat],
      [elbow, hand, 0.109, coat],
    ]) {
      mount(p === elbow ? '前臂' : '袖子', p, () => {
        frame(p, q, (d) => {
          obj(TAPER, 0, 0.476 * d, 0, r * 2, d * 0.993, r * 2, color, 0, 0.841, 0.018, 3);
          soft(0, 0.151 * d, 0, r * 0.965, r * 0.842, r * 0.981, color, ORB);
          for (let j = 0; j < 2; j++)
            drum(
              0,
              d * (0.681 + 0.161 * j),
              0,
              r * (0.854 - 0.054 * j),
              0.036,
              j ? coatDark : 0x317875,
              0,
              ROUND,
              0.814,
              0.018,
              3,
            );
          if (p === elbow) {
            drum(0, d * 0.85, 0, 0.104, 0.084, 0xe4bc82, 0, DISC, 0.827, 0.031, 3);
            drum(0, d * 0.815, 0, 0.107, 0.017, scarf, 0, ROUND, 0.857, 0.027, 3);
          }
        });
      });
    }
    mount('前臂/手', hand, () => {
      at(...hand, -s * 0.225, () => {
        soft(0.004 * s, 0, 0, 0.081, 0.088, 0.075, skin);
        for (let j = 0; j < 4; j++)
          soft(0.021 * s, 0.045 - j * 0.031, 0.053, 0.056, 0.018, 0.03, tint(skin, 1 - j * 0.061));
        soft(-0.046 * s, 0.017, 0.042, 0.039, 0.054, 0.031, nose);
        if (whistle > 0.7) soft(0.011, 0.026, 0.067, 0.071, 0.023, 0.015, cheek);
      });
    });
  });
}
function crookAt(p, b, t) {
  // The hand and the crook are solved from the same grip point, including on sloping ground.
  const top = V(p, mul(norm(sub(p, b)), 0.988));
  frame(b, top, (h) => {
    const r = 0.036;
    drum(0, h / 2, 0, r, h, 0x844d28, 0, ROUND, 0.687, 0.021, 2);
    const hand = h - 0.988;
    for (let j = -4; j <= 4; j++)
      drum(0, hand + j * 0.036, 0, 0.043, 0.034, j % 3 ? bark : reed, 0, ROUND, 0.687, 0.072, 3);
    for (let u of [0.072, hand - 0.209, hand + 0.209, h - 0.151]) drum(0, u, 0, 0.046, 0.046, gold, 0, ROUND);
    sweep(
      [
        [0, h - 0.052, 0],
        [0, h + 0.087, 0],
        [0.081, h + 0.177, 0],
        [0.207, h + 0.183, 0.014],
        [0.283, h + 0.112, 0.015],
        [0.278, h + 0.045, 0.019],
      ],
      (u) => 0.038 + 0.007 * cos(u * 6.421),
      honey,
      0,
      12,
      4,
      0.61,
      0.066,
    );
    ball([0.278, h + 0.045, 0.019], 0.044, bark);
    // A small brass ring and a pair of cords tied just below the hook.
    for (let j = 0; j < 3; j++) drum(0, h - 0.081 - j * 0.021, 0, 0.045, 0.02, rust, 0, ROUND);
    for (let s of LR) {
      let c = [s * 0.062 + 0.086 + 0.033 * sin(t * 4 + s), h - 0.273 + 0.031 * s, 0.063 + 0.043 * cos(t * 4 + s)];
      twig([0, h - 0.077, 0], c, 0.008, scarf, HEX);
      at(...c, 0, () => bell(0.55));
    }
  });
}
function shepherd(t) {
  let a = herder,
    g = a.support.phase * TAU,
    h = t - whistle,
    q = phase(h, -0.1, 0.24, 0.777, 1.28),
    point = phase(h, 0.93, 1.46, 2.73, 3.653);
  at(...place(a), a.yaw, () =>
    scale(keeperScale, () => {
      let bob = keeperBob(a, t);
      for (let s of LR) bootLeg(bootsAt(s, bob), s);
      const base = unpoint(a.crook.p);
      const grip = gripAt(a, base, g, t);
      bounceOrb(0, 1.165 + bob, 0, 0.354, 0.536, 0.324, coat);
      bounceOrb(0, 1.832 + bob, 0, 0.271, 0.313, 0.231, skin);
      mount('上身/左上臂/前臂/手/牧杖', grip, () => {
        crookAt(grip, base, t);
      });
      at(a.sway.x, bob, 0, 0, () => {
        mount('上身', [0, 0.932, 0], () => {
          obj(jacket, 0, 1.101, 0, 0.562, 0.87, 0.457, coat, 0, 0.855, 0.018, 3);
          obj(jacket, 0, 1.327, 0.017, 0.588, 0.433, 0.484, vest, 0, 0.84, 0.016, 3);
          soft(0, 1.286, 0.22, 0.146, 0.201, 0.049, coatDark);
          for (let s of LR) {
            const p = [s * 0.167, 1.466, 0.218],
              r = [s * 0.105, 1.131, 0.235];
            twig(p, r, 0.018, straw, ROUND);
            for (let j = 0; j < 6; j++) ball(mix(p, r, 0.092 + 0.14 * j), 0.022, linen, LOBE);
            soft(s * 0.269, 1.401, 0.011, 0.122, 0.136, 0.164, coat);
            roll(s * 0.166, 0.951, 0.19, -s * 0.169, () => {
              slab(0, 0, 0.009, 0.139, 0.145, 0.063, 0x2e7161, BEVEL, 3);
              slab(0, 0.045, 0.043, 0.14, 0.024, 0.029, coatDark, BOX, 3);
            });
          }
          for (let j = 0; j < 3; j++) soft(0, 1.175 + 0.099 * j, 0.269, 0.029, 0.026, 0.011, gold);
          obj(DISC, 0, 1.055, 0, 0.557, 0.112, 0.484, boot, 0, 0.77, 0.07, 3);
          slab(0, 1.051, 0.244, 0.173, 0.121, 0.042, gold, BEVEL);
          slab(0, 1.051, 0.271, 0.105, 0.066, 0.044, bark, CUT);
          // Cross-body strap and leather satchel.
          sweep(
            [
              [0.213, 1.481, -0.198],
              [0.19, 1.544, 0.004],
              [0.201, 1.449, 0.221],
              [0.014, 1.298, 0.282],
              [-0.149, 1.157, 0.229],
              [-0.314, 0.983, 0.135],
            ],
            0.038,
            umber,
            0,
            8,
            3,
            0.566,
            0.084,
          );
          mount('皮包', [-0.31, 1, -0.01], () => {
            at(-0.321, 0.943, -0.009, -0.951, () => {
              slab(0, 0, 0, 0.358, 0.291, 0.193, 0x8e4a23, CUT, 3);
              slab(0, 0.069, 0.06, 0.367, 0.164, 0.156, honey, CUT, 3);
              for (let j of LR) {
                slab(j * 0.11, 0.046, 0.142, 0.043, 0.205, 0.035, bark, BOX, 3);
                ball([j * 0.11, -0.023, 0.168], 0.021, gold, LOBE);
              }
            });
          });
          drum(0, 1.545, 0, 0.142, 0.251, cheek, 0, ROUND, 0.795, 0.02, 3);
          for (let i = 0; i < 3; i++)
            tilt(0, 1.462 + i * 0.045, 0.034, 0.104 + i * 0.039, () =>
              roll(0, 0, 0, (i - 1) * 0.147, () => {
                obj(
                  TIRE,
                  0,
                  0,
                  0,
                  0.252 - i * 0.011,
                  0.269,
                  0.226 - i * 0.012,
                  tint(scarf, 0.888 + i * 0.078),
                  0,
                  0.893,
                  0.025,
                  3,
                );
              }),
            );
          soft(0.216, 1.493, -0.069, 0.101, 0.089, 0.102, scarf);
          mount('围巾', [0.216, 1.493, -0.069], () => {
            clothTail(t);
          });
          mount('头部', [0, 1.577, 0.024], () => {
            at(0, 1.807, 0.024, a.head * 0.54 * (1 - q) + 0.041 * sin(1.94 * t), () =>
              tilt(0, 0, 0, 0.076 + 0.061 * sin(t * 1.47) + 0.117 * q, () => faceOfKeeper(t, q)),
            );
          });
          let left = mix(
            [-0.39 + 0.056 * cos(g), 0.973 + 0.054 * sin(t * 2.31), 0.253 + 0.102 * sin(g)],
            [-0.026, 1.638, 0.314],
            q,
          );
          left = mix(left, [-0.686, 1.452, 0.441], point);
          sleeve([-0.26, 1.402, 0], left, [-1, -0.817, 0.4], -1, q);
          sleeve([0.263, 1.399, 0], sub(grip, [a.sway.x, bob, 0]), [1, -0.681, -0.276], 1, 0);
        });
      });
    }),
  );
}
