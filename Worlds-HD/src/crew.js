// Equipment sized in the worker's local frame. No new random draws here:
// walking routes and individual mannerisms must survive an LOD change.
function tradeHelmet(a, w, t) {
  const { job, eye, trim, coat, id } = a;
  const scan = sin(t * 1.63 + id * 2.08);
  // Finite contact pads join the upper cowl and the actual visor hinge.
  for (const k of LR) {
    const x = k * 0.088 * w;
    bar([x, 0.093, 0.047], [k * 0.068 * w, 0.119, -0.068], 0.023, trim, 0, 0.031, PLATE);
    cut(k * 0.085, -0.045, 0.1, 0.037, 0.056, 0.038, coat);
    box(k * 0.082, -0.036, 0.122, 0.025, 0.008, 0.009, ti);
  }
  const jewel = (x, y, z, r, h, color, lit = 0) => pipe([x, y, z], [x, y, z + h], r, color, lit, OCT, 0.212, 0.71);
  if (job === 0) {
    // Softly swept cap, hinged map reader over the right temple.
    tilt(0, 0.091, 0.074, -0.13, () => {
      bevel(0, 0.005, 0.019, 0.242, 0.02, 0.126, coat);
      cut(0, 0.006, 0.084, 0.195, 0.013, 0.023, trim);
    });
    jewel(-0.103, 0.024, 0.084, 0.031, 0.055, ti);
    jewel(-0.103, 0.024, 0.139, 0.022, 0.007, navy);
    jewel(-0.103, 0.024, 0.146, 0.013, 0.005, eye, 0.64);
    bar([-0.117, 0.003, 0.084], [-0.076, -0.06, 0.131], 0.009, carbon);
    plate(-0.058, -0.062, 0.131, 0.046, 0.019, 0.015, navy);
  } else if (job === 1) {
    // Layered rims, a tiny hinge and two split optical windows.
    for (const k of LR) {
      const x = k * 0.048;
      cut(x, 0.013, 0.125, 0.091, 0.053, 0.012, trim);
      cut(x, 0.013, 0.134, 0.079, 0.04, 0.011, nightBlue);
      box(x, 0.013, 0.142, 0.06, 0.021, 0.009, eye, 0.57);
      box(x + 0.015 * scan, 0.013, 0.147, 0.012, 0.021, 0.005, white, 0.77);
      bar([x, 0.038, 0.125], [k * 0.115, 0.028, 0.057], 0.009, trim);
      cut(k * 0.066, 0.139, 0.002, 0.033, 0.043, 0.138, coat);
    }
    box(0, 0.018, 0.132, 0.023, 0.012, 0.015, ti);
  } else if (job === 2) {
    cut(0, 0.14, -0.016, 0.061, 0.036, 0.228, champagne);
    jewel(0, 0.111, 0.077, 0.048, 0.048, carbon);
    jewel(0, 0.111, 0.125, 0.035, 0.017, ti);
    jewel(0, 0.111, 0.142, 0.025, 0.006, white, 0.705);
    for (const k of LR) {
      jewel(k * 0.052, 0.014, 0.151, 0.013, 0.003, navy);
      jewel(k * 0.052, 0.017, 0.154, 0.006, 0.002, white, 0.68);
      box(k * 0.075, 0.1, 0.113, 0.051, 0.016, 0.015, orange);
    }
  } else if (job === 3) {
    // Rollover cage and loading beacons.
    for (const k of LR) {
      cut(k * 0.083, 0.153, -0.018, 0.041, 0.044, 0.2, trim);
      bar([k * 0.083, 0.161, 0.073], [k * 0.116, 0.071, 0.118], 0.024, trim, 0, 0.032, PLATE);
      box(k * 0.087, 0.074, 0.118, 0.046, 0.018, 0.011, fire, 0.71);
    }
    for (let j = -2; j <= 2; j++)
      roll(j * 0.026, -0.008, 0.134, -0.27, () => box(0, 0, 0, 0.01, 0.018, 0.011, champagne));
  } else if (job === 4) {
    for (const k of LR) {
      tilt(k * 0.121, 0.061, 0.017, -0.52, () => {
        cut(0, 0.028, -0.073, 0.023, 0.082, 0.207, coat);
        box(k * 0.012, 0.033, -0.081, 0.011, 0.018, 0.157, eye, 0.58);
      });
      bar([k * 0.106, 0.051, 0.113], [k * 0.021, 0.092, 0.118], 0.018, trim, 0, 0.021, PLATE);
    }
  } else if (job === 5) {
    // On the surveyor, a nested sight actually extends down the optical axis.
    const z = 0.165 + 0.012 * scan;
    for (const k of LR) {
      const end = k < 0 ? z : 0.156;
      jewel(k * 0.052, 0.014, 0.149, 0.033, end - 0.149, nightBlue);
      jewel(k * 0.052, 0.014, end, 0.035, 0.009, trim);
      jewel(k * 0.052, 0.014, end + 0.009, 0.026, 0.003, navy);
      jewel(k * 0.052, 0.014, end + 0.012, 0.02, 0.003, eye, 0.83);
      jewel(k * 0.052 + 0.005 * scan, 0.014, end + 0.016, 0.009, 0.002, navy);
      jewel(k * 0.052 - 0.007, 0.021, end + 0.019, 0.004, 0.002, white, 0.61);
    }
    cut(0.021, 0.159, -0.024, 0.129, 0.047, 0.078, nightBlue);
    box(0.021, 0.163, 0.016, 0.093, 0.017, 0.006, eye, 0.37);
  } else {
    // White ceramic shell and a segmented turquoise pulse glyph.
    cut(0, 0.126, -0.012, 0.211, 0.051, 0.173, pearl);
    cut(0, 0.091, 0.1, 0.105, 0.062, 0.041, pearl);
    const icon = [
      [-0.044, 0.094],
      [-0.018, 0.094],
      [-0.008, 0.111],
      [0.006, 0.077],
      [0.019, 0.094],
      [0.044, 0.094],
    ];
    for (let i = 1; i < icon.length; i++) bar([...icon[i - 1], 0.123], [...icon[i], 0.123], 0.008, petrol, 0, 0.009);
    for (const k of LR) jewel(0.102 * k, -0.02, 0.107, 0.014, 0.019, ice, 0.55);
  }
}
function packDetails(a, t) {
  const { job: j, eye: e, trim: m, coat: c, id } = a;
  const pulse = 0.5 + 0.5 * sin(t * 2.41 + id * 1.64);
  if (j === 3) {
    for (const s of LR) {
      bevel(s * 0.164, 0.106, -0.259, 0.035, 0.283, 0.036, carbon);
      for (let k = 0; k < 3; k++)
        roll(0.071 * s, 0.114 - 0.044 * k, -0.268, -s * 0.48, () =>
          box(0, 0, 0, 0.083, 0.018, 0.018, k === 1 ? gold : navy),
        );
    }
    box(0, 0.173, -0.287, 0.084, 0.013, 0.011, fire, 0.13 + 0.76 * pulse);
  } else if (j === 2 || j === 6) {
    for (const s of LR) {
      for (const k of LR) drum(0.064 * s, 0.029 + k * 0.068, -0.147, 0.062, 0.019, navy, 0, OCT);
      drum(0.064 * s, 0.188, -0.147, 0.029, 0.016, s < 0 ? coral : ice, 0.26);
    }
    if (j === 2) {
      const A = [-0.081, 0.092, -0.215],
        B = [0.039, -0.035, -0.216];
      bar(A, B, 0.035, carbon, 0, 0.033, PLATE);
      pipe([0.023, -0.02, -0.217], [0.084, -0.08, -0.214], 0.014, ti, 0, OCT);
      for (const k of LR)
        bar([0.074, -0.072, -0.217], [0.112 + 0.016 * k, -0.109 + 0.016 * k, -0.217], 0.017, ti, 0, 0.014);
    } else {
      cut(0, 0.024, -0.203, 0.142, 0.12, 0.037, pearl);
      box(0, 0.024, -0.224, 0.086, 0.024, 0.009, jade);
      box(0, 0.024, -0.224, 0.024, 0.082, 0.01, jade);
    }
  } else if (j === 4) {
    for (const s of LR)
      roll(0.126 * s, 0.136, -0.162, -0.49 * s, () => {
        cut(0, 0.048, 0, 0.058, 0.181, 0.067, c);
        box(0, 0.063, -0.034, 0.019, 0.126, 0.01, e, 0.43);
      });
  } else if (j === 1) {
    for (let i = -2; i <= 2; i++) {
      cut(0.041 * i, 0.038, -0.201, 0.03, 0.113, 0.043, m);
      box(0.041 * i, 0.065, -0.225, 0.015, 0.012, 0.007, i % 2 ? arc : orange, 0.38);
    }
  } else if (j === 5) {
    const a0 = [-0.08, 0.057, -0.201],
      a1 = [0.14, 0.206, -0.211];
    pipe(a0, a1, 0.031, nightBlue, 0, OCT);
    for (let s of [0.14, 0.78]) pipe(mix(a0, a1, s), mix(a0, a1, s + 0.125), 0.037, m, 0, OCT);
  } else {
    at(0, 0.17, -0.157, PI / 2, () => {
      pipe([0, 0, -0.133], [0, 0, 0.133], 0.038, c, 0, OCT);
      for (let k of LR) pipe([0, 0, 0.075 * k], [0, 0, 0.093 * k], 0.04, ti, 0, OCT);
    });
  }
}
function gauntlet(a, s, fore, gesture, load, t, detailed) {
  // Uncurl the fingers before a wave; the metacarpals follow the forearm
  // while the thumb opposes the fingers. A tablet stays braced in the grip.
  const open = load ? 0.05 : smooth(0.22, 0.87, gesture);
  const aim = load ? -0.53 : -fore * 0.83;
  tilt(0, 0, 0, aim, () => {
    plate(0, 0.003, 0, 0.076, 0.081, 0.081, navy);
    if (!detailed) return;
    bevel(0.033 * s, 0, 0, 0.021, 0.066, 0.069, a.coat);
    box(0.044 * s, 0.009, 0, 0.009, 0.018, 0.053, a.trim);
    for (let k = -1; k <= 1; k++) {
      const f = 0.42 - 0.372 * open + 0.043 * k + 0.04 * sin(t * 3.1 + a.id + k * 0.62);
      const p = [0.011 * s, -0.025, 0.026 * k];
      const elbow = V(p, [-0.029 * sin(f) * s, -0.029 * cos(f), 0.004 * open * k]);
      const end = V(elbow, [-0.024 * s * sin(3.2 * f), -0.024 * cos(3.2 * f), 0.004 * open * k]);
      bar(p, elbow, 0.021, ti, 0, 0.019, PLATE);
      pipe(V(elbow, [0, 0, -0.011]), V(elbow, [0, 0, 0.011]), 0.009, carbon, 0, HEX);
      bar(elbow, end, 0.017, a.trim, 0, 0.017, PLATE);
    }
    bar([-0.022 * s, 0.007, 0.02], [-0.051 * s, -0.018, 0.032], 0.022, ti, 0, 0.024, PLATE);
    bar([-0.051 * s, -0.018, 0.032], [-0.045 * s, -0.043, 0.025 + 0.014 * open], 0.018, a.trim, 0, 0.02, PLATE);
  });
}
