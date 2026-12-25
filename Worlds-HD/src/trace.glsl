// Single-bounce hybrid reflections. The screen query returns the full shaded
// material of a hit. Outside the frustum we intersect oriented boxes and
// ellipsoids in world space. A miss keeps the base environment lighting.
in vec2 uv;
out vec4 traceColor;
uniform sampler2D depthTex, albedoTex, normTex, radiance, treeTex;
uniform mat3 viewAxes;
uniform vec3 eye, sunDir, sunColor, hemi, under;
uniform vec4 lens, fog;
uniform vec2 subpixel;
uniform float ambientK, keyK, exposure, rayGain;
uniform int treeSplit, treeEnd, budget, worldOnly;
float linearZ(vec2 p) { return unprojectZ(textureLod(depthTex, p, 0.).x, lens); }
vec4 getNode(int k) { return texelFetch(treeTex, ivec2(k & 255, k >> 8), 0); }
vec3 reciprocal(vec3 v) {
  return mix(vec3(-1.), vec3(1.), greaterThanEqual(v, vec3(0.))) / max(abs(v), vec3(1.e-7));
}
vec2 bounds(vec3 a, vec3 b, vec3 o, vec3 invD) {
  vec3 A = (a - o) * invD, B = (b - o) * invD, lo = min(A, B), hi = max(A, B);
  return vec2(max(lo.x, max(lo.y, lo.z)), min(hi.x, min(hi.y, hi.z)));
}
vec4 offscreen(vec3 ro, vec3 rd, float reach, float bias) {
  vec3 invD = reciprocal(rd);
  float best = reach;
  vec3 n = vec3(0.);
  int surface = -1;
  // Start with the foreground actors. Their hits shorten the static traversal.
  bool dynamicTree = treeEnd > treeSplit;
  int j = dynamicTree ? treeSplit : 0;
  for (int i = 0; i < 104; i++) {
    if (dynamicTree && j >= treeEnd) {
      dynamicTree = false;
      j = 0;
    }
    if ((!dynamicTree && j >= treeSplit) || i >= budget) break;
    vec4 a = getNode(j), b = getNode(j + 1);
    vec2 interval = bounds(a.xyz, b.xyz, ro, invD);
    if (interval.y < max(interval.x, bias) || interval.x >= best) {
      j = int(a.w);
      continue;
    }
    if (b.w < .5) {
      j += 2;
      continue;
    }
    vec4 x = getNode(j + 2), y = getNode(j + 3), z = getNode(j + 4);
    mat3 worldN = mat3(x.xyz, y.xyz, z.xyz);
    vec3 o = ro * worldN + vec3(x.w, y.w, z.w), d = rd * worldN, normal;
    float t = best;
    if (b.w > 1.5) {
      float A = dot(d, d), B = dot(d, o), C = dot(o, o) - 1., discriminant = B * B - A * C;
      if (discriminant > 0.) t = (-B - sqrt(discriminant)) / A;
      normal = o + d * t;
    } else {
      vec2 hit = bounds(vec3(-1.), vec3(1.), o, reciprocal(d));
      if (hit.x < hit.y) t = hit.x;
      vec3 q = o + d * t, f = abs(q);
      normal = sign(q) * step(f.yzx, f) * step(f.zxy, f);
    }
    if (t > bias && t < best) {
      best = t;
      surface = j + 5;
      n = normalize(worldN * normal);
    }
    j = int(a.w);
  }
  if (surface < 0) return vec4(0.);
  vec4 b = getNode(surface);
  vec3 sky = mix(lin(under), lin(hemi), n.y * .46 + .54);
  vec3 color =
      lin(b.rgb) * (sky * ambientK * .78 + keyK * lin(sunColor) * max(0., dot(n, sunDir)) * .72 + 2. * b.a);
  return vec4(min(vec3(5.), color * exposure), .78 * (1. - smoothstep(.4 * reach, reach, best)));
}
vec2 project(vec3 p) { return .5 * (p.xy * lens.xy / clipW(p.z) + subpixel) + .5; }
vec4 screenHit(vec3 p, vec3 dir, float reach, float rough, float bias) {
  float previous = .0;
  float spacing = max(bias * 1.35, reach * .0045);
  int steps = budget < 60 ? 10 : 19;
  for (int i = 0; i < 19; i++) {
    if (i >= steps) break;
    float u = (float(i) + 1.) / float(steps);
    float d = spacing * (1. + u * 2.) + reach * u * u * mix(.57, 1., u);
    vec3 q = p + dir * d;
    if (q.z <= .07) break;
    vec2 st = project(q);
    if (any(greaterThan(abs(st - .5), vec2(.496)))) break;
    float delta = q.z - linearZ(st);
    if (delta > 0.) {
      float z0 = previous, z1 = d;
      for (int j = 0; j < 5; j++) {
        float m = (z0 + z1) * .5;
        vec3 r = p + dir * m;
        if (r.z >= linearZ(project(r)))
          z1 = m;
        else
          z0 = m;
      }
      vec3 r = p + dir * z1;
      st = project(r);
      float gap = r.z - linearZ(st);
      vec3 normal = unoct(textureLod(normTex, st, 0.).xy);
      float side = smoothstep(.0, .26, dot(normal, -(viewAxes * dir)));
      float tol = .036 + .009 * r.z + .038 * z1;
      float exact = 1. - smoothstep(tol * .29, tol, abs(gap));
      float screenEdge = 1. - smoothstep(.388, .496, max(abs(st.x - .5), abs(st.y - .5)));
      float confidence = side * exact * screenEdge * smoothstep(bias, bias * 3., z1) *
                         (1. - smoothstep(reach * .65, reach, z1));
      if (confidence > .001) {
        float pitch = .5 * lens.y * float(textureSize(radiance, 0).y) / max(.03, clipW(r.z));
        float mip = clamp(log2(1. + rough * rough * z1 * pitch * .29), 0., 5.3);
        return vec4(min(vec3(5.7), textureLod(radiance, st, mip).rgb), confidence);
      }
      if (delta > tol * 2.) break;
    }
    previous = d;
  }
  return vec4(0.);
}
void main() {
  traceColor = vec4(0.);
  float z = linearZ(uv);
  if (z > 128.) return;
  vec4 mat = texture(normTex, uv);
  float rough = mat.z;
  int tag = int(round(mat.a * 255.)), k = tag / 16;
  float metal = float(tag & 15) / 15.;
  if (rough > .63 || k == 3 || k == 4 || k == 5 || k == 10 || k == 13 || k == 15) return;
  vec4 b = texture(albedoTex, uv);
  if (b.a > .45) return;
  vec3 N = unoct(mat.xy);
  vec2 sensor = (2. * uv - 1. - subpixel) / lens.xy;
  vec3 p = eyePoint(sensor, z);
  vec3 v = viewAxes * normalize(eyeRay(sensor));
  float nv = sat(dot(N, -v));
  float rim = pow(1. - nv, 4.);
  float sheen = .054 + .29 * metal + .35 * rim;
  if (k == 7 || k == 9) sheen = .31 + .39 * rim;
  if (k == 6 || k == 8) sheen = .22 + .27 * rim;
  float fade = 1. - smoothstep(.145, .626, rough);
  float amount = rayGain * sheen * fade * (1. - smoothstep(.19, .46, b.a)) *
                 (1. - smoothstep(0., 1.6, max(0., z - fog.y) * fog.x));
  if (amount < .009) return;
  vec3 R = reflect(v, N);
  float bias = .009 + .0018 * z;
  vec3 o = p + (N * viewAxes) * bias * 1.6;
  float reach = min(43., 9. + .78 * z);
  vec4 ss = vec4(0.), hit = vec4(0.);
  if (worldOnly == 0) ss = screenHit(o, R * viewAxes, reach, rough, bias);
  if (ss.a < .977 && amount > .026 && treeEnd > 0)
    hit = offscreen(eye + viewAxes * o, R, reach, bias * 1.7);
  float a = ss.a + hit.a * (1. - ss.a);
  vec3 color = ss.rgb * ss.a + (1. - ss.a) * hit.rgb * hit.a;
  vec3 coat = mix(vec3(1.), sqrt(max(b.rgb, vec3(.048))), metal * (1. - rim) * .68);
  traceColor = vec4(color * coat, a) * min(.81, amount);
}
