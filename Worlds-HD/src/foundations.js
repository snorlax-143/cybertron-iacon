// Architectural coordinates, civic palette and fabrication jigs.
let time = 0,
  turn = 0,
  charge = 0,
  nowNight = 0,
  seedAfterWorks = 0;
const roles = [];
let seed = 0x5ac11e;
function rand(a = 0, b = 1) {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return a + ((b - a) * (seed >>> 0)) / 4294967296;
}

const pick = (a) => a[floor(rand(0, a.length))],
  sat = (t) => clamp(t);
const ink = 0x152039,
  nightBlue = 0x20324e,
  basalt = 0x324568,
  steel = 0x526987,
  chrome = 0x87a2b2,
  silver = 0xb5ced0,
  ivory = 0xe8e5cb,
  white = 0xfff3cc,
  brass = 0xb46a38,
  gold = 0xf4ac51,
  yellow = 0xffce66,
  rust = 0xa34432,
  red = 0xf05c32,
  coral = 0xff8050,
  petrol = 0x196078,
  jade = 0x218b98,
  ice = 0x67e7dc,
  cyan = 0x26f5fb,
  arc = 0x9cfffb,
  blue = 0x4385ee,
  orange = 0xff7826,
  fire = 0xffb438,
  rose = 0xff4577,
  pink = 0xff86a4;
function tint(c, k) {
  return (
    (min(255, round((c >> 16) * k)) << 16) +
    (min(255, round(((c >> 8) & 255) * k)) << 8) +
    min(255, round((c & 255) * k))
  );
}

function curve(p, q, r, s, t) {
  return q.map(
    (v, k) =>
      v + 0.5 * t * (r[k] - p[k] + t * (2 * p[k] - 5 * v + 4 * r[k] - s[k] + t * (3 * (v - r[k]) + s[k] - p[k]))),
  );
}
// Parallel transport keeps the tube section continuous at vertical tangents and U-bends.
function conduit(path, rad, col, e = 0, n = 8, steps = 5, collars = false) {
  const P = [],
    last = path.length - 1;
  for (let i = 0; i < last; i++)
    for (let j = 0; j < steps; j++)
      P.push(curve(path[max(0, i - 1)], path[i], path[i + 1], path[min(last, i + 2)], j / steps));
  P.push(path[last]);
  let prev, oldN, side;
  P.forEach((p, i) => {
    const t = norm(sub(P[min(i + 1, P.length - 1)], P[max(i - 1, 0)]));
    side = side ? norm(sub(side, mul(t, dot(side, t)))) : norm(cross(t, abs(t[1]) > 0.96 ? X : Y));
    const up = cross(t, side),
      now = [],
      ns = [];
    for (let j = 0; j < n; j++) {
      const a = (j * TAU) / n,
        m = V(mul(side, cos(a)), mul(up, sin(a)));
      now.push(V(p, mul(m, rad)));
      ns.push(m);
    }
    for (let j = 0; j < n; j++) {
      let k = (j + 1) % n;
      if (i) {
        tri(prev[j], prev[k], now[k], col, e, 0.32, 0.649, 1, oldN[j], oldN[k], ns[k]);
        tri(prev[j], now[k], now[j], col, e, 0.32, 0.649, 1, oldN[j], ns[k], ns[j]);
      } else tri(p, now[k], now[j], col, e);
      if (i === P.length - 1) tri(p, now[j], now[k], col, e);
    }
    if (collars && (i % steps === 0 || i === P.length - 1)) {
      pipe(sub(p, mul(t, rad * 0.44)), V(p, mul(t, rad * 0.44)), rad * 1.23, ink);
      pipe(sub(p, mul(t, rad * 0.25)), V(p, mul(t, rad * 0.25)), rad * 1.27, collars === true ? brass : collars);
    }
    prev = now;
    oldN = ns;
  });
}

const lamps = [],
  vents = [],
  flex = [],
  walls = [];
function lamp(x, y, z, r, power = 1) {
  lamps.push([...pt(x, y, z), r, power]);
}
function vent(x, y, z, kind = 0) {
  vents.push({ p: pt(x, y, z), kind });
}
function wall(x, z, w, h) {
  const p = pt(x, 0, z);
  walls.push([p[0], p[2], w, h]);
}
function mast(x, y, z, h, cap = rose) {
  at(x, y, z, 0, () => {
    drum(0, 0.19, 0, 0.2, 0.38, ink);
    drum(0, h * 0.46, 0, 0.085, h * 0.9, chrome);
    drum(0, h * 0.75, 0, 0.1, 0.14, brass);
    box(0, h - 0.05, 0, 0.14, 0.19, 0.14, cap, 0.94);
  });
}
function rivets(x, y, z, w, d, c = ink, s = 0.1) {
  for (let i of [-1, 1]) for (let j of [-1, 1]) box(x + i * w * 0.5, y, z + j * d * 0.5, s, 0.048, s, c);
}
function gateLight(x, y, z, h = 1) {
  at(x, y, z, 0, () => {
    plate(0, 0.12, 0, 0.49, 0.24, 0.49, ink);
    plate(0, h * 0.43, 0, 0.24, h * 0.77, 0.24, steel);
    plate(0, h * 0.78, 0, 0.36, 0.13, 0.36, brass);
    box(0, h * 0.91, 0, 0.26, 0.28, 0.26, fire, 0.93);
    box(0, h * 1.08, 0, 0.32, 0.08, 0.32, nightBlue);
  });
}
function housing(x, y, z, w, h, d, c = steel) {
  plate(x, y + h / 2, z, w, h, d, c);
  plate(x, y + h, z, w + 0.06, 0.09, d + 0.06, ink);
  plate(x, y + h + 0.085, z, w * 0.86, 0.12, d * 0.86, chrome);
  for (let i = -1; i <= 1; i++) box(x + i * w * 0.19, y + h + 0.15, z, w * 0.11, 0.035, d * 0.63, basalt);
}

// Iacon • the civic axis. Heights are measured from the top of the old pressure hull.
const dusk = 0x192634,
  navy = 0x233949,
  carbon = 0x111d2a,
  slate = 0x415667,
  oxide = 0x995e3e,
  copper = 0xc78454,
  enamel = 0xece6d7,
  pearl = 0xe0e5e1,
  ti = 0x9bacb4,
  glacier = 0x75e4ee,
  honey = 0xffc778,
  lapis = 0x145267,
  aqua = 0x28b7c7,
  champagne = 0xd5a96c,
  azure = 0x569eb5,
  perf = 0x263540,
  crimson = 0xc94d34,
  CORE = [0, 10.7, -0.68],
  DECK = 0.94,
  UPPER = 1.75,
  shaft = [0, -4.32],
  trackR = 17.14;
const signs = [-1, 1],
  blockers = [];
function obstacle(x, z, w, d, h, b = 0) {
  blockers.push([x, z, w * 0.5, d * 0.5, h, b]);
}
// Ruled chamfered profiles with variable offsets form the crown and sloping armor.
function shell(rows, col, rough = 0.32, lit = 0, bevel = 0.16) {
  const rims = rows.map(([y, w, d, x = 0, z = 0]) => {
    const a = w * 0.5,
      b = d * 0.5,
      k = min(bevel, min(a, b) * 0.7);
    return [
      [a - k, b],
      [a, b - k],
      [a, k - b],
      [a - k, -b],
      [k - a, -b],
      [-a, k - b],
      [-a, b - k],
      [k - a, b],
    ].map(([u, v]) => [u + x, y, v + z]);
  });
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    for (let t = 1; t < rims.length; t++) {
      const a = rims[t - 1],
        b = rims[t];
      panel(a[i], a[j], b[j], b[i], col, lit, rough);
    }
    const a = rims[0],
      b = rims.at(-1);
    tri(mix(a[0], a[4], 0.5), a[j], a[i], col, lit, rough);
    tri(mix(b[0], b[4], 0.5), b[i], b[j], col, lit, rough);
  }
}
function armor(x, y, z, w, h, d, c, r = 0.32, e = 0) {
  const k = min(w, h, d) * 0.105;
  shell(
    [
      [y - h * 0.5, w - k, d - k],
      [y - h * 0.5 + k, w, d],
      [y + h * 0.5 - k, w, d],
      [y + h * 0.5, w - k, d - k],
    ].map((p) => [...p, x, z]),
    c,
    r,
    e,
    min(w, d) * 0.127,
  );
}
function emblem(x, y, z, h, c, e = 0) {
  at(x, y, z, 0, () => {
    for (const s of signs) {
      bar([0, -0.52 * h, 0], [s * 0.32 * h, 0, 0], h * 0.071, c, e, h * 0.059);
      bar([s * 0.32 * h, 0, 0], [0, 0.52 * h, 0], h * 0.071, c, e, h * 0.059);
      bar([s * 0.17 * h, 0, 0], [0, h * 0.26, 0], 0.049 * h, c, e);
      bar([s * 0.17 * h, 0, 0], [0, -h * 0.26, 0], 0.049 * h, c, e);
    }
    box(0, 0, 0, 0.055 * h, h * 0.46, h * 0.048, honey, 0.89);
  });
}
function transom(x, y, z, w, h, rows, cols, glass = lapis, lit = honey) {
  box(x, y, z, w, h, 0.073, carbon, 0, 0.21);
  const ww = (w - 0.08) / cols,
    hh = (h - 0.07) / rows;
  for (let j = 0; j < rows; j++)
    for (let k = 0; k < cols; k++) {
      const u = x + (k - (cols - 1) / 2) * ww,
        v = y + (j - (rows - 1) / 2) * hh;
      box(u, v, z + 0.039, ww * 0.85, hh * 0.78, 0.021, glass, 0, 0.18);
      if (rand() < 0.72)
        box(
          u,
          v + 0.12 * hh,
          z + 0.056,
          ww * 0.69,
          max(0.017, hh * 0.18),
          0.017,
          rand() < 0.76 ? lit : glacier,
          rand(0.08, 0.45),
          0.25,
        );
    }
  for (let s of signs) box(x + s * w * 0.5, y, z + 0.04, 0.037, h + 0.061, 0.15, champagne, 0, 0.29);
}

// A real off-centre hole. A ray from the shaft centre intersects the
// outer cylinder at the positive root. Slabs have both rims and both faces,
// so the bore stays open in a mesh editor without fragment discards.
function perforated(y, r, h, col, em = 0) {
  const n = 96;
  function edge(j) {
    const a = (j * TAU) / n,
      b = 4.32 * cos(a),
      R = b + sqrt(r * r - 4.32 ** 2 + b * b);
    const point = (d, s) => [d * sin(a), y + s * h * 0.5, -4.32 + d * cos(a)];
    return [point(1.655, 1), point(R, 1), point(R, -1), point(1.655, -1)];
  }
  let p = edge(0);
  for (let k = 1; k <= n; k++) {
    const q = edge(k);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      panel(p[i], p[j], q[j], q[i], col, em, 0.364, 0.61, 1);
    }
    p = q;
  }
}
// Reinforced inspection glazing. Air gaps between curved panes expose the interior.
function pane(a, b, c, d, col) {
  for (let k = 0; k < 4; k++) {
    const t = k * 0.25;
    panel(mix(a, b, t), mix(a, b, t + 0.067), mix(d, c, t + 0.067), mix(d, c, t), col, 0.076, 0.1, 0.748, 7);
  }
  bar(a, b, 0.016, glacier, 0.163);
  bar(a, d, 0.024, champagne);
}
