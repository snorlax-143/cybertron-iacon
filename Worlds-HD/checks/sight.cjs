// Probe the live depth buffer while following each actor. The injected pass
// stops at opaque geometry. No particles / bloom can hide an occluded sightline.
const { use, results } = require('./frames.cjs');
const { instrument } = require('./survey.cjs');
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
function setup(src) {
  return instrument(src)
    .replace(
      'window.diorama = {',
      `
  window.sight=(t,ids,w,h)=>{
    if(!ids.length)ids=scene.roles.map((_,i)=>i);
    if(t===0){tour=false;resetSim();resize(w,h);low=false;transition=null;}
    seek(t);const out=[];
    for (const i of ids){
      chooseSubject(i);
      if(observer.kind!=='follow'||observer.id!==i)throw Error('Subject was not selected: '+i);
      showFrame();
      const q=window.cameraTest();
      out.push([t,i,...q]);
    }
    return out;
  };
  window.diorama = {`,
    )
    .replace('  setTarget(H);', '  if(observer.kind==="follow")return;\n  setTarget(H);');
}
async function audit(i, dt = 5.32, vert = 0, only) {
  assert(require('./inventory.cjs').ids.includes(i), 'Unknown scene');
  assert(Number.isFinite(dt) && dt > 0 && (vert === 0 || vert === 1), 'Expected scene:interval:portrait');
  const count = require('./inventory.cjs').worlds[i - 1].roles;
  assert(
    only.every((k) => Number.isInteger(k) && k >= 0 && k < count),
    'Use colon-separated subject IDs in range',
  );
  let all = [];
  await use(
    i,
    async (p) => {
      const n = await p.evaluate(() => diorama.state().roles.length);
      for (let index = 0; index < Math.max(1, 46 / dt); index++) {
        const rows = await p.evaluate(
          ([t, ids, v]) => sight(t, ids, v ? 168 : 288, v ? 306 : 162),
          [+(index * dt).toFixed(3), only || [], vert],
        );
        all.push(...rows);
      }
      assert.deepEqual([...new Set(all.map((a) => a.at(-1)))], [0]);
      if (!only?.length) assert.equal(new Set(all.map((a) => a[1])).size, n);
    },
    false,
    {},
    setup,
  );
  let bad = all.filter(
    (x) => x[2] > 0.261 || x[3] > 0.37 || x[4] < 0.43 || x[5] > 0.18 || x[6] > 0.25 || x[7] > 0.969,
  );
  console.log(
    'Follow',
    i,
    vert ? 'portrait' : 'wide',
    all.length,
    'samples',
    bad.length,
    'alerts',
    bad
      .slice(0, 14)
      .map((x) => x.slice(0, 7).join(' '))
      .join(', '),
  );
  fs.writeFileSync(path.join(results, 'sight' + i + (vert ? 'p' : 'l') + '.json'), JSON.stringify({ bad, all }));
  if (bad.length) process.exitCode = 1;
}
(async () => {
  for (let x of process.argv.slice(2)) {
    assert(!x.split(':').some((s) => s.trim() === ''), 'Empty camera selector');
    const [id, dt, v, ...list] = x.split(':').map(Number);
    await audit(id, dt, v, list);
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
