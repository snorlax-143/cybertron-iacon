// Mechanical chronology. All poses are reversible functions of the same
// latch; the arm, contact lights, the shot and its trail sample the same rig.
function transformation(t) {
  const q = state(t),
    torso = smooth(0.259, 0.813, q),
    drift = smooth(0.638, 0.989, q);
  const clock = tour ? t - 34.72 : mod(t + 1.114, 9) - 1.114;
  const power = drift * phase(clock, 0.924, 1.876, 2.658, 4.569);
  const pull = drift * phase(clock, -0.349, 0.804, 1.065, 1.729);
  const kick = drift * settlePulse(clock, 1.825, 14.26, 3.75);
  const rootYaw =
    (-0.4 + 0.078 * t) * (1 - smooth(0, 0.33, q)) + 0.104 * sin(0.47 * t) * torso + 0.148 * pull - 0.116 * power;
  const rootRoll = (0.209 * sin(t * 0.42) - 0.32) * (1 - torso) - 0.061 * drift + 0.106 * power - 0.076 * pull;
  const wobble = 0.14 * sin(t * 0.42) + 0.104 * pull - 0.137 * power + 0.054 * kick;
  const tiltY = 0.059 * power - 0.061 * pull;
  return { q, torso, drift, clock, power, pull, kick, wobble, rootYaw, rootRoll, tiltY };
}
function planetRoot(k, fn) {
  return at(0, k.wobble, 0.256 * k.power - 0.303 * k.pull, k.rootYaw, () =>
    roll(0, 0, 0, k.rootRoll, () => tilt(0, 0, 0, k.tiltY, fn)),
  );
}
function giantArmPose(s, t, k) {
  const { q, drift: st, power, pull, kick } = k;
  const open = smooth(0.234 + (s > 0 ? 0.023 : 0), 0.737 + (s > 0 ? 0.024 : 0), q);
  const f = power * (s < 0 ? 1 : 0.114);
  const load = pull * (s < 0 ? 1 : -0.39);
  const angle = sin(t * 0.916 + s);
  const shoulder = mix(
    [s * 1.86, 1.36, -0.48],
    [s * (3.642 + 0.122 * load), 3.66 + 0.274 * load + 0.093 * angle, 0.44 * f - 0.44 * load],
    open,
  );
  const folded = [s * 1.15, 0.137, -1.788],
    hold = [
      s * (5.457 + 2.657 * (1 - st) + 0.403 * angle),
      -1.433 + 4.691 * (1 - st) + 0.439 * s + 0.218 * angle,
      2.066 + 1.412 * (1 - st),
    ];
  const ready = mix(hold, [s * 5.741, 3.014, 1.286], load);
  const impact = [s * (2.21 - 0.21 * kick), 3.291 - 0.144 * kick, 6.479 + 0.125 * kick];
  const wrist0 = mix(folded, mix(ready, impact, f), open);
  const u = lerp(2.31, 3.06, open),
    v = lerp(1.997, 3.484, open);
  const wrist = limitReach(shoulder, wrist0, u + v - 0.037, 0.248);
  // Reconstruct an elbow with a fixed pole. Shoulder travel telescopes the
  // links during deployment; they are rigid again by the time of the strike.
  let pole = [s * (1.1 + 0.32 * load), -0.44 - 0.55 * f, -0.933 + 0.78 * f];
  const elbow = ik(shoulder, wrist, u, v, pole);
  const clench = clamp(0.192 + 0.359 * st + 0.176 * sin(t * 1.317 + s) + 0.744 * power + 0.168 * pull);
  return { shoulder, elbow, wrist, l: f + load * 0.289, open, clench, u, v };
}
function inPalm(s, t, k, fn) {
  const a = giantArmPose(s, t, k);
  return at(...a.wrist, PI * (0.719 + 0.26 * a.l) * s, () =>
    tilt(0, 0, 0, lerp(0.19, 1.389, a.l) + 0.216 * k.drift, () => at(0, -0.71, 0, 0, fn)),
  );
}
function planetHand(t, s = -1) {
  const k = transformation(t);
  return planetRoot(k, () => inPalm(s, t, k, () => pt(0, -0.705, -0.229)));
}
function rayCage(k, t) {
  const r = 1 - smooth(0.1, 0.72, k.q);
  if (r > 0.03) bounceOrb(0, 0, 0, 4.559 * r, 4.559 * r, 4.559 * r, bronze);
  if (k.torso > 0.14) {
    bounceBox(0, 1, 0, 3.41 * k.torso, 6.281 * k.torso, 2.937 * k.torso, gun);
    for (let s of LR)
      bounceOrb(s * 1.62 * k.torso, 2.57 * k.torso, 0, 1.44 * k.torso, 2.01 * k.torso, 1.61 * k.torso, al);
  }
}
// Fine plating on the curved shell. Local tangents follow each sector when it
// folds back; there is an independently skinned interior beneath every panel.
function internalTile(i, side) {
  for (let j = 0; j < 5; j++) {
    const a = (side ? 1.697 : 0.439) + j * (side ? 0.293 : 0.251),
      w = sin(a);
    const h = i * 13 + side * 240 + j;
    tilt(0, 0, 0, -a, () => {
      const r = 4.69 + 0.032 * (i % 2) + (j === 2 ? 0.094 : 0);
      const c = side ? bluegray : j % 2 ? copper : amber;
      for (let s of LR) {
        const x = 0.516 * s * w;
        const y = 0.22 + (noise1(h * 17 + s) - 0.5) * 0.14;
        if (w > 0.426) {
          cut(x, 0.034, r - 0.008, 0.054, 0.58, 0.064, gun);
          cut(x, y, r + 0.029, 0.079, 0.14, 0.047, i % 3 === 1 ? bronze : chrome);
          cut(x, y - 0.174, r + 0.021, 0.028, 0.137, 0.063, i % 4 ? amber : cyan, i % 4 ? 0.14 : 0.556);
        }
        if (j % 2 === 0) box(s * w * 0.165, -0.374, r, 0.194 * w, 0.031, 0.071, tint(c, 0.53));
      }
      if (w > 0.38) {
        bevel(0, 0, 4.437, 0.971 * w, 0.72, 0.127, gun, 0, 0.374, 0.663, 1);
        if (j === 2 || i % 4 === 0) {
          bevel(0, 0, 4.375, 0.71 * w, 0.512, 0.092, 0x263747);
          for (let k = -1; k <= 1; k++)
            box(k * 0.208 * w, 0, 4.304, 0.072 * w, 0.41, 0.08, k ? steel : orange, k ? 0 : 0.32);
        }
        if (h % 2 === 0) {
          const x = (noise1(h + 10) - 0.5) * w * 0.47;
          box(x, 0.28, r + 0.018, 0.196 * w, 0.18, 0.073, 0x664128);
          for (let l = 0; l < 4; l++)
            box(x, 0.218 + l * 0.04, r + 0.062, 0.147 * w, 0.019, 0.027, l === 1 ? edge : al, l === 1 ? 0.73 : 0);
        }
      }
    });
  }
}
function inertialStrut(a, b, r, hotness = 0) {
  if (dist(a, b) < 0.04) return;
  frame(a, b, (d) => {
    drum(0, d * 0.49, 0, r, d * 0.96, chrome, 0, ROUND, 0.165, 0.82);
    drum(0, d * 0.282, 0, r * 1.54, d * 0.567, bluegray, 0, OCT);
    for (let i = 0; i < 4; i++)
      drum(0, d * (0.139 + i * 0.141), 0, r * 1.674, d * 0.034, i === 3 ? orange : ink, i === 3 ? hotness : 0, OCT);
    drum(0, d * 0.903, 0, r * 1.192, d * 0.087, bronze, 0, OCT);
    for (let y of [0, d]) pipe([-r * 1.71, y, 0], [r * 1.71, y, 0], r * 1.245, gun, 0, OCT);
  });
}
function platePivot(l, a) {
  return [0, 3.68 - 2.079 * a, l ? -0.76 : -0.029];
}
function sectorHinge(j, l, a, b, t) {
  if (a < 0.002) return;
  const hinge = platePivot(l, a);
  const end = [0, (4.433 + b * (1.287 + 0.017 * j)) * (1 - 0.419 * a), -0.48 - (l ? 0.18 : 1.398) * a];
  if (j % 2 === l) {
    for (let s of LR) inertialStrut(V(hinge, [0.217 * s, 0, 0.16]), V(end, [0.137 * s, 0, 0]), 0.063, 0.66 * b);
    bar(V(hinge, [-0.286, 0, 0]), V(hinge, [0.292, 0, 0]), 0.227, copper);
    const v = pulse(a, 0.33, 0.08) + 0.79 * pulse(a, 0.83, 0.07);
    if (v > 0.007) {
      const c = l ? 0x6feaff : 0xffcb5e;
      puff(end, 0.251, c, 0.619 * v, 2);
      for (let k = 0; k < 7; k++) {
        const n = j * 103 + k * 13 + l * 997;
        const f = mod(t * 0.97 + noise1(n), 1);
        const p = V(end, mul([noise1(n + 17) - 0.52, 0.625 + noise1(n + 3), noise1(n + 5) - 0.45], 1.372 * f));
        splat(
          p,
          [0.06 + 0.086 * f, 0.09 + 0.156 * f, 0.053 + 0.083 * f],
          c,
          0.36 * v * (1 - f),
          0.778,
          [0.27, 1, 0.538],
        );
      }
    }
  }
}
function observatoryHull() {
  for (let s of LR) {
    // Paired engine recesses, gold safety rails, an articulated scapular drive
    // and a pair of feed lines visible from the back.
    at(1.651 * s, 2.58, 0, 0.073 * s, () =>
      roll(0, 0, 0, -0.212 * s, () => {
        for (let j of [-1, 1]) {
          let y = j * 1.047;
          tilt(s * -0.103, y, 1.567, -j * 0.397, () => {
            obj(BALL, 0, 0, 0, 0.52, 0.399, 0.138, iron, 0, 0.295, 0.704, 1);
            obj(ORB, 0, 0, 0.091, 0.463, 0.328, 0.107, 0x62748d, 0, 0.277, 0.679, 1);
            for (let l = -1; l <= 1; l++) box(0.291 * s, l * 0.081, 0.185, 0.126, 0.027, 0.031, al);
            box(-0.106 * s, 0.128, 0.201, 0.242, 0.028, 0.028, gun);
          });
        }
        for (let j = 0; j < 6; j++) {
          const a = j * 0.281 - 0.671;
          const x = 1.463 * sin(a),
            z = 0.141 + 1.718 * cos(a);
          at(x, 0.632, z - 0.078, a, () => cut(0, 0, 0, 0.308, 0.043, 0.115, j === 2 ? edge : 0x58657a));
        }
        for (let i = 0; i < 3; i++)
          box(0.37 * s, 0.164 + 0.148 * i, 1.778, 0.28, 0.052, 0.054, i === 1 ? amber : gun);
      }),
    );
    at(1.543 * s, 2.62, -1.38, PI, () => {
      bevel(0, 0, 0, 1.062, 2.152, 1.09, gun);
      tilt(0, 0, 0.591, PI / 2, () => {
        drum(0, 0, 0, 0.699, 0.312, bronze, 0, ROUND);
        gear(0.61, 0.205, 0.171, 18, amber);
        drum(0, 0.317, 0, 0.458, 0.184, coal2, 0, ROUND);
        hoop(0, 0.421, 0, 0.384, 0xff903b, 0.676);
        around(9, () => box(0, 0.431, 0.186, 0.06, 0.07, 0.36, al));
      });
      for (let j of LR) {
        const x = 0.432 * j;
        inertialStrut([x, -0.386, 0.412], [x + 0.387 * j, 1.627, 0.088], 0.131, 0.645);
      }
    });
    for (let l = 0; l < 3; l++) {
      const x = s * (0.478 + 0.166 * l);
      sweep(
        [
          [x, -1.7, -1.292],
          [x * 1.48, 0.51, -1.92],
          [x * 2.617, 2.017, -1.839],
          [x * 3.527, 3.674, -1.061],
        ],
        0.066,
        l === 2 ? copper : steel,
      );
    }
  }
}
function maskPlating() {
  for (let s of LR) {
    bar([s * 0.891, 0.597, 1.376], [s * 0.395, 1.088, 1.431], 0.058, bronze, 0, 0.096, CUT);
    for (let j = 0; j < 4; j++) cut(s * (0.964 + 0.031 * j), 0.719 + j * 0.072, 1.298, 0.111, 0.023, 0.038, steel);
    bar([0.367 * s, -0.733, 1.351], [0.085 * s, -1.357, 1.448], 0.097, al, 0, 0.092, CUT);
    bar([0.148 * s, -0.137, 1.498], [0.295 * s, -0.251, 1.454], 0.027, steel);
    bevel(s * 0.629, -0.027, 1.392, 0.079, 0.218, 0.063, chrome);
    at(1.284 * s, 0.368, 0, (s * PI) / 2, () => {
      for (let j = 0; j < 10; j++)
        roll(0, 0, 0, (TAU * j) / 10, () => bevel(0, 0.577, 0.098, 0.172, 0.107, 0.162, j % 2 ? steel : bronze));
    });
  }
}
function intakePetals(q, t, flash) {
  const open = 1 - q;
  const spin = t * 0.481 + 3.4 * q;
  const heat = pulse(q, 0.158, 0.136);
  const color = dye(0xffdd57, 0xff6638, q);
  // A dozen overlapping curved iris teeth with a fluorescent lip.
  for (let j = 0; j < 18; j++) {
    const yaw = (TAU * j) / 18 + spin,
      f = sin(t * 1.682 + j * 0.71) * 0.056;
    roll(0, 0, 0.985, yaw, () => {
      const radius = 1.166 - 0.139 * open + 0.021 * f;
      at(0, radius, 0, 0, () =>
        tilt(0, 0, 0, 0.42 * open + 0.146 * heat + f * 0.62, () => {
          relief(
            [
              [-0.15, 0.138],
              [0.128, 0.187],
              [0.209, 0.012],
              [0.087, -0.187],
              [-0.154, -0.19],
            ],
            0,
            0.163,
            j % 2 ? copper : bronze,
            0,
            0.291,
            0.71,
            0.09,
          );
          bevel(0, -0.098, 0.098, 0.198, 0.038, 0.093, j % 3 ? edge : hot, 0.537 + heat);
          crossDisk(0, 0.054, 0.079, 0.068, chrome, iron, 0);
        }),
      );
      if (j % 3 === 1) bar([0, 1.202, 0.041], [0, 1.506, -0.652], 0.029, al);
    });
  }
  if (open > 0.004) {
    for (let i = 0; i < 72; i++) {
      const a = TAU * noise1(i * 71 + 314),
        f = mod(t * 0.656 + noise1(i * 293), 1);
      const r = 0.156 + (1 - f) * (1.35 + 0.79 * noise1(i * 59));
      const theta = a + 2.374 * f;
      const p = [r * cos(theta), r * sin(theta), 1.044 + 2.46 * (1 - f) ** 2];
      const v = norm([-sin(theta) - cos(theta), cos(theta) - sin(theta), -1.316 * (1 - f)]);
      const w = 0.008 + 0.021 * noise1(i * 73);
      splat(p, [w, 0.073 + f * 0.112, w], i % 5 ? color : pearl, open * (0.183 + 0.45 * heat) * sin(f * PI), 1.57, v);
    }
    splat([0, 0, 1.108], [0.566, 0.566, 0.203], color, 0.67 * open, 0.669 + 0.662 * flash, Y);
    const flare = phase(t, 6.48, 7.36, 8.63, 9.827) * open;
    if (flare > 0.001) {
      for (let j = 0; j < 20; j++) {
        const a = (TAU * j) / 20;
        wisp(
          [0.59 * cos(a), 0.59 * sin(a), 1.092],
          [0.709 * cos(a), 0.709 * sin(a), 7.652],
          0.116,
          0x8ccaff,
          0.089 * flare,
          0.986,
        );
      }
      wavefront([0, 0, 1.596 + mod(t * 0.91, 1) * 2.34], Z, 0.93, 0.082, 0x74e1ff, 0.317 * flare, 0.964, 48);
    }
  }
}

// A volumetric emission nebula, broken into filamentary 3D knots.
// The nearer arcs occlude the outer star field and move in parallax.
function emissionNebula(t) {
  for (let i = 0; i < (low ? 319 : 831); i++) {
    const u = i * 171 + 4375,
      a = noise1(u + 2),
      x = (a - 0.5) * 146,
      branch = i % 4;
    const line = sin(a * 6.17 + branch * 1.665) * 9.265 + (branch - 1.86) * 11.147;
    const offset = noise1(u + 7) - 0.5,
      d = 27 + 37 * noise1(u + 4);
    const p = [x + 0.372 * sin(t * 0.081 + i), line + offset * 13.465, -d];
    const width = 0.51 + 2.82 * noise1(u + 19) ** 2;
    const v = [1, 0.32 + 0.58 * cos(a * 5.176 + i * 1.619), 0.62 * sin(i * 1.275)];
    const count = noise1(u + 8) ** 2;
    const c = branch === 1 ? dye(0x663361, 0xf4715a, count) : dye(0x391760, 0x3583c1, count);
    splat(
      p,
      [width, width * (1.7 + 1.7 * noise1(u + 35)), width * 0.784],
      c,
      (0.075 + 0.186 * count) * (0.29 + 0.71 * abs(offset)),
      0.202,
      v,
      Z,
      0.53,
    );
    if (i % 8 === 1) splat(V(p, [0, 1, 3]), [width * 0.536, width * 1.89, width * 0.68], 0x140f31, 0.582, 0.008, v);
  }
  const globe = [29, -10, -31];
  // Atmosphere wraps the distant mechanical globe; only the limb survives depth testing.
  for (let j = 0; j < 236; j++) {
    const a = TAU * noise1(j * 617),
      b = 2 * noise1(j * 227) - 1,
      r = sqrt(1 - b * b);
    const n = [r * cos(a), b, r * sin(a)];
    splat(V(globe, mul(n, 8.681)), [1.341, 0.381, 1.562], 0x3373ae, 0.088, 0.317, n);
  }
  for (let j = 0; j < 24; j++) {
    const b = noise1(731 * j + 47);
    let p = [(j % 2 ? -1 : 1) * (14 + 14 * b), 14 * sin(1.349 * j) + 0.394 * t, 13 - 30 * noise1(j * 11 + 37)];
    const w = 0.022 + 0.047 * b ** 2;
    const hue = j % 3 ? 0xbfe5ff : 0xffbe84;
    splat(p, [w, w, w], hue, 0.84, 3.2);
    splat(p, [w * 0.381, w * 7.3, w * 0.381], hue, 0.393, 2.678, X);
    splat(p, [w * 0.282, w * 4.17, w * 0.28], hue, 0.348, 1.77, Y);
  }
}
function ionBow(t, k) {
  if (k.drift < 0.52) return;
  const c = planetHand(t);
  const charge = k.pull * 0.761 + 1.27 * k.power;
  if (charge > 0.012) {
    light(...V(c, [0.055, 0.422, 0.791]), 6.32, 0x8bd8ff, charge * 1.962);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.495 + t * 0.53;
      wavefront(
        V(c, [0.07, 0.14, 0.22]),
        norm([cos(a) * 0.619, sin(a) * 0.649, 1.41]),
        (1.344 + 0.284 * i) * (0.88 + 0.12 * sin(a)),
        0.053,
        i === 0 ? 0xffb351 : 0x7bdfff,
        0.236 * charge,
        0.976,
        59,
        0.723,
      );
    }
  }
  const dt = k.clock - 1.812;
  if (dt > -0.56 && dt < 1.974) {
    const lead = planetHand(t - dt);
    const u = clamp(dt / 1.776);
    const shock = mul([0.243, -0.147, 4.476], u);
    const power = (1 - u) ** 2 * smooth(-0.024, 0.178, dt);
    if (power > 0.006) {
      fractureFront(V(lead, shock), u, 1.136 + 9 * sqrt(u), 0.106 + 0.132 * u, power * 1.342, 8);
      fractureFront(V(lead, shock), u + 0.131, 1.003 + 8.4 * sqrt(u), 0.063 + 0.082 * u, 0.626 * power, 827);
      eject(lead, [0.268, -0.11, 1], dt, 1.738, 138, 21274, 0xffd88a, 0x3b387b, 0.477, 1.147);
    }
    for (let s of LR)
      wake(
        (p) => V(planetHand(p), [s * 0.742, 0.179, 0]),
        t,
        0.367,
        19,
        0.106,
        0xff983b,
        0.65 * charge,
        1.437,
        0.037,
      );
  }
}
function wingDrive(p0, p1, k, u, s, f, t) {
  if (k < 0.038) return;
  const d = sub(p1, p0),
    l = len(d);
  if (l < 0.012) return;
  const n = norm(d);
  const hot = phase(k, 0.134, 0.582, 0.937, 1);
  const w = mix(p0, p1, 0.879);
  const edgeCol = f % 3 === 1 ? 0xffb54a : 0x71dfff;
  if (u < 0.451 || u > 0.83) {
    frame(p0, p1, (h) => {
      const r = 0.129 - 0.066 * u;
      for (let side of LR) {
        pipe([side * r * 0.95, 0, 0.061], [side * r * 0.959, h, 0.059], r * 0.26, bronze, 0, HEX);
        box(side * r * 0.97, 0.506 * h, 0.097, r * 0.364, 0.828 * h, 0.038, edgeCol, 0.21 + 1.41 * hot);
      }
      drum(0, h * 0.893, 0, r * 1.373, 0.066, gun, 0, OCT);
    });
  }
  if (hot > 0.005) splat(w, [0.099, 0.276, 0.099], edgeCol, 0.431 * hot, 2.17, n);
  if (u > 0.993) {
    const a = V(w, mul(n, 0.538));
    puff(a, 0.112, edgeCol, 0.503 * k, 2);
    for (let j = 0; j < 6; j++) {
      const r = mod(t * 0.762 + noise1(317 * j + f), 1);
      const p = V(a, mul([s * 1.16, -0.981 * (f + 1), -0.88], r));
      splat(p, [0.022, 0.087, 0.023], edgeCol, k * (1 - r) * 0.498, 1.811, n);
    }
  }
}
function transformerLens(t, u) {
  const p = planetHand(t),
    k = transformation(t);
  const aim = mix([-0.833, 3.188, 1.4], p, 0.61 + 0.316 * k.power);
  const c = view(aim, -41 + u * 21, -23 + u * 14, 15.852 - 2.13 * u, 43.3);
  c.focus = dist(c.eye, p);
  c.bank = -4 + 5 * u + 0.891 * k.kick;
  c.aperture = 2.28;
  return c;
}

// Non-circular, interrupted shock front. A finite duration for each
// filament keeps the gaps stable during a seek or a temporal sub-sample.
function fractureFront(origin, t, r, width, power, seed0) {
  const n = 119;
  const point = (j, oct) => {
    const a = (TAU * j) / n;
    const rr =
      r * (1 + 0.043 * sin(4 * a + 3 * t) + 0.012 * sin(a * 13 + 2 * t) + 0.0047 * cos(47 * a - 2 * t)) +
      width * (noise1(seed0 + j * 13) - 0.5) * oct;
    return V(origin, [cos(a) * rr, sin(a) * rr * 0.928, 0.109 * rr * sin(a * 2 + 0.77 * t) + width * oct]);
  };
  for (let j = 0; j < n; j++) {
    const a = (TAU * j) / n,
      strength = 0.369 + 0.34 * cos(a * 4.7 - 0.692 * t) + 0.256 * sin(8 * a + 1.34 * t);
    const mag = power * clamp(strength);
    if (mag < 0.008) continue;
    const from = point(j, 0),
      to = point(j + 1, 0);
    const hue = dye(0x729aff, 0xf4ccff, 0.5 + 0.5 * sin(a * 3));
    wisp(from, to, width * (0.783 + 0.817 * noise1(j)), hue, 0.55 * mag, 1.58);
    if (j % 8 !== 0) {
      wisp(point(j, 2), point(j + 1, 2), width * 0.231, 0xa8eeff, 1.073 * mag, 2.9);
      if (j % 3 === 1) wisp(point(j, -2), point(j + 1, -2), width * 0.427, 0xd677ff, 0.652 * mag, 1.77);
    }
    if (j % 7 === 0) {
      let tip = point(j, 2),
        direction = norm(sub(tip, origin));
      for (let k = 0; k < 6; k++) {
        const v = noise1(seed0 + j * 91 + k),
          tangent = [-sin(a), cos(a), 0.296],
          length = r * (0.03 + 0.05 * v);
        const q = V(tip, V(mul(direction, length), mul(tangent, (v - 0.416) * r * 0.107)));
        wisp(tip, q, 0.028 - 0.0036 * k, hue, mag, 2.461);
        tip = q;
      }
    }
  }
}

// Two survey craft orbit outside the farthest sweep of the ring. Their angled
// bearings share a single analytic curve with the chase camera and exhaust.
function scoutPoint(i, t) {
  const a = (i ? -0.315 : 0.392) * t + (i ? -1.343 : 0.724),
    r = 14.142 + 1.482 * i + 0.516 * cos(a * 2);
  return [r * sin(a), 2.173 * sin(2 * a + 0.418) + (i ? -3.284 : 3.7), r * cos(a)];
}
function scoutRig(i, t, fn) {
  const p = scoutPoint(i, t),
    v = norm(sub(scoutPoint(i, t + 0.015), scoutPoint(i, t - 0.015)));
  return look(p, V(p, v), () => roll(0, 0, 0, 0.407 - 0.714 * i + 0.213 * sin(t * 1.04 + i), fn));
}
function scout(i, t) {
  const lit = i ? 0xffad47 : 0x50cfff,
    paint = i ? amber : bluegray;
  scoutRig(i, t, () => {
    hull(
      [
        [-0.527, -0.015, 0.144, 0.142],
        [-0.276, 0.01, 0.306, 0.196],
        [0.128, 0.012, 0.328, 0.215],
        [0.346, -0.022, 0.172, 0.119],
        [0.51, -0.01, 0.1, 0.063],
      ],
      shadow,
      0,
      0.264,
      0.789,
    );
    for (let s of LR) {
      hull(
        [
          [-0.42, 0.052, 0.086, 0.11, 0.37, s * 0.167],
          [-0.22, 0.061, 0.117, 0.175, 0.32, s * 0.209],
          [0.181, 0.02, 0.112, 0.168, 0.3, s * 0.219],
          [0.478, -0.016, 0.043, 0.103, 0.38, s * 0.134],
        ],
        paint,
        0,
        0.33,
        0.734,
        1,
      );
      bar([s * 0.308, 0.07, 0.204], [s * 0.217, 0.031, 0.397], 0.026, lit, 0.836);
      for (let j = 0; j < 4; j++) cut(s * 0.246, 0.184, -0.183 + j * 0.053, 0.102, 0.026, 0.024, coal);
      mount(sideName(s) + '折翼', [s * 0.233, -0.013, -0.067], () => {
        roll(s * 0.233, -0.013, -0.067, s * (0.23 + 0.213 * sin(1.472 * t + s * 0.19)), () => {
          const x = s * 0.419;
          bar([0, 0, 0], [x, 0, -0.138], 0.106, al);
          pipe([s * 0.087, 0, -0.15], [x, 0, -0.24], 0.036, bronze);
          mount('推进器', [x, 0, -0.138], () => {
            tilt(x, 0, -0.138, PI / 2, () => {
              drum(0, 0, 0, 0.126, 0.597, gun, 0, ROUND);
              drum(0, 0.042, 0, 0.135, 0.29, paint, 0, ROUND);
              for (let j = 0; j < 3; j++) hoop(0, -0.128 - j * 0.061, 0, 0.132, al, 0, WIRE);
              drum(0, -0.304, 0, 0.105, 0.046, lit, 2.631, ROUND);
              splat([0, -0.346, 0], [0.077, 0.16, 0.078], lit, 0.548, 2.44);
              wisp([0, -0.314, 0], [0, -0.871 - 0.083 * sin(31 * t), 0], 0.035, lit, 0.61, 3.84);
            });
          });
          relief(
            [
              [s * 0.434, 0.058],
              [s * 0.791, -0.017],
              [s * 0.738, -0.082],
              [s * 0.431, -0.103],
            ],
            -0.174,
            0.295,
            paint,
          );
          box(s * 0.721, -0.033, -0.192, 0.032, 0.044, 0.243, lit, 1.414);
        });
      });
    }
    mount('探头', [0, 0.203, 0.062], () => {
      at(0, 0.203, 0.062, -0.316 + 0.577 * i + 0.237 * sin(t * 1.72), () => {
        orb(0, 0, 0, 0.19, 0.136, 0.202, al, 0, 0.265, 0.94);
        crossDisk(0, 0.027, 0.159, 0.116, gun, lit, 2.163);
        pipe([0.063, 0.074, 0], [0.118, 0.33, -0.156], 0.012, pearl);
        orb(0.118, 0.33, -0.156, 0.023, 0.027, 0.023, hot, 0.698 + 1.416 * pow(0.5 + 0.5 * sin(t * 6.87), 5));
      });
    });
    orb(0, -0.043, 0.44, 0.107, 0.059, 0.108, lit, 0.621, 0.2, 0.71);
    bounceBox(0, 0, 0, 0.59, 0.41, 1, paint);
  });
  for (let s of LR)
    wake(
      (q) =>
        scoutRig(i, q, () =>
          roll(s * 0.233, -0.013, -0.067, s * (0.23 + 0.213 * sin(1.472 * q + s * 0.19)), () =>
            pt(s * 0.419, 0, -0.484),
          ),
        ),
      t,
      0.38,
      14,
      0.037,
      lit,
      0.522,
      1.534,
      0.14,
    );
}
function starTrack(id, t) {
  if (!id) {
    const k = transformation(t),
      a = k.torso;
    const target = planetRoot(k, () => pt(0, 0.318 + 1.161 * a, 0.26 * (1 - a)));
    return view(
      target,
      lerp(-28, 20, a) + sin(t * 0.418) * 7,
      lerp(12, 4, a),
      lerp(24.589, 36.165, smooth(0.289, 0.79, k.q)),
      43,
    );
  }
  const i = id - 1,
    p = scoutPoint(i, t),
    outer = norm([p[0], 0, p[2]]);
  const f = norm(sub(scoutPoint(i, t + 0.03), p));
  return {
    eye: V(p, V(V(mul(f, -1.816), mul(outer, 3.169)), [0, 0.487, 0])),
    target: V(p, mul(f, 0.521)),
    fov: 49,
    bank: (1 - 2 * i) * 5.5,
    lockEye: true,
    aperture: 0.411,
  };
}
