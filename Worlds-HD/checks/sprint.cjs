const { engine, src, variables } = require('./context.cjs'),
  assert = require('node:assert/strict');
const run = (changes = []) => {
  let source = engine() + variables + src('paddock.js') + src('rally.js').split('// Public scene interface')[0];
  for (const [a, b] of changes) {
    assert.match(source, a);
    source = source.replace(a, b);
  }
  return new Function(source + ';return (' + measure.toString() + ')()')();
};
function measure() {
  let samples = 0,
    peak = 0,
    sole = 0,
    slip = 0,
    air = Infinity,
    speed = 0,
    hand = 0;
  const last = {};
  for (let k = 0; k <= 2760; k++) {
    const t = k / 60;
    if (t >= 14.937 && t < 15.687) {
      const lead = calc(0, t),
        camera = raceMovie(t),
        pos = camera.eye;
      let d = Infinity,
        height = 0;
      for (let i = 0; i <= 80; i++) {
        const a = route(lead.s + i * 0.00033),
          p = sub(pos, a.p);
        if (abs(dot(p, a.z)) < d) {
          d = abs(dot(p, a.z));
          height = dot(p, a.y);
        }
      }
      air = min(air, height);
      if (height < 0.403) throw Error('Dolly inside track at ' + t);
    }
    for (let id = 0; id < 12; id++) {
      let { a, s, x, q } = calc(id, t);
      if (q < 0.999999) continue;
      const cycle = sprintPhase(id, t);
      pose(s, x, 0.008, () =>
        roll(0, 0, 0, cycle.weight * 0.047, () => {
          for (let side of LR) {
            const label = id + ':' + side;
            const f = runnerLeg(id, t, side, q, cycle);
            const [A, B, C] = wristPose(id, t, side, 0.566 + q * (1.573 + cycle.rise * 0.77), q);
            hand = max(hand, dist(A, C));
            const foot = pt(...f.foot),
              wrist = pt(...C);
            let reach = dist(f.hip, f.foot);
            if (reach > 1.60801) throw Error('Leg overextended ' + reach + ' ' + t);
            peak = max(reach, peak);
            let prev = last[label];
            if (prev && prev.frame === k - 1) {
              speed = max(speed, dist(prev.wrist, wrist) * 60);
              if (f.footfall.stance && prev.planted) {
                slip = max(slip, dist(foot, prev.foot));
                sole++;
              }
            }
            last[label] = { frame: k, wrist, foot, planted: f.footfall.stance };
            samples++;
          }
        }),
      );
    }
  }
  if (slip > 0.00001 || sole < 1000) throw Error('Support drift ' + slip + ' across ' + sole);
  if (hand > 1.57001) throw Error('Arm overextended ' + hand);
  return { samples, peak, sole, slip, air, speed, hand };
}
if (process.argv.includes('--negative')) {
  assert.throws(() => run([[/limitReach\(\s*hip,\s*raw,\s*1\.606,\s*0?\.121\s*\)/, 'raw']]), /Leg overextended/);
  assert.throws(
    () =>
      run([[/along\(\s*ahead,\s*h\.x\s*-\s*0?\.641[^;]+?\)/, 'along(h.a,h.x-.827+.724*u,.267+.192*u,3.237+.36*u)']]),
    /Dolly inside track/,
  );
}
console.log(run());
