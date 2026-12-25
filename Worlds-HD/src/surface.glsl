in vec3 W, N;
#ifdef RESCUE
in vec3 objectPos;
#endif
in vec4 colour;
flat in vec4 mat;
uniform float time, night;
uniform vec3 eye;
uniform mat3 viewAxes;
layout(location = 0) out vec4 albedo;
#ifndef MIRROR
layout(location = 1) out vec4 normals;
#endif
void main() {
  vec3 v = normalize((eye - W) * projWeight.x - viewAxes[2] * projWeight.y), n = normalize(N);
  if (dot(v, n) < 0.) n = -n;
  vec3 c = colour.rgb;
  float r = mat.x, m = mat.y, e = colour.w;
  int k = int(mat.z + .1);
  if (k == 5 && n.y < 0.) n = -n;
  vec2 uv = W.xz + W.y * vec2(.357, .88);
  vec2 wall = vec2(abs(n.x) > .72 ? W.z : W.x, W.y);
  float aa = max(.00001, fwidth(uv.x) + fwidth(uv.y));
#ifdef CIRCUIT
  vec2 wallPx = fwidth(wall) * vec2(1.18, 1.24);
#endif
#ifdef CITY
  if (k == 14) {
    vec2 t = abs(n.y) > .64 ? uv : wall;
    float p = noise(53. * t);
    r = clamp(r + .092 * (p - .5), .097, .583);
    c *= .99 + .057 * p;
    e += .106 * max(0., dot(n, normalize(vec3(.28, .715, .472))));
  }
#endif
#ifdef RESCUE
  // Dried paint, exposed metal and small scoring. All layers are evaluated
  // in part coordinates, including when the compactor is moving.
  vec2 map = objectPos.xy + vec2(.471, .273) * objectPos.z + 9.42 * colour.rg;
  float px = length(fwidth(map));
  if (k == 14 || k == 1) {
    vec3 a = abs(objectPos);
    float seam = max(min(a.x,a.y),min(a.z,max(a.x,a.y)));
    float field = fbm(map * 4.37), n1 = noise(map * 72.), p = noise(map * 176.);
    float cut = smoothstep(.627,.726,field*.813+.215*n1 + smoothstep(.391,.49,seam)*.146);
    float rim = smoothstep(.421,.493,seam) * noise(map * 47.);
    float scuff = smoothstep(.717,.94,noise(map * vec2(27.,309.))) * (1.-smoothstep(.003,.027,px));
    float level = k == 1 ? .235 : .641;
    c *= .819 + .29*field + .16*(p-.45) + .11*(n1-.5);
    c = mix(c,vec3(.317,.145,.066)*(.41+n1),level*cut);
    c = mix(c,vec3(.694,.603,.557),level*sat(.968*rim+.248*scuff));
    r = clamp(r+.26*cut-.19*rim+.085*(p-.5),.24,.867);
    m = max(m,.58*rim);
  }
#ifdef EARTH
  if (k == 2 && abs(n.y)>.93 && W.y<.169) {
    // Wind combs the bed into shallow dunes and the cracks follow displaced
    // Voronoi boundaries. Attenuate the finest sand grains before aliasing.
    vec2 g=W.xz*2.07;
    float d0=fbm(g*.69);
    float ripple=sin(g.y*9.+g.x*2.1+8.*d0+noise(g*.33));
    vec2 uv0=g*.91+d0*.89+.17*noise(9.*g);
    vec2 grid=floor(uv0),q=fract(uv0); float a=9.,b=9.;
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
      vec2 off=vec2(x,y);
      vec2 v0=off-q+.13+.74*vec2(hash(off+grid),hash(off+grid+42.7));
      float r=dot(v0,v0); b=min(b,max(a,r)); a=min(a,r);
    }
    float split=(1.-smoothstep(.0,.019+aa*1.24,b-a))*smoothstep(.337,.518,d0)*(1.-smoothstep(.023,.095,aa));
    float grain=(noise(W.xz*194.)-.49)*(1.-smoothstep(.003,.019,aa));
    float chips=smoothstep(.752,.91,noise(37.*g))*(1.-smoothstep(.003,.035,aa));
    c *= .776+.29*d0+ripple*.034+.231*grain-.44*split-.38*chips;
    c=mix(c,vec3(.499,.298,.187),.18*smoothstep(.41,.55,d0));
    n=normalize(n+vec3(grain,.0,.33*ripple+.44*grain)*.152);
    // Isolated damp depressions fill before the ridges. The environment and
    // the single-bounce reflection pass both use the modified roughness.
    if(time>38.18){
      float fall=smoothstep(38.18,43.72,time)*(.39+.61*night);
      float pool=smoothstep(.42,.606,fbm(.929*W.xz+vec2(3.37,-2.496))
         +.082*d0-.337*abs(W.y)-.131*split)*fall;
      vec2 cell=W.xz*1.78;
      vec2 tile=floor(cell);
      float clock=time*1.537+hash(tile)*6.;
      float age=fract(clock);
      vec2 hit=fract(cell)-.294-.402*vec2(hash(tile+floor(clock)),hash(tile.yx-floor(clock)+7.));
      float dist=length(hit)+.001;
      float waves=sin(dist*119.-age*44.)*exp(-abs(dist-.344*age)*24.)*
        (1.-smoothstep(.21,.86,age))*(1.-smoothstep(.008,.032,aa));
      c*=1.-fall*.181-pool*.198;
      n=normalize(mix(n,vec3(0.,1.,0.),pool*.872)+pool*.065*waves*vec3(hit.x,0.,hit.y)/dist);
      r=mix(r,.136+.073*d0,pool);
      m=mix(m,.134,pool);
    }
  }
#endif
#endif
  if (k == 15) {
    vec2 s = W.xz * .86 + W.y * .53;
    vec2 flux = vec2(fbm(s + time * .132), fbm(s.yx + 5.4 - time * .11));
    float heat = fbm(s * 2.03 + flux * 4. + vec2(.16, -.18) * time);
    float core = smoothstep(.245, .74, heat);
    c = mix(vec3(.28, .058, .046), vec3(1., .134, .009), smoothstep(.18, .48, heat));
    c = mix(c, vec3(1., .87, .19), pow(core, 3.));
    e = .14 + 1.67 * core;
  } else if (k == 1) {
#ifdef RESCUE
    vec2 uv2 = map;
#else
    vec2 uv2 = abs(n.y) > .8 ? W.xz : wall;
#endif
    float grit = noise(uv2 * vec2(17., 285.));
    float stain = fbm(uv2 * 4.);
    r = clamp(r + .14 * (grit - .5) + .18 * (stain - .5), .09, .9);
    c *= .93 + grit * .065 + .085 * stain;
  } else if (k == 2 || k == 11) {
    vec3 p = W * vec3(1., k == 2 ? 1.4 : 2.7, 1.);
    vec2 a = vec2(p.x + p.z * .71, p.y + p.z * .33);
    float b = fbm(a * 1.4), q = noise(a * 38.);
    c *= .69 + b * .48 + .13 * q;
    c += vec3(.07, .034, .01) * smoothstep(.62, .84, b);
#ifdef CALDERA
    // Ripple at the scale of a sediment bed; remove subpixel lines with
    // the derivatives of the original world position before shading.
    if (k == 11) {
      float bed = W.y * 1.122 + .56 * fbm(W.xz * .161) + .052 * b;
      float cap = 1. - smoothstep(.03,.126,abs(fract(bed)-.5));
      float ripple = smoothstep(.29,.8,noise(vec2(.05*bed,bed*4.16)));
      float layers = (1.-abs(n.y)) * (1.-smoothstep(.094,.502,aa));
      c *= 1.+layers*(.129*ripple-.202*cap-.047);
      c += layers*ripple*vec3(.051,.021,.014);
    }
#endif
    n = normalize(n + (.6 * q + .4 * b - .5) * vec3(.28, .08, -.31) * sat(1. - aa * 2.));
  } else if (k == 10 || k == 3) {
    vec2 st = vec2(W.x + W.z * .617, W.y - W.z * .53);
    float q = noise(st * (k == 10 ? 61. : 150.)) - .5;
    c *= 1. + .12 * q * sat(1. - aa * 25.);
    n = normalize(n + vec3(q * .19, 0., -.1 * q) * sat(1. - aa * 25.));
  } else if (k == 6) {
    float rain = fbm(W.xz * 1.2), dirt = noise(W.xz * 95.);
    c *= .73 + dirt * .28 + .17 * rain;
    r = clamp(r + .22 * (rain - .58) + .1 * (dirt - .5), .085, .6);
    float l = sin(W.x * 45. + time * 3.6 + W.z * 13.);
    n = normalize(n + vec3(.036 * (dirt - .5) + .009 * l, 0., (rain - .5) * .07));
#ifdef CITY
    float wet = smoothstep(.26, .71, fbm(uv * vec2(.547, .938)));
    vec2 id = floor(uv * 1.56), f = fract(uv * 1.56) - .5;
    float clock = time * 1.824 + hash(id) * 14.;
    float arm = fract(clock);
    vec2 offset = vec2(hash(id + floor(clock)), hash(id.yx * 5.3 + floor(clock) * .59));
    vec2 delta = f - .44 * (offset - .5);
    float radius = length(delta) + .001;
    float ripples = cos(radius * 103. - arm * 32.) * exp(-abs(radius - arm * .316) * 29.) *
                    (1. - smoothstep(.47, .96, arm));
    vec2 ripple = .031 * ripples * delta / radius * sat(1. - aa * 12.);
    float grit = (dirt - .5) * .025 * (1. - .84 * wet);
    n.xz *= .426;
    n = normalize(n + vec3(grit + ripple.x, 0., grit * .584 + ripple.y));
    r = clamp(r + .071 - .173 * wet, .087, .671);
#endif
  } else if (k == 8) {
    float wave = noise(uv * vec2(2.4, 13.) + time * vec2(.31, 1.32)),
          w = noise(uv * vec2(7.65, 34.) - time * 1.8);
    n = normalize(n + vec3(.09 * (w - .5), 0., (wave - .53) * .27 + (w - .53) * .12));
    c *= .9 + wave * .18;
  } else if (k == 9 && abs(n.y) < .65) {
    vec2 grid = wall * vec2(1.18, 1.24);
    vec2 ft = abs(fract(grid) - .5);
    float a = hash(floor(grid) + floor(W.z * .15));
    float b = (1. - smoothstep(.29, .35, ft.x)) * (1. - smoothstep(.24, .31, ft.y));
    if (a > .64 - .43 * night) {
      c = mix(c, mix(vec3(.36, .8, 1.), vec3(1., .63, .31), step(.58, a)), b * .97);
      e += b * (.43 + 1.07 * night) * a;
    } else
      c *= 1. - .25 * b;
#ifdef CITY
    float block = hash(floor(grid * .19));
    float office = hash(floor(vec2(grid.x / 4., grid.y * .46)));
    float activeLight = smoothstep(.46, .598, a) * smoothstep(.268, .555, block);
    vec3 tint = mix(vec3(.068, .429, .711), vec3(.155, .841, .983), office);
    if (office > .693) tint = mix(vec3(.929, .24, .416), vec3(.982, .683, .26), block);
    float g = b * (1. - smoothstep(.35, .962, aa));
    c = mix(colour.rgb * (1. - .316 * b), tint, g * activeLight);
    e = g * activeLight * (.344 + .433 * a);
#endif
#ifdef CIRCUIT
    // Integrate subpixel windows into groups of floors. The far skyline
    // keeps its silhouette as individual panes converge to a mean value.
    float farPanel = smoothstep(26., 111., length(eye - W));
    float block = hash(floor(grid * vec2(.25, .173)) + floor(W.z * .15));
    vec2 span = clamp(wallPx * .58, .022, .42);
    vec2 gap = vec2(.326, .262);
    vec2 mask = 1. - smoothstep(gap - span, gap + span, ft);
    float bank = smoothstep(.305, .94, block);
    float lights = smoothstep(.645 - .253 * night, .735 - .253 * night, a);
    float lit = mask.x * mask.y * lights;
    float merge = smoothstep(.166, .721, max(wallPx.x, wallPx.y));
    vec3 hue = mix(vec3(.181, .567, .827), vec3(1., .731, .362), smoothstep(.49, .521, block));
    float weight = mix(lit, (.097 + .112 * night) * (.227 + bank), merge);
    weight *= mix(1., .492, farPanel);
    c = mix(colour.rgb * (1. - .288 * farPanel), hue, weight * .798);
    e = weight * (.622 + .531 * night);
#endif
  } else if (k == 12) {
#ifdef IACON
    vec2 tex = W.xz * .38 + W.zy * .49;
    float f = fbm(tex) + .231 * noise(17. * tex);
    c *= .687 + .49 * f;
    r = .749;
#else
    vec2 g = abs(fract(uv * vec2(.5, .23) + .5) - .5);
    float seam = 1. - smoothstep(.002, .005 + aa * .4, min(g.x, g.y));
    float dust = fbm(uv * 2.7);
    c *= .88 + .2 * dust - .38 * seam;
    r += .09 * (dust - .5);
#endif
  }
#ifdef IACON
  if (k != 12) {
    // Window banks and navigation beacons have different ignition delays.
    vec2 lot = floor(W.xz * 1.163) + vec2(3., -2.) * floor(W.y * 1.24);
    float bank = noise(lot + 2.31), turn = .057 + bank * .63;
    float q = smoothstep(turn, turn + .281, night);
    e *= .498 + .652 * q;
    if (k == 0 && e < .075) {
      float wear = noise(wall * vec2(29., 74.));
      r += .094 * (wear - .5);
      c *= .927 + .102 * wear;
      m += .104;
    }
  }
#endif
#ifdef MIRROR
  if (W.y < .025) discard;
  vec3 C = lin(c) * (.18 + .17 * max(0., n.y) + e * 3.3);
#ifdef CITY
  C = lin(c) * (.139 + .133 * max(0., n.y) + e * 1.96 + (k == 14 ? .239 : .0));
  C += vec3(.015, .04, .072) * sat(n.y);
#endif
  C = mix(C, vec3(.043, .06, .12), smoothstep(8., 98., distance(eye, W)) * .85);
  albedo = vec4(C, 1.);
#else
  albedo = vec4(c, clamp(sqrt(max(0., e) * .125), 0., 1.));
  normals = vec4(oct(n), clamp(r, .045, .997), (float(k * 16) + floor(sat(m) * 15. + .5)) / 255.);
#endif
}
