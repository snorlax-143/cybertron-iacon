const { use, find, root } = require('./frames.cjs'),
  path = require('path'),
  { pathToFileURL } = require('url'),
  fs = require('fs'),
  assert = require('assert/strict');
const catalog = Object.values(require('../src/catalog.json'));
async function views(i) {
  await use(i, async (p, file) => {
    for (let [index, pose] of catalog[i - 1].frames.entries()) {
      const n = index + 1,
        key = String(n).padStart(2, '0');
      await p.goto(pathToFileURL(file).href + '?check=' + n + '#still=' + n);
      let [st, jpg, err] = await p.evaluate(() => {
        const st = diorama.state(),
          img = document.createElement('canvas'),
          c = document.querySelector('canvas');
        img.width = 480;
        img.height = 270;
        const ctx = img.getContext('2d'),
          g = c.getContext('webgl2'),
          w = c.width,
          h = c.height;
        if (w !== 3840 || h !== 2160) throw Error('Expected the 4K render target');
        // Match INTER_AREA exactly. A single canvas drawImage may use just four taps.
        const raw = new Uint8Array(w * h * 4),
          mini = ctx.createImageData(480, 270);
        g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, raw);
        for (let y = 0; y < 270; y++)
          for (let x = 0; x < 480; x++) {
            let r = 0,
              z = 0,
              b = 0;
            for (let v = 0; v < 8; v++) {
              const start = ((h - 1 - 8 * y - v) * w + x * 8) * 4;
              for (let j = start; j < start + 32; j += 4) {
                r += raw[j];
                z += raw[j + 1];
                b += raw[j + 2];
              }
            }
            const dst = (y * 480 + x) * 4;
            mini.data[dst] = r / 64;
            mini.data[dst + 1] = z / 64;
            mini.data[dst + 2] = b / 64;
            mini.data[dst + 3] = 255;
          }
        ctx.putImageData(mini, 0, 0);
        return [st, img.toDataURL('image/png').split(',')[1], c.getContext('webgl2').getError()];
      });
      assert.equal(err, 0);
      assert(!st.playing);
      assert.equal(st.shot, Math.max(0, pose.shot));
      assert.equal(st.tour, pose.shot === -1);
      assert(Math.abs(st.age - pose.t) < 0.009);
      if (pose.pose) assert.deepEqual(st.free, pose.pose);
      fs.writeFileSync(path.join(root, 'qa', 'thumb-' + i + '-' + key + '.png'), Buffer.from(jpg, 'base64'));
    }
    console.log('Direct links', i, catalog[i - 1].frames.length + ' / ' + catalog[i - 1].frames.length);
  });
}
(async () => {
  for (let id of process.argv.slice(2)) await views(+id);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
