/** The skin around the eye: photographed scales, lit in real time. */
export const SKIN = /* glsl */ `
const float SK_N = 10.;   /* tiles around the eye: even, because the texture mirrors */

/* rg: signed normal, b: height, a: fine surface */
vec4 tapSkin(vec2 uv, float lod){
  vec4 s = textureLod(uSkin, uv, max(lod, 0.));
  vec2 par = mod(floor(uv), 2.) * uMirror;
  s.rg = (s.rg * 2. - 1.) * (1. - 2. * par);
  return s;
}

vec3 skin(vec2 e, float dOut, vec3 L, vec2 ic, float openF, float px){
  float eps = .01;
  float h0 = macroH(e);
  vec2 g = vec2(macroH(e + vec2(eps, 0.)) - h0, macroH(e + vec2(0., eps)) - h0) / eps;
  vec2 q = vec2(e.x, (e.y - .04) * 1.45);
  float rho = max(length(q), 1e-3);
  vec2 er = q / rho, et = vec2(-er.y, er.x);
  vec2 suv = vec2(atan(q.y, q.x) / TAU * SK_N, log(rho) * SK_N / TAU);
  /* nothing in nature is a grid: the rows wander */
  suv += (vec2(vnoise(suv * .9 + 5.), vnoise(suv * .9 + 31.)) - .5) * .30;
  float lod = log2(1024. * SK_N / (TAU * rho) * px);
  /* small beads on the lid itself, larger plates behind the crease */
  float tier = smoothstep(.092, .076, dOut);
  vec4 s = tapSkin(suv, lod);
  if (tier > 0.) s = mix(s, tapSkin(suv * 2. + vec2(.37, .11), lod + 1.), tier);
  vec2 sn = s.r * et + s.g * er;
  float mid = smoothstep(.80, .46, rho);
  if (mid > 0.){
    vec2 fuv = q * 2.6 + vec2(.21, .37) + (vec2(vnoise(q * 3. + 11.), vnoise(q * 3. + 47.)) - .5) * .22;
    float fl = log2(1024. * 2.6 * px);
    vec4 fs = tapSkin(fuv, fl);
    if (tier > 0.) fs = mix(fs, tapSkin(fuv * 2. + vec2(.37, .11), fl + 1.), tier);
    float w = smoothstep(-.10, .10, (fs.b - s.b) * .5 + mid * 2. - 1.);
    s = mix(s, fs, w); sn = mix(sn, fs.rg * vec2(1., 1.2), w);
  }
  float cz = (dOut - .084) / .013;
  float crease = exp(-cz * cz);
  /* the rim of the lid: a smooth wet lip that rolls down onto the ball */
  float lip = smoothstep(.015, .003, dOut);
  float roll = smoothstep(.013, .0, dOut);
  vec2 nx = sn * 1.15 * (1. - lip);
  nx += er * (-2.2 * cz * crease) * .55;
  nx -= er * roll * .85;
  vec3 n = normalize(vec3(-g * 1.15 + nx, 1.));
  /* colour: dark horn, worn lighter on top of each scale, black in the grooves */
  float cav = smoothstep(.10, .42, s.b);
  float mott = vnoise(suv * 2.3 + 3.) * .6 + vnoise(e * 1.9 + 9.) * .4;
  vec3 alb = mix(vec3(.022, .017, .012), vec3(.105, .076, .046), .10 + .90 * mott * mott);
  alb *= (.22 + .78 * s.a) * mix(.07, 1., cav);
  alb = mix(alb, vec3(.030, .021, .015), lip);
  alb *= 1. - .8 * crease;
  float gloss = cav * (.55 + .45 * s.a) * (1. - lip);
  vec3 pos = vec3(e, h0 * .5);
  vec3 V = vec3(0., 0., 1.);
  /* the torch: tight, so the rest stays black; the folds shadow each other */
  vec3 l1 = vec3(L.xy, .62) - pos; float d1 = length(l1); l1 /= d1;
  float a1 = L.z / (1. + pow(d1 * 1.25, 3.6));
  float sh1 = clamp(1. - (macroH(e + l1.xy * .11) - h0 - l1.z * .030) * 13., 0., 1.);
  float nh1 = max(dot(n, normalize(l1 + V)), 0.);
  float sp1 = (pow(nh1, 120.) * 1.5 + pow(nh1, 22.) * .22) * gloss + pow(nh1, 300.) * 3. * lip;
  vec3 col = TORCH * a1 * sh1 * (alb * max(dot(n, l1), 0.) * 3.6 + sp1);
  /* the iris spilling onto the lids, low and grazing */
  vec3 l2 = vec3(ic, .07) - pos; float d2 = length(l2); l2 /= d2;
  float a2 = uPower * mix(.5, 1., openF) * exp(-dOut / mix(.06, .15, openF)) * (.3 + .7 * exp(-d2 * 1.5));
  float nh2 = max(dot(n, normalize(l2 + V)), 0.);
  float sp2 = (pow(nh2, 80.) * 1.0 + pow(nh2, 14.) * .14) * gloss + pow(nh2, 200.) * 1.5 * lip;
  col += uC2 * a2 * (alb * max(dot(n, l2), 0.) * 7. + sp2);
  return col;
}
`;
