// A single clip transform for meshes, volumes, rays, depth and postprocessing.
// w = z for perspective and w = the subject distance for parallel projection.
// The blend between them leaves the focus plane at the same magnification.
uniform vec2 projWeight;
float clipW(float z) { return projWeight.x * z + projWeight.y; }
float unprojectZ(float depth, vec4 lens) {
  float s = 2. * depth - 1.;
  return (lens.w - s * projWeight.y) / (s * projWeight.x - lens.z);
}
vec4 projectClip(vec3 p, vec4 lens, vec2 jitter) {
  float w = clipW(p.z);
  return vec4(p.xy * lens.xy + jitter * w, lens.z * p.z + lens.w, w);
}
vec3 eyePoint(vec2 xy, float z) { return vec3(xy * clipW(z), z); }
vec3 eyeRay(vec2 xy) { return vec3(xy * projWeight.x, 1.); }
