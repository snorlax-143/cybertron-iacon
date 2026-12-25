// Measure the articulated feet in world space after herd separation, including
// the first step and the changes of direction induced by a manual whistle.
const { engine, src, variables } = require('./context.cjs'),
  assert = require('node:assert/strict');
const body =
  engine() +
  variables +
  src('pasture.js') +
  src('glen.js') +
  src('herder.js') +
  src('flock.js').split('// End flock')[0];
function inspect(manual, breakLock = false) {
  let js = body;
  if (breakLock === 'slip') js = js.replace('unpoint(f.p)', 'V(unpoint(f.p),[0,0,.18])');
  if (breakLock === 'reach') js = js.replace(/const travel\s*=\s*scale\s*\*[^;]+;/, 'const travel=9;');
  return new Function('manual', js + ';return (' + measure.toString() + ')(manual)')(manual);
}
function measure(manual) {
  const records = {},
    frozen = new Map();
  let slip = 0,
    contact = 0,
    bone = 0,
    grip = 0,
    move = 0,
    replant = 0,
    staff = null,
    bad = 0,
    lastDog;
  const dt = 1 / 60;
  tour = !manual;
  reset();
  for (let frame = 1; frame <= 46 * 60; frame++) {
    const t = frame * dt;
    if (manual && frame % 226 === 11) whistleAt(t, [5.94 * cos(t * 0.76), 0, 6.4 * sin(t * 0.76)]);
    step(t, dt);
    const check = (a, leg, g, r, key) => {
      const f = leg.foot.foot,
        id = key + '-' + a.index + '-' + a.support.feet.indexOf(f);
      const anchor = pt(...sub(leg.foot.p, mul(leg.foot.y, r)));
      const q =
        records[key] ??
        (records[key] = { travel: 0, when: 0, count: 0, average: 0, farthest: 0, speed: 0, swingAt: 0, contact: 0 });
      if (leg.travel > q.travel) {
        q.travel = leg.travel;
        q.when = [t, id, f.planted];
      }
      q.count++;
      q.average += leg.travel;
      bone = max(bone, abs(dist(leg.top, leg.hinge) - g.a), abs(dist(leg.hinge, leg.joint) - g.b));
      const last = frozen.get(id);
      if (f.planted) {
        contact = max(contact, abs(anchor[1] - alt(anchor[0], anchor[2])));
        if (last?.planted && last.step === f.step) {
          slip = max(slip, dist(last.p, anchor));
          q.contact++;
        } else replant++;
      }
      if (last) {
        const v = dist(last.p, anchor) * 60;
        if (v > q.speed) {
          q.speed = v;
          q.swingAt = [t, id];
        }
        q.farthest = max(q.farthest, dist(last.j, pt(...leg.hinge)));
      }
      frozen.set(id, { step: f.step, planted: f.planted, p: anchor, j: pt(...leg.hinge) });
      if (!(slip < 0.00001 && contact < 0.00001)) throw Error('Sliding or lifted foot');
    };
    at(...place(herder), herder.yaw, () =>
      scale(keeperScale, () => {
        for (let s of LR) check(herder, bootsAt(s, keeperBob(herder, t)), gaits.herder, 0.121, 'keeper');
        const root = unpoint(herder.crook.p);
        grip = max(grip, abs(dist(root, gripAt(herder, root, herder.support.phase * TAU, t)) - 1.094));
        if (herder.crook.u === 1) {
          if (staff) slip = max(slip, dist(staff, pt(...root)));
          staff = pt(...root);
        } else staff = null;
      }),
    );
    onGround(dog, (pitch, lean) => {
      const { h, b } = dogSpine(dog, t, pitch);
      for (let s of LR)
        for (let row of LR) check(dog, dogLimb(dog, s, row, h, b, lean + dog.bank.x), gaits.collie, 0.054, 'dog');
    });
    if (lastDog) move = max(move, dist(place(dog), lastDog));
    lastDog = place(dog);
    for (let a of sheep) {
      onGround(a, (pitch, lean) => {
        const h = flockHeight(a, t);
        for (let s of LR)
          for (let row of LR) check(a, sheepLimb(a, s, row, h, pitch, lean), gaits.ewe, 0.059, 'sheep');
      });
    }
  }
  for (let q of Object.values(records)) q.average /= q.count;
  if (!(bone < 0.0001 && slip < 0.00001 && grip < 0.00001 && replant > 1000))
    throw Error('Contact or IK error ' + JSON.stringify({ bone, slip, grip, replant }));
  if (
    Object.values(records).some((q) => q.travel > 0.059) ||
    records.sheep.speed > 9 ||
    records.dog.farthest > 0.23 ||
    records.sheep.farthest > 0.15
  )
    throw Error('Swing trajectory ' + JSON.stringify(records));
  return { manual, slip, contact, bone, grip, replant, move, records };
}
if (process.argv.includes('--negative')) {
  assert.throws(() => inspect(false, 'slip'), /Sliding or lifted foot/);
  assert.throws(() => inspect(false, 'reach'), /Swing trajectory/);
}
for (let m of [false, true]) console.log(JSON.stringify(inspect(m)));
