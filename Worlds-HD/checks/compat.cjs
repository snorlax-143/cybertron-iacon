// Compile the complete pipeline in the browser, including the 8-bit fallback.
// Changes here are injected into throwaway test files, never written to build/.
const { use } = require('./frames.cjs'),
  assert = require('node:assert/strict');
const exact = (data, a, b) => {
  assert(data.includes(a));
  return data.replace(a, b);
};
(async () => {
  await assert.rejects(
    use(
      2,
      async () => {
        throw new Error('Shader error not detected');
      },
      false,
      {},
      (html) => exact(html, 'precision highp sampler2DShadow;', ''),
    ),
    /sampler2DShadow|precision qualifier|deferred lighting/,
  );
  console.log('Detected intentionally missing comparison sampler precision');
  for (const id of [2, 5])
    await use(
      id,
      async (p) => {
        const r = await p.evaluate(() => {
          const t = diorama.render(6, -1, 640, 360, null, true);
          return [t[2], diorama.state().fp];
        });
        assert.deepEqual(r, [0, false]);
      },
      false,
      {},
      (html) => exact(html, "!!gl.getExtension('EXT_color_buffer_float')", 'false'),
    );
  // Simulate the minimum texture size of WebGL 2 on a real context.
  await use(
    6,
    async (p) => {
      const sizes = await p.evaluate(() => {
        const widths = [];
        for (let i = 0; i < 4; i++) {
          tick(1);
          widths.push(document.querySelector('canvas').width);
          document.querySelector('#res').click();
        }
        return widths;
      });
      assert.deepEqual(sizes, [1920, 1280, 1920, 1280]);
      assert((await p.locator('#shot').getAttribute('aria-label')).includes('1080p'));
      const [d] = await Promise.all([p.waitForEvent('download'), p.keyboard.press('p')]);
      const file = require('node:fs').readFileSync(await d.path());
      await d.delete();
      assert.equal(file.readUInt32BE(16), 1920);
      assert.equal(file.readUInt32BE(20), 1080);
    },
    false,
    {},
    (html) => exact(html, 'gl.getParameter(gl.MAX_TEXTURE_SIZE)', '2048'),
  );
  const verifySeek = async (p) => {
    const q = await p.evaluate(() => {
      // A direct seek and a replay of the same shot must agree despite moving grass.
      const canvas = document.querySelector('canvas');
      const photo = (t) => {
        const [, , e] = diorama.render(t, -1, 704, 396, null, true);
        if (e) throw Error(e);
        return canvas.toDataURL();
      };
      const s = photo(20.828);
      photo(32.1);
      return s === photo(20.828);
    });
    assert(q, 'Path-dependent shadows');
  };
  await assert.rejects(
    // A footprint revision also invalidates these shadows. Drop the actual
    // cache invalidation for the test shot so both dependencies stay stale.
    use(4, verifySeek, false, {}, (s) =>
      exact(
        s,
        'if (k !== prevSun) staticDirty = true;',
        'if (k !== prevSun && (now < 20 || now > 21)) staticDirty = true;',
      ),
    ),
    /Path-dependent shadows/,
  );
  await use(4, verifySeek);
  console.log('RGBA8 fallback and seek consistency OK');
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
