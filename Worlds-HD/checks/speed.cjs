// Sample exactly the same two animation-frame callbacks for both the
// elapsed time and the render count. Include the actual three observer modes.
const { use, results } = require('./frames.cjs');
const catalog = Object.entries(require('../src/catalog.json'));
// Named exceptions keep the pilot check valid even as new scenes are added.
function subject(id) {
  if (!Number.isInteger(id) || !catalog[id - 1]) throw Error('Unknown performance scene ' + id);
  const [key, item] = catalog[id - 1];
  const who = { rift: 5, flock: 1, earth: 1, axiom: 2 }[key] ?? 0;
  if (!Number.isInteger(who) || who < 0 || who >= item.roles) throw Error('Invalid follow target for ' + key);
  return who;
}
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');

async function measure({ quality, mode, who }) {
  const state = () => diorama.state();
  const button = (id) => document.getElementById(id).click();
  for (let n = 0; n < 3 && state().quality !== quality; n++) button('res');
  if (state().quality !== quality) return null; // A device capped at 2048 may offer no 4K option.
  if (mode === 'tour') {
    if (!state().tour) button('play');
  } else {
    if (mode === 'drone') button('overview');
    button(mode);
    if (mode === 'follow') {
      const names = document.getElementById('subjects');
      names.value = String(who);
      if (names.selectedIndex < 0) throw Error('Missing benchmark subject ' + who);
      names.dispatchEvent(new Event('change'));
    }
  }
  if (state().mode !== mode) throw Error('Wrong observer mode ' + mode);
  const frames = (ms) =>
    new Promise((resolve) => {
      let start,
        first,
        dur = [],
        last,
        strafing = false;
      const key = (down) => {
        window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: 'KeyD', key: 'd' }));
        strafing = down;
      };
      function next(t) {
        if (start == null) {
          start = t;
          first = state();
          if (mode === 'drone' && ms > 1000) key(true);
        } else dur.push(t - last);
        if (strafing && t - start > 490) key(false);
        if (t - start < ms) {
          last = t;
          requestAnimationFrame(next);
        } else resolve({ elapsed: t - start, dur, first, end: state() });
      }
      requestAnimationFrame(next);
    });
  await frames(630);
  const { elapsed, dur, first, end } = await frames(2780);
  if (end.age <= first.age || end.frames <= first.frames || end.mode !== mode) throw Error('Stalled ' + mode);
  if (mode === 'drone' && Math.hypot(...first.pilot.eye.map((x, k) => x - end.pilot.eye[k])) < 0.12)
    throw Error('No pilot motion');
  if (mode === 'follow' && end.subject !== who) throw Error('Lost target');
  dur.sort((a, b) => a - b);
  return {
    mode,
    res: document.querySelector('canvas').width,
    renderFps: +(((end.frames - first.frames) * 1000) / elapsed).toFixed(1),
    clockRate: +(((end.age - first.age) * 1000) / elapsed).toFixed(2),
    p95: Math.round(dur[Math.floor(0.95 * dur.length)]),
    low: end.low,
  };
}

async function test(id) {
  const rows = [],
    who = subject(id);
  const started = Date.now();
  await use(
    id,
    async (p) => {
      console.log('Ready', id, Date.now() - started, 'ms including Chrome startup');
      for (const [mode, quality] of [
        ['overview', 1],
        ['follow', 1],
        ['drone', 1],
        ['tour', 2],
        ['tour', 1],
        ['tour', 0],
      ]) {
        const row = await p.evaluate(measure, { quality, mode, who });
        if (row) rows.push(row);
      }
      assert(rows.length >= 5);
    },
    true,
  );
  const result = { id, rows };
  console.log(JSON.stringify(result));
  return result;
}
(async () => {
  const data = [];
  const ids = process.argv.length > 2 ? process.argv.slice(2).map(Number) : catalog.map((_, i) => i + 1);
  ids.forEach(subject);
  for (const i of ids) data.push(await test(i));
  fs.writeFileSync(path.join(results, 'perf.json'), JSON.stringify(data, null, 2));
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
