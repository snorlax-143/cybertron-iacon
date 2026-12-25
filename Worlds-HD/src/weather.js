function atmosphere(t, c) {
  const eye = c.eye,
    side = norm(cross(norm(sub(c.target, c.eye)), Y)),
    h = dot(side, [0.243, 0, 0.105]);
  // The wind component is integrated from the same rain seed as the ground contact time.
  for (let i = 0; i < (low ? 1730 : 3870); i++) {
    let a = noise1(i + 1173),
      b = noise1(3 * i + 8366),
      x = 13.68 * (a - 0.5),
      z = -27 + 44 * b;
    if (i > 2641 || i % 7 === 3) z = -56 + noise1(i + 34) * 84;
    const H = 16,
      q = t * (0.7681 + 0.349 * noise1(i + 9973)) + noise1(i * 8447),
      u = mod(q, 1),
      speed = 0.586 + 0.643 * noise1(i * 7);
    x += 1.016 * sin(a * 94.84 + z * 0.047) + 1.88 * u;
    let y = H * (1 - u),
      p = [x, y, z + 0.53 * u],
      d = dist(p, eye);
    landedDrop(i, x + 1.88 * (1 - u), z + 0.53, 0.7681 + 0.349 * noise1(i + 9973), u, eye);
    if (d < 1.16 || (abs(x) > 6.641 && y < 6)) continue;
    let fade = smooth(1.237, 3.451, d) * (1 - smooth(19.41, 44.735, d)) * (1 - smooth(0.821, 0.995, 1 - u));
    let col = x > 3.64 && z > -9 && z < 2 ? 0xff9974 : x > 1.62 ? 0xbaa7ee : 0x79dcfc;
    let intensity = 0.131 + 0.416 * noise1(i * 21 + 91);
    puff(p, 0.0038 + 0.0039 * speed, col, fade * intensity, 1, 18.184 * speed, h * 0.515 + 0.012 * sin(x));
  }
  for (let [pos, sz, col] of lanterns) {
    puff(pos, sz * 0.938, col, 0.277, 0);
  }
}
function drone(x, y, z, r, s, lit) {
  at(x, y, z, r, () =>
    scale(s, () => {
      hull(
        [
          [-0.92, 0.035, 0.313, 0.204],
          [-0.321, 0.107, 0.534, 0.296],
          [0.345, 0.063, 0.529, 0.232],
          [0.883, 0.066, 0.281, 0.063],
        ],
        deep,
        0,
        0.318,
        0.546,
        14,
      );
      hull(
        [
          [-0.348, 0.213, 0.27, 0.076],
          [-0.137, 0.326, 0.327, 0.217],
          [0.724, 0.089, 0.267, 0.067],
        ],
        0x0b1d34,
        0,
        0.12,
        0.434,
        14,
      );
      for (let j of LR) {
        tilt(j * 0.436, 0.047, -0.714, PI / 2, () => {
          drum(0, 0, 0, 0.128, 0.44, gun, 0, ROUND);
          for (let k = 0; k < 3; k++) hoop(0, -0.083 - 0.058 * k, 0, 0.134, platinum, 0, WIRE);
          drum(0, -0.217, 0, 0.081, 0.059, lit, 2.044, ROUND);
          wisp([0, -0.29, 0], [0, -1.619, 0], 0.059, lit, 0.662, 1.797);
        });
        cut(j * 0.483, 0, -0.073, 0.242, 0.288, 1.271, iron);
        box(j * 0.605, 0, -0.117, 0.026, 0.063, 0.925, lit, 0.724);
        box(j * 0.427, 0.035, 0.593, 0.148, 0.089, 0.052, ice, 1.134);
        cut(j * 0.457, 0.059, -0.741, 0.214, 0.122, 0.091, lit, 1.423);
        puff([j * 0.453, 0.081, -0.842], 0.347, lit, 0.844, 2);
      }
    }),
  );
}
function flyingLane(t) {
  for (let j = 0; j < 34; j++) {
    let z = -37.965 + (j % 7) * 11.171,
      u = mod(t * (0.051 + 0.019 * noise1(j + 61)) + j * 0.734, 1),
      s = j % 2 ? 1 : -1;
    if (j % 3 === 0) {
      const x = j % 2 ? 2.677 : -3.052;
      drone(x, 14.084 + 3.448 * noise1(j + 249), s * (u * 116 - 58), s === 1 ? 0 : PI, 0.965, j % 2 ? magenta : turq);
    } else {
      let y = 16.821 + 0.47 * j + (j % 2 ? 5.48 : 0);
      const x = s * (u * 182 - 91);
      if (abs(x) < 15) drone(x, y, z, (s * PI) / 2, 0.872, j % 4 === 1 ? amber : rose);
    }
  }
  // The express lane clears the umbrellas but runs beneath the bridge deck.
  for (let s of LR)
    for (let j = 0; j < 3; j++) {
      const x = shuttle(s, j, streetTime(t));
      drone(x, 3.547, crossing + s * 3.052, s * PI * 0.5, 1.127, s === 1 ? rose : turq);
    }
}
function shuttle(s, j, t) {
  const axis = s > 0 ? 6.316 : 4.79;
  return -2.45 + s * (mod((t - axis) * 8.9 + j * 28.9, 86.7) - 43.35);
}
