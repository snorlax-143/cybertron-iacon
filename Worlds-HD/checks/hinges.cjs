// Project the same wrist and elbow histories used by the mesh. Trace a whole
// pass including the strike and recovery; no world-space jump at a shot cut.
const { engine, src, variables } = require('./context.cjs'),
  assert = require('node:assert/strict');
function verify(mutate) {
  let body = engine() + variables + src('planetary.js') + src('orbit.js').split(/return\s*\{\s*space:\s*true,/)[0];
  if (mutate)
    body = body.replace(
      /const wrist\s*=\s*limitReach\(\s*shoulder,\s*wrist0,[^;]+\);/,
      'const wrist=t>=38&&t<38.03?V(wrist0,[1.2,0,0]):limitReach(shoulder,wrist0,u+v-.037,.248);',
    );
  return new Function(body + ';return (' + measure.toString() + ')()')();
}
function measure() {
  const prev = {};
  let err = 0,
    peak = 0,
    at = 0,
    count = 0,
    folded = 0;
  for (let i = 0; i <= 46 * 120; i++) {
    const t = i / 120,
      k = transformation(t);
    for (let s of [-1, 1]) {
      let a = giantArmPose(s, t, k),
        hand = planetHand(t, s),
        joints = [a.shoulder, a.elbow, a.wrist, hand];
      if (!joints.flat().every(Number.isFinite)) throw Error('Bad joint data');
      if (a.open > 0.993) {
        err = max(err, abs(dist(a.shoulder, a.elbow) - a.u), abs(dist(a.elbow, a.wrist) - a.v));
        count++;
      }
      if (a.open > 0.05 && prev[s])
        for (let j = 0; j < joints.length; j++) {
          const step = dist(joints[j], prev[s][j]);
          if (step > peak) {
            peak = step;
            at = t;
          }
        }
      prev[s] = joints;
    }
  }
  if (err > 1e-5 || peak > 0.33) throw Error('Arm jump ' + peak + ' at ' + at + ', link error ' + err);
  return { count, peak, at, err };
}
if (process.argv.includes('--negative')) assert.throws(() => verify(true), /Arm jump/);
console.log(verify(false));
