// Robots and holidaymakers of the Axiom.
const cerise = 0xdb1f37,
  linen = 0xf3efe8,
  ocean = 0x1689f5,
  deepBlue = 0x234b89,
  deckTint = 0x7e98bc,
  sole = 0x111f34,
  melon = 0xf3987c,
  apricot = 0xf3b393,
  fringe = 0x8b4521,
  coffee = 0x562d21,
  elm = 0x462629;
const seatFabric = 0x3e6188,
  policeBlue = 0x1656bf;
function cleaner(t, rollDist, work, alarm) {
  const it = sin(t * 17.86),
    scan = alarm * sin(14.227 * t);
  mount('滚轮', [0, 0.153, 0], () =>
    tilt(0, 0.153, 0, rollDist, () => {
      ovoid(0, 0, 0, 0.312, 0.306, 0.306, sole, 0, 0.346, 0.532, 1, BALL);
      for (let s of LR)
        roll(0, 0, 0, (-s * PI) / 2, () => {
          drum(0, 0.146, 0, 0.062, 0.027, steel);
          drum(0, 0.165, 0, 0.041, 0.015, ink);
          for (let k = -1; k <= 1; k++) box(0.047 * k, 0.175, 0, 0.022, 0.013, 0.03, chrome);
        });
    }),
  );
  const pivot = [0, 0.204, 0];
  mount('清扫机身', pivot, () =>
    tilt(...pivot, 0.183 * work + 0.025 * cos(t * 6), () => {
      bevel(0, 0.188, 0, 0.42, 0.386, 0.401, enamel, 0.018, 0.263, 0.184);
      cut(0, 0.038, 0, 0.382, 0.124, 0.358, pearl, 0, 0.328, 0.38);
      bevel(0, 0.211, -0.202, 0.33, 0.244, 0.046, pearl);
      for (let j = -2; j <= 2; j++) box(0, 0.221 + j * 0.033, -0.227, 0.211, 0.017, 0.016, iron);
      at(0, 0.106, -0.231, PI, () => type('M-O', 0, 0, 0, 0.047, ink, 0));
      for (let s of LR) {
        const p = [s * 0.219, 0.328, 0.011];
        mount(sideName(s) + '上臂', p, () =>
          tilt(...p, -0.991 + 0.438 * work, () => {
            bevel(0, -0.142, 0, 0.122, 0.324, 0.156, pearl);
            pipe([s * -0.079, 0, 0], [s * 0.079, 0, 0], 0.073, iron, 0, ROUND);
            pipe([s * 0.078, 0, 0], [s * 0.091, 0, 0], 0.051, chrome);
            bevel(0, -0.272, 0, 0.084, 0.164, 0.104, steel);
            bevel(0, -0.349, 0, 0.08, 0.111, 0.126, enamel);
          }),
        );
      }
      let b = [0.0, 0.328 - 0.349 * cos(-0.991 + 0.438 * work), 0.011 - 0.349 * sin(-0.991 + 0.438 * work)];
      mount('清洁刷', b, () =>
        tilt(...b, -t * (5 + work * 14), () => {
          pipe([-0.213, 0, 0], [0.213, 0, 0], 0.104, ink, 0, ROUND);
          for (let j = -5; j <= 5; j++)
            pipe([j * 0.036 - 0.012, 0, 0], [j * 0.036 + 0.012, 0, 0], 0.11, 0x283649, 0, OCT);
          for (let i = 0; i < 10; i++)
            tilt(0, 0, 0, (i * TAU) / 10, () => box(0, 0.112, 0, 0.348, 0.017, 0.018, iron));
        }),
      );
      const head = [0, 0.407, 0];
      pipe([0, 0.357, 0], [0, 0.464, 0], 0.084, iron);
      mount('头部', head, () =>
        at(...head, 0.219 * sin(t * 3.195) + 0.223 * scan, () =>
          tilt(0, 0, 0, -0.121 + 0.122 * work + 0.046 * alarm * it, () => {
            cut(0, 0.157, 0, 0.514, 0.342, 0.424, enamel, 0.026, 0.312, 0.231);
            bevel(0, 0.146, 0.188, 0.416, 0.188, 0.079, steel);
            bevel(0, 0.149, 0.225, 0.402, 0.161, 0.045, 0x0e121c, 0, 0.151, 0.261);
            for (let s of LR) {
              roll(s * 0.09, 0.163, 0.249, s * work * 0.093, () =>
                cut(0, 0, 0.003, 0.144, 0.048 - 0.029 * work, 0.014, 0xffe849, 0.913),
              );
              box(s * 0.091, 0.098, 0.249, 0.07, 0.009, 0.009, deepBlue, 0.17);
            }
            drum(0, 0.334, 0, 0.09, 0.035, steel);
            drum(0, 0.355, 0, 0.074, 0.047, 0xaa1333, 0.081 + alarm * 0.591);
            ovoid(0, 0.379, 0, 0.143, 0.086, 0.143, 0xff1536, 0.143 + alarm * (0.84 + 0.513 * it), 0.281, 0.318);
            if (alarm > 0.01) puff([0, 0.397, 0.022], 0.153, red, alarm * (0.31 + 0.24 * it), 0);
            for (let s of LR)
              roll(0.24 * s, 0.167, -0.003, (-s * PI) / 2, () => {
                drum(0, 0.021, 0, 0.093, 0.023, pearl);
                drum(0, 0.041, 0, 0.057, 0.018, steel);
                drum(0, 0.052, 0, 0.026, 0.011, ink);
              });
          }),
        ),
      );
    }),
  );
}
function autopilot(t, alarm) {
  const pulse = 0.5 + 0.5 * sin(t * 3.691);
  // Six handles rotate around a stationary, gimballed optical core.
  for (let s of LR) {
    const p = [s * 0.159, 0.711, -0.114];
    mount(sideName(s) + '上臂', p, () => {
      pipe(p, [s * 0.118, 1.156, -0.27], 0.041, chrome);
      pipe(mix(p, [s * 0.118, 1.156, -0.27], 0.492), [s * 0.118, 1.196, -0.27], 0.053, ink);
      pipe([s * 0.14, 1.11, -0.27], [s * 0.14, 1.598, -0.27], 0.059, enamel);
    });
  }
  bevel(0, 0.778, -0.175, 0.548, 0.113, 0.218, ink);
  pipe([0, 0.732, -0.123], [0, 0, -0.153], 0.108, steel, 0, ROUND);
  mount('舵轮', O, () =>
    roll(0, 0, 0, 0.82 * sin(t * 0.941) + 0.279 * alarm, () => {
      bezel(0, 0, 0, 0.515, enamel, 0.021, HOOP);
      bezel(0, 0, 0.021, 0.541, steel, 0.052, HOOP);
      bezel(0, 0, 0.026, 0.494, 0x1f344e, 0.025, HOOP);
      spoke(6, (i) => {
        pipe([0, 0.154, 0], [0, 0.58, 0], 0.055, ink, 0, ROUND);
        drum(0, 0.365, 0, 0.038, 0.232, chrome);
        drum(0, 0.561, 0, 0.062, 0.081, silver);
        drum(0, 0.681, 0, 0.053, 0.203, ink);
        drum(0, 0.791, 0, 0.064, 0.033, steel);
        drum(0, 0.826, 0, 0.043, 0.046, monitor);
        ovoid(0, 0.846, 0, 0.09, 0.072, 0.09, ink);
        cut(0, 0.52, 0, 0.194, 0.099, 0.131, i % 2 ? enamel : pearl);
        box(0, 0.521, 0.07, 0.11, 0.017, 0.014, i % 2 ? cyan : signal, 0.831);
      });
    }),
  );
  mount('头部', O, () =>
    at(0, 0, 0, 0.23 * sin(t * 2.135), () =>
      tilt(0, 0, 0, 0.115 * sin(t * 2.45), () => {
        ovoid(0, 0, -0.036, 0.763, 0.743, 0.562, pearl, 0, 0.243, 0.391, 1, BALL);
        puck(0, 0, 0.124, 0.309, 0.165, enamel);
        puck(0, 0, 0.202, 0.267, 0.142, 0x152237);
        bezel(0, 0, 0.251, 0.274, steel);
        bezel(0, 0, 0.276, 0.195, ink);
        for (let i = 0; i < 6; i++)
          bezel(0, 0, 0.268 + i * 0.006, 0.225 - i * 0.021, i % 2 ? 0x240a0c : 0x76222a, 0.155, WIRE);
        ovoid(0, 0, 0.281, 0.324, 0.319, 0.152, 0xbc0919, 0.611 + 0.25 * alarm, 0.179, 0.341, 0, BALL);
        ovoid(0, 0, 0.35, 0.172, 0.172, 0.055, 0xff3219, 1.15 + 0.664 * pulse, 0.164, 0.27);
        puck(0, 0, 0.378, 0.034, 0.01, 0xff9c67, 2.1);
        puff([0, 0, 0.384], 0.355, red, 0.16 + 0.113 * pulse, 0);
      }),
    ),
  );
}
const robe = spindle(
    [
      [0.371, 0.004, 0.004],
      [0.41, 0.383, 0.326],
      [0.553, 0.508, 0.47],
      [0.797, 0.51, 0.489],
      [1.008, 0.456, 0.391],
      [1.09, 0.399, 0.357],
      [1.154, 0.327, 0.281],
      [1.178, 0.196, 0.151],
      [1.18, 0.002, 0.002],
    ],
    32,
    23,
  ),
  chin = spindle(
    [
      [-0.221, 0.002, 0.002, 0.053],
      [-0.177, 0.184, 0.161, 0.029],
      [-0.092, 0.233, 0.207, 0.021],
      [0.023, 0.224, 0.228, 0],
      [0.127, 0.201, 0.208, 0],
      [0.221, 0.143, 0.133, 0],
      [0.243, 0.003, 0.003, 0],
    ],
    34,
    24,
  ),
  plasticHair = spindle(
    [
      [0.031, 0.218, 0.206],
      [0.097, 0.224, 0.222],
      [0.15, 0.221, 0.212],
      [0.231, 0.196, 0.182],
      [0.264, 0.11, 0.097],
      [0.283, 0.003, 0.003],
    ],
    28,
    16,
  );
function drink(c, detail = true) {
  obj(TAPER, 0, 0.029, 0, 0.166, 0.246, 0.166, c, 0.081, 0.318, 0.219);
  drum(0, 0.156, 0, 0.072, 0.04, pearl);
  pipe([0, 0.151, 0], [0.016, 0.261, 0], 0.009, ivory);
  pipe([0.016, 0.261, 0], [0.052, 0.273, 0.017], 0.009, ivory);
  if (detail) bnl(0, 0.031, 0.084, 0.041, 0.123);
}
function seat(c, luxury, detail) {
  const r = luxury ? 0x212a45 : seatFabric;
  cut(0, 0.224, 0.079, 1.388, 0.358, 1.553, pearl, 0.025, 0.235, 0.189);
  cut(0, 0.084, 0.051, 1.216, 0.123, 1.363, r);
  cut(0, 0.05, 0.062, 1.097, 0.083, 1.279, cyan, 0.711);
  cut(0, 0.352, 0.045, 1.194, 0.242, 1.432, r);
  for (let i = -2; i <= 2; i++) bevel(i * 0.216, 0.446, 0.168, 0.196, 0.101, 1.265, 0x254462);
  tilt(0, 0.927, -0.489, -0.212, () => {
    cut(0, 0, 0, 1.106, 1.301, 0.241, enamel);
    cut(0, 0.015, 0.09, 0.964, 1.215, 0.257, r);
    bevel(0, 0.387, -0.129, 0.728, 0.276, 0.143, deepBlue);
    if (detail) at(0, 0.385, -0.214, PI, () => type('BNL', 0, 0, 0, 0.112, pearl, 0.28));
    for (let j = -2; j < 3; j++) box(0, -0.137 + j * 0.091, -0.135, 0.661, 0.044, 0.035, r);
  });
  for (let s of LR) {
    cut(s * 0.63, 0.515, 0.094, 0.186, 0.348, 0.911, pearl);
    cut(s * 0.63, 0.707, 0.118, 0.214, 0.073, 0.857, r);
    box(s * 0.731, 0.522, 0.122, 0.018, 0.036, 0.732, c, 0.367);
    bevel(s * 0.446, 0.208, 0.851, 0.306, 0.042, 0.021, cyan, 0.673);
    if (detail) {
      bevel(s * 0.652, 1.286, -0.472, 0.252, 0.344, 0.253, silver);
      for (let i = 0; i < 5; i++) box(s * 0.662, 1.193 + 0.048 * i, -0.326, 0.171, 0.023, 0.047, iron);
    }
  }
}

const organic = (p, w, h, d, c, e = 0, detail = true) =>
  ovoid(...p, w, h, d, c, e, 0.605, 0.034, 3, detail ? BALL : ORB);
function hair(who, hair, detail) {
  solid(plasticHair, hair, 0, 0.693, 0.134);
  organic([0, 0.069, -0.127], 0.436, 0.375, 0.241, hair, 0, detail);
  for (let s of LR) organic([s * 0.202, 0.064, -0.006], 0.057, 0.136, 0.203, hair, 0, detail);
  if (who === 1) {
    // Sculpted wave and a row of small curls behind Mary's ears.
    roll(0.032, 0.207, 0.137, -0.383, () => organic(O, 0.284, 0.141, 0.214, hair, 0, detail));
    for (let j = 0; j < 7; j++) {
      const a = (j - 3) * 0.445;
      organic([0.185 * sin(a), 0.137 + 0.042 * sin(a), -0.158 * cos(a)], 0.167, 0.197, 0.166, hair, 0, false);
    }
    if (detail)
      for (let i = -2; i <= 2; i++)
        roll(0.026 + 0.034 * i, 0.257 - 0.01 * i, 0.203, -0.43, () =>
          organic(O, 0.039, 0.071, 0.057, 0xaa5328, 0, false),
        );
  } else if (who === 2) {
    tilt(0, 0.238, 0, 0.151, () => {
      drum(0, -0.051, 0, 0.229, 0.057, 0x15233a, 0, DISC);
      ovoid(0, 0.042, -0.022, 0.526, 0.167, 0.513, enamel, 0.073, 0.486, 0.022, 0, BALL);
      ovoid(0, -0.068, 0.127, 0.44, 0.034, 0.333, ink, 0, 0.273, 0.35);
      drum(0, -0.016, 0, 0.235, 0.03, 0xc48624, 0, DISC);
      puck(0, 0.028, 0.235, 0.058, 0.029, 0xdaa453);
      puck(0, 0.028, 0.255, 0.03, 0.018, sun, 0.31);
    });
  } else {
    tilt(0.014, 0.209, 0.139, -0.476, () => organic(O, 0.281, 0.162, 0.163, hair, 0, false));
  }
}
function faceHuman(t, who, skinTone, hairColor, detail, brow) {
  const blink = 1 - 0.969 * max(...[0, 2.497, 4.412].map((x) => pulse(mod(t + 0.182, 6.791), 0.368 + x, 0.076)));
  solid(chin, skinTone, 0.02, 0.63, 0.022);
  for (let s of LR) {
    organic([0.223 * s, -0.026, 0], 0.082, 0.119, 0.067, skinTone, 0, false);
    organic([0.231 * s, -0.027, 0.024], 0.04, 0.071, 0.024, dye(skinTone, cerise, 0.26), 0, false);
    // Clear lids follow the direction of attention rather than the seat.
    const h = (who ? 0.067 : 0.061) * blink,
      x = 0.067 * s;
    ovoid(x, 0.012, 0.224, 0.081, h, 0.031, white, 0.105, 0.433, 0.049);
    if (detail && who === 1)
      roll(x, 0.014 + h * 0.438, 0.231, 0.092 * s, () =>
        organic([s * 0.009, 0, 0], 0.068, 0.012, 0.015, coffee, 0, false),
      );
    ovoid(x + 0.006 * cos(t * 2.315), 0.015, 0.237, 0.034, h * 0.717, 0.019, 0x385166, 0.02, 0.178, 0.14);
    ovoid(x + 0.006 * cos(t * 2.315), 0.016, 0.247, 0.022, h * 0.522, 0.008, ink, 0.013, 0.159, 0.23);
    if (detail) ovoid(x - 0.007, 0.023, 0.252, 0.009, h * 0.186, 0.007, white, 0.757);
    roll(x, 0.065 + brow * 0.019, 0.221, s * (brow * 0.39 - 0.092), () =>
      organic(O, 0.086, 0.02, 0.018, hairColor, 0, false),
    );
    if (detail) {
      organic([0.125 * s, -0.052, 0.199], 0.096, 0.043, 0.014, dye(skinTone, melon, 0.39), 0, false);
      if (who === 1) ovoid(0.239 * s, -0.081, 0.025, 0.034, 0.037, 0.031, 0x98f5ff, 0.352);
    }
  }
  organic([0, -0.022, 0.229], 0.072, 0.067, 0.07, skinTone, 0, detail);
  const talking = who === 2 ? 0.43 + 0.4 * sin(t * 10) : 0.172 + 0.083 * sin(t * 4);
  organic([0, -0.086, 0.223], 0.085, 0.019 + 0.057 * talking, 0.017, who === 1 ? 0xbb4956 : 0x733435, 0, false);
  if (who === 1)
    for (let s of LR)
      roll(0.036 * s, -0.083, 0.226, 0.483 * s, () => organic(O, 0.046, 0.012, 0.009, 0xad4350, 0, false));
  if (who !== 2) organic([0, -0.081, 0.232], 0.065, 0.009, 0.011, 0xffe9d7, 0.189, false);
  else {
    organic([0, -0.081, 0.236], 0.062, 0.012, 0.013, ivory, 0.156, false);
    organic([0, -0.137, 0.188], 0.252, 0.075, 0.072, skinTone, 0, detail);
  }
  hair(who, hairColor, detail);
}
function rider(t, who, skinTone, hairColor, uniform, detail, wave, lookSide, notice = 0) {
  const captain = who === 2,
    body = captain ? linen : uniform;
  seat(uniform, captain, detail);
  const centre = [0, 0.51, 0],
    lean = -0.212 + 0.034 * sin(t * 1.73) + wave * (captain ? 0.274 : 0.08);
  mount('上身', centre, () =>
    tilt(...centre, lean, () =>
      at(0, -0.51, 0, 0, () => {
        if (detail) solid(robe, body, 0.026, 0.673, 0.066);
        else organic([0, 0.774, 0.029], 1.023, 0.835, 0.921, body, 0.019, false);
        // The seam and lapels sit on the curved tunic.
        for (let s of LR) {
          tilt(0.072 * s, 1.064, 0.361, -0.482, () =>
            roll(0, 0, 0, -s * 0.632, () => cut(0, 0, 0, 0.091, 0.243, 0.051, ivory, 0.052, 0.69, 0.028, 3)),
          );
          if (captain) {
            roll(0.378 * s, 1.092, 0.091, -0.456 * s, () => {
              bevel(0, 0, 0, 0.204, 0.053, 0.237, ink);
              for (let j = -1; j <= 1; j++) box(j * 0.052, 0.027, 0, 0.031, 0.012, 0.243, gold, 0.074);
            });
          }
          if (detail && captain)
            for (let j = 0; j < 3; j++)
              puck(0.127 * s, 0.788 + j * 0.092, 0.47 - j * 0.031, 0.022, 0.018, brass, 0.159);
        }
        tilt(0, 0.92, 0.444, -0.521, () =>
          bevel(0, 0, 0, captain ? 0.048 : 0.095, 0.32, 0.032, captain ? signal : ivory, 0.052, 0.58, 0.06, 3),
        );
        if (detail) at(0.241, 1.043, 0.331, 0.54, () => tilt(0, 0, 0, -0.443, () => bnl(0, 0, 0.012, 0.053, 0.151)));
        organic([0, 1.152, 0], 0.326, 0.172, 0.29, skinTone, 0, false);
        const head = [0, 1.351 + 0.018 * sin(t * 2.54) + 0.044 * notice, 0.017 + 0.047 * wave + 0.086 * notice];
        mount('头部', head, () =>
          at(...head, lookSide, () =>
            tilt(0, 0, 0, 0.094 + 0.104 * sin(t * 2.145) + 0.08 * wave, () =>
              faceHuman(t, who, skinTone, hairColor, detail, max(wave, notice)),
            ),
          ),
        );
        for (let s of LR) {
          const start = [0.412 * s, 1.008, 0.06],
            gesture = s === 1 && !captain ? notice : 0;
          const elbow = [
            s * (0.561 + 0.085 * wave + 0.039 * gesture),
            0.784 + 0.093 * wave + 0.055 * gesture,
            0.271 + 0.066 * wave + 0.11 * gesture,
          ];
          let wrist = mix(
            [s * 0.568, 0.797, 0.45],
            captain ? [0.454 * s, 0.951, 0.777] : s === 1 ? [0.593, 0.953, 0.381] : [-0.224, 1.121, 0.482],
            wave,
          );
          wrist = mix(wrist, [0.531, 1.169, 0.597], gesture);
          const stretch = captain && s === -1 ? notice : 0;
          wrist[0] -= 0.147 * stretch;
          wrist[1] += 0.164 * stretch;
          const use = who !== 2 && s === -1;
          mount(sideName(s) + '上臂', start, () => {
            frame(start, elbow, (l) => {
              ovoid(0, l * 0.54, 0, 0.198, l + 0.245, 0.231, skinTone, 0, 0.55, 0.043);
              ovoid(0, l * 0.18, 0, 0.243, l + 0.038, 0.279, body, 0.033, 0.682, 0.023, 3);
              drum(0, l * 0.633, 0, 0.12, 0.039, captain ? pearl : uniform, 0, ROUND, 0.69, 0.061);
            });
            mount(sideName(s) + '前臂', elbow, () => {
              frame(elbow, wrist, (l) => ovoid(0, l * 0.5, 0, 0.191, l + 0.184, 0.21, skinTone, 0, 0.609, 0.05));
              mount(sideName(s) + '手', wrist, () =>
                at(...wrist, 0, () => {
                  const turn = -gesture * 1.328 - 0.347 * stretch;
                  tilt(0, 0, 0, turn, () =>
                    roll(0, 0, 0, 0.131 * gesture * sin(t * 13.4), () => {
                      organic(O, 0.184, 0.144, 0.198, skinTone, 0, false);
                      if (detail) {
                        for (let j = 0; j < 4; j++) {
                          const x = -0.058 + 0.039 * j,
                            len = 0.109 - (j === 0 ? 0.018 : j === 3 ? 0.011 : 0);
                          const finger = use ? 0.997 : 0.723 * (1 - gesture) * (1 - (j === 2 ? stretch : 0));
                          at(s * x, 0.013, 0.063, s * x * 1.981 * gesture, () =>
                            tilt(0, 0, 0, finger, () => {
                              organic([0, 0, len * 0.35], 0.047, 0.059, len, skinTone, 0, false);
                              tilt(0, 0, len * 0.649, 0.711 * finger, () =>
                                organic([0, 0, 0.019], 0.043, 0.046, 0.071, skinTone, 0, false),
                              );
                            }),
                          );
                        }
                        at(-s * 0.062, -0.003, 0.003, -s * (0.419 + 0.412 * gesture), () =>
                          organic([0, 0.021, 0.035], 0.065, 0.066, 0.118, skinTone, 0, false),
                        );
                      }
                    }),
                  );
                  if (use) tilt(-s * 0.107, 0.063, 0.086, 0.186 - 0.987 * wave, () => drink(cerise, detail));
                }),
              );
            });
          });
        }
      }),
    ),
  );
  for (let s of LR) {
    const a = [0.236 * s, 0.621, 0.303],
      q = [0.227 * s, 0.552 + 0.022 * sin(t * 3.45 + s), 0.833];
    mount(sideName(s) + '大腿', a, () => {
      organic([0.237 * s, 0.602, 0.548], 0.414, 0.389, 0.618, captain ? deepBlue : uniform, 0.016, detail);
      organic(q, 0.304, 0.291, 0.312, captain ? deepBlue : uniform, 0, detail);
      mount(sideName(s) + '脚', q, () =>
        tilt(...q, -0.342 + 0.114 * sin(t * 2.672 + s), () => {
          organic([0, -0.116, 0.066], 0.229, 0.346, 0.218, skinTone, 0, detail);
          organic([0, -0.246, 0.121], 0.216, 0.171, 0.313, captain ? ink : skinTone, 0, detail);
          if (detail && captain) {
            organic([0, -0.292, 0.124], 0.229, 0.108, 0.347, 0x151a2c, 0, false);
            for (let j = 0; j < 3; j++)
              box(0, -0.164 - j * 0.012, 0.147 + j * 0.028, 0.141 - 0.012 * j, 0.014, 0.014, freighter);
          }
          if (detail && !captain)
            for (let j = -2; j <= 2; j++) {
              const f = 0.054 - 0.004 * j * s;
              organic([j * 0.041, -0.218, 0.256 - 0.012 * j * s], f, f * 1.12, f * 1.44, skinTone, 0, false);
            }
        }),
      );
    });
  }
  bounceOrb(0, 0.925, 0.02, 0.581, 0.748, 0.51, body);
}
function passengerScreen(c, detail, turn = 0, fold = 0) {
  // Projector geometry stays outside the pilot's sight line.
  const hinge = [0.748, 0.692, 0.504];
  if (detail) pipe([0.687, 0.613, 0.374], hinge, 0.029, chrome);
  const draw = () =>
    at(...hinge, -0.38 - turn, () =>
      tilt(0, 0, 0, fold * 1.396, () =>
        at(0, 0.391, 0.036, 0, () => {
          if (detail) bevel(0, -0.319, -0.036, 0.062, 0.171, 0.069, chrome);
          bevel(0, 0, 0, 0.741, 0.496, 0.044, deckTint, 0.289, 0.159, 0.336);
          for (let side of LR)
            at(0, 0, 0.0, side > 0 ? 0 : PI, () => {
              bevel(0, 0, 0.028, 0.691, 0.451, 0.017, c, 0.503, 0.179, 0.113);
              box(0, -0.135, 0.042, 0.522, 0.022, 0.011, cyan, 0.92);
              if (detail) {
                type('BNL', 0, 0.067, 0.062, 0.158, white, 0.83);
                for (let j = 0; j < 7; j++)
                  box(-0.215 + j * 0.074, -0.071, 0.049, 0.041, 0.019, 0.01, j % 4 ? pearl : cyan, 0.912);
              } else puck(0, 0.042, 0.039, 0.117, 0.015, 0xffffff, 0.371, 0.313, 0.41, OCT);
            });
          splat([0, 0, 0.081], [0.274, 0.194, 0.042], c, 0.074, 0.87);
        }),
      ),
    );
  if (detail) mount('随行屏', hinge, draw);
  else draw();
}
