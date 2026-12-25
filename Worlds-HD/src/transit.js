// Overhead commuter line. Signal chase, brake sequence and the train share the same clock.
let callAt = -100;
function viaduct() {
  let z = crossing,
    y = stationDeck;
  for (let s of LR) {
    for (let j = 0; j < 4; j++) {
      let x = s * (6.303 + j * 13.348);
      at(x, 0, z, 0, () => {
        bevel(0, 2.445, 0, 0.946, 5.531, 2.399, gun, 0, 0.411, 0.392, 1);
        cut(0, 0.393, 0, 1.669, 0.796, 3.126, navy);
        cut(0, 4.924, 0, 2.496, 0.946, 3.374, gun);
        for (let m of LR) {
          bar([0, 3, 0.633 * m], [s * 2.58, 5.359, 0.633 * m], 0.45, iron, 0, 0.611, CUT);
          box(m * 0.38, 2.887, 1.221, 0.082, 4.112, 0.061, turq, 0.728);
          for (let k = 0; k < 5; k++)
            roll(0, 1.208 + k * 0.291, m * 1.206, 0.35, () =>
              box(0, 0, 0, 0.661, 0.159, 0.04, k % 2 ? black : lemon, 0.18),
            );
        }
        type('07', 0, 3.877, 1.264, 0.377, ice, 0.436);
      });
    }
  }
  bevel(0, y - 0.651, z, 114, 0.847, 3.135, navy, 0, 0.323, 0.58, 1);
  for (let m of LR) {
    box(0, y - 0.132, z + m * 1.452, 111, 0.289, 0.463, gun, 0, 0.288, 0.622, 1);
    box(0, y - 0.175, z + m * 1.681, 111, 0.063, 0.102, azure, 0.714);
    box(0, y - 1.058, z + m * 1.137, 111, 0.078, 0.136, ice, 0.618);
    box(0, y - 0.037, z + m * 0.816, 111, 0.083, 0.115, steel);
    for (let i = -19; i <= 19; i++) {
      let x = i * 2.63;
      cut(x, y - 0.621, z + m * 1.592, 2.433, 0.731, 0.171, gun);
      box(x, y - 0.71, z + m * 1.714, 2.115, 0.033, 0.028, 0x32b9c6, 0.781);
      for (let j = 0; j < 3; j++)
        box(x - 0.941 + j * 0.18, y - 0.46, z + m * 1.684, 0.123, 0.108, 0.059, j === 0 ? scarlet : zinc, 0.553);
    }
  }
  for (let i = -8; i <= 8; i++) {
    let x = i * 3.14;
    box(x, y - 1.14, z, 0.213, 0.185, 3.18, bluegrey);
    for (let s of LR) box(x + 1.448, y - 1.14, z + s * 0.666, 2.211, 0.093, 0.166, ice, 0.587);
    if (i % 3 === 0) lamp(x, y - 1.339, z, 7.141, azure, 1.786);
  }
  for (let s of LR) {
    at(0, y - 0.924, z + 1.834 * s, s === 1 ? 0 : PI, () => {
      poster('南港站', -0.127, 0, 0, 0.758, turq, bluegrey, false, false, 1.27, 'SOUTH QUAY   07');
      for (let k of LR)
        poster(k === 1 ? '>>' : '<<', k * 3.887, 0.123, 0.08, 0.494, amber, navy, false, false, 0.794);
    });
  }
  for (const x of [-14.421, 13.325]) box(x, 9.451, z, 0.236, 7.085, 0.236, iron);
  // Each continuous rail spans both pylons.
  for (const p of LR)
    cable(
      [
        [-22, 11.17, z + p * 0.442],
        [-14.421, 12.246, z + p * 0.442],
        [-2, 10.906, z + p * 0.442],
        [13.325, 12.246, z + p * 0.442],
        [28, 10.381, z + p * 0.442],
      ],
      0.044,
      zinc,
    );
}

function tramUnit(i) {
  let c = i % 2 ? 0x96bac5 : 0x7c99b3,
    k = i % 2 ? turq : 0x3cbcee;
  at(0, 0, 0, PI / 2, () => {
    hull(
      [
        [-4.049, 1.34, 1.086, 1.112],
        [-3.79, 1.34, 1.21, 1.207],
        [3.287, 1.34, 1.211, 1.207],
        [4.013, 1.197, 1.09, 0.938],
      ],
      c,
      0,
      0.337,
      0.528,
      1,
    );
    bevel(0, 0.448, 0, 2.444, 0.481, 7.694, navy);
    bevel(0, 2.462, -0.132, 2.217, 0.272, 7.416, gun);
    for (let m of LR) {
      box(m * 1.209, 1.534, 0, 0.111, 1.089, 7.162, black);
      box(m * 1.26, 0.888, -0.06, 0.102, 0.193, 7.355, 0xab293c);
      box(m * 1.268, 2.128, 0, 0.062, 0.059, 7.242, k, 1.063);
      for (let j = 0; j < 7; j++) {
        let z = -3.061 + j * 0.991;
        let door = j === 2 || j === 5;
        if (door) box(m * 1.24, 1.19, z, 0.087, 1.879, 0.959, bluegrey);
        cut(
          m * 1.268,
          1.548,
          z,
          0.074,
          door ? 0.693 : 0.813,
          0.84,
          (i + j) % 4 ? 0x5fd7ef : pearl,
          (i + j) % 4 ? 0.627 : 0.467,
          0.162,
          0.316,
          7,
        );
        if (door) {
          box(m * 1.314, 1.34, z, 0.047, 1.831, 0.034, navy);
          box(m * 1.312, 0.718, z, 0.073, 0.138, 0.687, amber, 0.595);
        } else if ((i + j) % 3) {
          orb(m * 1.308, 1.528, z - 0.096, 0.064, 0.13, 0.103, midnight, 0, 0.49, 0.044, 3, LOBE);
          box(m * 1.313, 1.283, z - 0.111, 0.062, 0.33, 0.337, navy);
        }
      }
      for (let j of LR) {
        const z = 2.62 * j;
        bevel(m * 0.714, 2.671, z, 0.759, 0.208, 1.296, gun);
        for (let k = 0; k < 8; k++)
          box(0.708 * m, 2.796, z - 0.533 + 0.148 * k, 0.627, 0.047, 0.088, platinum, 0, 0.237, 0.697);
        for (let k of LR) {
          const a = z + k * 0.376;
          tilt(m * 0.88, 0.188, a, 0, () =>
            roll(0, 0, 0, -PI / 2, () => {
              drum(0, 0, 0, 0.204, 0.286, carbon, 0, ROUND);
              drum(0, 0.15 * m, 0, 0.145, 0.053, gun, 0, OCT);
              hoop(0, 0.181 * m, 0, 0.132, platinum, 0, WIRE);
            }),
          );
        }
      }
      box(m * 0.997, 0.458, 0, 0.14, 0.089, 7.81, azure, 0.642);
      for (let n of LR) box(m * 0.337, 2.628, n * 2.458, 1.334, 0.236, 1.462, midnight);
      if (i === 0) box(m * 0.78, 0.784, 4.059, 0.381, 0.132, 0.078, ice, 1.918);
    }
    if (i === 0) {
      tilt(0, 1.612, 3.794, -0.469, () => {
        cut(0, 0, 0, 2.119, 0.986, 0.122, black);
        box(0, 0.081, 0.081, 1.977, 0.66, 0.091, 0x224769, 0.271, 0.18, 0.77, 7);
      });
      type('N7', 0, 1.067, 4.061, 0.222, ice, 0.817);
      box(0, 0.631, 4.012, 1.164, 0.057, 0.124, azure, 1.255);
    } else box(0, 0.998, 4.047, 1.883, 1.569, 0.513, navy);
    box(0, 1.179, -4.052, 1.874, 1.678, 0.309, black);
  });
}
let trainAssembly;
function trainTime(t) {
  if (callAt > -90 && !tour) return mod(t - callAt + 1.096, 16);
  return tour ? (t < 13.44 ? t + 1.162 : t < 29.92 ? t - 13.44 : t - 29.92) : mod(t + 3.315, 16);
}
function trains(t) {
  let d = trainTime(t),
    a = phase(d, 0, 0.912, 7.356, 8.892);
  if (d < 10.65) {
    let x = -42.6 + d * 15.821;
    at(x, stationDeck + 0.069, crossing, 0, trainAssembly);
    trainWake(x, t);
    for (let j = 0; j < 6; j++)
      light(x - 4 - 8.247 * j, stationDeck + 1.164, crossing + 1.671, 4.863, j % 2 ? azure : turq, 0.726);
    puff([x + 3.83, stationDeck + 0.804, crossing + 1.291], 0.687, ice, 0.938, 0, 2.056, PI / 2);
  }
  for (let j = -12; j <= 12; j++) {
    const x = j * 1.561,
      u = mod(t * 1.729 - j * 0.095, 1),
      s = 1 - smooth(0.091, 0.642, u);
    box(x, stationDeck - 0.185, crossing + 1.819, 1.357, 0.119, 0.087, a > 0.14 ? amber : turq, 0.42 + s * a * 1.532);
    if (abs(j) > 3 && abs(j) < 6) light(x, stationDeck - 0.776, crossing + 1.928, 6.081, amber, s * a * 3.21);
  }
}
function station() {
  viaduct();
  trainAssembly = prefab(() => {
    for (let i = 0; i < 6; i++) at(-8.26 * i, 0, 0, 0, () => tramUnit(i));
  });
}
