// Verify the actual rendered glove, not just a virtual wrist point.
const { engine, src, variables } = require('./context.cjs'),
  assert = require('node:assert/strict');
function verify(mode = '') {
  let js = engine() + variables + src('impact.js') + src('rift.js').split(/return\s*\{\s*ink\s*:\s*true/)[0];
  if (mode === 'stance') js = js.replace(/-3\.217\s*\*\s*smash/, '-2.428*smash');
  if (mode === 'recovery') js = js.replace(/1\.969\s*\*\s*phase/, '0*phase');
  if (mode === 'flight')
    js = js.replace(/t\s*-\s*u\s*\+\s*arrivalAt\s*,\s*arrivalAt/, 't-u+arrivalAt-.4,arrivalAt-.4');
  return new Function(js + ';return (' + check.toString() + ')()')();
}
function check() {
  batch = live;
  let boots = [],
    slip = 0,
    link = 0,
    samples = 0,
    hold = 0,
    gloveError = 0,
    closest = 1e6;
  let peak = 0,
    last,
    hit,
    endpoint = 0;
  for (let i = 0; i <= 120 * 46; i++) {
    const t = i / 120,
      k = constructionPose(t, t),
      p = hitPoint(t, t, 'smash');
    if (last) peak = max(peak, dist(p, last));
    last = p;
    at(...k.root, k.yaw, () => {
      for (let s of LR) {
        const { step, hip, knee, foot } = legRig(k, s);
        if (step.planted && boots[s]) slip = max(slip, dist(pt(...foot), boots[s]));
        boots[s] = step.planted ? pt(...foot) : null;
        link = max(link, abs(dist(hip, knee) - 1.972), abs(dist(knee, foot) - 2.613));
      }
    });
    inConstruction(k, () => {
      for (let s of LR) {
        const { a, b, c, fist, lock } = constructionArm(k, s);
        link = max(link, abs(dist(a, b) - 2.532), abs(dist(b, c) - 2.74));
        samples++;
        if (s < 0 || t < 10.39 || t > 12.54) continue;
        live.clear();
        rayWorld.reset();
        upperDev(s, a, b, c, fist, lock);
        let bottom = 20;
        const boot = stepPlan(1, t).p,
          yaw = -1.062 + 0.173;
        live.groups.forEach(({ n, buf }, id) => {
          const v = mesh[id].v;
          for (let m = 0; m < n; m += stride)
            for (let j = 0; j < v.length; j += 6) {
              const coord = (a) =>
                buf[m + a] + buf[m + 3 + a] * v[j] + buf[m + 6 + a] * v[j + 1] + buf[m + 9 + a] * v[j + 2];
              const y = coord(1);
              bottom = min(bottom, y);
              if (y < 1.641) {
                const x = coord(0) - boot[0],
                  z = coord(2) - boot[2];
                closest = min(
                  closest,
                  max(abs(cos(yaw) * x - sin(yaw) * z) - 1, abs(sin(yaw) * x + cos(yaw) * z - 0.454) - 1.594),
                );
              }
            }
        });
        if (bottom < knuckleGround[1] - 0.001) throw Error('Knuckle through floor');
        if (t < 10.946 || t > 11.479) continue;
        gloveError = max(gloveError, abs(bottom - knuckleGround[1]), dist(p, knuckleGround));
        hold++;
      }
    });
  }
  if (!hold || !(gloveError < 0.00003 && closest > 0.016))
    throw Error('Glove contact ' + JSON.stringify({ hold, gloveError, closest }));
  if (!(link < 0.00001 && peak < 0.16 && slip < 1e-8)) throw Error('Jump ' + JSON.stringify({ peak, slip, link }));
  for (const offset of [0, 47.08, 19.67]) {
    live.clear();
    bird(releasedAt + offset, releasedAt);
    const start = missile(releasedAt + offset, releasedAt),
      aim = missile(arrivalAt + offset, arrivalAt);
    const target = inConstruction(constructionPose(arrivalAt + offset, arrivalAt), () => pt(...chestImpact));
    endpoint = max(endpoint, dist(start, wingTip), dist(aim, target));
    let prev = start;
    for (let i = 1; i <= 300; i++) {
      let q = lerp(releasedAt, arrivalAt, i / 300);
      const p = missile(q + offset, q);
      if (!(dist(p, prev) > 0.0001 && dist(p, prev) < 0.182)) throw Error('Path discontinuity');
      prev = p;
    }
  }
  if (!(endpoint < 1e-5)) throw Error('Missile endpoint ' + endpoint);
  return { samples, link, slip, hold, gloveError, closest, endpoint, peak };
}
if (process.argv.includes('--negative')) {
  assert.throws(() => verify('stance'), /Glove contact/);
  assert.throws(() => verify('recovery'), /Glove contact/);
  assert.throws(() => verify('flight'), /Missile endpoint/);
}
console.log(verify());
