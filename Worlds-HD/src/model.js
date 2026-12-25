// Portable glTF 2.0 capture. Standard meshes, local pivots, one embedded
// PBR palette with point sampling and a scene camera. No extension or CDN.
// PNG's uncompressed DEFLATE blocks work in a file:// page without a worker.
function modelPNG(size, pixels) {
  const u32 = (n) => new Uint8Array([n >>> 24, n >>> 16, n >>> 8, n]);
  const join = (parts) => {
    let out = new Uint8Array(parts.reduce((v, b) => v + b.length, 0)),
      at = 0;
    for (let part of parts) {
      out.set(part, at);
      at += part.length;
    }
    return out;
  };
  const ascii = (s) => new TextEncoder().encode(s);
  const table = Uint32Array.from({ length: 256 }, (_, k) => {
    for (let j = 0; j < 8; j++) k = k & 1 ? (k >>> 1) ^ 0xedb88320 : k >>> 1;
    return k;
  });
  const chunk = (tag, content) => {
    const body = join([ascii(tag), content]);
    let crc = 0xffffffff;
    for (let b of body) crc = table[(crc ^ b) & 255] ^ (crc >>> 8);
    return join([u32(content.length), body, u32(crc ^ 0xffffffff)]);
  };
  const stride = size * 3,
    scan = new Uint8Array((stride + 1) * size);
  for (let j = 0; j < size; j++) scan.set(pixels.subarray(j * stride, (j + 1) * stride), 1 + j * (stride + 1));
  let a = 1,
    b = 0;
  for (let k = 0; k < scan.length; k++) {
    a = (a + scan[k]) % 65521;
    b = (b + a) % 65521;
  }
  const stream = [new Uint8Array([120, 1])];
  for (let off = 0; off < scan.length; off += 65535) {
    const n = min(65535, scan.length - off);
    stream.push(
      new Uint8Array([off + n === scan.length ? 1 : 0, n, n >>> 8, ~n, ~(n >>> 8)]),
      scan.subarray(off, off + n),
    );
  }
  stream.push(u32((b << 16) | a));
  const desc = join([u32(size), u32(size), new Uint8Array([8, 2, 0, 0, 0])]);
  return join([
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', desc),
    chunk('IDAT', join(stream)),
    chunk('IEND', new Uint8Array()),
  ]);
}
function cameraQuaternion(c) {
  const z = norm(sub(c.eye, c.target)),
    right = norm(cross(abs(z[1]) > 0.999 ? Z : Y, z)),
    up = cross(z, right);
  const a = (c.bank || 0) * D,
    x = V(mul(right, cos(a)), mul(up, sin(a))),
    y = cross(z, x);
  return rotationQuaternion(x, y, z);
}
function rotationQuaternion(x, y, z) {
  const q = [0, 0, 0, 0],
    R = [x, y, z],
    tr = x[0] + y[1] + z[2];
  if (tr > 0) {
    let s = 2 * sqrt(tr + 1);
    q[3] = s * 0.25;
    q[0] = (y[2] - z[1]) / s;
    q[1] = (z[0] - x[2]) / s;
    q[2] = (x[1] - y[0]) / s;
  } else {
    let i = x[0] > y[1] ? 0 : 1;
    if (z[2] > R[i][i]) i = 2;
    let j = (i + 1) % 3,
      k = (i + 2) % 3,
      s = 2 * sqrt(1 + R[i][i] - R[j][j] - R[k][k]);
    q[i] = s * 0.25;
    q[j] = (R[j][i] + R[i][j]) / s;
    q[k] = (R[k][i] + R[i][k]) / s;
    q[3] = (R[j][k] - R[k][j]) / s;
  }
  const r = hypot(...q);
  return q.map((v) => v / r);
}
// Welding is in *local* coordinates, so repeated parts only pay the
// topology conversion once. Flat bevels keep their distinct normals.
// Weld at the storage precision. A difference in the last double bit of
// sin/cos on another JS engine must not split otherwise identical vertices.
function storedFloat(v) {
  return abs(v) < 1e-10 ? 0 : Math.fround(v);
}
function nodeValue(v) {
  return round(v * 1e9) * 1e-9;
}
function modelTopology(v, paint, getPaint, flexible = false) {
  const n = paint ? 14 : 6,
    verts = [],
    faces = [],
    ids = new Map();
  for (let i = 0; i < v.length; i += n * 3) {
    const j = i + n,
      k = j + n;
    const u = [v[j] - v[i], v[j + 1] - v[i + 1], v[j + 2] - v[i + 2]],
      w = [v[k] - v[i], v[k + 1] - v[i + 1], v[k + 2] - v[i + 2]];
    const f = cross(u, w),
      area = len(f);
    if (area < 1e-13) continue;
    const map = [];
    let flip = 0;
    for (let off = i; off <= k; off += n) {
      const nx = v[off + 3],
        ny = v[off + 4],
        nz = v[off + 5],
        l = hypot(nx, ny, nz);
      const xyz = l > 1e-10 ? [nx / l, ny / l, nz / l] : mul(f, 1 / area);
      const color = paint ? getPaint(v, off + 6) : -1;
      const p = [
        storedFloat(v[off]),
        storedFloat(v[off + 1]),
        storedFloat(v[off + 2]),
        ...xyz.map(storedFloat),
        color,
      ];
      // Flexible panels can have coincident corners that separate later.
      if (flexible) p.push(off / 14);
      const key = p.join(',');
      if (!ids.has(key)) {
        ids.set(key, verts.length);
        verts.push(p);
      }
      map.push(ids.get(key));
      flip += dot(xyz, f);
    }
    if (flip < 0) faces.push(map[0], map[2], map[1]);
    else faces.push(...map);
  }
  return { verts, faces };
}
// Align single models to +Y up and +Z forward. The left and right anchors
// belong to the same moving body. Never infer yaw from a travelling camera.
function bodyFrame(sockets) {
  const byName = new Map();
  for (const [path, p] of sockets) byName.set(path.slice(path.lastIndexOf('/') + 1), p);
  for (const pair of ['前腿', '大腿', '腿', '前轮', '折翼', '上臂', '翼', '眼', '星环', '肩甲']) {
    const l = byName.get('左' + pair),
      r = byName.get('右' + pair);
    if (!l || !r) continue;
    const [x, , z] = sub(l, r),
      d = hypot(x, z);
    if (d < 1e-5) continue;
    const a = x / d,
      b = z / d,
      half = atan2(-b, a) * 0.5;
    return {
      pair,
      local: ([x, y, z]) => [a * x + b * z, y, -b * x + a * z],
      world: ([x, y, z]) => [a * x - b * z, y, b * x + a * z],
      rotation: [0, sin(half), 0, cos(half)].map(nodeValue),
    };
  }
  throw Error('未找到角色的左右关节');
}
function assembleModel(c, time, label, subject = null, archive = false, animate = null) {
  const single = subject !== null;
  if (single && !scene.roles.includes(subject)) throw Error('未找到所选模型');
  const nameOfAsset = single ? subject : META.cn;
  const take = (path) => !single || path.split('/').includes(subject);
  const lb = [Infinity, Infinity, Infinity],
    ub = [-Infinity, -Infinity, -Infinity];
  const doc = {
    asset: { version: '2.0', generator: 'Worlds HD · offline WebGL 2' },
    scene: 0,
    scenes: [
      {
        name: nameOfAsset,
        nodes: [0],
        extras: {
          seconds: time,
          observation: label,
          subject,
          ...(!single && scene.layers
            ? {
                layerIndex: scene.layers.get(time),
                separation: scene.layers.separation(time),
              }
            : {}),
        },
      },
    ],
    nodes: [{ name: nameOfAsset, children: [] }],
    meshes: [],
    accessors: [],
    bufferViews: [],
    buffers: [],
    materials: [],
    images: [],
    textures: [],
    samplers: [{ magFilter: 9728, minFilter: 9728, wrapS: 33071, wrapT: 33071 }],
  };
  const parts = [],
    columns = new Map(),
    colors = [],
    sections = new Map(),
    trees = new Map([['', 0]]);
  let written = 0,
    triangles = 0,
    vertices = 0;
  const append = (a, target) => {
    const vi = doc.bufferViews.length;
    const b = { buffer: 0, byteOffset: written, byteLength: a.byteLength };
    if (target) b.target = target;
    doc.bufferViews.push(b);
    parts.push(a);
    written += a.byteLength;
    let pad = -written & 3;
    if (pad) {
      parts.push(new Uint8Array(pad));
      written += pad;
    }
    return vi;
  };
  function accessor(data, type, componentType, target, extents) {
    const dim = { VEC4: 4, VEC3: 3, VEC2: 2, SCALAR: 1 }[type];
    const a = { bufferView: append(data, target), componentType, type, count: data.length / dim, ...extents };
    if (type === 'VEC2') a.normalized = true;
    doc.accessors.push(a);
    return doc.accessors.length - 1;
  }
  function colourID(vec, off) {
    const val = (i) => round(255 * clamp(vec[off + i]));
    const r = val(0),
      g = val(1),
      b = val(2),
      light = round(clamp(vec[off + 3], 0, 4) * 127),
      rough = max(14, val(4)),
      metal = val(5),
      tag = round(vec[off + 6]);
    const key = (((r * 256 + g) * 256 + b) * 512 + light) * 65536 + rough * 256 + metal;
    if (!Number.isSafeInteger(key)) throw Error('导出材质中存在非有限值');
    let id = columns.get(key);
    if (id == null) {
      id = colors.length;
      colors.push({ r, g, b, e: light / 127, rough, metal, tag });
      columns.set(key, id);
    }
    return id;
  }
  function group(key) {
    let list = sections.get(key);
    if (!list) {
      list = [];
      sections.set(key, list);
    }
    return list;
  }
  // Encoded by local translations. Avoid extras.pivot, interpreted as a
  // three-number transform by loaders using Three.js exporter conventions.
  const sockets = new Map();
  const repeated = new Map();
  const types = [];
  for (const b of single ? [live] : [fixed, live]) {
    const root = b === fixed ? '固定场景/' : '动态模型/';
    for (const [path, point] of b.pivots) if (take(path)) sockets.set(root + path, point.map(nodeValue));
    b.groups.forEach((g, id) => {
      if (!g.n) return;
      for (let i = 0; i < g.n; i += stride) {
        const v = g.buf;
        const a = g.labels?.[i / stride] || '环境细节';
        if (!take(a)) continue;
        const s = (types[id] ??= modelTopology(mesh[id].v, mesh[id].painted, colourID, mesh[id].flexible));
        if (!s.faces.length) continue;
        const dim = (k) => hypot(v[i + k], v[i + k + 1], v[i + k + 2]);
        if (min(dim(3), dim(6), dim(9)) < 1e-7) continue;
        const color = mesh[id].painted ? -1 : colourID(v, i + 12);
        const reusable = mesh[id].reuse;
        if (!single && reusable && color >= 0) {
          if (!repeated.has(id)) repeated.set(id, []);
          repeated.get(id).push({ path: root + a + '/' + reusable, buf: v, start: i, color });
        } else group(root + a).push({ shape: s, buf: v, start: i, color });
      }
    });
    const blocks = new Map();
    for (let j = 0; j < b.tris.length; j += 42) {
      const k = b.sections[j / 42] || '地形和曲面';
      if (!take(k)) continue;
      if (!blocks.has(k)) blocks.set(k, []);
      const arr = blocks.get(k);
      for (let i = 0; i < 42; i++) arr.push(b.tris[j + i]);
    }
    for (let [name, src] of blocks) {
      const s = modelTopology(src, true, colourID);
      if (s.faces.length)
        group(root + name).push({ shape: s, buf: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1], start: 0, color: -1 });
    }
  }
  if (colors.length === 0) throw Error('没有可导出的表面');
  const alignment = single ? bodyFrame(sockets) : null;
  if (alignment) {
    // Transform the affine columns before bounds, normal matrices and local
    // pivots are computed. Copy each matrix, never touch the live instance pool.
    for (const [path, p] of sockets) sockets.set(path, alignment.local(p).map(nodeValue));
    for (const list of sections.values())
      for (const item of list) {
        const { buf, start } = item;
        const column = (k) => alignment.local([buf[start + k], buf[start + k + 1], buf[start + k + 2]]);
        item.buf = [...column(0), ...column(3), ...column(6), ...column(9)];
        item.start = 0;
      }
  }
  const grid = 2 ** ceil(Math.log2(sqrt(colors.length))),
    tile = 2,
    size = grid * tile;
  if (size > 8192) throw Error('材质贴图超出上限');
  function makeMap(name, fn) {
    const pixels = new Uint8Array(size * size * 3);
    colors.forEach((p, i) => {
      const c = fn(p),
        x = (i % grid) * tile,
        y = floor(i / grid) * tile;
      for (let j = 0; j < tile; j++) for (let k = 0; k < tile; k++) pixels.set(c, 3 * (x + k + (y + j) * size));
    });
    const id = doc.images.length;
    doc.images.push({ name, bufferView: append(modelPNG(size, pixels)), mimeType: 'image/png' });
    doc.textures.push({ sampler: 0, source: id });
    return { index: id };
  }
  const baseColorTexture = makeMap('Albedo', (c) => [c.r, c.g, c.b]);
  const metallicRoughnessTexture = makeMap('Roughness + metal', (c) => [255, c.rough, c.metal]);
  const emissiveTexture = makeMap('Emission', (c) => {
    const y = pow(clamp(c.e * 1.35), 1 / 2.2);
    return [round(y * c.r), round(y * c.g), round(y * c.b)];
  });
  doc.materials.push({
    name: META.cn + ' · PBR',
    doubleSided: true,
    emissiveTexture,
    emissiveFactor: [1, 1, 1],
    pbrMetallicRoughness: { baseColorTexture, metallicRoughnessTexture },
  });
  const uv = colors.map((_, i) => [
    round((((i % grid) + 0.5) / grid) * 65535),
    round(((floor(i / grid) + 0.5) / grid) * 65535),
  ]);
  function branch(path) {
    if (trees.has(path)) return trees.get(path);
    const names = path.split('/'),
      name = names.pop(),
      parent = branch(names.join('/'));
    const n = doc.nodes.length;
    doc.nodes.push({ name, children: [] });
    doc.nodes[parent].children.push(n);
    trees.set(path, n);
    return n;
  }
  // Resolve paths before creating leaves. A path can own geometry *and*
  // child parts. Keep one draggable parent even when the mesh arrives first.
  const joints = new Map();
  for (const key of sections.keys()) branch(key.slice(0, key.lastIndexOf('/')));
  for (const list of repeated.values()) for (const { path } of list) branch(path);
  for (const [key, items] of sections) {
    const names = key.split('/'),
      label = names.pop(),
      nested = trees.has(key);
    const name = nested ? '主体' : label;
    const primitives = [];
    // Pivot the entire assembly together. Foot level is the lowest point of
    // the local bounds, even for posed actors on an inclined surface.
    const lo = [Infinity, Infinity, Infinity],
      hi = [-Infinity, -Infinity, -Infinity];
    for (let item of items) {
      const { buf: v, start: i, shape } = item;
      for (const p of shape.verts)
        for (let j = 0; j < 3; j++) {
          const x = v[i + j] + p[0] * v[i + 3 + j] + p[1] * v[i + 6 + j] + p[2] * v[i + 9 + j];
          lo[j] = min(x, lo[j]);
          hi[j] = max(x, hi[j]);
        }
    }
    const pivot = sockets.get(key) || [(lo[0] + hi[0]) * 0.5, lo[1], (lo[2] + hi[2]) * 0.5].map(nodeValue);
    if (!pivot.every(Number.isFinite)) throw Error('无效的模型变换 ' + key);
    for (let j = 0; j < 3; j++) {
      lb[j] = min(lb[j], lo[j]);
      ub[j] = max(ub[j], hi[j]);
    }
    let start = 0;
    while (start < items.length) {
      let end = start,
        nv = 0,
        ni = 0;
      while (end < items.length) {
        const q = items[end].shape;
        if (end > start && nv + q.verts.length > 64000) break;
        nv += q.verts.length;
        ni += q.faces.length;
        end++;
      }
      const pos = new Float32Array(3 * nv),
        nor = new Float32Array(3 * nv),
        tex = new Uint16Array(2 * nv);
      const idx = nv > 65534 ? new Uint32Array(ni) : new Uint16Array(ni);
      const lower = [Infinity, Infinity, Infinity],
        upper = [-Infinity, -Infinity, -Infinity];
      let top = 0,
        ic = 0;
      for (let j = start; j < end; j++) {
        const { shape, buf: v, start: i, color } = items[j];
        const x = [v[i + 3], v[i + 4], v[i + 5]],
          y = [v[i + 6], v[i + 7], v[i + 8]],
          z = [v[i + 9], v[i + 10], v[i + 11]];
        const a = cross(y, z),
          b = cross(z, x),
          c = cross(x, y),
          sign = dot(x, a) < 0 ? -1 : 1;
        const first = top;
        for (const p of shape.verts) {
          const t = top * 3,
            coord = uv[p[6] < 0 ? color : p[6]];
          for (let k = 0; k < 3; k++) {
            const q = v[i + k] - pivot[k] + x[k] * p[0] + y[k] * p[1] + z[k] * p[2];
            pos[t + k] = storedFloat(q);
            lower[k] = min(lower[k], pos[t + k]);
            upper[k] = max(upper[k], pos[t + k]);
            nor[t + k] = a[k] * p[3] + b[k] * p[4] + c[k] * p[5];
          }
          const l = hypot(nor[t], nor[t + 1], nor[t + 2]);
          if (!(l > 1e-24)) throw Error('法线长度异常 ' + key);
          for (let k = 0; k < 3; k++) nor[t + k] = storedFloat((nor[t + k] * sign) / l);
          tex[2 * top] = coord[0];
          tex[2 * top + 1] = coord[1];
          top++;
        }
        const f = shape.faces;
        for (let k = 0; k < f.length; k += 3) {
          idx[ic++] = first + f[k];
          idx[ic++] = first + f[k + (sign < 0 ? 2 : 1)];
          idx[ic++] = first + f[k + (sign < 0 ? 1 : 2)];
        }
      }
      const POSITION = accessor(pos, 'VEC3', 5126, 34962, { min: lower, max: upper });
      const NORMAL = accessor(nor, 'VEC3', 5126, 34962);
      const TEXCOORD_0 = accessor(tex, 'VEC2', 5123, 34962);
      const indices = accessor(idx, 'SCALAR', nv > 65534 ? 5125 : 5123, 34963);
      primitives.push({ attributes: { POSITION, NORMAL, TEXCOORD_0 }, indices, material: 0 });
      triangles += ni / 3;
      vertices += nv;
      start = end;
    }
    if (!primitives.length) continue;
    const meshIndex = doc.meshes.length;
    doc.meshes.push({ name, primitives });
    const parent = nested ? branch(key) : branch(names.join('/'));
    if (nested) joints.set(parent, pivot);
    doc.nodes[parent].children.push(doc.nodes.length);
    const node = { name, mesh: meshIndex, translation: pivot };
    if (!nested && sockets.has(key)) node.extras = { worldsJoint: true };
    doc.nodes.push(node);
  }
  // glTF nodes may reference the same mesh. Foliage instances with different
  // tints share three accessors; only their palette coordinates differ.
  for (const [id, list] of repeated) {
    const { verts, faces } = types[id],
      n = verts.length;
    if (n > 65534 || !n) throw Error('重复件顶点数量异常');
    const pos = new Float32Array(n * 3),
      nor = new Float32Array(n * 3);
    const lo = [Infinity, Infinity, Infinity],
      hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++) {
        pos[3 * i + j] = verts[i][j];
        nor[3 * i + j] = verts[i][j + 3];
        lo[j] = min(lo[j], pos[3 * i + j]);
        hi[j] = max(hi[j], pos[3 * i + j]);
      }
    const POSITION = accessor(pos, 'VEC3', 5126, 34962, { min: lo, max: hi });
    const NORMAL = accessor(nor, 'VEC3', 5126, 34962);
    const indices = accessor(new Uint16Array(faces), 'SCALAR', 5123, 34963);
    const byColor = new Map();
    for (let k = 0; k < list.length; k++) {
      const { path, buf: v, start: i, color } = list[k];
      if (!byColor.has(color)) {
        const data = new Uint16Array(n * 2);
        for (let j = 0; j < n; j++) data.set(uv[color], 2 * j);
        const TEXCOORD_0 = accessor(data, 'VEC2', 5123, 34962);
        byColor.set(color, doc.meshes.length);
        doc.meshes.push({
          name: mesh[id].reuse + ' ' + color,
          primitives: [{ indices, attributes: { POSITION, NORMAL, TEXCOORD_0 }, material: 0 }],
        });
      }
      const p = branch(path),
        matrix = [];
      for (let j of [3, 6, 9, 0]) matrix.push(v[i + j], v[i + j + 1], v[i + j + 2], j === 0 ? 1 : 0);
      doc.nodes[p].children.push(doc.nodes.length);
      doc.nodes.push({ name: mesh[id].reuse + ' ' + (k + 1), mesh: byColor.get(color), matrix });
      vertices += n;
      triangles += faces.length / 3;
    }
  }
  // An attachment can own subassemblies even if it has no visible surface.
  for (const [key, point] of sockets) {
    const parent = trees.get(key);
    if (parent == null) continue;
    joints.set(parent, point);
    doc.nodes[parent].extras = { worldsJoint: true };
  }
  // All node translations were built in scene space. Change their basis
  // once, without rebaking shared vertex buffers or modifying the pose.
  for (const [idx, pivot] of joints) doc.nodes[idx].translation = pivot;
  for (const [idx, pivot] of joints)
    for (const child of doc.nodes[idx].children) {
      const n = doc.nodes[child];
      if (n.matrix) for (let j = 0; j < 3; j++) n.matrix[12 + j] -= pivot[j];
      else n.translation = sub(n.translation || [0, 0, 0], pivot);
    }
  if (single) {
    // Keep the animated pose. Only its root moves. Foot level is now zero
    // and the complete figure, including equipment, fits in the camera.
    const base = [0.5 * (lb[0] + ub[0]), lb[1], 0.5 * (lb[2] + ub[2])];
    const root = doc.nodes[0];
    if (root.children.length !== 1 || !base.every(Number.isFinite)) throw Error('角色分组异常');
    const node = doc.nodes[root.children[0]];
    node.translation = sub(node.translation || [0, 0, 0], base);
    const size = sub(ub, lb),
      r = 0.5 * len(size);
    doc.scenes[0].extras.sourcePlacement = {
      translation: alignment.world(base).map(nodeValue),
      rotation: alignment.rotation,
      reference: alignment.pair,
    };
    const target = [0, 0.5 * size[1], 0],
      v = archive ? view([0, 0, 0], -26, 14, 1).eye : alignment.local(norm(sub(c.eye, c.target))),
      fov = 37;
    c = { eye: V(target, mul(v, (1.044 * r) / sin(fov * D * 0.5))), target, fov, near: max(0.0001, r * 0.009) };
  }
  if (animate) c = animate(doc, accessor, types);
  const yfov = (c.fov || 39) * D,
    ymag = dist(c.eye, c.target) * tan(yfov * 0.5);
  const planes = { znear: c.near || scene.near || 0.05, zfar: scene.far || 330 };
  doc.cameras = [
    c.parallel >= 0.5
      ? { name: '观察机位', type: 'orthographic', orthographic: { xmag: (ymag * 16) / 9, ymag, ...planes } }
      : { name: '观察机位', type: 'perspective', perspective: { yfov, ...planes } },
  ];
  doc.nodes[0].children.push(doc.nodes.length);
  doc.nodes.push({ name: '观察机位', camera: 0, translation: c.eye, rotation: cameraQuaternion(c) });
  for (const n of doc.nodes) {
    for (const key of ['translation', 'rotation', 'matrix']) if (n[key]) n[key] = n[key].map(nodeValue);
  }
  doc.buffers = [{ byteLength: written }];
  const data = new TextEncoder().encode(JSON.stringify(doc)),
    jsonBytes = (data.length + 3) & ~3;
  const json = new Uint8Array(jsonBytes);
  json.fill(32);
  json.set(data);
  const total = 28 + jsonBytes + written;
  const head = new Uint32Array([0x46546c67, 2, total, jsonBytes, 0x4e4f534a]),
    chunk = new Uint32Array([written, 0x004e4942]);
  const binary = new Blob([head, json, chunk, ...parts], { type: 'model/gltf-binary' });
  return {
    binary,
    report: {
      name: META.name,
      subject,
      seconds: time,
      parts: doc.nodes.filter((n) => n.mesh != null).length,
      triangles,
      vertices,
      colors: colors.length,
      bytes: total,
    },
  };
}
