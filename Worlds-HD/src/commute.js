// A single world trajectory drives the mesh, the follow shot, each footfall
// and the wakes. Continue the trajectory past the seam for the next step.
function cityPath(s, i, now, ref = now) {
  const unwrap = (x, c, l) => x + round((c - x) / l) * l;
  if (s === 0) {
    const x = unwrap(crosswalk(i, now), crosswalk(i, ref), 26);
    return [x, 0.023, -19.54];
  }
  const [x, z] = footway(s, i, now);
  const stripes = max(...[-8.011, -19.54, 12.767, 33.11].map((a) => 1 - smooth(0.73, 1.014, abs(z - a))));
  return [x, 0.009 + 0.014 * stripes, z];
}
function cityForward(s, i, t) {
  return norm(sub(cityPath(s, i, t + 0.035, t), cityPath(s, i, t - 0.035, t)).map((v, j) => (j === 1 ? 0 : v)));
}
function traveller(s, i, t) {
  const id = s === 0 ? i : i * 2 + (s > 0 ? 1 : 0),
    size = s === 0 ? 0.939 : 0.909 + 0.11 * noise1(id + 712);
  const yawOf = (q) => {
    const v = cityForward(s, i, q);
    return atan2(v[0], v[2]);
  };
  const rate = ((s === 0 ? 1.121 : 1.004) / size) * (0.952 + 0.115 * noise1(id * 311 + 61));
  const step = (side) => {
    const anchor = (q) => {
      const root = cityPath(s, i, q, t),
        yaw = yawOf(q);
      const f = [sin(yaw), 0, cos(yaw)],
        p = V(root, mul([f[2], 0, -f[0]], side * size * gaits.walker.width));
      return { p, forward: f, scale: size };
    };
    return railFoot(gaits.walker, t, mod(id * 0.371 + s * 0.193, 1) + (side > 0 ? 0.5 : 0), anchor, rate);
  };
  const gait = [step(-1), step(1)],
    main = gait[0];
  const p = cityPath(s, i, t),
    yaw = yawOf(t);
  const state = { id, size, p, yaw, gait, clock: t, phase: main.u * TAU, rate, side: s };
  state.sway = 0.031 * main.weight;
  state.h = gaits.walker.h + 0.083 + main.rise;
  state.sw = -main.arm;
  state.lean = 0.064 + 0.022 * main.weight;
  state.bend = state.sw * 0.056;
  return state;
}
function atTraveller(q, fn) {
  return at(...q.p, q.yaw, () => scale(q.size, fn));
}
function walkLeg(q, side) {
  const g = q.gait[side > 0 ? 1 : 0],
    f = unpoint(g.p);
  const right = norm(unaxis(cross(Y, g.forward))),
    front = norm(unaxis(g.forward));
  const up = V(mul(Y, cos(g.toe)), mul(front, sin(g.toe)));
  const foot = V(f, mul(up, 0.0895));
  const origin = [side * gaits.walker.width + q.sway, q.h, 0.008];
  const hip = limitReach(foot, origin, gaits.walker.a + gaits.walker.b - 0.004, 0.017);
  const knee = ik(hip, foot, gaits.walker.a, gaits.walker.b, [side * 0.12, 0.012, 1]);
  return { hip, foot, knee, x: right, y: up, z: cross(right, up), g, travel: dist(hip, origin) };
}
function streetShoes(foot, leg, lit) {
  basis(foot, leg?.x ?? X, leg?.y ?? Y, leg?.z ?? Z, () => {
    cut(0, -0.016, 0.046, 0.167, 0.147, 0.304, black);
    box(0, -0.055, 0.104, 0.175, 0.027, 0.192, lit, 0.238);
    bevel(0, -0.016, 0.183, 0.173, 0.092, 0.105, navy);
    for (let j = 0; j < 3; j++)
      box(
        0,
        0.053 + j * 0.014,
        0.111 - j * 0.026,
        0.136,
        0.017,
        0.018,
        j === 2 ? lit : bluegrey,
        j === 2 ? 0.413 : 0,
      );
    for (let s of LR) box(0.081 * s, -0.015, 0.076, 0.023, 0.044, 0.119, zinc);
  });
}
function wetFootfalls(q) {
  for (const g of q.gait) {
    const age = q.clock - g.start;
    if (!g.stance || age < 0.002 || age > 0.398) continue;
    const f = age / 0.398,
      p = V(g.p, [0, 0.017, 0]);
    const lit = q.p[0] > 2 && q.p[2] < 2 && q.p[2] > -10 ? 0xffb981 : 0x78e9ff;
    if (hypot(p[0], p[2]) < 18)
      wavefront(p, Y, 0.086 + 0.383 * sqrt(f), 0.008 + 0.007 * f, lit, 0.483 * (1 - f), 0.313, 17);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.399 + q.id,
        offset = 0.079 + age * (0.35 + 0.595 * noise1(i + q.id));
      const h = (1.031 + noise1(i + 141) * 0.745 - 4.9 * age) * age;
      if (h < 0.01) continue;
      const d = V(p, [offset * cos(a), h, offset * sin(a)]);
      wisp(d, V(d, mul([0.34 * cos(a), 1 - 7.42 * age, 0.34 * sin(a)], 0.023)), 0.0056, lit, 0.793 * (1 - f), 0.588);
    }
  }
}
function umbrellaGrip(q) {
  return [0.253 + 0.026 * cos(q.phase), 0.302 + 0.033 * sin(q.phase * 2 - 0.433), 0.257 - 0.047 * q.sw];
}
function umbrellaTilt(q, id, t, fn) {
  const side = 0.157 + 0.037 * cos(q.phase - 0.719) + 0.041 * sin(0.952 * t + id);
  const pitch = -0.17 - 0.041 * sin(q.phase - 0.392) + 0.036 * cos(1.542 * t + id);
  return roll(0, 0, 0, side, () => tilt(0, 0, 0, pitch, () => at(0, 0.986, 0, 0.123 * t + 0.311 * id, fn)));
}
function umbrellaLip(q, id, t) {
  umbrellas[id % 8]();
  bounceOrb(0, 0.054, 0, 0.675, 0.156, 0.675, outfits[id % 8][1], 0.22);
  const col = outfits[id % 8][2];
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12;
    const pos = [sin(a) * 0.726, -0.179, cos(a) * 0.726];
    const f = mod(t * (1.336 + 0.758 * noise1(i + 121)) + noise1(i * 41 + id), 1);
    const down = unaxis([0, -1, 0]);
    const trail = V(pos, mul(down, f * f * 1.713));
    if (abs(q.p[2]) < 24) {
      wisp(trail, V(trail, mul(down, 0.017 + f * 0.175)), 0.0058, col, 0.683 * (1 - f), 0.622);
      if (i % 3 === 1) splat(pos, [0.023, 0.045, 0.029], col, 0.539, 0.472, down);
    }
    orb(...pos, 0.009, 0.011 + 0.013 * f, 0.009, ice, 0.429, 0.094, 0.438, 0, LOBE);
  }
}
function shellDetail(id, lit, cloth, sw, t) {
  for (let side of LR) {
    at(side * 0.24, 0.456, 0.039, side * 0.764, () => {
      cut(0.048 * side, 0.016, 0.038, 0.152, 0.123, 0.163, cloth, 0, 0.483, 0.262, 3);
      for (let i = 0; i < 3; i++)
        box(side * 0.08, 0.045 - i * 0.032, 0.126, 0.086 - i * 0.016, 0.013, 0.017, lit, 0.502);
    });
    for (let j = 0; j < 3; j++) bevel(side * 0.185, 0.14 - 0.041 * j, -0.148, 0.087, 0.023, 0.107, zinc);
    const shift = 0.043 * sw * side + 0.013 * cos(id + t * 4.763);
    const belt = [
      [side * 0.158, 0.519, -0.089],
      [side * 0.223, 0.343, -0.174],
      [side * 0.233, 0.097, -0.163 + shift],
      [side * 0.164, -0.029, -0.129],
    ];
    sweep(belt, 0.013, black, 0, 5, 2, 0.543, 0.235);
    cut(side * 0.174, 0.032, -0.157 + shift, 0.051, 0.063, 0.044, lit, 0.364);
  }
  cut(-0.061, 0.315, 0.161, 0.056, 0.247, 0.022, black);
  for (let j = 0; j < 7; j++)
    box(-0.061, 0.212 + 0.029 * j, 0.177, 0.02, 0.013, 0.01, j % 3 ? zinc : lit, j % 3 ? 0 : 0.571);
  if (id % 3 === 2)
    at(0.144, 0.284, -0.242, 0.246, () => {
      drum(0, 0, 0, 0.052, 0.291, gun, 0, ROUND);
      for (let j of LR) drum(0, 0.117 * j, 0, 0.058, 0.037, lit, 0.562, OCT);
    });
}
function faceImplants(id, lit, skin, t, helmet, vendor) {
  const open = 1 - 0.953 * pulse(mod(t + id * 1.784, 4.744), 2.115, 0.068);
  if (!helmet) {
    for (let s of LR) {
      at(s * 0.064, -0.024, 0.121, s * 0.331, () => {
        skinPart(0, 0, 0, 0.024, 0.022 * open, 0.013, 0x17101c);
        if (open > 0.21) {
          orb(0, 0.003, 0.013, 0.012, 0.013 * open, 0.005, vendor ? 0x643220 : lit, 0.285, 0.21, 0.32, 0, LOBE);
          orb(-0.003, 0.008, 0.019, 0.0046, 0.005 * open, 0.0046, pearl, 0.373, 0.13, 0.07, 0, LOBE);
        }
        roll(0, 0.019, 0, -s * 0.236, () => cut(0, 0, 0.009, 0.044, 0.007, 0.009, id % 2 ? navy : 0x341d19));
      });
      if (!vendor)
        at(0.114 * s, -0.049, 0.085, 0.781 * s, () => {
          for (let j = 0; j < 2; j++)
            bar([0, 0.034 - 0.016 * j, 0.012], [0.031 * s, 0.006 - 0.016 * j, 0.011], 0.005, zinc);
          ballStud(0.03 * s, 0.006, 0.013, 0.0077, lit);
        });
    }
  }
}

// A spoon stops at the stockpot, the sticks close at the bowl. Food and
// fingers follow the actual endpoints throughout the lift and the return.
function servicePose(id, t, cook, s, shoulder, mouth) {
  const clock = mod(t - (cook ? 17.871 : 18.247) + 0.427 * id + 0.291 * s, cook ? 3.489 : 4.541);
  const lift = cook ? phase(clock, 0.557, 1.31, 1.729, 2.614) : phase(clock, 0.61, 1.936, 2.391, 3.669);
  const a = (clock * TAU) / (cook ? 3.489 : 4.541);
  const pot = unpoint(stoves[cook ? (s < 0 ? 3 : 4) : id === 2 ? 0 : 1]);
  if (cook) {
    const tip = V(pot, [0.096 * sin(a * 2 + s), -0.012 + lift * 0.214, 0.079 * cos(a * 2 + s)]);
    const wish = V(tip, [0.022 * s, 0.222 - lift * 0.092, -0.243]);
    return { hand: limitReach(shoulder, wish, 0.605), tip, pot, lift };
  }
  if (s < 0) {
    const wish = V(pot, [-0.177, 0.041 + 0.012 * sin(a), -0.132]);
    return { hand: limitReach(shoulder, wish, 0.608), pot, lift };
  }
  const tip = mix(V(pot, [0.053 * sin(2 * a), 0.014, 0.038 * cos(a)]), V(mouth, [0.017, 0.004, 0.017]), lift);
  tip[1] += 0.079 * sin(PI * lift);
  const wish = V(tip, [0.142 + 0.018 * sin(a), 0.058 - lift * 0.078, -0.166 + 0.251 * lift]);
  return { hand: limitReach(shoulder, wish, 0.607), pot, tip, lift };
}
function utensils(pose, cook, s, t, id) {
  const { hand, pot, tip, lift } = pose;
  if (!tip) return;
  const end = V(hand, mul(norm(sub(hand, tip)), 0.119));
  if (cook) {
    pipe(end, tip, 0.013, tin, 0, ROUND, 0.227, 0.691);
    pipe(end, mix(hand, tip, 0.273), 0.024, plank, 0, OCT);
    orb(...tip, 0.063, 0.019, 0.049, chrome, 0, 0.14, 0.737);
    if (lift > 0.21) {
      let f = mod(t * 4.531 + s * 0.323, 1);
      const drip = V(tip, [0, -0.014 - 0.124 * f * f * lift, 0]);
      splat(drip, [0.007, 0.018, 0.007], amber, 0.881, 0.184);
    }
    return;
  }
  for (let j of LR) {
    const a = V(end, [0.013 * j, 0.014 * j, 0]),
      b = V(tip, [0.007 * j, 0.002 * j, 0.005 * j]);
    pipe(a, b, 0.0076, plank, 0, HEX, 0.423, 0.052);
    pipe(a, mix(a, b, 0.129), 0.0084, j === 1 ? cherry : pearl, 0.114, HEX);
  }
  if (lift > 0.041) {
    const stretch = 1 - smooth(0.435, 0.958, lift);
    for (let j of LR) {
      const p = V(tip, [j * 0.006, 0, 0]);
      const hit = V(pot, [j * 0.024, 0.006, 0.017 * sin(j + t)]);
      const q = mix(V(p, [-0.019, -0.021, 0]), hit, stretch);
      const side = 0.023 * sin(t * 7.15 + j * 3.62);
      sweep(
        [p, V(mix(p, q, 0.328), [0.009 * j, -0.018, side]), V(mix(p, q, 0.631), [0.011 * j, -0.026, -side]), q],
        0.0056,
        0xffcd6e,
        0.163,
        5,
        2,
        0.37,
        0.04,
      );
    }
  }
}
function fingers(hand, s, pickup, lit, skin) {
  const palm = pickup ? skin : navy;
  at(...hand, 0.176 * s, () => {
    for (let j = 0; j < 4; j++) {
      const u = j / 3;
      const p = [-0.025 * s, 0.045 - 0.027 * j, 0.041];
      const b = V(p, [-0.022 * s, -0.006, 0.026 - 0.011 * u]);
      const c = V(b, [-0.023 * s, -0.012, -0.011]);
      pipe(p, b, 0.013, palm, 0, OCT);
      pipe(b, c, 0.011, skin, 0, OCT);
      orb(...b, 0.014, 0.012, 0.013, palm, 0, 0.44, 0.12, 3, LOBE);
    }
    skinPart(-0.043 * s, 0.033, 0.029, 0.023, 0.036, 0.031, skin);
    if (!pickup) bevel(0.051 * s, 0.026, 0, 0.029, 0.072, 0.053, lit, 0.396);
  });
}
