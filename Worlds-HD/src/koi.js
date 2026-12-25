// The moving station emblem is a suspended kinetic sculpture. Its scales, whiskers, fin rays
// and split tail follow one undulating three-dimensional centreline.
const enamelRed = 0xf32543,
  peony = 0xec1762,
  brightGold = 0xffad40,
  coral = 0xfa5046,
  cream = 0xffe8bf,
  indigo = 0x512744;
function koiCentre(t) {
  return [-0.571 + 0.713 * sin(t * 0.381), 10.483 + 0.417 * sin(0.857 * t), -10.91 + 0.412 * cos(0.371 * t)];
}
function moonKoi(t) {
  const centre = koiCentre(t);
  const knots = [
    [-2.21, 0.083, 0.143, 0.161],
    [-1.711, 0.063, 0.256, 0.286],
    [-1.028, 0.021, 0.386, 0.449],
    [-0.268, 0.046, 0.499, 0.621],
    [0.404, 0.031, 0.553, 0.701],
    [0.896, 0.036, 0.557, 0.642],
    [1.381, -0.014, 0.463, 0.555],
    [1.779, -0.111, 0.324, 0.328],
    [1.913, -0.169, 0.204, 0.144],
  ];
  const wave = (z) => max(0, 1.94 - z) ** 1.541 * 0.055 * sin(t * 2.143 + z * 1.577);
  const spine = (z, x = 0, y = 0) => [wave(z) + x, y + 0.102 * sin(t * 1.327 + z * 0.779), z];
  const mark = (p, j, k = 1) => spine(p[0], p[2] * sin(j) * k, p[1] + p[3] * cos(j) * k);
  const flare = phase(trainTime(t), 1, 2.51, 4.366, 6.71);
  at(...centre, 1.341 + 0.19 * sin(0.64 * t), () =>
    tilt(0, 0, 0, -0.154 + 0.12 * sin(t), () =>
      scale(1.286, () => {
        bounceOrb(...spine(0.417), 0.501, 0.622, 1.226, enamelRed, 0.416);
        bounceOrb(...spine(-1.124), 0.368, 0.421, 0.827, cream, 0.374);
        const rings = Array.from({ length: 23 }, (_, i) => spline(knots, i / 22));
        let prev;
        for (let j = 0; j < rings.length; j++) {
          let v = rings[j],
            p = Array.from({ length: 21 }, (_, m) => mark(v, (TAU * m) / 20));
          if (prev)
            for (let m = 0; m < 20; m++) {
              const back = m <= 4 || m >= 15,
                side = m < 7 || m > 12;
              const redZone = (j < 6 && j > 2) || (j >= 9 && j <= 13) || (j >= 16 && j <= 19);
              let col = back ? (redZone ? peony : coral) : side ? (redZone ? enamelRed : cream) : cream;
              if (m === 6 || m === 13) col = brightGold;
              panel(prev[m], prev[m + 1], p[m + 1], p[m], col, 0.322 + flare * 0.156, 0.286, 0.472, 14);
              if (j === 5 || j === 10 || j === 14 || j === 18 || j === 22)
                pipe(p[m], p[m + 1], j === 18 ? 0.029 : 0.016, j === 14 ? peony : brightGold, 0.783, HEX);
            }
          prev = p;
        }
        for (let s of LR) {
          for (let j = 4; j < 17; j++) {
            for (let i = 0; i < 5; i++) {
              const angle = s * (0.613 + 0.317 * i + (j % 2) * 0.146);
              let v = rings[j],
                p = mark(v, angle, 1.012);
              let c = j % 6 < 2 ? pearl : i === 4 ? brightGold : i === 3 ? coral : peony;
              roll(...p, -angle, () => orb(0, 0, 0, 0.103, 0.046, 0.136, c, 0.366, 0.209, 0.42, 14, LOBE));
              if (i === 1 || i === 4) orb(...p, 0.061, 0.039, 0.067, brightGold, 0.877, 0.283, 0.446, 14, LOBE);
            }
          }
          mount(sideName(s) + '眼', spine(1.5, s * 0.392, 0.028), () => {
            at(...spine(1.5, s * 0.392, 0.028), s * 1.286, () =>
              tilt(0, 0, 0, PI / 2, () => {
                drum(0, 0, 0, 0.142, 0.071, navy, 0, ROUND);
                hoop(0, 0.033, 0, 0.145, brightGold, 1.248);
                drum(0, 0.047, 0, 0.097, 0.038, 0x0e1129, 0, DISC);
                drum(0, 0.063, 0.026, 0.043, 0.037, turq, 1.94, ROUND);
              }),
            );
          });
          let whisker = [
            spine(1.823, 0.157 * s, -0.248),
            spine(2.087, 0.293 * s, -0.251),
            spine(1.915, 0.672 * s, -0.472),
            spine(1.013, 0.981 * s, -0.617),
            spine(0.573, 1.468 * s, -0.586 + 0.196 * sin(t * 2.187 + s)),
          ];
          const pulse = mod(t * 0.772 + s * 0.127, 1);
          const filament = spline(whisker, pulse);
          splat(filament, [0.039, 0.033, 0.036], cream, sin(pulse * PI) * 0.821, 2.667);
          mount(sideName(s) + '须', whisker[0], () => {
            sweep(whisker, (u) => 0.027 - 0.014 * u, brightGold, 0.992, 7, 4, 0.32, 0.482);
          });
          const a = spine(0.852, 0.491 * s, -0.063),
            b = spine(0.252, 0.426 * s, -0.379);
          let prev;
          mount(sideName(s) + '胸鳍', a, () => {
            for (let i = 0; i <= 9; i++) {
              let u = i / 9,
                k = sin(u * PI),
                root = mix(a, b, u),
                tip = spine(
                  0.256 - u * 1.26,
                  s * (0.834 + 0.649 * k),
                  -0.34 - 0.761 * k + 0.306 * k * sin(3.168 * t + s * 1.51),
                );
              if (prev) panel(prev[0], prev[1], tip, root, i % 2 ? peony : 0xb32358, 0.552, 0.31, 0.582, 14);
              pipe(root, tip, 0.017, i % 3 === 0 ? brightGold : 0xff714f, 0.99, HEX);
              prev = [root, tip];
            }
          });
          // Forked tail fans, with inertial lag increasing towards the tip.
          prev = null;
          mount(s < 0 ? '下尾鳍' : '上尾鳍', spine(-2.047, 0, 0.083), () => {
            for (let j = 0; j <= 10; j++) {
              let u = j / 10,
                a = spine(-2.047 - u * 0.09, 0, 0.083 + 0.132 * s * u);
              let z = -3.136 - 0.972 * u + 0.226 * u * u;
              const tip = spine(
                z,
                0.268 * sin(u * 3.082 - t * 2),
                0.09 + s * (0.103 + 1.109 * u + 0.17 * sin(u * PI)) + 0.13 * sin(3.01 * t + u),
              );
              if (prev) {
                panel(prev[0], prev[1], tip, a, j % 4 <= 1 ? enamelRed : peony, 0.567, 0.329, 0.47, 14);
                pipe(prev[1], tip, 0.021, brightGold, 0.879, HEX);
              }
              if (j % 2 === 0) {
                const h = mod(t * 1.522 + j * 0.744 + s * 0.227, 1);
                const q = V(tip, [0.131 * sin(j + t + h * 5) * h, 0.417 * s * h * h, -h * (0.974 + 0.628 * u)]);
                wisp(
                  q,
                  V(q, [0, 0.114 * h * s, -0.146]),
                  0.024 * (1 - h * 0.631),
                  j === 10 ? brightGold : peony,
                  0.629 * (1 - h),
                  1.452,
                );
                puff(q, 0.021, brightGold, (1 - h) * 0.778, 1);
              }
              pipe(a, tip, 0.014, j % 4 ? 0xf67956 : brightGold, 0.911, HEX);
              prev = [a, tip];
            }
          });
        }
        let last;
        mount('背鳍', spine(0.05, 0, 0.56), () => {
          for (let i = 0; i < 13; i++) {
            let u = i / 12,
              p = rings[i + 4],
              a = mark(p, 0),
              b = spine(p[0] - 0.332, 0.123 * sin(i * 0.55 - t * 2), p[1] + p[3] + 0.348 * sin(PI * u));
            if (last) panel(last[0], last[1], b, a, peony, 0.48, 0.321, 0.467, 14);
            pipe(a, b, 0.026, brightGold, 0.861, HEX);
            last = [a, b];
          }
        });
        orb(...spine(1.913, 0, -0.172), 0.212, 0.139, 0.067, ember, 0.573, 0.419, 0.227, 14);
        for (let j = 0; j < 149; j++) {
          let u = mod(t * 0.331 + noise1(j * 73), 1);
          const a = noise1(j + 5) * TAU,
            r = 0.53 + u * 1.134;
          puff(
            spine(1.774 - u * 6.473, cos(a) * r, sin(a) * r),
            0.017 + 0.031 * noise1(j * 167),
            j % 3 ? rose : brightGold,
            1.844 * sin(u * PI),
            1,
          );
        }
      }),
    ),
  );
  light(...centre, 7.77, rose, 2.39);
  puff(centre, 4.512, 0xff315d, 0.413, 2);
}
