// Recreate all mutable navigation and physics state on a rewind. No mesh
// rebuild is necessary. Only the private city PRNG drives the schedules.
function newPopulation() {
  seed = seedAfterWorks;
  time = turn = charge = nowNight = 0;
  for (const plant of flex) plant.a = plant.v = plant.lag = 0;
  const dt = 1 / 60;
  let burst = -10,
    pulseAge = 100,
    pulsePoint = [0, 0, 0],
    eye = [0, 22, 33];
  const sparks = [],
    flock = [],
    butterflies = [],
    groups = 3;
  function startSpark(p, pre) {
    const v = vents[p.id],
      s = v.kind;
    p.origin = v.p;
    p.t = 0;
    p.life = rand(1.35, 3.3);
    p.size = rand(0.043, 0.114);
    p.color =
      s === 1
        ? pick([cyan, arc, 0xbfb1ff])
        : s === 2
          ? pick([0xd7ff9c, fire, 0xa3ffed])
          : pick([fire, orange, 0xffde86]);
    p.spin = rand(0, TAU);
    p.x = v.p[0] + rand(-0.39, 0.39);
    p.y = v.p[1];
    p.z = v.p[2] + rand(-0.4, 0.4);
    p.vx = rand(-0.38, 0.38);
    p.vy = rand(0.55, 1.6);
    p.vz = rand(-0.39, 0.39);
    if (pre) {
      p.t = rand(0, p.life);
      p.y += p.vy * p.t;
      p.x += p.vx * p.t;
      p.z += p.vz * p.t;
    }
  }
  for (let i = 0; i < 216; i++) {
    const p = { id: i % vents.length };
    startSpark(p, true);
    sparks.push(p);
  }
  for (let i = 0; i < 24; i++) {
    const g = i % groups,
      a = (g * TAU) / groups + rand(-0.23, 0.23) + 0.21,
      r = rand(12, 16.8);
    flock.push({
      g,
      p: [sin(a) * r, rand(5.8, 8.8), cos(a) * r],
      v: [cos(a) * 2.37, 0, -sin(a) * 2.37],
      a: O,
      phase: rand(0, TAU),
    });
  }
  const gardenCenter = [8.32, 1.81, 8.32];
  for (let i = 0; i < 7; i++)
    butterflies.push({
      p: V(gardenCenter, [rand(-2.5, 2.5), rand(0.2, 1.81), rand(-2.4, 2.4)]),
      v: [0, 0, 0],
      phase: rand(0, 6.3),
    });
  const beast = { p: [0, 0, 0], v: [0, 0, 0], phase: 0 };
  function impulse(p) {
    const a = sub(p, pulsePoint),
      l = hypot(...a);
    return l < 6 ? mul(a, (exp(-2 * pulseAge) * (1 - l / 6)) / max(0.17, l)) : O;
  }
  function limit(v, vmax) {
    const l = hypot(...v);
    return l > vmax ? mul(v, vmax / l) : v;
  }
  function interact(p) {
    pulsePoint = p;
    pulseAge = 0;
  }
  function ignite() {
    if (time - burst < 4) return;
    burst = time;
    interact([0, 0.86, 3.65]);
  }
  // The pedestrian graph is independent of the service railway. A link has a horizontal clearance,
  // a grade, an elevation and two endpoint neighborhoods. Stair risers are resolved by the feet.
  const nodes = [],
    links = [],
    poi = [],
    citizens = [];
  const bearing = (x, z) => atan2(x, z),
    dist2 = (a, b) => hypot(a.x - b.x, a.z - b.z),
    wrap = (a) => atan2(sin(a), cos(a));
  function site(x, z, name = '', look = 0) {
    let i = nodes.length;
    nodes.push({ x, z, y: ground(x, z), name, look, i, neighbors: [] });
    if (name) poi.push(i);
    return i;
  }
  function path(a, b, gauge = 0.64) {
    let p = nodes[a],
      q = nodes[b],
      d = hypot(p.x - q.x, p.z - q.z, p.y - q.y);
    p.neighbors.push([b, d]);
    q.neighbors.push([a, d]);
    links.push({ a, b, gauge });
    return b;
  }
  function chain(list, w) {
    for (let i = 1; i < list.length; i++) path(list[i - 1], list[i], w);
    return list;
  }
  const corners = [],
    quays = [],
    ramps = [],
    terraces = [],
    districtSites = [];
  for (let q = 0; q < 4; q++) {
    const a = q * PI * 0.5,
      polar = (r, n = '', look = 0) => site(sin(a) * r, cos(a) * r, n, look);
    const c = polar(6.73),
      m = polar(7.94),
      r = polar(10.21, '眺望', a + (q % 2 ? 1 : -1) * PI * 0.5),
      u = polar(12.81),
      t = polar(RK);
    corners.push(c);
    ramps.push([c, m, r, u, t]);
    quays.push(t);
    chain([c, m, r, u, t], 1);
    for (let j = 1; j < 16; j++) {
      let theta = a + (j * TAU) / 64;
      let n = j === 8 ? ['观鹿', '交班', '查阅星图', '取样'][q] : j === 4 || j === 12 ? '等车' : '';
      let v = site(RK * sin(theta), RK * cos(theta), n, theta + (j === 8 ? PI : 0));
      if (j === 8) districtSites.push(v);
      quays.push(v);
    }
  }
  for (let j = 0; j < 64; j++) path(quays[j], quays[(j + 1) % 64], 0.566);
  const booth = [],
    rear = [];
  for (let s of signs) {
    let mid = corners[s === 1 ? 1 : 3];
    let list = [
      corners[0],
      site(s * 1.644, 6.27),
      site(s * 2.963, 6.18),
      site(s * 4.57, 5.556, '小憩', s * 0.7),
      site(s * 6.128, 4.181),
      site(s * 6.28, 3.05),
      site(s * 6.62, 1.48),
      mid,
      site(s * 6.65, -1.81),
      site(s * 6.26, -3.29),
      site(s * 5.21, -4.71),
      site(s * 3.47, -5.57, '候机', PI),
      site(s * 1.891, -6.37),
      corners[2],
    ];
    chain(list, 0.38);
    terraces.push(list);
    let gate = site(s * 2.516, 5.237),
      kioskNode = site(s * 3.159, 3.85, s < 0 ? '看橱窗' : '补给', (s * PI) / 2);
    booth.push(kioskNode);
    path(list[2], gate);
    path(list[1], gate);
    path(gate, kioskNode, 0.37);
    let rr = site(s * 2.397, -4.43, '看能源井', (-s * PI) / 2);
    path(list[11], rr, 0.34);
    path(list[12], rr, 0.34);
    rear.push(rr);
  }
  let center = site(0, 4.169, '会面', PI),
    portico = site(0, 3.127),
    arch = site(0, 1.951, '看公告', PI),
    south = site(0, 5.53);
  chain([arch, portico, center, south, corners[0]], 0.84);
  const cafe = [];
  for (let i = 0; i < 2; i++) {
    let s = i * 2 - 1;
    const n = site(s * 1.482, 4.127, '闲逛', -s * 0.61);
    cafe.push(n);
    path(center, n);
    path(n, portico);
    path(n, south);
    path(n, terraces[i][1]);
    path(n, booth[i]);
    path(n, site(s * 1.59, 3.208, '看公告', PI));
    path(n, terraces[i][2]);
  }
  let fix = site(-2.916, 5.466, '维修', -1.23);
  path(fix, terraces[0][2], 0.172);
  // All-pairs next hop table. The route cost includes vertical travel.
  const numNodes = nodes.length,
    route = nodes.map(() => new Int16Array(numNodes).fill(-1)),
    cost = nodes.map(() => new Float32Array(numNodes).fill(1e7));
  for (let { i, neighbors } of nodes) {
    cost[i][i] = 0;
    for (let [j, d] of neighbors) {
      cost[i][j] = d;
      route[i][j] = j;
    }
  }
  for (let k = 0; k < numNodes; k++)
    for (let i = 0; i < numNodes; i++)
      for (let j = 0; j < numNodes; j++) {
        let v = cost[i][k] + cost[k][j];
        if (v + 0.0001 < cost[i][j]) {
          cost[i][j] = v;
          route[i][j] = route[i][k];
        }
      }
  function hops(a, b) {
    let list = [];
    for (let i = a; i !== b && list.length < numNodes; ) {
      i = route[i][b];
      if (i < 0) throw Error('Unreachable footway');
      list.push(i);
    }
    return list;
  }
  const professions = ['旅行者', '档案员', '维修师', '货运工', '信使', '观测员', '看护员'];
  const coatings = [
    0xf4d7a8, 0x485fa3, 0xe86c32, 0xa95432, 0x26948d, 0xdfddd2, 0x63896a, 0xd69e45, 0x426479, 0xbe4241, 0x55a5b7,
    0xa6bcc3,
  ];
  const callSigns = ['澄', '砾', '初', '曲', '栖', '镜', '银', '微', '岚', '弦', '午', '弧', '夕', '棱', '曜', '洛'];
  function citizen(job, i, mode = 'roam', col = pick(coatings)) {
    const n = nodes[i],
      id = citizens.length,
      h = rand(0.87, 1.027) * (job === 3 ? 1.054 : job === 4 ? 0.954 : 1);
    let a = {
      id,
      job,
      mode,
      h,
      wide: job === 3 ? 1.146 : rand(0.894, 1.041),
      coat: col,
      trim: pick([pearl, champagne, ti, 0xe3b593]),
      eye: pick([arc, honey, 0x96e8ff]),
      handle: callSigns[id % 16] + String(id + 1).padStart(2, '0'),
      x: n.x,
      y: n.y,
      z: n.z,
      here: i,
      to: i,
      queue: [],
      theta: rand(-PI, PI),
      neck: 0,
      nod: 0,
      phase: rand(0, TAU),
      speed: rand(0.568, 1.017),
      patience: rand(0.68, 1.54),
      lane: rand(-0.203, 0.203),
      pace: 0,
      wait: 0,
      sway: 0,
      clock: 0,
      task: '闲逛',
      side: 0,
      near: 0,
      vx: 0,
      vz: 0,
      feet: [],
      squat: 0,
      look: 0,
      signal: 0,
      reaction: 0,
      along: 0,
      duty: [],
      held: false,
      stuck: 0,
      age: 0,
    };
    citizens.push(a);
    return a;
  }
  function itinerary(a, list) {
    a.queue = [];
    let j = a.here;
    for (let k of list) {
      a.queue.push(...hops(j, k));
      j = k;
    }
  }
  function schedule(a) {
    const n = nodes[a.here];
    let j;
    if (a.duty.length) {
      j = a.duty[a.index++ % a.duty.length];
      if (j === a.here) j = a.duty[a.index++ % a.duty.length];
    } else if (rand() < 0.28 && n.neighbors.length > 1) {
      j = pick(n.neighbors.filter((v) => v[0] !== a.from && v[0] !== fix))[0];
    } else {
      let options = poi.filter((k) => k !== fix && k !== a.here && cost[a.here][k] < a.range);
      j = options.length ? pick(options) : pick(cafe);
      if (nowNight > 0.42 && a.job === 3 && rand() < 0.32) j = districtSites[1];
      if (a.job === 1 && rand() < 0.29 && n.i !== arch) j = arch;
    }
    itinerary(a, [j]);
  }
  function errand(a, list) {
    a.index = 0;
    a.duty = list;
    return a;
  }
  const walkers = [citizen(0, ramps[0][4], 'pair', 0xf19b3c), citizen(1, ramps[0][4], 'pair', 0x36949e)];
  for (let [i, a] of walkers.entries()) {
    a.x = i ? 0.39 : -0.389;
    a.z = 13.263 + 0.07 * i;
    a.y = ground(a.x, a.z);
    a.to = ramps[0][3];
    a.theta = PI;
    a.lane = i ? -0.358 : 0.358;
    a.speed = 0.89;
    a.h = 0.992 - i * 0.052;
    itinerary(a, [corners[0], south, center, cafe[i], booth[i]]);
    a.queue.shift();
    a.range = 18;
  }
  const pals = [citizen(4, cafe[0], 'friend', 0x4d6691), citizen(0, cafe[1], 'friend', 0xc96740)];
  for (let [i, a] of pals.entries()) {
    a.range = 12;
    a.theta = i ? -PI * 0.5 : PI * 0.5;
    a.duty = [center, cafe[i], booth[i], terraces[i][2], cafe[i]];
    a.index = 0;
  }
  const mechanic = errand(citizen(2, fix, 'repair', 0xff9843), [
    terraces[0][2],
    booth[0],
    cafe[0],
    terraces[0][2],
    fix,
  ]);
  mechanic.wait = 8.8;
  mechanic.task = '维修';
  mechanic.theta = -1.3;
  const guide = errand(citizen(4, terraces[1][1], 'guide', 0xeaf3ed), [
    corners[0],
    quays[0],
    quays[5],
    quays[0],
    corners[0],
    cafe[1],
    terraces[1][1],
  ]);
  guide.speed = 0.928;
  guide.theta = -1.29;
  guide.lane = -0.072;

  function resident(job, id, range = 28) {
    const a = citizen(job, id);
    a.range = range;
    a.wait = rand(0.21, 2.55);
    a.task = nodes[id].name || '等候';
    a.theta = nodes[id].look || a.theta;
    return a;
  }
  for (let id of [
    portico,
    south,
    arch,
    booth[0],
    booth[1],
    terraces[1][2],
    terraces[0][1],
    terraces[0][3],
    terraces[1][3],
    rear[0],
    rear[1],
  ])
    resident(pick([0, 1, 4, 5, 2]), id, 11.3);
  for (let q = 0; q < 4; q++) {
    let jobs = [6, 3, 5, 2],
      id = q * 16 + 8;
    for (let j of [-2, 0, 2]) {
      let a = resident(j === 0 ? jobs[q] : pick([0, 4, 1]), quays[id + j]);
      errand(a, [quays[id], quays[id + 3], quays[id - 3]]);
      a.lane = -0.13;
      j === 0 && (a.wait = rand(4.5, 9.5));
    }
    for (let j of [-5, -3, 3, 5]) resident(pick([0, 1, 2, 3, 4, 5, 6]), quays[(q * 16 + j + 64) % 64], 23);
    for (let j of [1, 2, 3])
      if (q !== 0 || j !== 3) {
        let a = resident((j + q) % 7, ramps[q][j]);
        a.theta = (q * PI) / 2;
        if (j === 2) {
          a.x += 0.72 * cos(a.theta);
          a.z -= 0.72 * sin(a.theta);
          a.theta += PI / 2;
          a.wait = 4.7;
        }
      }
    let a = resident(4, quays[q * 16 + 1]);
    a.queue = hops(a.here, corners[q]);
  }
  for (let side of terraces) for (let j of [5, 7, 9, 11]) resident(pick([1, 5, 3, 6]), side[j], 16);
  for (let i = -1; i <= 1; i++)
    for (let k = 0; k < 2; k++) {
      const a = citizen(k === 0 ? 0 : 1, quays[(i * 2 + 64) % 64], 'rider');
      a.car = i;
      a.slot = k;
      a.h = 0.91;
      a.ride = true;
    }
  function clearFootway(x, z) {
    let r = hypot(x, z);
    if ((r > 14.34 && min(abs(x), abs(z)) > 1.01) || r > 15.981) {
      let v = clamp(r, 14.951, 15.981) / r;
      return [x * v, z * v];
    }
    if (r > 14.948) return [x, z];
    if (r > 7.758 && min(abs(x), abs(z)) < 1.8) {
      if (abs(x) > abs(z)) z = clamp(z, -0.993, 0.993);
      else x = clamp(x, -0.993, 0.993);
    } else {
      if (r > 7.629 && min(abs(x), abs(z)) > 1.08) {
        x *= 7.629 / r;
        z *= 7.629 / r;
      }
      if (abs(x) < 2.044 && z < -2.34 && hypot(x, z + 4.32) < 2.038) {
        let f = 2.038 / hypot(x, z + 4.32);
        x *= f;
        z = (z + 4.32) * f - 4.32;
      }
      if (z > 1.711 && z < 4.994 && abs(x) > 3.438 && abs(x) < 5.89) {
        let nx = abs(x) < 4.623 ? 3.438 : 5.89;
        const dx = abs(nx - abs(x)),
          dz = min(4.994 - z, z - 1.711);
        if (dz < dx) z = z > 3.35 ? 4.994 : 1.711;
        else x = Math.sign(x) * nx;
      }
      if (z < 1.42 && z > -3.34 && abs(x) < 6.23)
        x = Math.sign(x || 1) * max(abs(x), 6.23 - 0.79 * smooth(2.61, 3.34, -z));
      if (z < -2.4 && z > -4.175 && abs(x) > 2.58 && abs(x) < 4.712) z = -4.175;
      if (abs(x) > 1.22 && z < 2.953 && z > 1.432 && abs(x) < 3.058) z = 2.953;
    }
    return [x, z];
  }
  function turnToward(a, b, limit) {
    return a + clamp(wrap(b - a), -limit, limit);
  }
  const lookAhead = [0.148, 0.311, 0.517, 0.69];
  function passengerPath(a, atTime) {
    const { angle, f } = service(atTime);
    const s = a.slot ? -1 : 1;
    const out = smooth(0.64 + a.slot * 0.594, 2.39 + 0.414 * a.slot, f),
      inward = smooth(3.115 + 0.297 * a.slot, 4.464 + 0.263 * a.slot, f);
    const u = out - inward,
      theta = angle + a.car * 0.192 + s * (0.0137 + 0.0303 * smooth(0.39, 0.99, u)),
      r = lerp(trackR + 0.05 + a.slot * 0.21, 15.118 + a.slot * 0.491, u);
    return { x: r * sin(theta), z: r * cos(theta), theta, u, f };
  }
  function boarding(a) {
    const { x, z, theta, u, f } = passengerPath(a, time);
    a.x = x;
    a.z = z;
    a.corridor = f <= 4.812 ? lookAhead.map((t) => passengerPath(a, time + t)) : [];
    a.ride = u < 0.004;
    a.y = UPPER;
    a.theta = theta + (f < 3 ? PI : 0);
    a.task = a.ride ? '乘车' : f < 3 ? '下车' : '登车';
    a.held = a.ride;
  }
  // Footfall solver. A planted sole stays in world coordinates until its own swing starts.
  function footprint(a, sign, dx = 0, dz = 0) {
    const t = a.theta,
      x = a.x + dx + sign * gaits.citizen.width * a.h * cos(t),
      z = a.z + dz - sign * gaits.citizen.width * a.h * sin(t);
    return [x, a.mode === 'rider' ? UPPER : ground(x, z), z];
  }

  function gait(a, v) {
    const spec = gaits.citizen;
    a.lensHeading = (a.lensHeading ?? a.theta) + wrap(a.theta - (a.lensHeading ?? a.theta)) * (1 - exp(-4.2 * dt));
    if (!a.feet.length) {
      a.nextFoot = a.id % 2;
      a.feet = signs.map((s) => ({ point: footprint(a, s), u: 1, angle: a.theta, step: 0 }));
    }
    if (a.ride) {
      for (let i = 0; i < 2; i++) {
        const f = a.feet[i];
        f.point = footprint(a, signs[i]);
        f.tilt = 0;
        f.u = 1;
        f.angle = a.theta;
      }
      return;
    }
    let swing = a.feet.find((f) => f.u < 1);
    const reach = (f) => hypot(f.point[0] - a.x, f.point[2] - a.z) / a.h;
    if (swing) swing.u += dt * 1.137 * smooth(0.271, 0.433, reach(a.feet[a.nextFoot]));
    if (!swing && reach(a.feet[1 - a.nextFoot]) > max(0.195, reach(a.feet[a.nextFoot]) + 0.026))
      a.nextFoot = 1 - a.nextFoot;
    if (!swing) {
      let k = a.nextFoot,
        f = a.feet[k];
      let lag = dist2({ x: f.point[0], z: f.point[2] }, a),
        d = hypot(...sub(f.point, footprint(a, signs[k])));
      if (
        lag > 0.137 * a.h ||
        d > 0.104 ||
        abs(wrap(f.angle - a.theta)) > 0.49 ||
        (v > 0.28 && a.strideTime > 0.295) ||
        (v < 0.07 && d > 0.065 && a.strideTime > 0.22)
      ) {
        f.start = f.point;
        f.t0 = f.angle;
        const lead = clamp((((0.321 * spec.lead) / spec.hz) * 1.84 * a.h) / max(0.84, v), 0.178, 0.327);
        f.end = footprint(a, signs[k], clamp(a.vx, -1, 1) * lead, clamp(a.vz, -1, 1) * lead);
        f.t1 = a.theta;
        f.u = 0;
        f.period = clamp((0.198 * a.h) / max(0.2, v), 0.172, 0.276);
        f.step++;
        a.nextFoot = 1 - k;
        swing = f;
        a.strideTime = 0;
      }
    }
    a.strideTime = (a.strideTime || 0) + dt;
    if (swing) {
      let f = swing;
      f.u = min(1, f.u + dt / f.period);
      const stridePose = swingPose(spec, f.u);
      const dh = f.end[1] - f.start[1];
      let u = stridePose.f;
      f.point = mix(f.start, f.end, u);
      if (abs(dh) > 0.032) {
        // Raise the toe before travelling over the first riser. Settle
        // after passing the last one on descent, keeping contact endpoints.
        const lift = dh > 0 ? smooth(0, 0.612, f.u) : smooth(0.388, 1, f.u);
        f.point[1] = lerp(f.start[1], f.end[1], lift);
      }
      f.angle = f.t0 + wrap(f.t1 - f.t0) * u;
      f.tilt = stridePose.toe * 0.556;
      f.point[1] += stridePose.lift * a.h + sin(PI * f.u) * 0.229 * abs(dh);
      if (a.mode !== 'rider') f.point[1] = max(ground(f.point[0], f.point[2]), f.point[1]);
    }
  }
  const passengers = citizens.filter((a) => a.mode === 'rider');
  // Passengers have right of way. Near the rim a step directly backwards
  // could leave the platform, so anticipate their route and yield sideways.
  function clearDoor(a) {
    if (a.z < 13.65 || abs(a.x) > 5.3) return;
    const theta = atan2(a.x, a.z),
      tx = cos(theta),
      tz = -sin(theta);
    let side = 0,
      urgency = 0;
    for (const b of passengers) {
      if (!b.corridor) continue;
      for (let j = 0; j < b.corridor.length; j++) {
        const p = b.corridor[j],
          dtAhead = lookAhead[j];
        const dx = a.x - p.x,
          dz = a.z - p.z;
        if (abs(dx) > 1.43 || abs(dz) > 1.43) continue;
        const d = hypot(dx + a.vx * dtAhead, dz + a.vz * dtAhead);
        const k = (1 - smooth(0.304, 0.887, d)) * (1 - 0.082 * j);
        if (k <= urgency) continue;
        urgency = k;
        const t = dx * tx + dz * tz;
        side = Math.sign(t + 0.274 * (a.vx * tx + a.vz * tz) || 1);
      }
    }
    if (urgency > 0) {
      const v = (side * 1.16 - a.vx * tx - a.vz * tz) * urgency * 0.427;
      a.vx += v * tx;
      a.vz += v * tz;
    }
  }
  // A hard correction at a curved wall can introduce a much larger step than
  // the requested motion. Sweep to the allowed boundary and slide along it.
  function constrainWalker(a) {
    const [x, z] = clearFootway(a.x, a.z);
    const dx = x - a.oldX,
      dz = z - a.oldZ,
      d = hypot(dx, dz),
      maxStep = 2.13 * dt;
    if (d <= maxStep) {
      a.x = x;
      a.z = z;
      return;
    }
    const k = maxStep / d,
      u = a.oldX + dx * k,
      v = a.oldZ + dz * k;
    let progress = 0;
    a.x = a.oldX;
    a.z = a.oldZ;
    for (const q of [
      [u, v],
      [u, a.oldZ],
      [a.oldX, v],
    ]) {
      const [px, pz] = clearFootway(...q);
      const sx = px - a.oldX,
        sz = pz - a.oldZ;
      if (hypot(sx, sz) > maxStep + 0.00001) continue;
      const score = dx * sx + dz * sz;
      if (score > progress) {
        progress = score;
        a.x = px;
        a.z = pz;
      }
    }
  }
  function updatePeople() {
    const ceremony = time - burst;
    for (let a of passengers) {
      a.oldX = a.x;
      a.oldZ = a.z;
      a.age += dt;
      a.clock += dt;
      boarding(a);
    }
    for (let a of citizens) {
      if (a.mode === 'rider') continue;
      a.oldX = a.x;
      a.oldZ = a.z;
      a.age += dt;
      a.clock += dt;
      a.signal = 0;
      a.held = false;
      const own = a.here,
        n = nodes[own];
      let stop = false,
        tx,
        tz,
        faceDir = a.theta,
        lookDir = 0,
        tiltHead = 0.07 * sin(a.phase + time * 0.88),
        gesture = 0,
        bend = 0;
      const onDuty = a.mode === 'guide';
      let speed = a.speed;
      if (a.wait > 0) {
        a.wait -= dt;
        stop = true;
        faceDir = n.look;
        if (n.name === '眺望' || n.name === '等车') tiltHead = 0.17;
        if (own === fix) {
          bend = smooth(0.02, 1, 8.8 - a.wait) * smooth(1.48, 2.98, a.wait);
          gesture = bend * (0.82 + 0.15 * sin(7.6 * time));
          tiltHead = lerp(0.56, -0.57, bend);
          faceDir = -1.29;
        }
        if (a.task === '取样' || a.task === '查阅星图' || a.task === '交班') {
          gesture = 0.61 + 0.19 * sin(2.75 * time);
          tiltHead = -0.18;
        }
        if (a.task === '观鹿') {
          tiltHead = -0.186;
          gesture = 0.3 + 0.2 * sin(1.3 * time);
        }
        if (a.task === '看橱窗' || a.task === '补给') {
          lookDir = sin(1.9 * time) * 0.32;
          gesture = 0.43;
        }
      }
      if (a.mode === 'friend' && time < 8.31) {
        let b = pals[a === pals[0] ? 1 : 0];
        faceDir = bearing(b.x - a.x, b.z - a.z);
        if (time < 1.09) {
          a.x += sin(faceDir) * dt * 0.706;
          a.z += cos(faceDir) * dt * 0.706;
        }
        stop = true;
        a.task = time < 1.09 ? '会面' : '交谈';
        tiltHead = sin(time * 4 + a.phase) * 0.16;
        gesture = sin(time * 2.2 + a.phase) > 0.1 ? 0.72 + 0.17 * sin(time * 4.4) : 0.04;
        lookDir = 0.54 * smooth(3.9, 4.32, time) * (1 - smooth(5.05, 5.86, time));
      }
      if (a.mode === 'pair' && time < 12.6) {
        const b = walkers[1 - a.id];
        if (a.id === 0 && time > 1.73 && time < 3.267) {
          stop = true;
          faceDir = -1.18;
          a.task = '看列车';
          tiltHead = -0.14;
        } else if (a.id === 1 && time > 2.26 && time < 3.627) {
          stop = true;
          faceDir = bearing(b.x - a.x, b.z - a.z);
          gesture = 0.43;
          a.task = '等同伴';
        } else if (b.z > a.z + 0.145) speed *= 0.72;
        else if (b.z + 0.216 < a.z) speed *= 1.08;
        if (time > 11.4 && a.here === center) a.task = '散步';
      }
      if (ceremony > 0.64 && ceremony < 3.82 && (a.id % 4 > 0 || a.mode === 'pair') && hypot(a.x, a.z) < 14.6) {
        stop = true;
        faceDir = bearing(-a.x, -0.68 - a.z);
        tiltHead = 0.67;
        gesture = 0.08;
        a.task = '仰望塔冠';
        bend = 0;
      }
      const px = a.x - pulsePoint[0],
        pz = a.z - pulsePoint[2],
        pd = hypot(px, pz, a.y - pulsePoint[1]);
      if (pd < 6 && pulseAge < 1.27) {
        let w = exp(-2 * pulseAge) * (1 - pd / 6);
        a.reaction = w;
        if (pulseAge < 0.316) {
          stop = true;
          faceDir = bearing(-px, -pz);
          tiltHead = -0.27;
        }
        a.task = '避让';
        a.signal = w;
      } else a.reaction = 0;
      if (!stop) {
        if (a.here === a.to) {
          if (!a.queue.length) schedule(a);
          a.to = a.queue.shift() ?? a.here;
          a.stuck = 0;
        }
        const next = nodes[a.to],
          dx = next.x - n.x,
          dz = next.z - n.z,
          len = hypot(dx, dz) || 1;
        let lane = a.lane;
        if (a.to === center || a.to === fix || a.to === arch) lane *= 0.39;
        tx = next.x + (dz / len) * lane;
        tz = next.z - (dx / len) * lane;
        const ux = tx - a.x,
          uz = tz - a.z,
          d = hypot(ux, uz);
        faceDir = bearing(ux, uz);
        const final = !a.queue.length;
        let slowDown = final ? smooth(0.032, 0.47, d) : 1;
        let desired = speed * max(0.19, slowDown) * (1 - 0.61 * smooth(0.64, 2.32, abs(wrap(faceDir - a.theta))));
        if (!a.reaction)
          a.task =
            a.mode === 'pair'
              ? '结伴散步'
              : onDuty
                ? '穿行铁堡'
                : abs(n.y - next.y) > 0.037
                  ? '走坡道'
                  : a.job === 3
                    ? '运送货物'
                    : '漫步';
        if (
          d < 0.158 ||
          (d < 0.45 && a.stuck > 1.85) ||
          (d < 0.709 && a.stuck > 3.7) ||
          (d < 0.99 && a.stuck > 5.28)
        ) {
          a.from = a.here;
          a.here = a.to;
          a.stuck = 0;
          if (final) {
            a.wait = onDuty
              ? 0.37
              : a.here === fix
                ? 8.8
                : rand(1.372, 5.31) * a.patience * (nodes[a.here].name === '等车' && service(time).f > 12 ? 1.82 : 1);
            a.task = nodes[a.here].name || '等候';
            a.clock = 0;
            desired = 0;
          }
        } else a.stuck += dt;
        let vx = sin(faceDir) * desired,
          vz = cos(faceDir) * desired;
        // Yield to people standing in front; keep right when paths are opposed.
        for (let b of citizens) {
          if (b === a || abs(b.x - a.x) > 1.19 || abs(b.z - a.z) > 1.19 || abs(a.y - b.y) > 0.51 || b.ride) continue;
          let rx = b.x - a.x,
            rz = b.z - a.z,
            front = rx * sin(faceDir) + rz * cos(faceDir),
            lateral = rx * cos(faceDir) - rz * sin(faceDir);
          if (front < 0.04 || front > 1.17 || abs(lateral) > 0.544) continue;
          let w =
              (1 - smooth(0.298, 1.17, front)) *
              (1 - smooth(0.125, 0.54, abs(lateral))) *
              (1 - 0.853 * smooth(1.65, 3.32, a.stuck)),
            s = lateral > 0.091 ? -1 : 1;
          vx = vx * (1 - 0.553 * w) + s * w * 0.626 * cos(faceDir);
          vz = vz * (1 - 0.553 * w) - s * w * 0.626 * sin(faceDir);
          lookDir += 0.166 * w * s;
        }
        if (a.stuck > 4.92 && d > 0.975) {
          a.queue.length = 0;
          const choices = [...nodes[a.here].neighbors].map(([i]) => i).filter((i) => i !== a.to && i !== fix);
          if (choices.length) {
            a.to = pick(choices);
            a.stuck = 0;
          }
        }
        a.vx += (vx - a.vx) * 0.133;
        a.vz += (vz - a.vz) * 0.133;
      } else {
        a.vx *= 0.791;
        a.vz *= 0.791;
        a.held = true;
      }
      if (a.reaction > 0.001) {
        const k = (a.reaction * 2.8) / max(0.15, hypot(px, pz));
        a.vx += dt * 5.1 * px * k;
        a.vz += dt * 5.1 * pz * k;
      }
      clearDoor(a);
      a.x += a.vx * dt;
      a.z += a.vz * dt;
      a.theta = turnToward(a.theta, faceDir, dt * 3.51);
      a.neck = lerp(a.neck, clamp(wrap(faceDir - a.theta) + lookDir, -0.87, 0.87), 0.126);
      a.nod = lerp(a.nod, tiltHead, 0.108);
      a.squat = lerp(a.squat, bend, 0.103);
      a.look = lerp(a.look, gesture, 0.112);
    }
    for (let pass = 0; pass < 3; pass++) {
      for (let j = 0; j < citizens.length; j++) {
        const a = citizens[j];
        if (a.ride) continue;
        for (let k = 0; k < j; k++) {
          const b = citizens[k];
          if (b.ride || abs(b.x - a.x) > 0.58 || abs(b.z - a.z) > 0.58 || abs(a.y - b.y) > 0.44) continue;
          const x = a.x - b.x || 0.00001,
            z = a.z - b.z,
            r = hypot(x, z),
            space = 0.249 * (a.wide * a.h + b.wide * b.h);
          if (r >= space) continue;
          let u = (space - r) / r,
            w =
              a.mode === 'rider'
                ? 0
                : b.mode === 'rider'
                  ? 1
                  : a.held && !b.held
                    ? 0.087
                    : b.held && !a.held
                      ? 0.913
                      : 0.5;
          if (a.mode !== 'rider') {
            a.x += x * u * w;
            a.z += z * u * w;
          }
          if (b.mode !== 'rider') {
            b.x -= x * u * (1 - w);
            b.z -= z * u * (1 - w);
          }
        }
      }
      for (let a of citizens)
        if (a.mode !== 'rider') {
          constrainWalker(a);
        }
    }
    for (let a of citizens) {
      // Ground is stepped. Only the planted sole uses the exact riser. The
      // pelvis and its camera follow with a critically damped vertical response.
      if (a.mode !== 'rider') {
        const y = ground(a.x, a.z),
          w = 22.46,
          decay = exp(-w * dt);
        const old = a.y - y,
          rate = a.vy || 0,
          b = rate + w * old;
        a.vy = (rate - b * w * dt) * decay;
        a.y = y + (old + b * dt) * decay;
      }
      let v = a.ride ? 0 : min(1.44, hypot(a.x - a.oldX, a.z - a.oldZ) / dt);
      if (a.mode === 'rider') {
        a.vx = clamp((a.x - a.oldX) / dt, -1, 1);
        a.vz = clamp((a.z - a.oldZ) / dt, -1, 1);
      }
      a.pace = lerp(a.pace, v, 0.21);
      a.phase += (dt * ((TAU * gaits.citizen.hz) / gaits.citizen.speed) * a.pace) / a.h;
      a.along += v * dt;
      gait(a, v);
    }
  }
  for (let a of citizens) {
    if (a.mode === 'rider') boarding(a);
    gait(a, 0);
  }
  function step() {
    time += dt;
    if (tour && time >= 37 - 1e-6 && time < 37 + dt - 1e-6) ignite();
    pulseAge += dt;
    updatePeople();
    const since = time - burst;
    charge = smooth(0, 0.99, since) * (1 - smooth(2.31, 4, since));
    turn += dt * (0.26 + charge * 1.91);
    for (const p of sparks) {
      if ((p.t += dt) > p.life) {
        startSpark(p, false);
        continue;
      }
      const a = sin(p.z * 0.47 + time * 1.29) + cos(0.73 * p.y - 0.62 * time),
        b = cos(p.x * 0.61 + time * 0.75),
        u = pulseAge < 4 ? impulse([p.x, p.y, p.z]) : O;
      p.vx += dt * (a * 0.64 - 0.58 * p.vx + 19 * u[0] - 0.51 * (p.x - p.origin[0]));
      p.vy += dt * (0.6 - 0.61 * p.vy + 13 * u[1]);
      p.vz += dt * (b * 0.75 - 0.59 * p.vz + 19 * u[2] - 0.51 * (p.z - p.origin[2]));
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
    }
    // Read all neighbors before integrating, keeping Boids independent of iteration order.
    for (const a of flock) {
      let sep = O,
        align = O,
        centre = O,
        n = 0;
      for (const b of flock)
        if (a !== b) {
          let v = sub(a.p, b.p),
            dd = dot(v, v);
          if (dd < 16) {
            if (dd < 2.56) sep = V(sep, mul(v, (2.56 - dd) / max(0.08, dd)));
            align = V(align, b.v);
            centre = V(centre, b.p);
            n++;
          }
        }
      let f = mul(sep, 1.5);
      if (n) {
        f = V(f, mul(sub(mul(align, 1 / n), a.v), 1));
        f = V(f, mul(sub(mul(centre, 1 / n), a.p), 0.8));
      }
      const theta = time * 0.18 + (a.g * TAU) / groups + 0.21,
        r = 13.64 + 1.5 * sin(0.49 * time + a.g),
        dest = [sin(theta) * r, 6.3 + 1.36 * sin(0.73 * time + a.g * 2) + 0.42 * sin(a.phase + time), cos(theta) * r];
      f = V(f, V(mul(sub(dest, a.p), 0.93), mul(sub([cos(theta) * 2.54, 0, -sin(theta) * 2.54], a.v), 1.24)));
      const future = V(a.p, mul(a.v, 0.58));
      for (const [x, z, rr, h] of walls) {
        const dx = future[0] - x,
          dz = future[2] - z,
          d = hypot(dx, dz);
        if (future[1] < h + 1.12 && d < rr + 1.32) {
          const u = (rr + 1.32 - d) * 5.1;
          f = V(f, [(dx * u) / max(0.22, d), u * 0.95, (dz * u) / max(0.22, d)]);
        }
      }
      a.a = V(limit(f, 7.4), mul(impulse(a.p), 29));
    }
    for (const a of flock) {
      a.v = limit(V(a.v, mul(a.a, dt)), 4.61);
      a.p = V(a.p, mul(a.v, dt));
      a.p[1] = max(a.p[1], 3.95);
    }
    for (const b of butterflies) {
      const a = b.phase + time * 0.86,
        dest = V(gardenCenter, [2.17 * sin(a), 0.98 + 0.72 * sin(1.7 * a + b.phase), 2.28 * cos(0.86 * a + b.phase)]);
      b.v = limit(V(b.v, mul(V(sub(mul(sub(dest, b.p), 3.3), mul(b.v, 2.04)), mul(impulse(b.p), 27)), dt)), 3.47);
      b.p = V(b.p, mul(b.v, dt));
      b.p[1] = max(1.51, b.p[1]);
    }
    for (const f of flex) {
      const field = 0.2 * sin(time * 1.83 + f.p[0] * 0.8) + 0.11 * sin(time * 2.76 + f.phase) + impulse(f.p)[0];
      f.v += dt * (22 * (field - f.a) - 4.63 * f.v);
      f.a += dt * f.v;
      f.lag += dt * 4.6 * (f.a - f.lag);
    }
    const u = impulse(V(gardenCenter, beast.p));
    beast.v = V(beast.v, mul(sub(mul(u, 13), V(mul(beast.p, 5.3), mul(beast.v, 3.89))), dt));
    beast.p = limit(V(beast.p, mul(beast.v, dt)), 0.63);
    beast.phase += dt * (1.3 + 7 * hypot(...beast.v));
  }

  function mechanicalBeast(t) {
    const a = beast.phase,
      offset = beast.p;
    at(
      (offset[0] - offset[2]) * 0.707,
      0.772,
      10.83 + (offset[0] + offset[2]) * 0.707,
      -0.92 + 0.23 * sin(0.65 * t),
      () => {
        const lift = 0.027 * cos(2 * a);
        plate(0, 1.03 + lift, 0, 1.01, 0.76, 1.73, ink);
        plate(0, 1.26 + lift, -0.03, 1.21, 0.52, 1.66, ivory);
        for (let i = 0; i < 4; i++) {
          plate(0, 1.53 + lift, -0.69 + 0.365 * i, 1.07, 0.16, 0.29, i % 2 ? gold : steel);
          box(0, 1.628 + lift, -0.68 + 0.365 * i, 0.39, 0.044, 0.116, cyan, 0.73);
        }
        for (const s of [-1, 1])
          for (const k of [-1, 1]) {
            const f = sin(a + (s * k * PI) / 2),
              x = s * 0.47,
              z = k * 0.59,
              ankle = [x, 0.25 + max(0, f) * 0.086, z + 0.063 * cos(a + (s * k * PI) / 2)],
              joint = [x, 0.61, z - k * 0.15];
            bar([x, 1.14 + lift, z], joint, 0.32, brass);
            bar(joint, ankle, 0.255, chrome);
            plate(...joint, 0.4, 0.25, 0.33, ink);
            plate(x, ankle[1] - 0.103, ankle[2] + 0.04, 0.46, 0.29, 0.53, steel);
            box(x, ankle[1] - 0.08, ankle[2] + 0.32, 0.33, 0.13, 0.11, gold);
            plate(x, 1.03 + lift, z, 0.44, 0.63, 0.61, ivory);
            pipe([x, 1.07 + lift, z], [x + s * 0.29, 1.07 + lift, z], 0.22, ink);
            pipe([x + s * 0.29, 1.07 + lift, z], [x + s * 0.32, 1.07 + lift, z], 0.12, cyan, 0.85);
          }
        at(0, 1.42 + lift, 0.82, 0.28 * sin(0.97 * t), () =>
          tilt(0, 0, 0, 0.09 * sin(1.9 * t), () => {
            plate(0, 0.135, 0.17, 1.01, 0.76, 0.94, ivory);
            plate(0, 0.1, 0.46, 0.93, 0.36, 0.57, nightBlue);
            plate(0, -0.151, 0.66, 0.63, 0.32, 0.63, chrome);
            box(0, -0.056, 0.989, 0.51, 0.21, 0.14, ink);
            plate(0, -0.342, 0.62, 0.62, 0.13, 0.56, brass);
            for (const s of [-1, 1]) {
              box(s * 0.278, 0.118, 0.759, 0.269, 0.103, 0.07, cyan, 0.97);
              box(s * 0.47, 0.12, 0.47, 0.093, 0.12, 0.45, cyan, 0.81);
              roll(s * 0.42, 0.46, -0.05, -s * 0.34, () => {
                plate(0, 0.11, 0, 0.27, 0.47, 0.37, steel);
                box(0, 0.13, 0.196, 0.11, 0.26, 0.041, orange, 0.72);
              });
              const root = [s * 0.31, 0.456, 0.16],
                joint = [s * 0.5, 0.92, -0.08],
                tip = [s * 0.73, 1.19, -0.39];
              bar(root, joint, 0.146, brass);
              bar(joint, tip, 0.118, gold);
              bar(joint, [s * 0.64, 1.24, 0.157], 0.101, yellow);
              box(...tip, 0.11, 0.16, 0.11, fire, 0.71);
            }
          }),
        );
        let p = [0, 1.15, -0.77];
        for (let j = 0; j < 6; j++) {
          const b = [
            0.12 * j * sin(2.5 * t - j * 0.49),
            1.19 + 0.093 * j + 0.12 * cos(t + j * 0.6),
            -0.91 - j * 0.171,
          ];
          bar(p, b, 0.167 - j * 0.012, j === 5 ? fire : j % 2 ? gold : steel, j === 5 ? 0.75 : 0);
          p = b;
        }
      },
    );
  }
  // Articulated citizens. Build poses in unit-height coordinates, with ground-locked foot targets.
  function poseCitizen(a) {
    const fwd = [sin(a.theta), 0, cos(a.theta)],
      side = [fwd[2], 0, -fwd[0]],
      root = [a.x, a.y, a.z],
      offset = sub(root, eye),
      distance = len(offset);
    const detailed = distance < 11.418 || buildingModel;
    const medium = detailed || !lowQuality() || distance < 20;
    const k = a.h,
      w = a.wide,
      c = a.coat,
      m = a.trim,
      e = a.eye,
      j = a.job,
      phase = a.phase;
    const specDelay = gaits.citizen.delay,
      energy = min(1, a.pace * 1.27),
      bob = (sin(phase * 2 - specDelay) * gaits.citizen.bob - 0.008) * energy + 0.0023 * sin(time * 2.7 + phase),
      lean = a.squat * 0.248;
    const hip = 0.487 + bob - 0.171 * a.squat,
      sway = energy * 0.019 * sin(phase),
      elbowWave = a.look;
    const lift = a.feet.map((f, i) => {
      let v = sub(f.point, root);
      return [dot(v, side) / k, v[1] / k, dot(v, fwd) / k];
    });
    const low = lift.reduce((s, p) => min(s, p[1] + 0.068 + sqrt(max(0.033, 0.471 * 0.471 - p[2] * p[2]))), hip);
    const turnChest = -0.12 * energy * cos(phase) + a.neck * 0.17,
      torso = low + 0.15;
    function joint(x, y, z, r, s = 1, trim = ti) {
      pipe([x - r * 0.79, y, z], [x + r * 0.79, y, z], r, carbon, 0, medium ? OCT : HEX);
      if (medium) pipe([x + s * r * 0.78, y, z], [x + s * r * 0.97, y, z], r * 0.65, trim, 0, OCT);
      if (detailed) pipe([x + s * r * 0.941, y, z], [x + s * r * 1.037, y, z], r * 0.286, navy, 0, HEX);
    }
    basis(root, mul(side, k), [0, k, 0], mul(fwd, k), () => {
      if (distance < 33 || buildingModel) bounceBox(0, 0.601, 0, 0.359 * w, 0.788, 0.289, c);
      at(sway, low, 0, -turnChest * 0.32, () => {
        plate(0, 0, 0, 0.223 * w, 0.111, 0.163, navy);
        plate(0, 0.032, 0, 0.24 * w, 0.038, 0.181, c);
        if (medium) {
          box(0, 0.013, 0.093, 0.096, 0.039, 0.021, m);
          box(0, 0.017, 0.106, 0.037, 0.014, 0.007, e, 0.54);
          for (let s of signs) box(0.113 * w * s, 0.014, -0.036, 0.036, 0.084, 0.086, copper);
        }
      });
      for (let i = 0; i < 2; i++) {
        const s = signs[i],
          p = lift[i],
          angle = a.feet[i].angle - a.theta,
          A = [s * 0.084 * w + sway, low - 0.019, 0],
          B = [p[0], p[1] + 0.072, p[2]],
          leg = sub(B, A),
          L = hypot(...leg),
          legDir = norm(leg),
          bend = norm(sub(Z, mul(legDir, dot(Z, legDir)))),
          K = V(mix(A, B, 0.51), mul(bend, sqrt(max(0.0005, 0.229 * 0.229 - L * L * 0.25))));
        mount(sideName(s) + '大腿', A, () => {
          bar(A, K, 0.096, carbon, 0, 0.105, PLATE);
          bar(mix(A, K, 0.14), mix(A, K, 0.78), 0.117, c, 0, 0.127, PLATE, 0.31);
          mount('小腿', K, () => {
            bar(K, B, 0.091, slate, 0, 0.104, PLATE);
            bar(mix(K, B, 0.273), mix(K, B, 0.894), 0.128, c, 0, 0.149, PLATE, 0.34);
            joint(...K, 0.069, s, m);
            if (medium) {
              bar(V(mix(K, B, 0.25), [0, 0, 0.053]), V(mix(K, B, 0.73), [0, 0, 0.076]), 0.077, m, 0, 0.036, PLATE);
              joint(...B, 0.048, s, champagne);
            }
            if (detailed) {
              for (let t of signs)
                pipe(
                  V(mix(K, B, 0.16), [s * 0.061, 0, -0.003 + t * 0.016]),
                  V(mix(K, B, 0.84), [s * 0.066, 0, -0.026 + t * 0.016]),
                  0.0084,
                  t < 0 ? champagne : carbon,
                );
              plate(K[0], K[1], K[2] + 0.061, 0.09, 0.079, 0.036, c, 0.0, 0.21);
              box(K[0], K[1], K[2] + 0.081, 0.047, 0.009, 0.011, e, 0.61);
            }
            mount('足甲', B, () => {
              at(...p, angle, () =>
                tilt(0, 0, 0, a.feet[i].tilt || 0, () => {
                  plate(0, 0.024, 0.024, 0.142, 0.048, 0.229, carbon);
                  plate(0, 0.062, 0.043, 0.135, 0.061, 0.193, c, 0, 0.3);
                  if (medium) {
                    box(0, 0.067, 0.145, 0.083, 0.021, 0.015, m);
                    box(0.069 * s, 0.036, 0.011, 0.012, 0.021, 0.129, champagne);
                  }
                  if (detailed) {
                    for (let j = 0; j < 3; j++) box(0.069 * s, 0.026, 0.026 + 0.033 * j, 0.011, 0.027, 0.013, slate);
                    plate(0, 0.098, 0.082, 0.091, 0.012, 0.049, ti);
                  }
                }),
              );
            });
          });
        });
      }
      at(sway, torso, lean * 0.38, turnChest, () =>
        tilt(0, 0, 0, lean + 0.057 * energy, () => {
          mount('胸腔', [0, -0.126, 0], () => {
            drum(0, -0.068, 0, 0.082, 0.127, dusk, 0, OCT);
            if (medium)
              for (let u = 0; u < 3; u++) drum(0, -0.081 + 0.026 * u, 0, 0.093 + 0.004 * u, 0.014, ti, 0, OCT);
            plate(0, 0.056, 0, 0.293 * w, 0.218, 0.199, carbon);
            plate(0, 0.078, 0.021, 0.318 * w, 0.158, 0.206, c, 0, 0.31);
            plate(0, 0.159, 0, 0.27 * w, 0.054, 0.192, m, 0, 0.33);
            if (medium) {
              for (let s of signs) {
                bar([s * 0.143 * w, 0.132, 0.124], [s * 0.037, 0.056, 0.139], 0.046, m, 0, 0.026, PLATE, 0.24);
                box(0.093 * s, 0.019, 0.119, 0.069, 0.016, 0.02, navy);
              }
              pipe([0, 0.072, 0.123], [0, 0.072, 0.145], 0.039, slate, 0, HEX);
              pipe([0, 0.072, 0.144], [0, 0.072, 0.149], 0.021, e, 0.83, HEX);
            }
            if (detailed) {
              for (let t = 0; t < 4; t++) box(0, 0.01 - 0.016 * t, 0.121, 0.083 - 0.008 * t, 0.007, 0.013, navy);
              for (let s of signs) {
                pipe([s * 0.133, 0.127, 0.108], [s * 0.133, 0.127, 0.144], 0.008, ti, 0, HEX);
                pipe([s * 0.096, -0.059, 0], [s * 0.126, 0.094, 0.084], 0.013, copper);
              }
            }
            const packName = ['旅行包', '存储匣', '维修工具组', '货箱', '信使背翼', '观测仪', '补给箱'][j];
            mount(packName, [0, 0.087, -0.082], () => {
              if (detailed) packDetails(a, time);
              // Back-mounted cases, maintenance apparatus, antennae and foldable packs.
              if (j === 3) {
                plate(0, 0.099, -0.161, 0.376, 0.316, 0.197, oxide);
                for (let s of signs) box(0.127 * s, 0.103, -0.258, 0.037, 0.314, 0.032, ti);
                box(0, 0.174, -0.272, 0.139, 0.051, 0.022, honey, 0.36);
              } else if (j === 2 || j === 6) {
                for (let s of signs) {
                  drum(0.064 * s, 0.03, -0.147, 0.059, 0.222, j === 2 ? champagne : ti);
                  drum(0.064 * s, 0.151, -0.147, 0.052, 0.062, carbon);
                }
                box(0, -0.036, -0.19, 0.223, 0.026, 0.051, navy);
              } else {
                plate(0, 0.062, -0.127, 0.214, 0.193, 0.102, j === 0 ? c : m);
                box(0, 0.061, -0.181, 0.161, 0.082, 0.024, dusk);
                box(0, 0.085, -0.196, 0.117, 0.014, 0.011, e, 0.63);
                if (detailed) for (let t = 0; t < 4; t++) box(0, 0.042 - 0.021 * t, -0.194, 0.099, 0.009, 0.017, ti);
              }
              if (j === 4 || j === 5) {
                pipe([-0.101, 0.107, -0.14], [-0.13, 0.347, -0.159], 0.008, ti);
                drum(-0.13, 0.347, -0.159, 0.016, 0.032, coral, 0.76);
              }
            });
            drum(0, 0.204, 0, 0.068, 0.094, carbon);
            mount('头颈', [0, 0.226, 0.016], () => {
              at(0, 0.297, 0.016, a.neck, () =>
                tilt(0, 0, 0, -a.nod, () => {
                  const wide = j === 3 ? 1.13 : j === 4 ? 0.94 : 1;
                  plate(0, 0.009, 0, 0.231 * wide, 0.201, 0.21, carbon);
                  plate(0, 0.069, -0.01, 0.244 * wide, 0.125, 0.223, c, 0, 0.274);
                  plate(0, 0.135, -0.014, 0.194 * wide, 0.025, 0.171, m, 0, 0.261);
                  plate(0, -0.061, 0.036, 0.172, 0.081, 0.158, m, 0, 0.31);
                  box(0, 0.008, 0.104, 0.179 * wide, 0.07, 0.036, carbon);
                  if (detailed) {
                    headGreebles(a, wide, phase, time);
                    tradeHelmet(a, wide, time);
                  }
                  if (j === 5 || j === 2) {
                    for (let s of signs) {
                      pipe([0.052 * s, 0.014, 0.103], [0.052 * s, 0.014, 0.146], 0.041, ti, 0, ROUND);
                      pipe([0.052 * s, 0.014, 0.145], [0.052 * s, 0.014, 0.15], 0.028, e, 0.93, ROUND);
                    }
                    if (j === 2) plate(0, 0.081, 0.07, 0.258, 0.026, 0.168, champagne);
                  } else if (j === 0 || j === 1)
                    for (let s of signs) box(s * 0.044, 0.014, 0.123, 0.059, 0.026, 0.013, e, 0.94);
                  else {
                    box(0, 0.014, 0.123, 0.161, 0.029, 0.014, e, 0.96);
                    box(0.026, 0.014, 0.134, 0.035, 0.028, 0.011, white, 0.82);
                  }
                  if (medium) {
                    for (let s of signs) {
                      joint(0.117 * s, 0.001, -0.009, 0.045, s, champagne);
                      bar([0.099 * s, -0.023, 0.089], [0.066 * s, -0.084, 0.103], 0.022, c);
                    }
                    box(0, -0.068, 0.117, 0.074, 0.014, 0.011, carbon);
                  }
                  if (detailed) {
                    for (let u = -1; u <= 1; u++) box(u * 0.036, 0.147, -0.029, 0.016, 0.009, 0.104, navy);
                    for (let t = -1; t <= 1; t++) box(0.019 * t, -0.054, 0.118, 0.009, 0.026, 0.006, slate);
                    box(0, 0.082, 0.108, 0.041, 0.044, 0.02, m);
                  }
                }),
              );
            });
            for (let s of signs) {
              const hand = s > 0 ? elbowWave : 0,
                load = j === 1 && s === -1,
                shoulder = [s * 0.183 * w, 0.129, 0.012],
                swing = sin(phase + specDelay) * energy * s * 0.512;
              let arm = hand * 1.18 + swing * (1 - hand),
                fore = arm + 0.27 + hand * 0.85 + (load ? 1.29 : 0);
              const el = V(shoulder, [s * 0.036, -0.169 * cos(arm), 0.169 * sin(arm)]),
                palm = V(el, [s * (load ? -0.085 : -0.013), -0.177 * cos(fore), 0.177 * sin(fore)]);
              mount(sideName(s) + '上臂', shoulder, () => {
                bar(shoulder, el, 0.079, carbon, 0, 0.086, PLATE);
                bar(mix(shoulder, el, 0.32), mix(shoulder, el, 0.81), 0.092, m, 0, 0.099, PLATE);
                joint(...el, 0.049, s, champagne);
                plate(...shoulder, j === 3 ? 0.172 : 0.132, j === 3 ? 0.166 : 0.119, 0.172, c, 0, 0.274);
                if (medium) {
                  box(shoulder[0] + s * 0.062, shoulder[1] + 0.014, 0.011, 0.024, 0.047, 0.132, m);
                  box(shoulder[0] + s * 0.076, shoulder[1] + 0.015, 0.012, 0.014, 0.022, 0.069, e, 0.51);
                }
                mount('前臂', el, () => {
                  bar(el, palm, 0.073, carbon, 0, 0.084, PLATE);
                  if (detailed) pipe(V(el, [s * 0.043, 0, 0]), V(palm, [s * 0.041, 0, 0]), 0.012, copper);
                  bar(mix(el, palm, 0.15), mix(el, palm, 0.78), 0.114, c, 0, 0.105, PLATE, 0.26);
                  mount('手部', palm, () => {
                    at(...palm, 0, () => gauntlet(a, s, fore, hand, load, time, detailed));
                    if (load) {
                      mount('随身终端', palm, () => {
                        at(...palm, 0, () =>
                          tilt(0.082, 0.05, 0.027, -0.53, () => {
                            plate(0, 0, 0, 0.249, 0.155, 0.042, champagne);
                            box(0, 0, 0.027, 0.196, 0.111, 0.021, lapis);
                            box(0, 0.033, 0.043, 0.157, 0.012, 0.012, arc, 0.68);
                            if (detailed) {
                              for (let n = 0; n < 3; n++) {
                                const size = 0.056 + 0.083 * (0.5 + 0.5 * sin(0.611 * time + a.id + n));
                                box(
                                  -0.073 + size * 0.5,
                                  0.007 - 0.017 * n,
                                  0.042,
                                  size,
                                  0.006,
                                  0.009,
                                  n === 1 ? honey : pearl,
                                  0.48,
                                );
                              }
                              box(0.079, -0.016, 0.042, 0.01, 0.044, 0.009, cyan, 0.68);
                              cut(-0.102, -0.038, 0.018, 0.023, 0.047, 0.052, carbon);
                            }
                          }),
                        );
                      });
                    }
                  });
                });
              });
            }
          });
        }),
      );
    });
  }
  function people() {
    for (const a of citizens) {
      if (a.ride && service(time).doors < 0.023) continue;
      section('机器人市民/' + professions[a.job] + ' · ' + a.handle, () => poseCitizen(a));
    }
    const open = mechanic.squat,
      lit = 1 - smooth(0.12, 0.45, open) + 0.06 * open;
    at(-3.36, 0.95, 5.6, 0, () => {
      box(0.26, 1.589, 0, 0.27, 0.058, 0.12, honey, 0.77 * lit);
      box(0.101, 0.309, 0, 0.04, 0.23, 0.164, navy);
      at(0.12, 0.31, 0.081, -open * 1.43, () => box(0, 0, -0.079, 0.023, 0.202, 0.16, ti));
      for (let t = 0; t < 3; t++) box(0.127, 0.228 + t * 0.054, 0, 0.017, 0.017, 0.077, glacier, 0.51);
    });
  }
  function wildlife() {
    for (const f of flex) {
      let a = f.p;
      for (let i = 0; i < 4; i++) {
        const u = i / 3,
          b = V(a, [u * lerp(f.a, f.lag, u) * f.len * 0.44, 0.25 * f.len, 0.11 * u]);
        bar(a, b, 0.064, i === 3 ? f.tint : jade, i === 3 ? 0.34 : 0);
        a = b;
      }
      box(...a, 0.14, 0.18, 0.14, f.tint, 0.58);
    }
    for (const b of butterflies) {
      at(...b.p, atan2(b.v[0], b.v[2]), () => {
        box(0, 0, 0, 0.063, 0.08, 0.29, brass);
        for (const s of [-1, 1])
          roll(0, 0, 0, s * (0.46 + 0.74 * sin(time * 12 + b.phase)), () => {
            plate(0.129 * s, 0, 0, 0.25, 0.067, 0.25, 0xffdb75, 0.65);
            plate(0.196 * s, 0, 0.081, 0.19, 0.061, 0.184, pink, 0.7);
          });
      });
    }
    for (const a of flock) {
      at(...a.p, atan2(a.v[0], a.v[2]), () =>
        tilt(0, 0, 0, -0.24 * a.v[1], () => {
          plate(0, 0, 0, 0.14, 0.151, 0.49, ink);
          box(0, 0.076, 0.08, 0.147, 0.094, 0.21, ivory);
          box(0, 0.023, 0.254, 0.114, 0.071, 0.071, fire, 0.82);
          box(0, 0, -0.271, 0.075, 0.076, 0.15, cyan, 0.85);
          for (const s of [-1, 1])
            roll(0, 0, 0, s * (0.19 + 0.43 * sin(6.7 * time + a.phase)), () => {
              plate(s * 0.169, 0, 0, 0.29, 0.064, 0.21, ivory);
              plate(s * 0.334, 0, -0.079, 0.15, 0.058, 0.19, a.g === 0 ? gold : jade);
              box(s * 0.407, 0.01, -0.108, 0.081, 0.071, 0.127, cyan, 0.74);
            });
        }),
      );
    }
    section('机械守卫', () => district(0, () => mechanicalBeast(time)));
  }

  function requiredLift(p, az, el, maxReach) {
    let h = el;
    const dx = sin(az * D),
      dz = cos(az * D);
    for (let [x, z, w, d, y, b] of blockers) {
      const t = (x - p[0]) * dx + (z - p[2]) * dz;
      if (t < 0 || t > maxReach + hypot(w, d) || y < p[1]) continue;
      const a = (x - w - 0.16 - p[0]) / (dx || 0.00001),
        c = (x + w + 0.16 - p[0]) / (dx || 0.00001),
        e = (z - d - 0.16 - p[2]) / (dz || 0.00001),
        f = (z + d + 0.16 - p[2]) / (dz || 0.00001);
      const near = max(0.01, min(a, c), min(e, f)),
        far = min(max(a, c), max(e, f), maxReach);
      if (near < far) h = max(h, atan2(y + 0.31 - p[1], near) / D);
    }
    return min(67, h);
  }

  function crowdedAngle(a, az) {
    const u = sin(az * D),
      v = cos(az * D),
      px = a.x,
      pz = a.z;
    let angle = 19;
    function sample(x, z, top, r) {
      const d = (x - px) * u + (z - pz) * v;
      if (d < 0.109 || d > 3.04) return;
      const off = abs((x - px) * v - (z - pz) * u);
      let needed = atan2(max(0, top - a.y - 0.512 * a.h), max(0.041, d - 0.146)) / D;
      const k = 1 - smooth(r, r + 0.344, off);
      angle = max(angle, 19 + (min(62, needed + 5) - 19) * k);
    }
    for (let b of citizens) {
      if (a === b || b.ride || abs(b.x - px) > 3.4 || abs(b.z - pz) > 3.4) continue;
      sample(b.x, b.z, b.y + b.h * 1.083, 0.216);
      sample(b.x + (b.vx - a.vx) * 0.219, b.z + (b.vz - a.vz) * 0.219, b.y + b.h * 1.062, 0.186);
    }
    for (let s of signs) sample(s * 3.36, 5.6, 2.68, 0.314);
    const r = hypot(px, pz);
    if (r > 13.66) {
      const q = round(atan2(px, pz) / (PI * 0.5)) * PI * 0.5;
      for (let t of signs)
        for (let k of signs) {
          let theta = q + t * 0.245;
          sample(
            14.65 * sin(theta) + k * 1.25 * cos(theta),
            14.65 * cos(theta) - k * 1.25 * sin(theta),
            2.619,
            0.118,
          );
        }
      angle = max(angle, 27 * smooth(13.46, 14.78, r));
    }
    return angle;
  }

  const subjects = citizens.filter((a) => a.mode !== 'rider');
  const names = subjects.map((a) => professions[a.job] + ' · ' + a.handle);
  function watchCitizen(id) {
    const a = subjects[id];
    // Resolve clearance and its history exactly once per actor per tick. A
    // paused redraw must not normalize or shorten the camera's boom again.
    if (a.watchAt === time && a.watchView) return a.watchView;
    const p = [a.x, a.y + a.h * (0.618 - 0.105 * a.squat), a.z];
    const r = hypot(a.x, a.z);
    let az = a.lensHeading / D - 32;
    if (r > 14.25) {
      const radial = atan2(a.x, a.z) / D + 180;
      az = radial + 24 * sin(a.lensHeading - radial * D);
    }
    const elevation = max(crowdedAngle(a, az), requiredLift(p, az, 15, 2.37));
    a.watchView = planSight(a, p, az, min(elevation, 45), 2.286 * a.h, citizens, butterflies, flock, beast);
    return a.watchView;
  }
  function draw(frameEye) {
    eye = frameEye;
    section('能源井', dynWell);
    section('升降装置', lifts);
    section('赤线列车', () => train(time));
    section('碧线列车', () => train(time, PI));
    people();
    section('信号接收器', () => district(2, () => dish(time)));
    section('生态园及飞鸟', wildlife);
    metalAir(sparks, flock, eye, time, burst);
    // Dock shuttles follow the two orbital rails.
    for (let i = 0; i < 4; i++)
      at(0, -7.34, 0, time * 0.24 + (i * PI) / 2, () => {
        for (let j = 0; j < 3; j++)
          at(0, 0, 0, -j * 0.083, () => {
            plate(0, 0, 19.65, 1.52, 0.56, 0.81, ivory);
            box(0, 0.056, 19.24, 1.18, 0.21, 0.094, i % 2 ? cyan : fire, 0.75);
            plate(0, 0.31, 19.65, 1.01, 0.115, 0.69, brass);
          });
      });
  }
  return {
    citizens,
    walkers,
    subjects,
    names,
    step,
    watchCitizen,
    draw,
    interact,
    ignite,
    get age() {
      return time;
    },
    get festival() {
      return time - burst;
    },
    sparks,
    flock,
    beast,
  };
}
