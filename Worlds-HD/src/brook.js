// A narrow swimming lane follows the river bends. Tabulating arc length
// keeps the ducklings spaced around the two tight turns of the creek.
const lane = (() => {
  const samples = [],
    n = 384;
  let d = 0;
  for (let i = 0; i <= n; i++) {
    const u = (TAU * i) / n,
      z = 0.184 - 3.428 * cos(u);
    const p = [brook(z) + 0.468 * sin(u), 0.037, z];
    if (i) d += dist(samples[i - 1].p, p);
    samples.push({ p, d });
  }
  return { samples, d };
})();
function pointOnCreek(s) {
  const q = mod(s, lane.d),
    a = lane.samples;
  let l = 0,
    r = a.length - 1;
  while (l + 1 < r) {
    const h = (l + r) >> 1;
    if (q < a[h].d) r = h;
    else l = h;
  }
  return mix(a[l].p, a[r].p, (q - a[l].d) / (a[r].d - a[l].d));
}
function duckAt(t, i) {
  const s = 1.763 + (t - 9.48) * 0.477 - (i ? i * 0.446 + 0.214 : 0);
  const p = pointOnCreek(s);
  const v = norm(sub(pointOnCreek(s + 0.055), pointOnCreek(s - 0.055)));
  const dip = i ? 0 : phase(mod(t, 23.15), 9.066, 9.658, 9.866, 10.283);
  const drift = i ? 0.049 * sin(t * 2.47 + i * 711) : 0.017 * sin(t * 1.516);
  p[0] += drift * v[2];
  p[2] -= drift * v[0];
  p[1] += 0.008 * sin(t * 5.147 + i);
  return { p, dir: v, dip };
}
function duck(i, t) {
  const { p, dir: v, dip } = duckAt(t, i),
    adult = !i,
    k = adult ? 1 : 0.546;
  const colour = adult ? 0x958570 : 0xf9ba41,
    mask = adult ? 0x125047 : 0xffdc66;
  at(...p, atan2(v[0], v[2]), () =>
    scale(k, () => {
      tilt(0, 0, 0, 0.055 * sin(t * 3.74) + dip * 0.641, () => {
        bounceOrb(0, 0.09, 0, 0.211, 0.167, 0.331, colour);
        soft(0, 0.065, 0, 0.217, 0.159, 0.348, colour, BALL, 10);
        soft(0, 0.108, 0.164, 0.188, 0.144, 0.187, adult ? 0x8d3b27 : 0xffca51, ORB, 10);
        for (let s of LR) {
          tilt(s * 0.128, 0.119, -0.076, -0.125, () => {
            soft(0, 0, 0, 0.102, 0.113, 0.231, adult ? 0xb39e81 : 0xd79031, ORB, 10);
            for (let j = 0; j < 5; j++) {
              const col = adult ? [0xf0d9a7, 0x394479, 0x2c5684, 0xf7e9c4, 0x766953][j] : 0xffd66c;
              soft(
                s * (0.087 - 0.008 * j),
                0.047 - j * 0.02,
                -0.057 - j * 0.018,
                0.023,
                0.023,
                0.144 - j * 0.007,
                col,
                LOBE,
                10,
              );
            }
          });
          tilt(s * 0.057, 0.137, -0.269, 0.386, () =>
            soft(0, 0, -0.04, 0.078, 0.042, 0.125, adult ? 0x293339 : 0xeda542, ORB, 10),
          );
        }
        at(0, 0.193, 0.202, 0.158 * sin(t * 1.622 + i), () =>
          tilt(0, 0, 0, 0.784 * dip + 0.085 * sin(t * 3 + i), () => {
            soft(0, 0.043, 0, 0.102, 0.161, 0.112, mask, ORB, 10);
            if (adult) drum(0, 0.019, 0.008, 0.115, 0.031, linen, 0, ROUND, 0.71, 0.03, 3);
            at(0, 0.132, 0.038, 0.28 * sin(t * 1.04 + i), () => {
              soft(0, 0, 0, 0.138, 0.143, 0.139, mask, BALL, 10);
              soft(0, 0.076, -0.039, 0.118, 0.089, 0.119, adult ? 0x196658 : 0x975622, LOBE, 10);
              for (let s of LR) {
                soft(0.115 * s, 0.006, 0.064, 0.024, 0.028, 0.022, umber, ORB);
                soft(0.117 * s, 0.012, 0.078, 0.021, 0.022, 0.017, 0x180e0e);
                soft(0.128 * s, 0.019, 0.087, 0.006, 0.008, 0.006, shell, LOBE);
                if (i) soft(0.123 * s, 0.025, -0.031, 0.019, 0.022, 0.082, 0x74461d, LOBE, 10);
              }
              soft(0, -0.034, 0.162, 0.081, 0.033, 0.102, 0xffb51e);
              soft(0, -0.055, 0.155, 0.073, 0.021, 0.091, 0xd9771a);
              for (let s of LR) soft(0.038 * s, -0.007, 0.188, 0.009, 0.005, 0.016, umber, LOBE);
            });
          }),
        );
      });
    }),
  );
  for (let s of LR) {
    let prev = null;
    for (let j = 0; j < 15; j++) {
      let f = j / 14,
        h = duckAt(t - f * k * 1.59, i),
        q = h.p;
      q[0] += h.dir[2] * s * k * (0.196 + 0.28 * f);
      q[2] -= h.dir[0] * s * k * (0.196 + 0.28 * f);
      q[1] = 0.022 + 0.007 * sin(33 * f - 5 * t);
      if (prev) {
        wisp(prev, q, 0.017 * k, 0xe2f7eb, 0.718 * (1 - f), 0.267);
        if (j % 3 === 0) puff(q, 0.019 * k, linen, 0.6 * (1 - f), 1);
      }
      prev = q;
    }
  }
  if (!i) {
    const h = mod(t, 23.15) - 9.837;
    if (h >= 0 && h < 1.052) {
      const q = duckAt(t - h, 0);
      wavefront(V(q.p, mul(q.dir, 0.423)), Y, 0.115 + h * 0.561, 0.026, 0xfff8db, 0.552 * (1 - h), 0.161, 39);
      for (let j = 0; j < 17; j++) {
        let k = j * 137,
          f = h - noise1(k) * 0.196;
        let a = TAU * noise1(k + 43),
          r = f * (0.4 + 0.581 * noise1(k + 2));
        let y = 0.015 + f * (1.721 + 1.684 * noise1(k + 37)) - 5.14 * f * f;
        if (y > 0 && f > 0) {
          let pos = V(V(q.p, mul(q.dir, 0.393)), [cos(a) * r, y, sin(a) * r]);
          orb(...pos, 0.009, 0.016, 0.009, 0xb7e5de, 0.24, 0.087, 0.319, 0, LOBE);
          puff(pos, 0.022, 0xf3fcdc, 0.776, 1);
        }
      }
    }
  }
}
function creekStill() {
  // Marsh plants, bent cat-tails, clusters of lilies and a cobble border.
  for (let i = 0; i < 212; i++) {
    const k = 127 * i + 113,
      z = -9.8 + noise1(k) * 17.98,
      s = i % 2 ? 1 : -1;
    if (abs(z - bridgeZ) < 1.421) continue;
    const x = brook(z) + s * (span(z) + 0.086 + 0.29 * noise1(k + 1)),
      y = alt(x, z);
    at(x, y - 0.063, z, TAU * noise1(k + 2), () => {
      const h = 0.32 + 0.617 * noise1(k + 8);
      for (let j = 0; j < 5; j++) {
        let b = j * 2.4;
        const p = [sin(b) * 0.062, 0, cos(b) * 0.062],
          q = [sin(b) * 0.067, 0.57 * h, cos(b) * 0.067];
        const tip = V(q, [sin(b) * 0.141, h * (0.039 + 0.167 * noise1(k + j)), cos(b) * 0.141]);
        bar(p, q, 0.018, 0x657829, 0, 0.039, CUT, 0.863, 0.029, 2);
        pipe(q, tip, 0.023, 0x91a533, 0, CONE, 0.914, 0.016, 2);
      }
      if (i % 3) return;
      const tip = [0.123, h, -0.074],
        bud = V(tip, [0.027, 0.213, -0.011]);
      twig([0, 0, 0], tip, 0.012, 0x789132);
      twig(tip, bud, 0.033, 0x754223, ROUND);
      ball(bud, 0.028, 0xac6b37, LOBE);
    });
  }
  for (let i = 0; i < 74; i++) {
    const z = -3.245 + noise1(i * 36) * 9.74,
      s = i % 2 ? 1 : -1;
    const x = brook(z) + s * (span(z) - 0.24 - 0.176 * noise1(i * 311 + 7));
    if (abs(x - brook(z)) < 0.832) continue;
    at(x, 0.012 + noise1(i) * 0.013, z, noise1(i + 5) * TAU, () => {
      const r = 0.052 + 0.108 * noise1(i + 167);
      drum(0, 0, 0, r, 0.014, 0x508450, 0, OCT, 0.619, 0.061, 2);
      if (i % 7 === 0)
        around(7, () => tilt(0, 0.031, 0.027, 0.82, () => soft(0, 0, 0.019, 0.024, 0.052, 0.012, 0xffc9b8, LOBE)));
    });
  }
}
function houseGarden() {
  at(lodge[0], lodgeY, lodge[1], -0.295, () => {
    for (let s of LR) {
      at(1.69 * s, 0.719, 2.29, 0, () => {
        slab(0, 0, 0, 1.362, 0.251, 0.329, 0x763920, CUT);
        for (let j = -3; j <= 3; j++) {
          slab(0.184 * j, 0, 0.151, 0.156, 0.28, 0.049, cedar, BEVEL);
          const h = 0.208 + noise1(j * 714 + s) * 0.156;
          twig([0.171 * j, 0.052, 0], [0.171 * j, h, 0.046], 0.023, emerald);
          for (let k of LR)
            roll(j * 0.171, h - 0.063, 0, k * 0.926, () => soft(0, 0.011, 0, 0.044, 0.096, 0.045, 0x567732, LOBE));
          soft(0.171 * j, h + 0.041, 0.071, 0.082, 0.076, 0.085, j % 2 ? 0xf89929 : 0xe04231, LOBE);
          soft(0.171 * j + 0.046, h + 0.094, 0.074, 0.053, 0.051, 0.053, j % 2 ? 0xffcc42 : 0xff684e, LOBE);
        }
      });
      for (let j = 0; j < 12; j++) slab(2.662 * s, 2.494, -2.07 + 0.388 * j, 0.271, 0.117, 0.147, bark, BEVEL);
      for (let j = 0; j < 3; j++) {
        slab(0.378 * s, 0.539 + j * 0.571, 2.242, 0.211, 0.044, 0.023, umber);
        bolt(0.421 * s, 0.537 + j * 0.571, 2.255, 0.021, brass);
      }
    }
    tilt(0, 3.192, 2.089, PI / 2, () => {
      drum(0, 0, 0, 0.365, 0.114, honey, 0, DISC, 0.87, 0.034, 2);
      drum(0, 0.066, 0, 0.279, 0.049, 0xffbc4b, 0.58, DISC);
      for (let j = 0; j < 2; j++)
        at(0, 0.103, 0, (j * PI) / 2, () => slab(0, 0, 0, 0.606, 0.069, 0.041, bark, BEVEL));
    });
    // Sloping ground under a woodpile needs its own level drying rack.
    for (let x of [-4.262, -3.035])
      for (let z of [-0.811, 1.143]) {
        const base = groundY(x, z) - 0.11;
        const top = x > -4 ? 2.167 : 1.802;
        slab(x, 0.5 * (base + top), z, 0.124, top - base, 0.127, bark, BEVEL);
        slab(x, base + 0.11, z, 0.24, 0.267, 0.243, 0x6f6e5d, BEVEL, 11);
        slab(x, 0.245, z, 0.142, 0.081, 0.14, brass);
      }
    for (let j = 0; j < 7; j++) slab(-3.647, 0.162, -0.766 + 0.313 * j, 1.513, 0.139, 0.302, cedar, BEVEL);
    roll(-3.661, 2.004, 0.174, 0.271, () => {
      slab(0, 0, 0, 1.91, 0.088, 2.335, bark, BEVEL);
      for (let j = 0; j < 9; j++)
        slab(0, 0.075, -1.039 + 0.261 * j, 1.973, 0.124, 0.249, j % 2 ? 0x9f4124 : 0xb44d2d, BEVEL);
    });
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < 6 - row; i++) {
        const z = 0.882 - 0.147 * row - 0.288 * i;
        roll(-3.642, 0.364 + 0.246 * row, z, PI / 2, () => {
          drum(0, 0, 0, 0.139, 1.24, 0x503020, 0, OCT, 0.841, 0.034, 2);
          for (let s of LR) drum(0, s * 0.627, 0, 0.106, 0.024, honey, 0, OCT, 0.784, 0.052, 2);
        });
      }
  });
}

// Rim fibres are actual oriented lobes anchored to the sheep, not silhouettes
// painted in screen coordinates. The larger curls remain opaque geometry.
function fibres(a, t) {
  const density = a.ram ? 64 : 26;
  for (let k = 0; k < density; k++) {
    const seed = 97 * a.index + 173 * k,
      z = 0.925 - (1.85 * (k + 0.37)) / density,
      c = sqrt(max(0.01, 1 - z * z));
    const theta = 2.39996 * k + 1.359 * a.index;
    const x = c * cos(theta),
      y = c * sin(theta),
      r = 0.021 + 0.012 * noise1(seed + 817);
    const p = [0.362 * x, 0.361 * y, 0.557 * z - 0.012];
    const v = [-y + 0.151 * sin(t * 3.557 + seed), x, 0.372 * sin(k * 5.348)];
    splat(p, [r, r * 1.77, r * 0.72], tint(a.fleece, 0.949 + noise1(seed) * 0.076), 0.349, 0.042, v);
    if (a.ram && k % 3 === 1) {
      const f = norm(v);
      const q = V(p, mul([x, y, z], 0.029));
      const orb0 = V(q, mul(f, 0.028)),
        orb1 = V(q, mul(f, -0.035));
      twig(orb0, q, 0.006, tint(a.fleece, 0.92), HEX);
      twig(orb1, q, 0.006, tint(a.fleece, 0.986), HEX);
    }
  }
}
function glenAir(t, camera) {
  const night = dusk(t);
  for (let i = 0; i < 4; i++) duck(i, t);
  // Anabatic mist clings to the far side of the valley.
  for (let i = 0; i < (low ? 77 : 162); i++) {
    const k = 823 * i + 761,
      f = mod(t * 0.023 + noise1(k), 1);
    const r = 19 + noise1(k + 314) * 21,
      angle = TAU * noise1(k + 16);
    const x = sin(angle) * r + 6 * (f - 0.5),
      z = cos(angle) * r;
    const p = [x, alt(x, z) + 0.556 + noise1(k + 87) * 2.526, z];
    const h = 0.627 + noise1(k + 107) * 1.613;
    const d = smooth(4, 21, dist(p, camera.eye));
    splat(
      p,
      [h * 0.77, h * 2.464, h * 0.442],
      dye(0xd1ece9, 0xffba88, night),
      0.173 * d * sin(PI * f),
      0.199,
      [1, 0.153 * sin(angle * 4), 0.237],
      Y,
    );
  }
  // A trail of volume packets follows the stream rather than a single sheet.
  for (let i = 0; i < 84; i++) {
    const k = i * 571;
    let u = mod(noise1(k + 7) + t * (0.035 + noise1(k + 3) * 0.036), 1);
    const z = -11 + noise1(k + 372) * 18 + u * 3.521;
    const x = brook(z) + span(z) * 1.44 * (noise1(k) - 0.5);
    const p = [x, 0.115 + 0.341 * u, z],
      s = 0.106 + 0.256 * noise1(k + 1);
    splat(
      p,
      [s * 0.395, s * 1.868, s * 0.747],
      dye(0xccf9f6, 0xffd8a8, night),
      0.127 * smooth(1.1, 3.8, dist(p, camera.eye)) * sin(u * PI),
      0.149,
      [0.35, 0.101, 1],
      X,
    );
  }
  for (let i = 0; i < 46; i++) {
    const f = mod(t * 0.172 + noise1(i * 763 + 531), 1);
    const p = V(hearth, [f * (1.453 + 1.537 * f), f * 3.52, 0.53 * sin(5 * f + t) * f]);
    const d = eddy(...p, t * 0.872);
    const r = 0.086 + 0.517 * f;
    splat(
      V(p, mul(d, 0.194 * f)),
      [r * 0.793, r * 1.362, r],
      0xffe5d1,
      0.157 * (1 - f) ** 1.22,
      0.104,
      V(d, [0.28, 1, 0.027]),
    );
  }
  // Small golden seeds catch the back light. Their emissive tips take over at dusk.
  for (let i = 0; i < (low ? 59 : 158); i++) {
    const k = i * 893 + 45;
    let f = mod(t * (0.087 + 0.126 * noise1(k + 13)) + noise1(k), 1);
    const x = -10.486 + noise1(k + 65) * 17.611 + f * 3.512,
      z = -8.17 + noise1(k + 14) * 15.949;
    const p = [x, alt(x, z) + 0.12 + 1.014 * f + 0.215 * sin(i + t * 1.321), z];
    const d = eddy(...p, t * 0.641);
    p[2] += d[2] * 0.417;
    const glow = 0.657 + 0.343 * sin(i + 5.179 * t);
    const a = glow * sin(f * PI) * smooth(0.832, 2.483, dist(p, camera.eye));
    const s = 0.0044 + 0.0041 * noise1(k + 98);
    splat(p, [s, s * 2.616, s], 0xffdfa1, 0.91 * a, 0.866 + night * 1.794, d);
    if (i % 3 === 0) splat(p, [0.051, 0.056, 0.051], 0xffde62, night * a * 0.472, 0.99);
  }
}
function creekCam(t, u) {
  const lead = duckAt(t, 0),
    chick = duckAt(t, 2);
  const mid = V(mix(lead.p, chick.p, 0.312), [0, 0.204, 0]);
  const c = view(mid, -30 + u * 31, 29.34 - u * 8.23, 3.115 - u * 0.513, 41);
  return { ...c, aperture: 1.443, focus: dot(sub(lead.p, c.eye), norm(sub(mid, c.eye))) };
}
