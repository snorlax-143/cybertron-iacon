// Verify the moving world anchors, including adjacent samples on either side
// of a looping street seam and replay from a delayed car-tracking start.
const { readPage } = require('./finite.cjs');
const assert = require('node:assert/strict');
function run(negative = false) {
  let js = readPage(5);
  if (negative) js = js.replace('unpoint(g.p)', 'V(unpoint(g.p),[0,0,.06*q.sw])');
  js = js.slice(0, js.lastIndexOf('function dispatch'));
  return new Function(
    "let tour=true,shot=0,age=0,free=null,chapter='',low=false;" +
      js +
      ';return (' +
      probe.toString() +
      ')()})();return scene;',
  )();
}
function probe() {
  let contacts = 0,
    peak = 0,
    trav = 0,
    slide = 0,
    grip = 0,
    link = 0,
    wraps = 0,
    count = 0;
  for (const s of [-1, 0, 1])
    for (let i = 0; i < (s === 0 ? 5 : 10); i++) {
      let prev = [];
      for (let j = 0; j <= 60 * 100; j++) {
        const t = j / 60,
          q = traveller(s, i, t);
        if (j % 133 === 0) {
          tour = false;
          carMode = 83.184;
          const r = traveller(s, i, streetTime(83.184 + t));
          if (dist(q.p, r.p) > 0.00001 || dist(q.gait[0].p, r.gait[0].p) > 0.00001)
            throw Error('Street clock mismatch');
          carMode = null;
          tour = true;
        }
        atTraveller(q, () => {
          for (let k of LR) {
            const leg = walkLeg(q, k),
              g = leg.g;
            const p = pt(...sub(leg.foot, mul(leg.y, 0.0895)));
            const ref = prev[k];
            if (ref) {
              const step = dist(ref.p, p);
              if (s !== 0 && dist(q.p, ref.root) > 0.03)
                throw Error('Follow discontinuity ' + s + ' ' + i + ' at ' + t);
              if (dist(q.p, ref.root) > 10) wraps++;
              else {
                peak = max(peak, step);
                if (g.stance && ref.planted) {
                  slide = max(slide, step);
                  contacts++;
                }
              }
            }
            if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || !Number.isFinite(p[2]))
              throw Error('Non-finite ankle');
            prev[k] = { root: q.p, p, planted: g.stance };
            link = max(link, abs(dist(leg.hip, leg.knee) - 0.446), abs(dist(leg.knee, leg.foot) - 0.438));
            trav = max(trav, leg.travel);
            count++;
          }
          if (q.id % 5 !== 3 && j % 11 === 0) {
            const hand = umbrellaGrip(q),
              hold = pt(...hand);
            at(...hand, 0, () =>
              umbrellaTilt(q, q.id, t, () => {
                grip = max(grip, dist(hold, pt(0, -0.986, 0)));
              }),
            );
          }
        });
        if (slide > 0.00001) throw Error('Sliding contact ' + slide);
      }
    }
  if (!(wraps >= 20 && peak < 0.106 && link < 1e-5 && grip < 1e-5 && trav < 0.06))
    throw Error(JSON.stringify({ wraps, peak, link, grip, trav }));
  return { count, contacts, wraps, peak, trav, slide, link, grip };
}
if (process.argv.includes('--negative')) assert.throws(() => run(true), /Sliding contact/);
console.log(run());
