// Adult pedestrians use articulated hip, knee, wrist and elbow chains. Each rain shield is
// carried by the right hand. Ribs, handle and crown share a single moving transform.
const outfits = [
  [0x122539, 0x305d77, turq, 0xd99774, 0x201626],
  [0x661c44, 0x9e2761, rose, 0xaf6c4f, 0x773056],
  [0x2e2245, 0x53458b, iris, 0xa86347, 0x10131f],
  [0x936027, 0xc78235, amber, 0xc27c5b, 0x422237],
  [0x26354c, 0x468080, ice, 0x754637, 0x261e23],
  [0x4a2931, 0xbc3932, scarlet, 0xe1a579, 0x305164],
  [0x242436, 0x324155, azure, 0xb7785b, 0x303654],
  [0x44354b, 0x88304c, 0xff7555, 0x754739, 0x151527],
];
const outerwear = lathe(
  [
    [-0.5, 0],
    [-0.496, 0.504],
    [-0.367, 0.487],
    [-0.063, 0.385],
    [0.27, 0.475],
    [0.388, 0.476],
    [0.49, 0.322],
    [0.5, 0],
  ],
  14,
);
const faceMesh = lathe(
  [
    [-0.5, 0],
    [-0.443, 0.27],
    [-0.328, 0.414],
    [-0.1, 0.471],
    [0.243, 0.492],
    [0.449, 0.314],
    [0.5, 0.151],
    [0.5, 0],
  ],
  16,
);
const personPart = (id, x, y, z, w, h, d, col) => obj(id, x, y, z, w, h, d, col, 0, 0.675, 0.094, 3);
const skinPart = (x, y, z, w, h, d, c) => orb(x, y, z, w, h, d, c, 0, 0.692, 0.032, 3, ORB);
function rainShield(c, lit, id) {
  const n = 12;
  const point = (i, u) => {
    let a = (TAU * i) / n;
    return [0.726 * u * sin(a), 0.216 - 0.141 * u * u - 0.206 * u, 0.726 * u * cos(a)];
  };
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) {
      const u = k / 3,
        v = (k + 1) / 3,
        color = i % 4 === 0 ? tint(c, 1.37) : i % 2 ? c : dye(c, navy, 0.28);
      panel(point(i, u), point(i + 1, u), point(i + 1, v), point(i, v), color, 0.039, 0.303, 0.39, 14);
      pipe(point(i, u), point(i, v), 0.007, k === 0 ? steel : gun, 0, HEX);
    }
    pipe(point(i, 1), point(i + 1, 1), 0.014, lit, 0.864, HEX);
    let p = point(i, 1);
    pipe(p, V(p, [0, -0.047, 0]), 0.013, lit, 0.316, HEX);
    if (i % 2 === 0) pipe([0, -0.125, 0], point(i, 0.638), 0.0065, zinc, 0, HEX);
  }
  drum(0, 0.231, 0, 0.055, 0.083, steel, 0, OCT);
  drum(0, 0.282, 0, 0.031, 0.067, lit, 0.847, HEX);
  drum(0, -0.364, 0, 0.015, 1.175, zinc, 0, OCT);
  drum(0, -0.981, 0, 0.032, 0.163, black, 0, ROUND);
}
let umbrellas;
function makePeople() {
  umbrellas = outfits.map(([a, b, k], i) => prefab(() => rainShield(dye(a, b, 0.426), k, i)));
}
function headUnit(id, vendor, lean, t) {
  let [c, b, lit, skin, hair] = outfits[id % 8],
    helmet = id % 3 === 1 && !vendor;
  faceImplants(id, lit, skin, t, helmet, vendor);
  personPart(faceMesh, 0, 0, 0, 0.294, 0.38, 0.269, skin);
  skinPart(0, -0.026, 0.122, 0.03, 0.044, 0.034, tint(skin, 1.06));
  skinPart(0, 0.086, -0.017, 0.164, 0.156, 0.152, hair);
  for (let s of LR) {
    skinPart(0.139 * s, -0.033, 0.004, 0.033, 0.055, 0.037, skin);
    if (!helmet) {
      roll(0.071 * s, 0.013, 0.126, s * 0.128, () => skinPart(0, 0, 0, 0.039, 0.008, 0.011, hair));
      box(s * 0.104, -0.057, 0.095, 0.036, 0.018, 0.032, lit, 0.807);
    }
    skinPart(s * 0.126, 0.028, -0.014, 0.043, 0.109, 0.107, hair);
    if (id % 2 && !vendor) skinPart(s * 0.067, -0.036, -0.1, 0.091, 0.216, 0.081, hair);
    if (!vendor)
      at(0.152 * s, -0.007, 0.005, (s * PI) / 2, () =>
        tilt(0, 0, 0, PI / 2, () => {
          drum(0, 0.008, 0, 0.075, 0.054, black, 0, ROUND);
          drum(0, 0.036, 0, 0.047, 0.019, zinc, 0, OCT);
          hoop(0, 0.049, 0, 0.043, lit, 0.841);
        }),
      );
  }
  if (vendor) {
    drum(0, 0.062, 0, 0.158, 0.061, pearl, 0, DISC, 0.79, 0.018, 3);
    box(0, 0.06, 0.167, 0.116, 0.032, 0.022, scarlet, 0.377);
    tilt(0, 0.103, -0.095, -0.242, () => {
      cut(0, 0.05, -0.018, 0.151, 0.097, 0.137, black);
      box(0, 0.049, -0.106, 0.14, 0.027, 0.113, vermilion);
    });
    skinPart(0, -0.091, 0.104, 0.053, 0.012, 0.019, oxide);
  } else if (helmet) {
    cut(0, -0.017, 0.094, 0.341, 0.127, 0.14, black);
    cut(0, 0.0, 0.158, 0.302, 0.062, 0.029, lit, 0.626);
    for (let i = -3; i <= 3; i++) box(0.036 * i, -0.003, 0.176, 0.006, 0.046, 0.013, black, 0.106);
    cut(0, -0.118, 0.061, 0.214, 0.105, 0.132, gun);
  } else if (id % 3 === 0) {
    cut(0, -0.092, 0.101, 0.198, 0.119, 0.107, black);
    for (let j = -2; j <= 2; j++) box(j * 0.028, -0.089, 0.157, 0.011, 0.046, 0.011, lit, 0.674);
  } else {
    skinPart(0, -0.094, 0.099, 0.037, 0.01, 0.023, 0x783534);
    ballStud(0.141, -0.097, 0.049, 0.022, lit);
  }
  if (!vendor && id % 4 === 2) {
    // Short luminous braid at the nape of the neck.
    sweep(
      [
        [0, 0.091, -0.127],
        [0.012, -0.12, -0.169],
        [0.043, -0.259, -0.147],
        [0.061, -0.397, -0.192],
      ],
      (u) => 0.057 - 0.031 * u,
      0xbc245a,
      0.153,
      7,
      2,
    );
    ballStud(0.06, -0.394, -0.197, 0.028, rose);
  }
}
function ballStud(x, y, z, r, c) {
  orb(x, y, z, r, r, r, c, 0.476, 0.334, 0.526, 0, LOBE);
}
function limb(p, q, r0, c, trim = 0) {
  frame(p, q, (d) => {
    personPart(TAPER, 0, d * 0.51, 0, r0 * 2, d * 1.108, r0 * 2, c);
    skinPart(0, 0.031, 0, r0, r0, r0, c);
    if (trim) drum(0, d * 0.826, 0, r0 * 0.842, 0.027, trim, 0.481, OCT);
  });
}
function pedestrian(id, t, mode = 0, route = null) {
  let [base, cloth, lit, skin, hair] = outfits[id % outfits.length];
  const diner = mode === 1,
    cook = mode === 2,
    walking = mode === 0,
    shield = walking && id % 5 !== 3;
  if (cook) {
    base = 0x413443;
    cloth = 0xebcc93;
    lit = 0xfd4422;
  }
  const sw = walking ? route.sw : 0;
  const h = walking ? route.h : (diner ? 0.094 : 0.896) + 0.006 * sin(t * 3.274 + id);
  const lean = walking ? route.lean : diner ? 0.177 + 0.041 * cos(t * 1.382 + id) : 0.107 + 0.034 * sin(t * 2);
  const sway = walking ? route.sway : cook ? 0.063 * sin(t * 1.757) : 0.001;
  for (let s of LR) {
    const leg = walking ? walkLeg(route, s) : null;
    const hip = leg?.hip ?? [s * 0.124 + sway, h, 0.008];
    const foot = leg?.foot ?? (diner ? [s * 0.153, -0.542, 0.224 + 0.043 * s] : [s * 0.146, 0.0895, 0.096 * s]);
    const knee = leg?.knee ?? ik(hip, foot, 0.446, 0.438, [s * 0.107, 0, 1]);
    mount(sideName(s) + '大腿', hip, () => {
      limb(hip, knee, 0.112, 0x202136);
      mount('小腿', knee, () => {
        limb(knee, foot, 0.092, navy);
        cut(...V(knee, [0, 0.013, 0.074]), 0.124, 0.101, 0.051, gun);
        frame(foot, knee, (d) => {
          personPart(TAPER, 0, 0.123, 0, 0.168, 0.242, 0.177, black);
          drum(0, 0.207, 0, 0.083, 0.027, lit, 0.351, ROUND);
        });
        mount('鞋', foot, () => {
          streetShoes(foot, leg, lit);
        });
      });
    });
  }
  tilt(sway, h, 0, lean, () =>
    roll(0, 0, 0, walking ? route.bend : 0, () => {
      mount('上身', O, () => {
        bounceOrb(0, 0.317, 0, 0.296, 0.472, 0.228, cloth);
        bounceOrb(0, 0.811, 0.014, 0.157, 0.212, 0.172, hair);
        if (!cook) shellDetail(id, lit, cloth, sw, t);
        personPart(outerwear, 0, 0.244, 0, 0.52, 0.692, 0.356, base);
        personPart(outerwear, 0, 0.446, 0, 0.549, 0.351, 0.361, cloth);
        personPart(ROUND, 0, 0.636, 0, 0.198, 0.179, 0.198, skin);
        if (!diner && !cook && id % 2 === 0) {
          personPart(outerwear, 0, -0.049, 0, 0.611, 0.416, 0.381, base);
          obj(ROUND, 0, -0.206, 0, 0.587, 0.028, 0.399, lit, 0.539, 0.447, 0.057);
        }
        if (cook) {
          personPart(BEVEL, 0, 0.281, 0.17, 0.332, 0.632, 0.037, 0x612e28);
          type('食', 0, 0.452, 0.197, 0.128, pearl, 0.121);
        } else {
          mount('背包', [0, 0.38, -0.169], () => {
            cut(0, 0.387, -0.179, 0.306, 0.432, 0.149, navy);
            cut(0, 0.386, -0.258, 0.225, 0.31, 0.046, gun);
            at(0, 0.406, -0.29, PI, () => type(id % 2 ? 'N' : '7', 0, 0, 0, 0.098, lit, 0.667));
            for (let j = 0; j < 3; j++) box(0, 0.296 + j * 0.039, -0.29, 0.144, 0.015, 0.019, lit, 0.587);
          });
          for (let s of LR) {
            bar([s * 0.201, 0.522, 0.074], [s * 0.023, 0.241, 0.194], 0.034, lit, 0.39, 0.036, PLATE);
            personPart(CUT, s * 0.172, 0.107, 0.119, 0.147, 0.124, 0.083, black);
          }
          drum(0, 0.583, 0, 0.205, 0.128, base, 0, DISC, 0.71, 0.123, 3);
          hoop(0, 0.636, 0, 0.21, lit, 0.742, WIRE);
        }
        const lips = at(0, 0.808, 0.014, (diner ? 0.056 : 0.197) * sin(t * 1.08 + id), () =>
          tilt(0, 0, 0, 0.09 + (diner ? 0.281 + 0.097 * sin(t * 2 + id) : cook ? 0.23 : 0), () => {
            mount('头部', [0, -0.161, 0], () => {
              headUnit(id, cook, lean, t);
            });
            return pt(0, -0.091, 0.137);
          }),
        );
        for (let s of LR) {
          const shoulder = [s * 0.237, 0.491, 0.015];
          const pose = walking ? null : servicePose(id, t, cook, s, shoulder, unpoint(lips));
          let hand =
            shield && s === 1
              ? umbrellaGrip(route)
              : pose
                ? pose.hand
                : limitReach(shoulder, [s * 0.297, -0.057 + 0.037 * sw, 0.079 - s * 0.264 * sw], 0.605, 0.06);
          let elbow = ik(shoulder, hand, 0.318, 0.296, [s * 0.675, -1, -0.369]);
          mount(sideName(s) + '上臂', shoulder, () => {
            limb(shoulder, elbow, 0.094, cloth);
            mount('前臂', elbow, () => {
              limb(elbow, hand, 0.081, base, lit);
              mount('手', hand, () => {
                skinPart(...hand, 0.066, 0.085, 0.057, walking && id % 2 ? black : skin);
                fingers(hand, s, !!pose, lit, skin);
                mount('雨伞', hand, () => {
                  if (shield && s === 1)
                    at(...hand, 0, () => umbrellaTilt(route, id, t, () => umbrellaLip(route, id, t)));
                });
                mount(cook ? '厨具' : '餐具', hand, () => {
                  if (pose) utensils(pose, cook, s, t, id);
                });
              });
            });
          });
        }
      });
    }),
  );
}
function people(t) {
  for (let j = 0; j < chairs.length; j++) {
    const [p, d] = chairs[j];
    at(...p, atan2(d[0], d[2]), () => section(j ? '食客 · 北' : '食客 · 南', () => pedestrian(j ? 5 : 2, t, 1)));
  }
  at(7.538, 0.46, -6.661, -PI / 2, () => section('面摊师傅', () => pedestrian(3, t, 2)));
  for (const s of [-1, 1, 0]) {
    for (let i = 0; i < (s ? 10 : 5); i++) {
      const q = traveller(s, i, streetTime(t));
      const name = s === 0 ? '横道 ' + (i + 1) : scene.roles[5 + q.id];
      section('行人/' + name, () => atTraveller(q, () => pedestrian(q.id, t, 0, q)));
      wetFootfalls(q);
    }
  }
}

// Stagger the crossing by half a headway. Spacing follows the same clock in both directions.
function crosswalk(i, t) {
  return mod(13 - 4.418 + i * 5.2 + t * ((10.4 * 0.948) / 9.365), 26) - 13;
}
// Twenty pedestrians share a closed 187.30 m circuit. Both ends are true
// half-circles. Slots are staggered for the crossing and car arrival so
// following someone past the edge never teleports them to another block.
function footway(s, i, t) {
  const station = s === 1 ? (i >= 8 ? i - 10 : i) : i === 9 ? 17 : 16 - i;
  const radius = 4.44,
    offset = -1.435,
    half = (93.65 - PI * radius) * 0.5;
  const A = offset - half,
    B = offset + half;
  const q = mod(station * 9.365 - 26.37 + 0.948 * t - A, 187.3);
  const sign = q < 93.65 ? 1 : -1,
    u = mod(q, 93.65);
  if (u >= 2 * half) {
    const a = (u - 2 * half) / radius;
    return [sign * radius * cos(a), (sign === 1 ? B : A) + sign * radius * sin(a)];
  }
  let z = sign > 0 ? A + u : B - u;
  z += (sign === 1 ? 1.207 : 1.439) * (1 - smooth(3.65, 11.868, abs(z + 19.54)));
  const weight = smooth(0, 3.478, min(u, 2 * half - u));
  const x =
    sign * radius +
    weight * (0.093 * sin(z * 0.572 + i) - 0.043 + sign * 0.359 * (1 - smooth(2.411, 3.731, abs(z - crossing))));
  return [x, z];
}
