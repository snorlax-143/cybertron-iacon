// Screen covariance S = J V A A^T V^T J^T. A is the ellipsoid frame.
// A Cholesky factor maps the unit disk to an EWA footprint. Covariance
// with eye-space depth gives the conditional mean and variance on each ray.
layout(location = 0) in vec4 center;
layout(location = 1) in vec4 axisA;
layout(location = 2) in vec4 axisB;
layout(location = 3) in vec4 axisC;
layout(location = 4) in vec4 pigment;
uniform mat3 viewAxes, lightAxes;
uniform vec3 eye, shadowCenter, clipSize, haze, sunDir, hemi, sunColor;
uniform highp sampler2DShadow fixedDepth, liveDepth;
uniform vec4 lens, fog;
uniform vec2 subpixel, viewport;
uniform float exposure, ambientK, keyK;
out vec2 sigma;
out float meanZ;
flat out float conditionalZ;
flat out vec4 radiance;
void main() {
  vec3 p = (center.xyz - eye) * viewAxes;
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  mat3 axes = transpose(viewAxes) * mat3(axisA.xyz, axisB.xyz, axisC.xyz);
  float z = max(p.z, .0001);
  float wclip = clipW(z);
  vec2 focal = .5 * viewport * lens.xy / wclip;
  vec3 u = vec3(1., 0., -projWeight.x * p.x / wclip) * axes * focal.x,
       v = vec3(0., 1., -projWeight.x * p.y / wclip) * axes * focal.y;
  vec3 w = vec3(0., 0., 1.) * axes;
  float uu = dot(u, u), vv = dot(v, v), uv = dot(u, v), pixelVariance = .218;
  float a = sqrt(uu + pixelVariance), b = uv / a, c = sqrt(max(.001, vv + pixelVariance - b * b));
  float energy = clamp(sqrt(max(0., uu * vv - uv * uv)) / (a * c), 0., 1.);
  sigma = corner * 3.34;
  vec2 offset = vec2(a * sigma.x, b * sigma.x + c * sigma.y);
  float za = dot(u, w) / a, zb = (dot(v, w) - b * za) / c;
  meanZ = z + dot(vec2(za, zb), sigma);
  conditionalZ = sqrt(max(1e-7, dot(w, w) - za * za - zb * zb));
  gl_Position = vec4(p.xy * lens.xy / wclip + subpixel + 2. * offset / viewport, 0., 1.);
  vec3 q = ((center.xyz - shadowCenter) * lightAxes) / clipSize * .5 + .5;
  float shade = 1.;
  q.z -= .00029;
  if (all(lessThan(abs(q - .5), vec3(.5)))) shade = min(texture(fixedDepth, q), texture(liveDepth, q));
  float solar =
      max(0., dot(normalize((center.xyz - eye) * projWeight.x + viewAxes[2] * projWeight.y), sunDir));
  vec3 scattering = hemi * hemi * ambientK * .73 +
                    sunColor * sunColor * keyK * mix(.165, .68, shade) * (.75 + 1.24 * pow(solar, 6.));
  float depth = max(0., length(vec3(p.xy * (projWeight.x * z / wclip), z)) - fog.y) * fog.x;
  float air = exp(-pow(depth, 1.37));
  vec3 light = mix(vec3(1.), scattering, axisB.w);
  vec3 color = mix(haze * haze, pigment.rgb * pigment.rgb * light, air) +
               pigment.rgb * pigment.rgb * axisA.w * sqrt(air);
  float fade = smoothstep(.012, max(.07, axisC.w * 1.28), z);
  radiance = vec4(color * exposure, center.w * energy * fade);
}
