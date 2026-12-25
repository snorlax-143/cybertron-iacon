// Internal viewer of the GLB assets emitted by model.js. Only self-generated
// indexed geometry with the shared palette is accepted, no external resource IO.
const assemblyKit = (() => {
  const { sin, cos, hypot, min, max, sqrt, PI } = Math;
  const D = PI / 180,
    zero = [0, 0, 0],
    identity = [0, 0, 0, 1];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const diff = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const times = (v, q) => [v[0] * q, v[1] * q, v[2] * q];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = (a) => times(a, 1 / (hypot(...a) || 1));
  const mul = ([a, b, c, d], [w, x, y, z]) => [
    d * w + a * z + b * y - c * x,
    d * x - a * y + b * z + c * w,
    d * y + a * x - b * w + c * z,
    d * z - a * w - b * x - c * y,
  ];
  const quaternion = ([x, y, z]) =>
    mul(mul([0, sin(y * D * 0.5), 0, cos(y * D * 0.5)], [sin(x * D * 0.5), 0, 0, cos(x * D * 0.5)]), [
      0,
      0,
      sin(z * D * 0.5),
      cos(z * D * 0.5),
    ]);
  function basis([x, y, z, w]) {
    return [
      1 - 2 * (y * y + z * z),
      2 * (x * y + w * z),
      2 * (x * z - w * y),
      2 * (x * y - w * z),
      1 - 2 * (x * x + z * z),
      2 * (y * z + w * x),
      2 * (x * z + w * y),
      2 * (y * z - w * x),
      1 - 2 * (x * x + y * y),
    ];
  }
  function rotate(r, [x, y, z]) {
    return [r[0] * x + r[3] * y + r[6] * z, r[1] * x + r[4] * y + r[7] * z, r[2] * x + r[5] * y + r[8] * z];
  }
  function encode(json, bin) {
    const payload = new TextEncoder().encode(JSON.stringify(json));
    const length = (payload.length + 3) & ~3,
      aligned = new Uint8Array(length);
    aligned.fill(32);
    aligned.set(payload);
    const head = new Uint32Array([0x46546c67, 2, 28 + bin.byteLength + length, length, 0x4e4f534a]);
    return new Blob([head, aligned, new Uint32Array([bin.byteLength, 0x004e4942]), bin], {
      type: 'model/gltf-binary',
    });
  }
  function asset(array, blob) {
    const v = new DataView(array),
      n = v.getUint32(12, true),
      offset = 28 + n;
    const src = new TextDecoder().decode(new Uint8Array(array, 20, n)),
      doc = JSON.parse(src);
    if (!doc.scenes[0].extras.subject || !doc.nodes.length) throw Error('需要单个角色模型');
    const raw = new Uint8Array(array, offset),
      nodes = [],
      primitives = [],
      joints = [],
      units = [];
    function arrayFor(i) {
      const a = doc.accessors[i],
        b = doc.bufferViews[a.bufferView];
      const T = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType];
      return new T(array, offset + b.byteOffset, b.byteLength / T.BYTES_PER_ELEMENT);
    }
    function walk(i, parent = null, joint = null, labels = []) {
      const text = doc.nodes[i];
      if (text.camera != null) return;
      const node = {
        i,
        name: text.name,
        parent,
        link: joint,
        labels,
        home: text.translation || zero,
        angles: zero.slice(),
        parts: [],
        owner: joint,
      };
      nodes[i] = node;
      units.push(node);
      if (text.extras?.worldsJoint) {
        node.owner = node;
        node.labels = [...labels, text.name];
        joints.push(node);
      }
      if (text.mesh != null) {
        for (const p of doc.meshes[text.mesh].primitives) {
          const a = p.attributes,
            v = doc.accessors[a.POSITION];
          const part = {
            node,
            position: arrayFor(a.POSITION),
            normal: arrayFor(a.NORMAL),
            tex: arrayFor(a.TEXCOORD_0),
            index: arrayFor(p.indices),
            centre: times(add(v.min, v.max), 0.5),
            morph: p.targets?.map((t) => ({ p: arrayFor(t.POSITION), normal: arrayFor(t.NORMAL) })),
          };
          primitives.push(part);
          node.parts.push(part);
        }
      }
      for (const child of text.children || []) walk(child, node, node.owner, node.labels);
    }
    walk(0);
    const images = doc.images.map((pic) => {
      const b = doc.bufferViews[pic.bufferView];
      return new Blob([new Uint8Array(array, offset + b.byteOffset, b.byteLength)], { type: 'image/png' });
    });
    if (doc.animations?.length) return playAsset({ doc, blob, nodes, units, primitives, joints, arrayFor, images });
    const mounted = nodes[doc.nodes[0].children[0]];
    let spread = 0,
      selected = 0;
    function refresh() {
      for (const node of units) {
        const { parent } = node;
        node.turn = node.angles.some(Boolean) ? quaternion(node.angles) : identity;
        node.orientation = parent ? mul(parent.orientation, node.turn) : node.turn;
        node.R = basis(node.orientation);
        node.p = parent ? add(parent.p, rotate(parent.R, node.home)) : node.home;
        node.marked = (node.i === selected && selected !== 0) || !!parent?.marked;
        node.pieceOffset = parent?.pieceOffset || zero;
        if (node.owner === node && spread > 0)
          node.pieceOffset = add(node.pieceOffset, times(node.direction, spread));
        node.drawAt = add(node.p, node.pieceOffset);
      }
    }
    function bounds() {
      // Transform actual vertices rather than accumulating eight expanded
      // AABB corners. The floor contact stays correct after a wrist or leg edit.
      const lo = [Infinity, Infinity, Infinity],
        hi = [-Infinity, -Infinity, -Infinity];
      let radius = 0;
      for (const part of primitives) {
        const { R, p } = part.node,
          v = part.position;
        for (let i = 0; i < v.length; i += 3) {
          const x = v[i],
            y = v[i + 1],
            z = v[i + 2];
          for (let k = 0; k < 3; k++) {
            const a = R[k] * x + R[k + 3] * y + R[k + 6] * z + p[k];
            if (a < lo[k]) lo[k] = a;
            if (a > hi[k]) hi[k] = a;
          }
        }
      }
      const centre = times(add(lo, hi), 0.5);
      for (const part of primitives) {
        const { R, p } = part.node,
          v = part.position;
        const t = diff(p, centre);
        for (let i = 0; i < v.length; i += 3) {
          const x = v[i],
            y = v[i + 1],
            z = v[i + 2];
          const a = R[0] * x + R[3] * y + R[6] * z + t[0],
            b = R[1] * x + R[4] * y + R[7] * z + t[1],
            c = R[2] * x + R[5] * y + R[8] * z + t[2];
          radius = max(radius, a * a + b * b + c * c);
        }
      }
      return { lo, hi, centre, radius: sqrt(radius) };
    }
    refresh();
    const unit = bounds(),
      scale = unit.radius;
    if (!(scale > 1e-6 && scale < 64)) throw Error('模型范围异常');
    for (const node of joints) {
      const parent = node.link?.p || unit.centre;
      const child = primitives.find((p) => p.node.owner === node);
      const p = child ? add(child.node.p, child.centre) : node.p;
      const heading = add(diff(p, parent), times(diff(p, unit.centre), 0.32));
      node.direction = times(norm(heading), scale * (0.345 / (1 + 0.72 * (node.labels.length - 1))));
    }
    const yaw = -26;
    const changed = () => joints.some((n) => n.angles.some((v) => v !== 0));
    function exportPose(yaw, pitch) {
      if (!changed()) return blob;
      // Orientation sliders write normal glTF TRS transforms. Inspection
      // offsets and the display stage never go into the asset.
      const edited = JSON.parse(src);
      for (const node of joints) if (node.angles.some((v) => v !== 0)) edited.nodes[node.i].rotation = node.turn;
      const box = bounds(),
        shift = [-box.centre[0], -box.lo[1], -box.centre[2]];
      const centre = add(box.centre, shift);
      edited.nodes[mounted.i].translation = add(mounted.home, shift);
      // Cancel the new floor offset when reassembling a pose in its source world.
      const place = edited.scenes[0].extras.sourcePlacement;
      place.translation = diff(place.translation, rotate(basis(place.rotation), shift));
      const camera = edited.nodes.find((n) => n.camera === 0);
      camera.rotation = quaternion([-pitch, yaw, 0]);
      const r = hypot(...diff(box.hi, box.lo)) * 0.5;
      const perspective = edited.cameras[0].perspective;
      const distance = (r * 1.041) / sin(perspective.yfov * 0.5);
      camera.translation = add(centre, rotate(basis(camera.rotation), [0, 0, distance]));
      perspective.zfar = max(perspective.zfar, distance + r * 2);
      edited.scenes[0].extras.posed = true;
      return encode(edited, raw);
    }
    return {
      doc,
      joints,
      nodes,
      unit,
      scale,
      primitives,
      yaw,
      changed,
      exportPose,
      name: doc.scenes[0].extras.subject,
      count: primitives.reduce((a, b) => a + b.index.length / 3, 0),
      images,
      update(id, gap) {
        selected = id;
        spread = gap;
        refresh();
      },
    };
  }
  return { D, add, diff, times, dot, norm, rotate, basis, quaternion, mul, asset };
})();
