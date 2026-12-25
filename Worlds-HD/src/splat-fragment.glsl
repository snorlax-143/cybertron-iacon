in vec2 sigma;
in float meanZ;
flat in float conditionalZ;
flat in vec4 radiance;
uniform highp sampler2D depthTex;
uniform vec4 lens;
out vec4 fragment;
float normalCDF(float u) {
  u = clamp(u, -4., 4.);
  return 1. / (1. + exp(-1.596 * u - .071 * u * u * u));
}
void main() {
  float delta = dot(sigma, sigma);
  if (delta > 11.1) discard;
  float surface = texelFetch(depthTex, ivec2(gl_FragCoord.xy), 0).r;
  float z = unprojectZ(surface, lens);
  float d = max(.0002, conditionalZ);
  float visible = max(0., normalCDF((z - meanZ) / d) - normalCDF((.05 - meanZ) / d));
  float optical = radiance.a * exp(-.5 * delta) * visible;
  float a = 1. - exp(-optical);
  fragment = vec4(radiance.rgb * a, a);
}
