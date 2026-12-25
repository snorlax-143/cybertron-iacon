// Secondary rays can reach outside the screen. Compact, stackless BVH:
// internal nodes occupy two RGBA32F texels and skip their whole subtree
// on a miss. Leaves append the world-to-unit transform and a material.
// Static and articulated objects have separate trees in the same texture.
const rayWorld = {
  fixed: [],
  moving: [],
  order: [],
  n: 0,
  top: 0,
  start: 0,
  cursor: 0,
  width: 256,
  height: 64,
  atlas: new Float32Array(256 * 64 * 4),
  count: 0,
  tests: 0,
  reset() {
    this.n = 0;
  },
  add(p, a, b, c, col, e, round, frozen = batch === fixed) {
    let item;
    if (frozen) {
      item = {};
      this.fixed.push(item);
    } else {
      const i = this.n++;
      item = this.moving[i] || (this.moving[i] = {});
    }
    item.p = p;
    item.a = a;
    item.b = b;
    item.c = c;
    item.type = round ? 2 : 1;
    item.col = col;
    item.e = e;
    const lo = item.lo || (item.lo = []),
      hi = item.hi || (item.hi = []);
    for (let j = 0; j < 3; j++) {
      const r = round ? sqrt(a[j] ** 2 + b[j] ** 2 + c[j] ** 2) : abs(a[j]) + abs(b[j]) + abs(c[j]);
      lo[j] = p[j] - r;
      hi[j] = p[j] + r;
    }
  },
  // Pick large actual box/ellipsoid instances, independent of the camera.
  // Avoid grouping transient billboards or cutting invisible geometry into grass.
  survey() {
    const candidates = [];
    fixed.groups.forEach((g, id) => {
      const round = id === BALL || id === ORB || id === LOBE;
      if (!round && id !== BOX && id !== PLATE && id !== CUT && id !== BEVEL) return;
      const buf = g.buf;
      for (let j = 0; j < g.n; j += stride) {
        const mat = buf[j + 18];
        if (mat === 4 || mat === 5 || mat === 13 || mat === 10) continue;
        const d = round ? 0.925 : id === BOX ? 0.5 : 0.47;
        const ext = (k) => d * hypot(buf[j + k], buf[j + k + 1], buf[j + k + 2]);
        let x = ext(3),
          y = ext(6),
          z = ext(9);
        if (min(x, y, z) < 0.033 || max(x, y, z) > 75) continue;
        let score =
          ((x * y + y * z + z * x) * (1 + 0.56 * min(3, buf[j + 15]))) /
          (1 + 0.00081 * (buf[j] ** 2 + buf[j + 1] ** 2 + buf[j + 2] ** 2));
        if (score > 0.078) candidates.push({ buf, j, d, round, score });
      }
    });
    candidates.sort((a, b) => b.score - a.score);
    for (const { buf, j, d, round } of candidates.slice(0, scene.space ? 92 : 238)) {
      const xyz = (k) => [buf[j + k], buf[j + k + 1], buf[j + k + 2]];
      this.add(
        xyz(0),
        mul(xyz(3), d),
        mul(xyz(6), d),
        mul(xyz(9), d),
        pack(...mul(xyz(12), 255)),
        buf[j + 15],
        round,
        true,
      );
    }
    this.cursor = 0;
    this.tree(this.fixed, 0, this.fixed.length);
    this.start = this.cursor;
  },
  tree(nodes, l, h) {
    if (l === h) return;
    const tex = this.atlas;
    const o = this.cursor,
      k = o * 4,
      leaf = h - l === 1;
    this.cursor += leaf ? 6 : 2;
    if (this.cursor * 4 > tex.length) throw Error('光线求交树超过可用纹理大小');
    let axis = 0,
      extent = 0;
    for (let j = 0; j < 3; j++) {
      let lo = 1e12,
        hi = -1e12;
      for (let i = l; i < h; i++) {
        lo = min(lo, nodes[i].lo[j]);
        hi = max(hi, nodes[i].hi[j]);
      }
      tex[k + j] = lo;
      tex[k + 4 + j] = hi;
      if (hi - lo > extent) {
        extent = hi - lo;
        axis = j;
      }
    }
    if (leaf) {
      const { a, b, c, p, col, e, type } = nodes[l];
      tex[k + 7] = type;
      let i = k + 8;
      for (const v of [a, b, c]) {
        const inv = 1 / max(1e-12, dot(v, v));
        tex[i++] = v[0] * inv;
        tex[i++] = v[1] * inv;
        tex[i++] = v[2] * inv;
        tex[i++] = -dot(p, v) * inv;
      }
      tex[i++] = ((col >> 16) & 255) / 255;
      tex[i++] = ((col >> 8) & 255) / 255;
      tex[i++] = (col & 255) / 255;
      tex[i] = e;
    } else {
      tex[k + 7] = 0;
      // Partition around the median, in place; no per-node arrays.
      const mid = (l + h) >> 1;
      let a = l,
        b = h - 1;
      while (a < b) {
        let pivot = nodes[(a + b) >> 1].p[axis],
          i = a,
          j = b;
        while (i <= j) {
          while (nodes[i].p[axis] < pivot) i++;
          while (nodes[j].p[axis] > pivot) j--;
          if (i <= j) {
            const t = nodes[i];
            nodes[i++] = nodes[j];
            nodes[j--] = t;
          }
        }
        if (mid <= j) b = j;
        else if (mid >= i) a = i;
        else break;
      }
      this.tree(nodes, l, mid);
      this.tree(nodes, mid, h);
    }
    tex[k + 3] = this.cursor;
  },
  update() {
    this.cursor = this.start;
    this.order.length = this.n;
    for (let i = 0; i < this.n; i++) this.order[i] = this.moving[i];
    this.tree(this.order, 0, this.n);
    this.count = this.fixed.length + this.n;
  },
};
function bounceBox(x, y, z, w, h, d, col, e = 0) {
  rayWorld.add(pt(x, y, z), mul(M[0], w * 0.5), mul(M[1], h * 0.5), mul(M[2], d * 0.5), col, e, false);
}
function bounceOrb(x, y, z, rx, ry, rz, col, e = 0) {
  rayWorld.add(pt(x, y, z), mul(M[0], rx), mul(M[1], ry), mul(M[2], rz), col, e, true);
}
