layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec3 trans;
layout(location = 3) in vec3 right;
layout(location = 4) in vec3 up;
layout(location = 5) in vec3 front;
layout(location = 6) in vec4 surface;
layout(location = 7) in vec4 prop;
uniform mat3 viewAxes, lightAxes;
uniform vec3 eye, shadowCenter;
uniform vec4 lens;
uniform vec2 subpixel;
uniform vec3 clipSize;
uniform float time;
#ifdef BEND
uniform sampler2D pressureField;
#endif
uniform int pass;
out vec3 W, N;
#ifdef RESCUE
out vec3 objectPos;
#endif
out vec4 colour;
flat out vec4 mat;
void main() {
#ifdef INST
  mat3 rm = mat3(right, up, front);
  W = trans + rm * position;
  N = normalize(rm * (normal / max(vec3(1e-11), vec3(dot(right, right), dot(up, up), dot(front, front)))));
#else
  W = position;
  N = normal;
#endif
#ifdef RESCUE
  objectPos = position;
#endif
  mat = prop;
  colour = surface;
  // Grass and textile free ends bend in the same field, while the roots stay anchored.
  if (prop.z == 5. || prop.z == 13.) {
    float phase = W.x * .68 + W.z * .44 - time * 2.44;
    float wind = sin(phase) * .48 + sin(phase * 1.71 + W.x * 1.5 + time) * .23 +
                 sin(W.x * 7.9 - time * 5. + W.z) * .135 + .44;
    float f = clamp(position.y + .5, 0., 1.);
    if (prop.z == 5.) {
      W.xz += f * f * vec2(.115, .051) * wind;
#ifdef BEND
      // Track the root, not the already wind-bent tip. All three passes see
      // the same decaying footprint field, including water and sun shadows.
      vec2 rootXZ = trans.xz + right.xz * position.x + front.xz * position.z;
      if (max(abs(rootXZ.x), abs(rootXZ.y)) < 7.92) {
        float pushed = textureLod(pressureField, rootXZ / 16. + .5, 0.).r;
        float lean = pushed * f * f;
        W.y -= length(up) * lean * .75;
        W.xz += lean * vec2(.088, .063);
        N = normalize(mix(N, vec3(.27, 1., .21), lean));
        colour.rgb *= 1. - .109 * lean;
      }
#endif
      N = normalize(N + vec3(.18 * wind * f, .52, 0));
      colour.rgb *= .72 + .38 * f;
    } else {
      W.z += .32 * wind * clamp(position.x + .5, 0., 1.);
      W.y += .12 * sin(phase) * clamp(position.x + .5, 0., 1.);
    }
  }
  if (pass == 1) {
    vec3 p = (W - shadowCenter) * lightAxes;
    gl_Position = vec4(p / clipSize, 1.);
  } else {
    vec3 p = (W - eye) * viewAxes;
    gl_Position = projectClip(p, lens, subpixel);
  }
}
