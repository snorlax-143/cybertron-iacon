float hash(vec2 p) {
  vec3 h = fract(vec3(p.xyx) * vec3(.1031, .11369, .13787));
  h += dot(h, h.yzx + 19.19);
  return fract((h.x + h.y) * h.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), u = fract(p);
  u = u * u * (3. - 2. * u);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.;
  float a = .54;
  for (int i = 0; i < 5; i++) {
    s += a * noise(p);
    p = mat2(1.61, -1.21, 1.21, 1.61) * p + 14.33;
    a *= .49;
  }
  return s;
}
vec3 lin(vec3 c) { return c * c; }
float sat(float f) { return clamp(f, 0., 1.); }
float lum(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
vec2 sgn(vec2 v) { return vec2(v.x >= 0. ? 1. : -1., v.y >= 0. ? 1. : -1.); }
vec2 oct(vec3 n) {
  n /= abs(n.x) + abs(n.y) + abs(n.z);
  return .5 + .5 * (n.z >= 0. ? n.xy : (1. - abs(n.yx)) * sgn(n.xy));
}
vec3 unoct(vec2 q) {
  q = q * 2. - 1.;
  vec3 v = vec3(q, 1. - abs(q.x) - abs(q.y));
  if (v.z < 0.) v.xy = (1. - abs(v.yx)) * sgn(v.xy);
  return normalize(v);
}
