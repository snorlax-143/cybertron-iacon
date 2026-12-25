// The two WALL-E chapters use the same rig. Inspect the generated matrices,
// not just the requested radii. A finite mesh can still be twice too large.
const { readPage } = require('./finite.cjs');
const assert = require('node:assert/strict');
function audit() {
  buildingModel = true;
  enableVolume = false;
  batch = fixed;
  seed = 0x645926;
  scene.make();
  scene.reset?.();
  const resources = mesh.length;
  const earth = META.id === 'earth';
  const sample = (t) => {
    age = t;
    seed = 0x695ac3;
    batch = live;
    live.clear();
    particles.length = bulbs.length = volume.count = 0;
    rayWorld.reset();
    scene.frame(t, scene.overview(t));
    assert.equal(mesh.length, resources, 'Create all GPU resources before the first pose');
  };
  function parts(id, path) {
    const g = live.groups[id],
      a = [];
    if (!g) return a;
    for (let j = 0; j < g.n; j += stride) {
      if (!path(g.labels?.[j / stride] || '')) continue;
      const v = (k) => Array.from(g.buf.subarray(j + k, j + k + 3));
      a.push({ p: v(0), w: len(v(3)), h: len(v(6)), d: len(v(9)) });
    }
    return a;
  }
  sample(earth ? 36.911 : 16.41);
  let scale = earth ? 1 : ref.travelScale;
  for (let name of ['左眼', '右眼']) {
    const lens = parts(BALL, (x) => x.endsWith('/' + name));
    assert.equal(lens.length, 2);
    assert(
      Math.abs((2 * Math.max(...lens.map((v) => v.w))) / scale - 0.217) < 0.001,
      'Lens projects outside the camera rim',
    );
  }
  if (earth) {
    const cavity = parts(BALL, (x) => x.endsWith('伊娃/机身'));
    assert.equal(cavity.length, 1);
    assert(cavity[0].w < 0.4 && cavity[0].h < 0.31 && cavity[0].d < 0.324, 'Inner hatch breaks the white shell');
  } else {
    const top = parts(BOX, (x) => x.includes('03 泳池和舰桥/舱段'));
    assert(top.length > 120);
    assert(
      top.every((b) => b.p[1] < ref.H2 + 5.5),
      'Raised railing has a duplicate deck origin',
    );
  }
  const bounds = {};
  const minDist = {},
    maxAt = {};
  const movement = (id, p, t) => {
    assert(p.every(Number.isFinite));
    let q = (bounds[id] ??= { step: 0 });
    if (q.last) {
      let d = dist(p, q.last);
      if (d > q.step) {
        q.step = d;
        q.when = t;
      }
    }
    q.last = p;
  };
  function clearance(label, a, b, t) {
    const d = dist(a, b);
    if (d < (minDist[label] ?? Infinity)) {
      minDist[label] = d;
      maxAt[label] = t;
    }
  }
  // Project the vertices of the moving leaves back into the frame of the
  // metal lid. Testing the height in world space misses the middle of the arc.
  function leafClearance(t) {
    sample(t);
    const g = live.groups[ref.petal],
      v = mesh[ref.petal].v;
    const a = ref.lidAngle(t),
      c = cos(a),
      s = sin(a);
    assert.equal(g.n, stride * 3);
    for (let j = 0; j < g.n; j += stride) {
      const b = g.buf;
      for (let h = 0; h < v.length; h += 6) {
        const world = [0, 1, 2].map(
          (i) => b[j + i] + v[h] * b[j + i + 3] + v[h + 1] * b[j + i + 6] + v[h + 2] * b[j + i + 9],
        );
        const [u, r, z] = sub(ref.localPoint(ref.startBoot, ref.plantYaw, world), ref.hingeTin);
        const x = u * c + r * s,
          y = r * c - u * s;
        if (y > -0.005 && y < 0.535 && Math.abs(z) < 0.277) assert(x > -0.575, 'Leaf pierced lid at ' + t);
      }
    }
  }
  function checkDoor(t, a) {
    const { p: brick, size } = ref.loadSite(t);
    const r = a.door * 1.67,
      front = ref.compressionHinge[2],
      top = ref.compressionHinge[1];
    // Sweep the interior face, lip and hinge over the block silhouette.
    for (let i = 0; i <= 36; i++) {
      const u = (0.509 * i) / 36,
        under = 0.061;
      const z = front + u * sin(r) - under * cos(r),
        y = top - u * cos(r) - under * sin(r);
      if (abs(z - brick[2]) <= size * 0.5) assert(y > brick[1] + size * 0.5, 'Compactor door crosses load at ' + t);
    }
  }
  // A straight-line check at the point of release misses the swept rear
  // track while the robot turns. Sweep all 68 pads in each prop's axes.
  function sweep(t, a) {
    const belt = ref.treadData;
    const check = (label, centre, yaw, height, extentX, extentZ) => {
      const s = abs(sin(a.yaw - yaw)),
        c = abs(cos(a.yaw - yaw));
      for (const sign of LR) {
        const origin = belt.origin(sign),
          run = belt.run(sign, a);
        for (let i = 0; i < belt.count; i++) {
          const [h, z, angle] = belt.point(i * belt.pitch - run);
          const thick = 0.047,
            half = belt.pitch * 0.52;
          if (h - thick * abs(cos(angle)) - half * abs(sin(angle)) > height) continue;
          const local = ref.localPoint(centre, yaw, ref.where(a.p, a.yaw, V(origin, [0, h, z])));
          const r = thick * abs(sin(angle)) + half * abs(cos(angle));
          const gap = max(abs(local[0]) - extentX - c * 0.159 - s * r, abs(local[2]) - extentZ - s * 0.159 - c * r);
          if (gap < (minDist[label] ?? Infinity)) {
            minDist[label] = gap;
            maxAt[label] = t;
          }
          assert(gap > 0.006, 'Tread hit ' + label + ' at ' + t + ' (' + gap + ')');
        }
      }
    };
    if (t >= 7.716) check('bale', ref.brickSite, ref.putYaw, 0.482, 0.26, 0.26);
    check('tin rim', ref.startBoot, ref.plantYaw, 0.107, 0.31, 0.303);
  }
  const diffs = [];
  for (let tick = 0; tick <= 46 * 60; tick++) {
    const t = tick / 60;
    let w, e;
    if (earth) {
      const a = ref.workState(t),
        b = ref.eveState(t),
        p = ref.findBoot(t, b);
      w = a.p;
      e = b.p;
      movement('boot', p.p, t);
      sweep(t, a);
      if (tick === 463) diffs.push(dist(ref.brickSite, ref.where(w, a.yaw, ref.loadSite(t).p)));
      if (t > 9.69 && t < 10.796) leafClearance(t);
      if (t >= 1.817 && t < 3.5) {
        for (const palm of a.palms)
          for (const offset of [0, 0.129, 0.293]) {
            const x = ref.where(w, a.yaw, V(palm, [0, 0, offset]));
            const z = ref.localPoint(ref.startBoot, ref.plantYaw, x);
            if (z[1] < 0.74) assert(max(abs(z[0]), abs(z[2])) > 0.407, 'Intake hand overlapped tin at ' + t);
          }
      }
      if (t >= 39.5) {
        const { p, crown, radius } = ref.shelterAt(t, a);
        diffs.push(dist(ref.localPoint(w, a.yaw, p), sub(a.palms[1], ref.brollyGrip)));
        if (t > 42.3) {
          const centre = V(b.p, [0, 1.559, 0]);
          assert(dist(centre, [crown[0], centre[1], crown[2]]) + 0.56 < radius, 'Canopy misses EVE');
          const line = sub(crown, p);
          const d = clamp(dot(sub(centre, p), line) / dot(line, line));
          assert(dist(V(p, mul(line, d)), centre) > 0.475, 'Staff crossed EVE at ' + t);
        }
        if (t > 40.568) {
          const c = scene.tour(t);
          const fwd = norm(sub(c.target, c.eye)),
            right = norm(cross(fwd, Y)),
            up = cross(right, fwd);
          const v = sub(V(crown, [0, 0.072, 0]), c.eye);
          const y = dot(v, up) / (dot(v, fwd) * tan((c.fov * D) / 2));
          assert(y < 0.947, 'Umbrella cropped at ' + t + ' ' + y);
        }
      }
      if (t >= 9.717 && t <= 10.777) {
        const world = ref.handleAt(t);
        diffs.push(dist(ref.localPoint(w, a.yaw, world), sub(a.palms[1], ref.hook)));
      }
      if (t > 3.71 && t < 7.717) checkDoor(t, a);
      if (t >= 12 && t <= 36.24) {
        const g = ref.localPoint(w, a.yaw, p.p);
        for (let [j, s] of LR.entries()) {
          let palm = a.palms[j];
          const nearestSurface = palm[0] * s - 0.108;
          if (t > 12.32 && t < 36.24)
            assert(nearestSurface > 0.108 && nearestSurface < 0.161, 'Unanchored grip at ' + t);
          diffs.push(abs(palm[1] - g[1] - 0.146), abs(palm[2] - g[2] + 0.156));
        }
      }
      if (t > 5.99 && t < 7.71) {
        const b = ref.loadSite(t);
        for (let hand of a.palms) diffs.push(abs(hand[1] - b.p[1] - 0.018), abs(hand[2] - b.p[2] + 0.142));
      }
      if (t > 18.58 && t < 37.2) clearance('robots', V(w, [0, 1, 0]), V(e, [0, 0.943, 0]), t);
      if (t >= 12.3 && t < 36.24) clearance('sampleToW', V(w, [0, p.p[1], 0]), p.p, t);
      if (t > 38.5) {
        assert(b.open < 0.01 && b.lit === 0 && b.leaf > 0.229);
        assert(p.collect === 1);
      }
    } else {
      const f = ref.flight(t),
        h = ref.helperAt(t).p;
      w = f.w;
      e = f.e;
      movement('scrubber', h, t);
      clearance('robots', V(w, [0, 0.521, 0]), V(e, [0, 0.548, 0]), t);
      clearance('scrubber', V(w, [0, 0.33, 0]), V(h, [0, 0.36, 0]), t);
      if (t < 13.31) clearance('tender', h, f.d.p, t);
      if (t > 19 && t < 28) {
        for (let actor of [f.w, f.e]) {
          const deck = actor[1] > ref.H1 - 0.07 ? 1 : 0;
          // Match the radius of the character and the thickness of the doors.
          if (abs(actor[2] - (deck ? 4.787 : 4.405)) < 0.59)
            assert(
              abs(actor[0] - ref.liftX) + 0.558 < ref.lockHalf * ref.portOpen(t, deck),
              'Lift hatch closed on passenger at ' + t,
            );
        }
      }
      if (t >= 22.2 && t < 25.29) {
        const y = ref.liftY(t);
        diffs.push(abs(w[1] - y - 0.096), abs(e[1] - y - 0.106));
        assert(Math.abs(w[2] - ref.liftZ) < 0.01 && Math.abs(e[2] - ref.liftZ) < 0.01);
      }
    }
    movement('Wall-E', w, t);
    movement('EVE', e, t);
    if (!(tick % 87)) sample(t);
  }
  for (const v of Object.values(bounds)) delete v.last;
  const peak = Math.max(...diffs);
  console.log(META.id, JSON.stringify({ bounds, peak, minDist, maxAt }));
  assert(peak < 0.001, 'Shared handoff point drifted');
  for (const [id, stat] of Object.entries(bounds)) assert(stat.step < 0.155, id + ' discontinuity at ' + stat.when);
  assert(minDist.robots > (earth ? 1.7 : 1.22), 'Robot clearance');
  if (earth) assert(minDist.sampleToW > 0.774);
  else assert(minDist.scrubber > 1.086 && minDist.tender > 4.02, 'M-O in approach corridor');
  if (!earth) {
    for (const split of [1, 2]) {
      scene.layers.set(split, true);
      for (let j = 0; j < 190; j++) {
        const t = 22.188 + j / 60;
        let f = ref.flight(t);
        assert(abs(f.w[1] - ref.liftY(t) - 0.096) < 0.0001, 'Lift detached during separation');
      }
    }
  }
  return true;
}
function check(i, mutate = (s) => s) {
  const js = mutate(readPage(i));
  const j = js.lastIndexOf('\nreturn {', js.indexOf('// Portable glTF'));
  assert(j > js.indexOf('const scene='));
  const keys =
    i === 7
      ? 'workState,eveState,findBoot,localPoint,loadSite,handleAt,startBoot,plantYaw,lidAngle,hingeTin,petal,hook,compressionHinge,where,shelterAt,brollyGrip,treadData,brickSite,putYaw'
      : 'flight,helperAt,tenderAt,liftY,liftZ,travelScale,H1,H2,liftX,lockHalf,portOpen';
  const src =
    "let tour=false,shot=0,age=0,low=false,free=null,chapter='',eventAt=-1000,interest=null,ref;\n" +
    js.slice(0, j) +
    '\nref={' +
    keys +
    '};\n' +
    js.slice(j);
  return new Function('assert', src + ';return (' + audit.toString() + ')();')(assert);
}
if (process.argv.includes('--negative')) {
  assert.throws(
    () =>
      check(7, (s) =>
        s.replace(/width\s*\*\s*0?\.5\s*,\s*height\s*\*\s*0?\.5\s*,\s*depth\s*\*\s*0?\.5/, 'width,height,depth'),
      ),
    /Lens projects/,
  );
  assert.throws(
    () =>
      check(7, (s) =>
        s.replace(/plantYaw\s*=\s*1\.318/, 'plantYaw=1.022').replace(/bootRange\s*=\s*1\.582/, 'bootRange=1.446'),
      ),
    /Intake hand/,
  );
  assert.throws(() => check(7, (s) => s.replace(/brickReach\s*=\s*1\.345/, 'brickReach=1.113')), /Tread hit bale/);
  assert.throws(() => check(7, (s) => s.replace(/const grow\s*=[^;]+;/, 'const grow=1;')), /Leaf pierced/);
  assert.throws(
    () => check(7, (s) => s.replace(/compressionHinge\s*=\s*\[0,\s*0?\.926/, 'compressionHinge=[0,.896')),
    /Compactor door/,
  );
  assert.throws(
    () => check(8, (s) => s.replace(/function portOpen\([^)]*\)\s*\{/, '$&return 0;')),
    /Lift hatch closed/,
  );
  assert.throws(() => check(8, (s) => s.replace(/p\[1\]\s*=\s*q\[1\]\s*=\s*0;/, 'p[1]=q[1]=H2;')), /duplicate deck/);
}
for (const id of [7, 8]) assert(check(id));
