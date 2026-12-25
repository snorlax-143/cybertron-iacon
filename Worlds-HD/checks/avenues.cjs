// Exercise step and draw independently. Rendering a frame or changing camera
// may never advance the population RNG or change the support foot.
const { readPage } = require('./finite.cjs');
const assert = require('node:assert/strict');
function test(ticks, draw, mutate) {
  batch = fixed;
  scene.make();
  scene.reset();
  const town = scene.access(),
    actors = town.subjects;
  if (actors.length !== 68 || town.citizens.length !== 74 || town.flock.length !== 24)
    throw Error('Missing residents or flock');
  const prior = [],
    states = [],
    dt = 1 / 60;
  let contacts = 0,
    steps = 0,
    displacement = 0,
    peak = 0,
    maxSlide = 0,
    worst,
    radial = 0,
    flight = 0,
    burst = false,
    footSpeed = 0,
    minRider = 10,
    minWalker = 10;
  for (let k = 0; k < ticks; k++) {
    if (k === 480 || k === 3300) {
      const actor = actors[k === 480 ? 0 : 33];
      scene.activate(age, [actor.x + 0.931, actor.y + 1.7, actor.z]);
    }
    if (k === 1512) {
      scene.activate(age, null);
      burst = true;
    }
    age += dt;
    scene.step(age, dt);
    if (burst && k === 1512 && Math.abs(town.festival - dt) > 1e-6) throw Error('Ceremony not triggered');
    if (Math.abs(town.age - age) > 1e-6) throw Error('Time drift');
    for (const [i, a] of actors.entries()) {
      const { x, y, z } = a,
        feet = a.feet,
        p = [x, y, z];
      if (![...p, a.theta, a.h, a.vx, a.vz, a.phase].every(Number.isFinite)) throw Error('Body transform ' + i);
      const prev = prior[i];
      if (prev) {
        const d = dist(p, prev.p);
        if (d > peak) {
          peak = d;
          worst = [k, i, prev.p, p];
        }
        displacement += d;
      }
      radial = max(radial, hypot(x, z));
      if (feet.length !== 2 || Math.min(feet[0].u, feet[1].u) < 0 || Math.max(feet[0].u, feet[1].u) !== 1)
        throw Error('No supporting foot ' + i);
      const saved = [];
      for (const [j, foot] of feet.entries()) {
        const f = prev?.feet[j];
        if (f) footSpeed = max(footSpeed, dist(foot.point, f.p));
        if (foot.u === 1 && f?.u === 1 && foot.step === f.step) {
          if (mutate && k > 5) foot.point[0] += 0.01;
          const slip = dist(foot.point, f.p);
          if (slip > 0.000001) throw Error('Support drift ' + slip);
          maxSlide = max(slip, maxSlide);
          contacts++;
        }
        if (foot.u === 1 && f?.u < 1) steps++;
        saved.push({ u: foot.u, step: foot.step, p: foot.point.slice() });
      }
      prior[i] = { p, feet: saved };
    }
    for (let j = 0; j < town.citizens.length; j++) {
      const a = town.citizens[j];
      if (a.ride) continue;
      for (let k = 0; k < j; k++) {
        const b = town.citizens[k];
        if (abs(a.x - b.x) > 0.7 || abs(a.z - b.z) > 0.7 || abs(a.y - b.y) > 0.42) continue;
        const d = hypot(a.x - b.x, a.z - b.z) / (a.wide * a.h + b.wide * b.h);
        if (a.mode === 'rider') minRider = min(minRider, d);
        else minWalker = min(minWalker, d);
      }
    }
    for (const b of town.flock) {
      const r = len(b.v);
      if (!(r <= 4.610000001 && b.p[1] >= 3.95 && b.p.every(Number.isFinite))) throw Error('Boid drift');
      flight = max(flight, r);
    }
    if (k % 211 === 70) {
      if (draw) {
        batch = live;
        batch.clear();
        rayWorld.reset();
        seed = 0x695ac3;
        particles.length = bulbs.length = volume.count = 0;
        const who = k % actors.length;
        const view = scene.track(who, age),
          signature = JSON.stringify(view);
        scene.frame(age, view);
        // Pausing and opening the pose desk can redraw the same time repeatedly.
        for (let j = 0; j < 3; j++)
          if (JSON.stringify(scene.track(who, age)) !== signature)
            throw Error('Paused camera drift ' + who + ' at ' + age);
      }
      states.push([
        town.festival,
        actors.map((a) => [a.x, a.y, a.z, a.phase]),
        town.flock.map((f) => f.p.slice()),
        town.sparks.slice(0, 7).map((f) => [f.x, f.y, f.z]),
      ]);
    }
  }
  return {
    states,
    summary: {
      ticks,
      steps,
      contacts,
      maxSlide,
      displacement,
      peak,
      worst,
      radial,
      flight,
      footSpeed,
      minRider,
      minWalker,
    },
  };
}
const js = readPage(6).replace(/citadel:\s*true/, 'citadel:true,access:()=>town');
function run(n, draw, negative = false) {
  const vars = "let tour=false,shot=0,age=0,low=false,free=null,chapter='',eventAt=-1000,interest=null;";
  return new Function('n', 'd', 'm', vars + js + ';return (' + test.toString() + ')(n,d,m)')(n, draw, negative);
}
if (process.argv.includes('--negative')) assert.throws(() => run(16, false, true), /Support drift/);
const a = run(60 * 100, true),
  b = run(60 * 100, false);
console.log(a.summary);
assert.ok(a.summary.contacts > 280000 && a.summary.steps > 3300 && a.summary.radial < 19);
assert.ok(a.summary.peak < 0.045 && a.summary.footSpeed < 0.157, 'Unexpected position jump');
assert.ok(a.summary.minRider > 0.221 && a.summary.minWalker > 0.219, 'Crowding on platform');
assert.ok(JSON.stringify(a.states) === JSON.stringify(b.states), 'Drawing changed the simulation');
