in vec2 uv;
out vec4 frag;
uniform sampler2D hdr, depthTex, bloomA, bloomB;
uniform vec2 texel;
uniform vec4 lens, grade, filterK;
uniform float focus, weight;
float distanceZ(float d) { return unprojectZ(d, lens); }
vec3 source(vec2 p) { return textureLod(hdr, p, 0.).rgb; }
vec3 resolve(vec2 p) {
  vec3 m = source(p);
  float c = lum(m), a = lum(source(p + texel * vec2(-1., 1.))), b = lum(source(p + texel)),
        d = lum(source(p - texel)), e = lum(source(p + texel * vec2(1., -1.)));
  float l = min(c, min(min(a, b), min(d, e))), h = max(c, max(max(a, b), max(d, e)));
  if (h - l < max(.018, h * .17)) return m;
  vec2 dir = vec2(-((a + b) - (d + e)), (a + d) - (b + e));
  dir =
      clamp(dir / (min(abs(dir.x), abs(dir.y)) + max(.006, (a + b + d + e) * .034)), vec2(-5.), vec2(5.)) *
      texel;
  vec3 s = .5 * (source(p + dir * .16667) + source(p - dir * .16667)),
       t = .5 * s + .25 * (source(p - dir * .5) + source(p + dir * .5));
  return mix(m, (lum(t) < l || lum(t) > h) ? s : t, .78);
}
vec3 tone(vec3 x) {
  // Fitted film shoulder with a softer rolloff for saturated glows.
  x = max(x, vec3(0.));
  vec3 a = x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14);
  return clamp(mix(a, x / (1. + x), .18), 0., 1.);
}
void main() {
  vec3 c = resolve(uv);
  float z = distanceZ(texture(depthTex, uv).r);
  float radius = filterK.z * smoothstep(.095, .96, abs(1. - focus / z));
  if (radius > .28 && z < 750.) {
    vec2 v = vec2(.343, .939);
    float w = 1.;
    for (int i = 0; i < 12; i++) {
      vec2 p = uv + v * sqrt((float(i) + .7) / 12.) * texel * radius;
      float sampleZ = distanceZ(texture(depthTex, p).r);
      float accept = smoothstep(z * .86, z * .99, sampleZ) * (1. - smoothstep(z * 1.1, z * 1.56, sampleZ));
      c += source(p) * accept;
      w += accept;
      v = mat2(-.73737, -.67549, .67549, -.73737) * v;
    }
    c /= w;
  }
  vec3 a = texture(bloomA, uv).rgb, b = texture(bloomB, uv).rgb;
  vec3 glare = a * filterK.x + b * filterK.y;
  c += glare;
  vec2 v = uv - .5;
  c *= 1. - filterK.w * dot(v, v) * 1.3;
  c = tone(c);
#ifdef INK
  vec2 d = texel * max(1., min(1. / texel.x, 1. / texel.y) * .00123);
  float h = max(max(distanceZ(texture(depthTex, uv + vec2(0, d.y)).x),
                    distanceZ(texture(depthTex, uv - vec2(0, d.y)).x)),
                max(distanceZ(texture(depthTex, uv + vec2(d.x, 0)).x),
                    distanceZ(texture(depthTex, uv - vec2(d.x, 0)).x)));
  c = mix(c, vec3(.019, .017, .04),
          smoothstep(.01, .075, (h - z) / z) * .54 * (1. - smoothstep(.68, 1., lum(c))) *
              (1. - smoothstep(25., 57., z)));
#endif
  c = mix(vec3(lum(c)), c, grade.w);
  c *= grade.rgb;
  if (weight > 0.) {
    frag = vec4(clamp(c, 0., 1.) * weight, weight);
    return;
  }
  c = pow(clamp(c, 0., 1.), vec3(.4545));
  c += (hash(gl_FragCoord.xy) - .5) * .004;
  frag = vec4(c, 1.);
}
