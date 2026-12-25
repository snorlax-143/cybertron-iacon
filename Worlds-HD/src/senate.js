function pressureHull() {
  // Chamber drums behind the ribs, skirt plating staggered by half a section.
  for (const [y, r, h, c, e] of [
    [-4.95, 7.8, 0.54, ink],
    [-4.56, 9.8, 0.34, steel],
    [-4.27, 10.3, 0.34, brass],
    [-4, 11.25, 0.38, nightBlue],
    [-3.63, 12.2, 0.48, ink],
    [-2.34, 12.05, 2.35, 0x331b39],
    [-1.18, 13.7, 0.35, ink],
    [-0.9, 14.2, 0.25, steel],
    [-0.5, 14.65, 0.61, nightBlue],
    [-0.17, 14.34, 0.25, basalt],
  ])
    perforated(y, r, h, c, e || 0);
  ring(11.91, -2.61, 0.29, 1.25, orange, 0.75, 48);
  ring(12.23, -3.34, 0.3, 0.13, fire, 0.86);
  ring(10.41, -4.27, 0.12, 0.13, orange, 0.84);
  around(32, (i) => {
    const heavy = i % 4 === 0,
      alt = i % 2 === 0,
      c = pick([steel, basalt, petrol]),
      h = rand(0.4, 1.5);
    plate(0, -4.1, 10.95, 2.02, 0.6, 1.2, basalt);
    box(0, -3.71, 12.05, 2.29, 0.4, 1.86, nightBlue);
    box(0, -3.41, 12.55, 2.25, 0.23, 1.26, c);
    for (let j = -1; j <= 1; j++) {
      drum(j * 0.62, -2.24, 12.34, 0.17, 1.96, j === 0 ? fire : orange, 0.65);
      drum(j * 0.62, -2.92, 12.34, 0.24, 0.2, brass);
      drum(j * 0.62, -1.62, 12.34, 0.25, 0.3, ink);
    }
    for (let j of [-1, 1]) box(j * 0.86, -2.24, 12.7, 0.16, 2.1, 0.31, ink);
    if (alt) {
      plate(0, -2.32, 13.07, 1.5, 2.38, 1, ink);
      plate(0, -2.27, 13.37, 1.25, 2.2, 0.78, c);
      box(0, -2.28, 13.79, 0.74, 1.65, 0.1, nightBlue);
      box(0, -2.09, 13.87, 0.14, 1, 0.07, heavy ? cyan : fire, 0.7);
      plate(0, -3.44, 12.93, 1.65, 0.35, 1.73, brass);
    } else {
      for (let j of [-1, 1]) bar([j * 1.02, -3.28, 12.82], [j * 0.18, -1.17, 13.17], 0.18, steel);
      box(0, -3.51, 12.85, 0.77, 0.13, 0.81, gold);
    }
    box(0, -1.08, 13.79, 2.71, 0.28, 1.58, ink);
    box(0, -0.9, 14.4, 2.75, 0.26, 0.62, c);
    if (heavy) {
      plate(0, -1.53, 14.12, 1.52, 2, 1.9, nightBlue);
      plate(0, -1.4, 14.73, 1.29, 1.5, 0.87, steel);
      for (let k = 0; k < 3; k++)
        box(0, -1.08 - k * 0.26, 15.18, 0.86, 0.12, 0.09, k ? ink : yellow, k === 0 ? 0.64 : 0);
    } else {
      box(0, -0.57, 14.62, 2.7, 0.52, 0.52, basalt);
      box(0, -0.53, 14.89, 1.78, 0.125, 0.08, alt ? chrome : cyan, alt ? 0 : 0.65);
    }
    plate(0, -0.21, 14.22, 2.77, 0.26, 1.55, c);
    box(0, -0.085, 14.82, 2.7, 0.13, 0.25, alt ? chrome : brass);
    if (i % 4 !== 0) for (let j of [-1, 1]) box(j * 0.97, 0.007, 14.74, 0.14, 0.11, 0.34, gold);
    if (i % 4 === 2) {
      plate(0, -2.6, 14.12, 1.44, h, 0.84, basalt);
      box(0, -2.6, 14.55, 0.49, h * 0.5, 0.08, ink);
    }
  });
  // Annular expansion joints separate moving plates from the fixed access roads.
  for (let k = 0; k < 4; k++) {
    const r = 6.6 + k * 2.16;
    around(48, (i) => {
      const road = abs(sin((i * PI) / 12)) * r < 3.6,
        c = pick([0x506886, 0x597590, 0x445e7b, 0x647e93]);
      if (k !== 0 || abs(i - 24) > 1) box(0, -0.038, r, 2 * (r - 0.55) * Math.tan(PI / 48) - 0.027, 0.13, 2.11, c);
      if (!road && rand() < 0.55) {
        box(0, 0.032, r - 0.67, 0.71, 0.03, 0.12, basalt);
        box(0.32, 0.052, r - 0.67, 0.2, 0.028, 0.08, chrome);
      }
      if (k === 3 && i % 3 === 0) box(0, 0.04, r + 0.76, 1.12, 0.06, 0.18, ink);
    });
  }
  around(4, (q) => {
    box(0, 0.025, q === 2 ? 10.845 : 10, 3.48, 0.18, q === 2 ? 9.03 : 10.72, ink);
    for (let s of [-1, 1]) {
      box(s * 1.56, 0.14, q === 2 ? 10.82 : 10, 0.28, 0.17, q === 2 ? 9.1 : 10.74, chrome);
      box(s * 1.32, 0.155, q === 2 ? 10.8 : 10, 0.1, 0.08, q === 2 ? 8.85 : 10.45, brass);
      for (let i = 0; i < 8; i++) {
        box(s * 1.53, 0.24, 5.48 + i * 1.29, 0.16, 0.04, 0.87, i % 3 === 0 ? yellow : cyan, 0.74);
        box(s * 1.74, 0.08, 5.53 + i * 1.29, 0.2, 0.37, 0.26, basalt);
      }
      for (let i = 0; i < 3; i++) {
        const z = 7.48 + i * 3.42;
        plate(s * 1.82, 0.13, z, 0.58, 0.31, 0.72, basalt);
        gateLight(s * 1.82, 0.26, z, 0.85);
      }
    }
    for (let i = q === 2 ? 2 : 0; i < 14; i++) {
      const z = 5.17 + i * 0.73;
      box(0, 0.145, z, 2.55, 0.15, 0.684, i % 4 ? steel : 0x6e8498);
      box(0, 0.225, z, 0.078, 0.021, 0.56, basalt);
      if (i % 3 === 1)
        for (let s of [-1, 1]) at(s * 0.28, 0.241, z, -s * 0.54, () => box(0, 0, 0, 0.59, 0.03, 0.115, yellow, 0.25));
    }
    plate(0, -0.29, 15.13, 3.72, 0.68, 1.21, nightBlue);
    box(0, 0.022, 15.31, 3.48, 0.21, 0.92, chrome);
    for (let i = -3; i <= 3; i++) box(i * 0.45, 0.15, 15.35, 0.24, 0.08, 0.63, i % 2 === 0 ? gold : ink);
    for (let s of [-1, 1]) {
      conduit(
        [
          [s * 2.42, 0.12, 5],
          [s * 2.42, 0.43, 6.06],
          [s * 2.42, 0.32, 8.12],
          [s * 2.47, 0.35, 10.2],
          [s * 2.48, 0.34, 12.9],
          [s * 2.42, 0.15, 14.37],
          [s * 2.34, -0.58, 14.97],
          [s * 2.34, -1.47, 14.86],
          [s * 2.19, -2.16, 13.27],
        ],
        0.21,
        brass,
        0,
        8,
        4,
        steel,
      );
      for (let k = 0; k < 4; k++) plate(s * 2.34, 0.06, 7 + k * 2.03, 0.91, 0.33, 0.49, ink);
    }
  });

  // Cutaway underneath the archives. The hidden part of the pressure hull is cut out in both depth passes.

  perforated(0.443, 7.99, 0.86, navy);
  perforated(0.883, 7.97, 0.114, 0x738797);
  ring(7.9, 0.6, 0.19, 0.23, champagne, 0, 88);
  ring(7.97, 0.364, 0.06, 0.07, glacier, 0.5, 88);

  at(0, 0, -4.32, 0, () => {
    drum(0, -3.52, 0, 1.66, 0.3, ink, 0, DISC);
    drum(0, -3.31, 0, 1.28, 0.15, cyan, 0.9, DISC);
    for (let j = 0; j < 8; j++) {
      ring(1.67, -3.25 + j * 0.54, 0.25, 0.48, j % 2 ? slate : navy, 0, 48);
      ring(1.58, -3 + j * 0.54, 0.09, 0.054, j % 3 ? copper : glacier, j % 3 ? 0 : 0.89, 48);
    }
    ring(1.687, 0.932, 0.31, 0.17, carbon, 0, 64);
    ring(1.676, 1.03, 0.26, 0.049, champagne, 0, 64);
    around(20, (i) => {
      pipe([0, -3.45, 1.48], [0, 0.88, 1.48], 0.062, i % 2 ? champagne : cyan, i % 2 ? 0 : 0.91);
      box(0, 1.23, 1.72, 0.051, 0.41, 0.073, navy);
      box(0, 1.39, 1.72, 0.074, 0.055, 0.092, honey, 0.72);
    });
    for (let y of [1.18, 1.38]) ring(1.72, y, 0.044, 0.037, ti, 0, 48);
  });
}
function dynWell() {
  at(0, 0, -4.32, turn, () => {
    for (let i = 0; i < 3; i++)
      at(0, -1.96 + i * 0.94, 0, (i % 2 ? -2.35 : 1.15) * turn, () => {
        ring(1.17, 0, 0.39, 0.29, slate, 0, 32);
        ring(1.04, 0.166, 0.1, 0.055, cyan, 0.8, 32, 4);
        around(12, (j) => {
          box(0, 0.13, 1.29, 0.28, 0.23, 0.31, j % 3 ? ti : champagne);
          box(0, 0.259, 1.29, 0.09, 0.037, 0.23, j % 3 ? glacier : honey, 0.66 + charge * 0.32);
        });
      });
    drum(0, -1.65, 0, 0.49, 3.12, glacier, 0.8 + 0.2 * charge, ROUND);
    drum(0, -0.12, 0, 0.61, 0.14, carbon, 0, ROUND);
    drum(0, 0.01, 0, 0.48, 0.15, arc, 0.9, ROUND);
  });
}

function parliament() {
  // Concourse paving, engraved brass compass and illuminated radial tramlines.
  for (let i = -11; i <= 11; i++)
    for (let j = -11; j <= 11; j++) {
      const x = i * 0.67,
        z = j * 0.67;
      if (hypot(x, z) > 7.64 || hypot(x, z + 4.32) < 2.06) continue;
      box(x, 0.941, z, 0.658, 0.018, 0.655, pick([0x8799a6, 0x8695a1, 0x91a0a8, 0x7c8f9e]), 0, 0.45);
      if ((i + 2 * j) % 5 === 0) {
        box(x - 0.162, 0.951, z - 0.21, 0.24, 0.006, 0.014, slate);
        box(x - 0.162, 0.951, z - 0.17, 0.24, 0.006, 0.014, champagne);
      }
    }
  at(0, 0, 4.28, 0, () => {
    drum(0, 0.948, 0, 1.71, 0.016, slate, 0, DISC);
    drum(0, 0.96, 0, 1.47, 0.015, 0x6f8794, 0, DISC);
    for (const [r, w, c] of [
      [1.66, 0.034, copper],
      [1.59, 0.032, honey],
      [1.48, 0.026, champagne],
      [0.68, 0.07, navy],
      [0.48, 0.026, honey],
    ])
      ring(r, 0.97, w, 0.013, c, c === honey ? 0.21 : 0, 72);
    around(48, (j) => {
      box(0, 0.971, 1.31, 0.028, 0.016, j % 3 ? 0.105 : 0.225, champagne);
      if (j % 6 === 0) for (let s of signs) bar([s * 0.13, 0.977, 0.58], [0, 0.977, 1.18], 0.028, enamel);
    });
    around(4, () => {
      box(0, 0.972, 0.27, 0.096, 0.019, 0.23, champagne);
    });
    drum(0, 0.969, 0, 0.114, 0.035, glacier, 0.42, HEX);
  });
  // Monumental stairs and the open entrance gallery.
  for (let k = 0; k < 8; k++) {
    let y = 0.947 + k * 0.09,
      z = 2.66 - 0.161 * k;
    box(0, (y + 0.98) / 2, z, 4.93, y - 0.9, 0.195, k % 2 ? ti : pearl);
    for (let s of signs) {
      box(1.935 * s, y + 0.046, z, 0.058, 0.012, 0.189, champagne);
      box(s * 2.385, y + 0.08, z, 0.137, 0.119, 0.175, slate);
      box(1.118 * s, y + 0.012, z + 0.105, 1.84, 0.02, 0.023, honey, 0.22);
    }
  }
  obstacle(0, -0.68, 11.87, 3.92, 5.85);
  obstacle(0, -0.8, 4.48, 3.35, 12.2);
  obstacle(0, 1.96, 4.88, 1.52, 1.76);
  wall(0, -0.65, 3.48, 12.45);
  for (let s of signs) wall(4.33 * s, -0.73, 1.74, 7.71);
  for (const [y, w, h, d, c] of [
    [1.12, 11.97, 0.45, 3.69, navy],
    [1.42, 11.79, 0.17, 3.66, champagne],
    [1.56, 11.65, 0.16, 3.58, pearl],
    [2, 10.82, 0.8, 3.15, slate],
    [2.55, 10.59, 0.28, 3.16, dusk],
    [2.71, 10.68, 0.086, 3.21, ti],
  ])
    armor(0, y, -0.61, w, h, d, c);
  // The high hall's silhouette is a pair of silver crescent sails around a luminous needle.
  at(0, 0, -0.69, 0, () => {
    shell(
      [
        [2.4, 4.5, 3.34],
        [4.2, 4.31, 3.1],
        [6.85, 3.19, 2.54],
        [8.7, 2.5, 2.06],
        [10.55, 1.18, 1.48],
      ],
      navy,
      0.23,
    );
    shell(
      [
        [7.21, 1.63, 1.72],
        [10.77, 0.958, 1.08],
        [11.38, 0.58, 0.72],
        [11.59, 0.32, 0.48],
      ],
      champagne,
      0.19,
    );
    shell(
      [
        [9.76, 0.38, 0.53],
        [11.9, 0.32, 0.31],
        [12.73, 0.092, 0.1],
      ],
      enamel,
      0.21,
    );
    for (let s of signs) {
      const curveS = (offset, w, depth, shift) => [
        [3.13, 1.13 * w, depth, 1.84 * s + offset, shift],
        [5.06, 1.08 * w, depth, 1.76 * s + offset, shift],
        [7.88, 0.74 * w, 0.83 * depth, 1.31 * s + offset, shift],
        [10.18, 0.47 * w, 0.73 * depth, 0.964 * s + offset, shift],
        [11.68, 0.25 * w, 0.39 * depth, 0.74 * s + offset, shift],
        [12.06, 0.096 * w, 0.28 * depth, 0.664 * s + offset, shift],
      ];
      shell(curveS(0, 1.13, 2.85, 0), pearl, 0.24, 0, 0.196);
      shell(curveS(0.39 * s, 0.27, 2.04, 0).slice(0, 5), ti, 0.21, 0, 0.067);
      for (let q of signs) {
        shell(
          curveS(-0.045 * s, 0.38, 0.16, 0).map((a, i) => [
            ...a.slice(0, 4),
            q * [1.45, 1.45, 1.209, 1.064, 0.579, 0.415][i],
          ]),
          champagne,
          0.22,
          0,
          0.046,
        );
        shell(
          curveS(0.08 * s, 0.1, 0.051, 0).map((a, i) => [
            ...a.slice(0, 4),
            q * [1.54, 1.54, 1.316, 1.152, 0.671, 0.507][i],
          ]),
          honey,
          0.25,
          0.56,
          0.018,
        );
      }
    }
    for (let q of [0, PI])
      at(0, 0, 0, q, () => {
        for (let k = 0; k < 17; k++) {
          let y = 4.42 + 0.343 * k,
            w = 1.94 - 0.065 * k,
            z = 1.57 - 0.125 * (y - 4.25);
          box(0, y, z, w, 0.205, 0.19, lapis, 0, 0.21);
          box(0, y + 0.069, z + 0.105, w, 0.034, 0.045, k % 4 ? azure : glacier, k % 4 ? 0.18 : 0.47);
          for (let s of signs) box(s * w * 0.426, y, z + 0.098, 0.06, 0.19, 0.066, honey, 0.28);
        }
        for (let s of signs)
          bar([s * 0.43, 4.18, 1.805], [s * 0.145, 10.49, 0.99], 0.098, enamel, 0, 0.112, PLATE, 0.22);
        bar([0, 4.44, 1.78], [0, 10.76, 0.877], 0.174, champagne, 0, 0.16, PLATE);
        bar([0, 5.19, 1.878], [0, 10.73, 0.977], 0.063, honey, 0.66);
        at(0, 6.87, 1.63, 0, () => {
          roll(0, 0, 0, PI / 4, () => plate(0, 0, 0, 1.14, 1.14, 0.24, dusk));
          emblem(0, 0, 0.147, 1.67, champagne, 0.38);
        });
        for (let s of signs) {
          bar([s * 0.66, 9.94, 1.164], [s * 0.39, 11.29, 0.617], 0.112, enamel);
          bar([s * 0.38, 10.91, 0.713], [0, 11.81, 0.252], 0.069, honey, 0.77);
        }
      });
  });
  // Civic wings with cantilevered reading rooms, service lifts and elevated accessways.
  for (let s of signs) {
    at(3.31 * s, 0, -0.56, 0, () => {
      shell(
        [
          [2.6, 2.89, 2.81],
          [4.51, 2.57, 2.68],
          [6.38, 1.84, 2.12, -0.16 * s],
          [7.49, 1.52, 1.73, -0.26 * s],
        ],
        slate,
      );
      for (let j = 0; j < 3; j++) {
        let x = (0.74 - j * 0.52) * s,
          h = 5.7 + j * 0.92 + (s < 0 ? 0.47 : 0);
        shell(
          [
            [2.68, 0.6, 2.97, x],
            [h - 1, 0.52, 2.38, x - 0.36 * s],
            [h, 0.38, 1.98, x - 0.56 * s],
            [h + 0.31, 0.21, 1.31, x - 0.66 * s],
          ],
          j === 1 ? ti : pearl,
          0.26,
          0,
          0.095,
        );
        for (let q of signs) {
          bar([x, 2.74, 1.51 * q], [x - 0.32 * s, h - 1, 1.225 * q], 0.133, navy, 0, 0.17);
          bar([x, 2.74, 1.607 * q], [x - 0.32 * s, h - 1, 1.318 * q], 0.051, j === 1 ? honey : glacier, 0.51);
          bar([x - 0.32 * s, h - 1, 1.247 * q], [x - 0.56 * s, h, 0.993 * q], 0.126, champagne);
        }
      }
      for (let j = 0; j < 9; j++) {
        let y = 2.89 + j * 0.343;
        box(s * (1.388 - j * 0.054), y, 0, 0.13, 0.196, 2.29 - j * 0.069, navy);
        box(s * (1.46 - j * 0.054), y, 0, 0.052, 0.06, 1.98 - j * 0.067, j % 2 ? honey : glacier, 0.24);
      }
    });
    at(s * 5.04, 0, -0.61, 0, () => {
      const top = s > 0 ? 5.02 : 5.59;
      armor(0, (top + 1.3) / 2, 0, 1.74, top - 1.23, 3.07, slate);
      for (let j = 0; j < 6; j++) {
        const y = 2 + j * 0.48;
        armor(0, y, 0, 1.82, 0.13, 3.2, j % 2 ? ti : enamel);
        box(0.904 * s, y + 0.176, 0, 0.063, 0.136, 2.77, lapis, 0, 0.19);
        box(0.952 * s, y + 0.17, 0, 0.044, 0.042, 2.49, glacier, 0.26);
      }
      for (let q of [0, PI])
        at(0, 0, 0, q, () => {
          transom(0, 3.23, 1.602, 1.16, 2.39, 7, 4);
          for (let a of signs) plate(a * 0.711, 3.21, 1.52, 0.19, 3.38, 0.39, pearl);
        });
      armor(0, top, 0, 1.94, 0.23, 3.29, enamel);
      armor(0, top + 0.13, 0, 1.62, 0.08, 2.9, navy);
      housing(0, top + 0.18, -0.48, 1.14, 0.45, 1.12, ti);
      mast(s * 0.46, top + 0.21, -0.99, 1.31, honey);
      for (let k = 0; k < 7; k++) box(0, top + 0.199, 0.365 + k * 0.114, 1.03, 0.08, 0.06, chrome);
      for (let x of [-0.58, 0.58]) {
        bar([x, 1.23, -1.84], [x, 5, -1.84], 0.126, champagne);
        bar([x, 1.23, -1.92], [x, 5, -1.92], 0.041, glacier, 0.52);
      }
    });
    for (let j = 0; j < 3; j++) {
      const z = -2.49 - j * 0.49;
      plate(3.65 * s, 1.91, z, 1.3, 1.98, 0.46, steel);
      box(3.65 * s, 2.72, z, 1.28, 0.11, 0.48, champagne);
    }
    at(3.65 * s, 0, -3.1, PI, () => {
      transom(0, 2.07, 0.65, 1.13, 1.14, 3, 4);
      armor(0, 3.02, 0, 1.5, 0.19, 1.57, pearl);
      emblem(0, 2.35, 0.73, 0.46, glacier, 0.65);
    });
    if (s === 1) {
      for (let i = 0; i < 3; i++)
        plate(0, 3.24 + i * 0.18, -2.25, 7.25, 0.13, 0.73, i === 1 ? glacier : ti, i === 1 ? 0.42 : 0);
      for (let j = 0; j < 13; j++) box(j * 0.48 - 2.88, 3.42, -2.626, 0.04, 0.35, 0.09, copper);
    }
    for (let k = 0; k < 3; k++) {
      let x = s * (2.24 + k * 0.72);
      shell(
        [
          [1.36, 0.68, 0.78, x, 1.19],
          [2.28, 0.471, 0.53, x, 1.24],
          [3.51, 0.59, 0.76, x * 0.941, 1.13],
          [4.5 - k * 0.44, 0.27, 0.39, x * 0.913, 0.89],
        ],
        enamel,
        0.26,
      );
      box(x, 2.143, 1.557, 0.102, 1.06, 0.068, copper);
      box(x, 2.169, 1.598, 0.041, 0.74, 0.045, honey, 0.69);
    }
    for (let x of [1.21, 1.66]) {
      plate(x * s, 2.82, 1.366, 0.241, 2.3, 0.49, pearl);
      box(x * s, 2.827, 1.632, 0.068, 1.82, 0.075, champagne);
    }
    transom(s * 2.97, 2.17, 1.062, 1.86, 1.08, 3, 6);
    lamp(s * 2, 2.21, 2.2, 3.4, 1.3);
  }
  armor(0, 2.35, 1.12, 2.25, 1.6, 0.47, carbon);
  for (let s of signs) {
    armor(s * 0.47, 2.39, 1.39, 0.89, 1.56, 0.139, lapis);
    box(s * 0.037, 2.38, 1.461, 0.043, 1.63, 0.032, honey, 0.72);
    for (let j = 0; j < 4; j++) box(s * (0.25 + 0.17 * j), 2.469, 1.469, 0.03, 1.43, 0.041, ti);
  }
  armor(0, 3.51, 1.31, 3.74, 0.34, 1.23, navy);
  armor(0, 3.74, 1.41, 3.86, 0.14, 1.18, champagne);
  emblem(0, 3.51, 1.977, 0.62, enamel, 0.27);
  for (let k = 0; k < 9; k++) box(0, 3.93 + k * 0.135, 1.047, 3.67 - 0.19 * k, 0.08, 0.58, ti);
}
// An original geometric script is modeled in small strips of light over shop doors.
function scriptBand(x, y, z, n, sc, c) {
  at(x, y, z, 0, () => {
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * sc,
        f = (i * 7 + n) % 5;
      box(u - sc * 0.22, 0, 0, sc * 0.093, sc * 0.79, 0.029, c, 0.71);
      box(u, sc * (f % 2 ? 0.16 : -0.21), 0, sc * 0.55, sc * 0.09, 0.029, c, 0.71);
      box(u + 0.22 * sc, sc * (f === 2 ? 0 : 0.15), 0, sc * 0.094, sc * (f === 2 ? 0.77 : 0.42), 0.029, c, 0.7);
      if (f > 1) box(u, 0.36 * sc, 0, sc * 0.11, sc * 0.1, 0.029, c, 0.88);
    }
  });
}
function kiosk(s) {
  const x = 4.91 * s,
    z = 3.45;
  obstacle(x, z, 1.54, 2.62, 3.07);
  at(x, 0.96, z, (-s * PI) / 2, () => {
    let accent = s === 1 ? copper : 0x3c9490;
    armor(0, 0.811, 0, 2.58, 1.62, 1.36, navy);
    armor(0, 1.67, 0, 2.73, 0.165, 1.53, pearl);
    armor(0, 1.852, -0.16, 1.86, 0.21, 0.92, slate);
    for (let j = 0; j < 5; j++) box(0.38, 2.016, -0.347 + j * 0.123, 0.71, 0.135, 0.069, ti);
    drum(-0.565, 2.026, -0.26, 0.299, 0.164, carbon, 0, ROUND);
    drum(-0.565, 2.132, -0.26, 0.238, 0.047, accent, 0, ROUND);
    for (let t of signs) {
      box(t * 1.17, 0.742, 0.7, 0.123, 1.558, 0.245, ti);
      box(t * 1.172, 0.79, 0.841, 0.038, 1.26, 0.047, honey, 0.63);
      box(1.29 * t, 0.673, 0, 0.082, 0.91, 0.8, carbon);
      for (let k = 0; k < 6; k++) box(1.35 * t, 0.297 + 0.14 * k, 0, 0.063, 0.041, 0.71, ti);
    }
    box(0, 1.386, 0.72, 2.25, 0.361, 0.159, carbon);
    scriptBand(0.284, 1.391, 0.811, s === 1 ? 6 : 4, 0.219, s === 1 ? honey : glacier);
    emblem(-0.814, 1.392, 0.823, 0.289, enamel, 0.51);
    armor(0, 1.18, 0.853, 2.57, 0.109, 0.631, accent);
    box(0, 1.115, 1.127, 2.39, 0.054, 0.062, honey, 0.81);
    for (let j = -2; j <= 2; j++) {
      box(j * 0.419, 0.75, 0.683, 0.374, 0.71, 0.053, lapis, 0, 0.21);
      box(j * 0.419, 0.334, 0.735, 0.401, 0.62, 0.12, slate);
      box(j * 0.419, 0.658, 0.816, 0.281, 0.031, 0.033, honey, 0.52);
      drum(j * 0.419, 0.819, 0.84, 0.077, 0.287, j % 2 ? copper : glacier, j % 2 ? 0 : 0.47);
      drum(j * 0.419, 0.969, 0.84, 0.086, 0.053, ti);
    }
    armor(0, 0.613, 0.831, 2.31, 0.129, 0.336, ti);
    box(0, 0.165, -0.691, 2.19, 0.161, 0.116, accent);
  });
  lamp(3.99 * s, 1.972, 3.416, 2.57, 1.01);
}

// Service posts with a hinged inspection hatch on the west side.
function post(x, y, z, s = 1, active = false) {
  at(x, y, z, 0, () => {
    drum(0, 0.11, 0, 0.123, 0.22, carbon, 0, HEX);
    drum(0, 0.31, 0, 0.098, 0.31, copper, 0, HEX);
    pipe([0, 0.44, 0], [0, 1.48, 0], 0.041, slate);
    drum(0, 1.48, 0, 0.076, 0.16, champagne);
    bar([0, 1.52, 0], [-s * 0.27, 1.659, 0], 0.074, ti);
    plate(-s * 0.261, 1.651, 0, 0.33, 0.095, 0.166, carbon);
    if (!active) box(-s * 0.26, 1.589, 0, 0.27, 0.058, 0.12, honey, 0.75);
  });
}

function shops() {
  for (let s of signs) kiosk(s);

  post(-3.36, 0.95, 5.6, -1, true);
  post(3.36, 0.95, 5.6);
  for (let s of signs) {
    for (let k = 0; k < 4; k++) {
      let z = 2.95 + k * 0.97;
      box(s * 2.395, 0.962, z, 0.067, 0.018, 0.899, champagne);
      box(s * 2.27, 0.962, z, 0.043, 0.019, 0.899, glacier, 0.19);
    }
    for (let j = 0; j < 3; j++) box(s * (2.13 + j * 0.174), 0.962, 5.966, 0.032, 0.012, 0.491, copper);
  }
}
