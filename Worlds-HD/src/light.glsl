in vec2 uv;
out vec4 outColor;
uniform sampler2D depthTex, albedoTex, normTex, mirrorTex;
uniform highp sampler2DShadow fixedDepth, liveDepth;
uniform vec3 eye, shadowCenter, clipSize, zenith, horizon, sunColor, haze, sunDir, hemi, under;
uniform vec4 lens, fog;
uniform vec2 subpixel;
uniform mat3 viewAxes, lightAxes;
uniform float time, night, exposure, shadowBias, ambientK, keyK, cloudK, beamK;
#ifdef IACON
uniform float ceremony;
#endif
uniform vec2 texel;
uniform int lampN, samples;
uniform vec4 lights[MAX_LIGHTS * 2];
float distanceZ(float d) { return unprojectZ(d, lens); }
vec2 sensor(vec2 p) { return (2. * p - 1. - subpixel) / lens.xy; }
vec3 ray(vec2 p) { return viewAxes * eyeRay(sensor(p)); }
vec3 world(vec2 p, float d) { return eye + viewAxes * eyePoint(sensor(p), distanceZ(d)); }
vec3 toShadow(vec3 P) { return ((P - shadowCenter) * lightAxes / clipSize) * .5 + .5; }
float visibility(sampler2DShadow shadow, vec3 p, float pix) {
  return .25 * (texture(shadow, p + vec3(-.61 * pix, -.36 * pix, 0.)) +
                texture(shadow, p + vec3(.36 * pix, -.61 * pix, 0.)) +
                texture(shadow, p + vec3(-.36 * pix, .61 * pix, 0.)) +
                texture(shadow, p + vec3(.61 * pix, .36 * pix, 0.)));
}
float shadow(vec3 P, vec3 n, float nl) {
  vec3 q = toShadow(P + n * shadowBias * (.94 + .85 * (1. - nl)));
  float a = max(abs(q.x - .5), abs(q.y - .5));
  if (a > .5 || q.z >= 1. || q.z <= 0.) return 1.;
  q.z -= shadowBias * (.42 + 1.2 * (1. - nl)) / clipSize.z;
  float x = visibility(fixedDepth, q, 1.32 / float(textureSize(fixedDepth, 0).x));
  q.z -= .45 * shadowBias / clipSize.z;
  float y = visibility(liveDepth, q, 1.28 / float(textureSize(liveDepth, 0).x));
  return mix(min(x, y), 1., smoothstep(.44, .499, a));
}
float occlusion(vec3 p, vec3 n, float z) {
  float R = clamp(.028 * z, .09, .86);
  vec2 px = lens.xy * .5 * R / clipW(z);
  float acc = 0.;
  vec2 d = normalize(vec2(.422, .783) + .42 * vec2(noise(p.xz * 3.), noise(p.xy * 5.)));
  for (int i = 0; i < 12; i++) {
    vec2 s = uv + px * d * ((float(i) + .63) / 12.);
    float b = texture(depthTex, s).x;
    vec3 delta = world(s, b) - p;
    float q = length(delta);
    acc += sat(dot(n, delta) / (q + .00001) - .075) * (1. - smoothstep(.055 * R, 1.09 * R, q));
    d = mat2(-.7374, -.6755, .6755, -.7374) * d;
  }
  return clamp(1. - acc * .23, .36, 1.);
}
float starLayer(vec3 r, float s) {
  vec3 p = r * s;
  vec3 id = floor(p);
  vec3 q = fract(p) - .5;
  float f = hash(id.xy + id.z * vec2(13.7, -23.6));
  if (f < .871) return 0.;
  vec3 centre = vec3(hash(id.zy + 15.4), hash(id.xz), hash(id.yx + 4.)) - .5;
  q -= centre * .63;
  // The signed projection can be negative. pow(x,2.) is undefined there.
  float along = dot(q, r);
  float h = dot(q, q) - along * along;
  return exp(-max(h, 0.) * mix(515., 115., pow(f, 30.))) * pow(f, 21.) * 2.;
}
#ifdef AXIOM
// Nebulae live on the sphere of directions. The planet is at a finite
// distance. Intersecting it with the true optical ray preserves parallax.
vec3 voyage(vec3 s, vec3 r) {
  vec3 horizonN=normalize(vec3(-.27,.96,.235));
  float alt=dot(horizonN,r);
  vec2 q=r.xy*vec2(3.533,4.233)+r.z*vec2(1.41,.621);
  float knots=fbm(q*1.79+vec2(3.41,1.883));
  float whirl=fbm(q*4.53+knots*vec2(1.,2.37));
  float vein=fbm(q*7.2+vec2(whirl,knots)*2.91);
  float d=abs(alt+.256+knots*.359-.168*whirl);
  float glow=exp(-7.1*d)*pow(sat(whirl*.751+vein*.41+.15*knots),3.64);
  s+=mix(vec3(.068,.191,.72),vec3(.52,.076,.49),smoothstep(.24,.671,knots))*glow*2.09;
  s+=vec3(.172,.271,.68)*exp(-25.*abs(d-.081))*pow(sat(vein),4.)*.537;
  vec3 center=vec3(45.39,-.286,-83.39);
  vec3 o=eye+viewAxes*vec3(sensor(uv)*projWeight.y,0.)-center;
  float rad=27.1,a=dot(r,o),b=dot(o,o)-rad*rad,disc=a*a-b;
  float across=sqrt(max(dot(o,o)-a*a,0.))/rad;
  vec3 L=normalize(vec3(-.774,.431,.274));
  if(a<0.){
    vec3 lightEdge=mix(vec3(.173,.138,.343),vec3(.369,.727,1.34),sat(.45+.61*dot(L,normalize(o-a*r))));
    float bloom=exp(-10.73*abs(across-1.))*.214+.34*exp(-41.31*abs(across-1.));
    s+=lightEdge*bloom;
    if(disc>0.){
      vec3 n=normalize(o+(-a-sqrt(disc))*r);
      float k=dot(n,L);
      vec2 p=n.xy*vec2(5.71,7.47)+n.z*vec2(2.114,.65);
      float turbulence=fbm(p*2.15);
      float cover=fbm(p*vec2(1.7,2.76)+vec2(.31,1.62)*turbulence);
      float island=fbm(p*3.35+cover);
      float vapor=smoothstep(.396,.676,.616*cover+.41*island);
      vec3 sea=mix(vec3(.006,.031,.087),vec3(.021,.212,.396),smoothstep(.39,.71,turbulence));
      sea=mix(sea,vec3(.507,.744,1.),vapor);
      float rim=pow(1.-sat(dot(n,-r)),2.315);
      s=sea*(.023+1.05*pow(sat(k),1.337))+vec3(.005,.006,.034);
      s+=lightEdge*(.093+.96*sat(k))*rim*2.945+bloom*.174*lightEdge;
    }
  }
  return s;
}
#endif
vec3 sky(vec3 r) {
  float h = clamp(r.y, 0., 1.);
  float sp = max(0., dot(r, sunDir));
  vec3 s = mix(lin(horizon), lin(zenith), pow(sat(h * 1.16), .65));
#ifdef VOID
  vec2 f = vec2(atan(r.x, -r.z) * 1.05, asin(clamp(r.y, -1., 1.)));
  float n = fbm(r.xy * 3. + r.z * .56 + vec2(1.4, .36)), a = fbm(r.zy * 6. + r.x * 1.4 + n * 1.6);
  float belt = exp(-abs(dot(r, normalize(vec3(.38, 1., -.19))) + (a - .45) * .48) * 5.);
  s = vec3(.0028, .0034, .012) + vec3(.023, .053, .18) * n * n * 1.85 +
      mix(vec3(.41, .073, .196), vec3(.063, .22, .53), n) * pow(a, 2.4) * belt * 2.1;
  s *= .26;
#ifdef AXIOM
  s = voyage(s,r);
#endif
  s += vec3(.01, .018, .05) * pow(n, 5.) + vec3(.28, .43, .81) * starLayer(r, 92.) +
       vec3(.71, .56, .51) * starLayer(r, 55.);
  s += vec3(.045, .081, .217) * pow(max(0., dot(r, normalize(vec3(-.75, .26, -.83)))), 9.) * .68;
#else
#ifdef FIELD
  float alt = sat((h - .075) * 2.26);
  vec2 pt = r.xz / (.1 + h) + vec2(time * .0095, -time * .0051);
  vec2 st = pt * vec2(1.59, 1.84) + vec2(3.381, 15.22);
  float cum = fbm(st);
  float m = smoothstep(.447, .557, cum + .078 * noise(st * 7.9));
  float edge = smoothstep(.374, .59, cum + .14 * fbm(st + .137));
  float shade = sat(.46 + 5. * (fbm(st + .197 * sunDir.xz) - cum));
  vec3 cloud = mix(vec3(1., .826, .672), vec3(.451, .562, .621), shade);
  cloud += vec3(.334, .205, .156) * (1. - smoothstep(.421, .581, cum));
  s = mix(s, cloud, cloudK * mix(edge * .477, m, .834) * smoothstep(.048, .19, h));
  s += vec3(1., .692, .361) * pow(sp, 12.) * (.43 + .227 * edge);
#else
  if (h > .002 && cloudK > .001) {
    vec2 p = r.xz / (.23 + h) * 2.4 + vec2(.007 * time, .15);
    float n = fbm(p);
    float a = smoothstep(.44, .704, n) * smoothstep(.025, .33, h);
    vec3 c = mix(vec3(.42, .48, .64), vec3(1.31, 1.17, .93), .5 + .44 * sp) * (.75 + .45 * n);
    s = mix(s, c * mix(1., .086, night), a * cloudK);
    s += pow(sp, 14.) * .54 * vec3(1., .67, .36) * a * (1. - night);
  }
#endif
  if (night > .51)
    s +=
        vec3(.49, .7, 1.) * starLayer(r, 104.) * .45 * smoothstep(.51, 1., night) * smoothstep(.02, .32, h);
  s = mix(s, lin(haze), smoothstep(.0, .36, -r.y) * .82);
#ifdef IACON
  float skyAlt = smoothstep(-.62, .331, r.y);
  vec3 spaceTint = mix(lin(horizon), lin(zenith), skyAlt);
  vec2 orbit = r.xz + vec2(r.y * .627, r.y * .81);
  float curtain = fbm(orbit * vec2(1.915, 4.154) + vec2(.001511 * time, .23));
  s = spaceTint * (.704 + .44 * curtain);
  s += mix(vec3(.689, .267, .097), vec3(.161, .05, .193), night) * pow(curtain, 4.) * .919;
  s += vec3(.671, .826, 1.) * starLayer(r, 86.) * (.103 + .569 * night);
  s += vec3(.519, .84, 1.) * starLayer(r, 157.) * (.061 + .233 * night);
#endif
#endif
  s += lin(sunColor) *
       (.27 * pow(sp, 8.) + .43 * pow(sp, 182.) + 3.3 * pow(sp, 1782.) +
        5. * smoothstep(.99955, .99971, sp)) *
       keyK;
  return s;
}
vec3 environment(vec3 r, float rough) {
  float y = sat(r.y * .55 + .5);
  vec3 env = mix(lin(under), lin(hemi), smoothstep(.21, .65, y));
#ifdef CITY
  float bars = .5 + .5 * sin(r.z * 31. + r.x * 13.7);
  vec3 neon = mix(vec3(.24, .055, .48), vec3(.077, .745, 1.13), smoothstep(-.69, .74, r.x));
  env += neon * (.159 + .74 * pow(bars, 8.)) * smoothstep(.38, .72, y);
  env +=
      vec3(1., .129, .048) * smoothstep(.55, .83, -r.x) * (.087 + .34 * pow(.5 + .5 * sin(r.y * 31.), 7.));
#endif
  float v = abs(r.y - .26);
  float strip = 1. - smoothstep(.045, .09 + rough * .32, v);
  float panel = pow(max(0., 1. - abs(r.x * .52 + r.z * .87)), 3.);
  env += vec3(.78, .86, 1.) * (.035 + .53 * strip * (.16 + panel) + .18 * pow(sat(r.y), 5.)) *
         (1. - .7 * rough);
  env += lin(sunColor) * pow(max(0., dot(sunDir, r)), mix(135., 4., rough * rough)) * .47;
  return env;
}
vec3 spec(vec3 L, vec3 H, vec3 N, vec3 V, vec3 F0, float r, float nv, float nl) {
  float nh = sat(dot(N, H)), vh = sat(dot(H, V)), g = (r + 1.) * (r + 1.) * .125;
  float a = max(.004, pow(r, 4.)), f = nh * nh * (a - 1.) + 1.;
  float d = a / (3.141593 * f * f);
  vec3 F = F0 + (1. - F0) * pow(1. - vh, 5.);
  return min(vec3(3.8), d * F * .25 / ((nl * (1. - g) + g) * (nv * (1. - g) + g)));
}
void main() {
  float d = texture(depthTex, uv).r;
  vec3 R = normalize(ray(uv));
  if (d > .9999999) {
    outColor = vec4(sky(normalize(viewAxes * vec3(sensor(uv), 1.))) * exposure, 1.);
    return;
  }
  float z = distanceZ(d);
  vec3 P = world(uv, d), V = -R;
  vec4 b = texture(albedoTex, uv), f = texture(normTex, uv);
  vec3 N = unoct(f.rg), al = lin(b.rgb);
  float rough = f.b, m = mod(round(f.a * 255.), 16.) / 15., e = b.a * b.a * 8.;
  int k = int(round(f.a * 255.)) / 16;
  float nv = max(.02, dot(N, V)), nl = sat(dot(N, sunDir)), ao = occlusion(P, N, z);
  float shade = shadow(P, N, nl);
#ifdef IACON
  if (k == 12) {
    float side = sat(.5 + .5 * dot(N, sunDir));
    vec2 atmo = N.xz + vec2(N.y * .421, N.y * 1.657);
    float bands = fbm(atmo * vec2(4.8, 6.12) + vec2(time * .023, 0.));
    float vapor = smoothstep(.413, .751, bands);
    vec3 rock = mix(al, vec3(.93, .984, 1.), .51 * vapor);
    vec3 lit = rock * (.081 + 1.851 * pow(side, 1.487)) +
               mix(al, vec3(.37, .721, 1.), .57) * pow(1. - nv, 2.687) * 1.19;
    outColor = vec4(mix(lit, lin(haze), .128 * (1. - night)) * exposure, 1.);
    return;
  }
#endif
#ifdef EARTH
  ao *= ao * .35 + .65;
  if (k==2) ao *= .939;
#endif
  vec3 H = normalize(sunDir + V), F0 = mix(vec3(.046), al, m * .86);
  float sss = (k == 5 || k == 4 || k == 10 || k == 3) ? .24 : .0;
  vec3 ambient = mix(lin(under), lin(hemi), N.y * .41 + .55) * ambientK;
  vec3 col = al * ambient * (1. - m * .41) * ao;
  vec3 direct = al * (1. - m * .55) * (nl + sss * (.4 + .83 * sat(dot(-sunDir, N)))) +
                nl * spec(sunDir, H, N, V, F0, rough, nv, nl);
  col += direct * lin(sunColor) * keyK * shade * mix(.32, 1., ao);
  vec3 rr = reflect(R, N);
  float rim = pow(1. - nv, 3.);
  vec3 coat = (F0 + (max(vec3(1. - rough), F0) - F0) * rim);
  col += environment(rr, rough) * coat * ao * (.78 - .42 * rough) * ambientK;
#ifdef FIELD
  col += lin(hemi) * (.025 + sss * .135) * rim * ao;
  if (k == 10 || k == 3)
    col += lin(sunColor) * keyK * (.084 * al * ao + .261 * pow(1. - nv, 3.) * sat(.22 + dot(-R, -sunDir))) *
           shade;
  if (k == 8)
    col +=
        vec3(.029, .096, .166) + vec3(.983, .816, .531) * smoothstep(.932, .999, dot(rr, sunDir)) * shade;
#else
  col += lin(hemi) * (.04 + sss) * rim * ao;
#endif
#ifdef VOID
#ifdef AXIOM
  float kick = pow(max(0., dot(N, normalize(vec3(.88, .4, -.3)))), 4.) * .476;
#else
  float kick = pow(max(0., dot(N, normalize(vec3(.88, .4, -.3)))), 4.);
#endif
  col += kick * vec3(.12, .33, .68) * (.34 + rim) * (.51 + al) * ao;
  col += pow(1. - nv, 3.) * vec3(.23, .46, .69) * smoothstep(.4, 1., N.x);
#endif
  if (k == 7) col += vec3(.13, .22, .3) * (.3 + rim);
#ifdef MIRROR_ON
  if (k == 6 || k == 8) {
    vec2 duv = vec2(uv.x, 1. - uv.y);
    duv += vec2(N.x, N.z) * (.25 + .64 * rough);
    vec2 stepX = texel * vec2(1.4, 4.7) * rough * 4.;
    float blur = clamp(rough * 3.95 - 1., 0., 3.);
    vec3 refl = textureLod(mirrorTex, duv, blur).rgb * .45;
    refl += (textureLod(mirrorTex, duv + stepX, blur).rgb + textureLod(mirrorTex, duv - stepX, blur).rgb) *
            .275;
#ifdef CITY
    col = mix(col, refl, clamp((.47 + .829 * rim) * (1. - .84 * rough), .173, .847));
#else
    col = mix(col, refl, clamp((.21 + 1.35 * rim) * (1. - .55 * rough), .1, .89));
#endif
  }
#endif
  for (int i = 0; i < MAX_LIGHTS; i++) {
    if (i == lampN) break;
    vec4 a = lights[2 * i];
    vec3 dp = a.xyz - P;
    float l = dot(dp, dp) / (a.w * a.w);
    if (l < 1.) {
      vec3 L = normalize(dp);
      vec4 b1 = lights[2 * i + 1];
      float Ndl = sat(dot(L, N));
      float att = (1. - l) * (1. - l);
      vec3 specular = spec(L, normalize(V + L), N, V, F0, max(rough, .23), nv, Ndl);
      col += b1.rgb * b1.rgb * b1.a * (al * (.09 + Ndl * .92) + specular * Ndl * .7) * att * ao;
    }
  }
#ifdef RESCUE
  // Cool varnish rim across the probe's white porcelain and dark glass.
  col += vec3(.122,.24,.39) * pow(1.-nv,2.59) * (1.-smoothstep(.17,.58,rough)) * ao;
#endif
  col += al * e * 2.25;
#ifdef IACON
  float radius = length(P.xz);
  float ribbon = max(0., 1. - (pow(abs(radius - 12.84), 2.) + pow(abs(P.y + 2.57), 2.)) * .29);
  col += vec3(.964, .191, .037) * ribbon * ribbon * (.087 + .621 * al);
  if (ceremony < 4.) {
    float delay = 1.36 + max(0., P.y - 1.69) * .128 + .034 * abs(P.x);
    if (radius > 7.78) delay = .9 + .091 * (radius - 7.78);
    if (P.y < 1.72 && radius < 7.9) delay = .48 + .103 * length(P.xz - vec2(0., 3.7));
    if (length(P.xz - vec2(0., -4.32)) < 1.89 && P.y < 1.52) delay = .15 + .1 * (P.y + 2.);
    float age = ceremony - delay;
    float wave = smoothstep(-.14, .24, age) * (1. - smoothstep(.41, 1.63, age)) *
                 (1. - smoothstep(3.27, 4., ceremony));
    vec3 flux = mix(vec3(.068, .751, 1.3), vec3(1.64, .692, .157), smoothstep(1.04, 2.37, ceremony));
    col += flux * wave * (1. - smoothstep(12., 19., radius)) * (.046 * ao + al * .443 + sat(2. * e) * .941);
  }
#endif
  vec3 rayBase = eye + viewAxes * vec3(sensor(uv) * projWeight.y, 0.);
  float fogDepth = max(0., length(P - rayBase) - fog.y);
  float density = 1. - exp(-pow(fogDepth * fog.x, 1.37));
  density = sat(density + smoothstep(fog.z, fog.w, -P.y) * .68);
#ifdef CITY
  float altitude = smoothstep(4., 46., P.y);
  vec3 smoke = mix(lin(haze), vec3(.024, .052, .221), altitude);
  smoke += vec3(.002, .074, .121) * pow(sat(-R.z), 6.) * (1. - altitude);
  smoke += vec3(.163, .009, .081) * pow(sat(R.x * .583 - R.z * .673), 8.);
  col = mix(col, smoke, density);
#else
  col = mix(col, lin(haze), density);
#endif
  if (beamK > .001 && z > 1.) {
    float march = min(z, clipSize.x * 2.), total = 0.;
    float stepLen = march / float(samples);
    vec3 pos = P - rayBase, delta = pos * (stepLen / z);
    for (int i = 0; i < 16; i++) {
      if (i >= samples) break;
      vec3 pp = rayBase + delta * (.52 + float(i)), q = toShadow(pp);
      float f = 1.;
      if (all(lessThan(abs(q - .5), vec3(.5)))) f = min(texture(fixedDepth, q), texture(liveDepth, q));
      total += f;
    }
    vec2 mist = P.xz * .18 + P.y * .04;
    float cloud = .67 + .22 * noise(mist + time * .12) + .11 * noise(mist * 2.5 - time * .05);
    col += lin(sunColor) * beamK * cloud * total * stepLen * (.19 + .77 * pow(sat(dot(R, sunDir)), 5.));
  }
  float facing = pow(1. - nv, 4.3);
  col += vec3(.073, .12, .185) * facing * ambientK * sat((1. - density) * 2.) * (1. - rough);
  outColor = vec4(max(col * exposure, vec3(.0001)), 1.);
}
