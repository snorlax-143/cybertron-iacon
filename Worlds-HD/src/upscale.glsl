// Joint bilateral upsample of premultiplied ray results. Reject samples
// from adjacent faces; in particular, a car is not part of the pavement.
in vec2 uv;
out vec4 frag;
uniform sampler2D rays, normTex, depthTex;
uniform vec4 lens;
float linearZ(vec2 p) { return unprojectZ(texture(depthTex, p).x, lens); }
void main() {
  float d = texture(depthTex, uv).x;
  if (d > .999999) {
    frag = vec4(0.);
    return;
  }
  vec4 mat = texture(normTex, uv);
  if (mat.z > .64) {
    frag = vec4(0.);
    return;
  }
  float z = linearZ(uv);
  vec3 n = unoct(mat.xy);
  vec2 size = vec2(textureSize(rays, 0));
  vec2 s = uv * size - .5, pos = floor(s), f = fract(s);
  vec4 v = vec4(0.);
  float w = .006;
  for (int i = 0; i < 4; i++) {
    vec2 c = vec2(i & 1, i >> 1);
    vec2 q = (pos + c + .5) / size;
    vec4 m = texture(normTex, q);
    float sim = smoothstep(.8, .998, dot(n, unoct(m.xy))) * (1. - smoothstep(.04, .23, abs(m.z - mat.z)));
    float dz = abs(z - linearZ(q)) / max(z, .1);
    vec2 t = mix(1. - f, f, c);
    float a = t.x * t.y * sim * (1. - smoothstep(.005, .042, dz));
    v += texture(rays, q) * a;
    w += a;
  }
  frag = v / w;
}
