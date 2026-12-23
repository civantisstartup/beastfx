/** The ball: iris, pupil, the shadow of the lids, then everything the wet cornea reflects. */
export const BALL = /* glsl */ `
vec3 ramp(float v){
  vec3 c = mix(uC0, uC1, smoothstep(0., .34, v));
  c = mix(c, uC2, smoothstep(.30, .70, v));
  c = mix(c, uC3, smoothstep(.72, 1.15, v));
  return c * max(1., v);
}

vec3 eyeball(vec2 e, float yU, float yL, vec2 ic, vec3 L, float px, out float dP, out float shade){
  vec2 d = e - ic; float r = length(d); float a = atan(d.y, d.x);
  vec2 er = d / max(r, 1e-3), et = vec2(-er.y, er.x);
  float w = mix(.020, .34, pow(clamp(uPupil, 0., 1.), 1.25));
  float R = (PH * PH + w * w) / (2. * w);
  float dS = sdVesica(d, R, R - w);
  float dC = min(sdBox(d, vec2(.135, .27)), sdBox(d, vec2(.014, .47)));
  float au = a / TAU + .5;
  /* a living edge: the margin of the pupil is never a ruled line */
  dS += (texture(uIris, vec2(au * 3., .03)).a - .5) * .012 * smoothstep(.0, .08, w);
  dP = mix(dS, dC, uCandle);
  float ex = mix(w, .135, uCandle);
  float rp = ex * PH / sqrt(pow(PH * cos(a), 2.) + pow(ex * sin(a), 2.));
  float rim = RI * (1. + .010 * sin(a * 3. + 1.) + .006 * sin(a * 7.));
  float rn = clamp((r - rp) / max(rim - rp, 1e-3), 0., 1.);
  vec2 uv = vec2(au, rn * .895 + .085);
  float lod = max(log2(2048. / (TAU * max(r, .02)) * px) - .6, 0.);
  vec4 t = textureLod(uIris, uv, lod);
  vec2 st = vec2(2.5 / 2048., 2.5 / 512.) * exp2(lod);
  float ga = textureLod(uIris, uv + vec2(st.x, 0.), lod).a - t.a;
  float gr = textureLod(uIris, uv + vec2(0., st.y), lod).a - t.a;
  /* the iris is a shallow bowl of raised fibres under the cornea */
  vec3 nI = normalize(vec3(-(ga * et * 9. + gr * er * 5.) - er * .34, 1.));
  vec3 lI = normalize(vec3(L.xy - e, .36));
  float dif = max(dot(nI, lI), 0.);
  vec2 toL = L.xy - ic; float lL = max(length(toL), 1e-3);
  vec2 cc = ic - toL / lL * RI * .52 * smoothstep(0., .5, lL);
  float caus = exp(-dot(e - cc, e - cc) / .075) * smoothstep(.0, .3, lL);
  float v = .07 + 1.02 * pow(t.r, 1.3);
  v *= mix(1., .10, t.g * smoothstep(.05, .22, rn));
  v *= .78 + .5 * t.b;
  float gap = yU - yL;
  float collar = exp(-max(dP, 0.) / .05) * smoothstep(.015, .12, gap);
  v = v * (.50 + 1.55 * collar) + collar * .26;
  v *= .35 + .65 * smoothstep(.0, .014, dP);
  v *= 1. - .95 * smoothstep(.66, 1., rn);
  v *= .40 + L.z * (dif * .95 + caus * .95) + (1. - L.z) * .45;
  v *= uPower;
  vec3 col = ramp(v);
  /* dark rim, then almost nothing: a reptile shows no white */
  float lim = smoothstep(rim - .030, rim + .008, r);
  vec3 scl = uC0 * (.22 + .5 * vnoise(e * 11.) * vnoise(e * 31. + 4.)) * .6;
  col = mix(col, scl, lim);
  /* the lids shade the ball, the corners sink */
  float sU = smoothstep(-.008, .26, yU - e.y);
  shade = pow(sU, 1.25) * (.40 + .60 * smoothstep(-.005, .09, e.y - yL));
  shade *= 1. - .78 * smoothstep(.48, 1., abs(e.x));
  shade = max(shade, .8 * (1. - smoothstep(.0, .10, gap)));
  return col * shade;
}

/* everything the cornea adds on top: catchlight, the market, the sheen, the tear lines */
vec3 cornea(vec2 e, vec2 ic, vec3 L, float yU, float yL, float px, float shade){
  vec2 d = e - ic; float r = length(d);
  vec3 nD = vec3(d / 1.15, sqrt(max(1. - r * r / 1.3225, .04)));
  vec3 nB = vec3(e / 1.5, sqrt(max(1. - dot(e, e) / 2.25, .04)));
  vec3 n = normalize(mix(nD, nB, smoothstep(RI * .88, RI * 1.16, r)));
  vec3 Rf = vec3(2. * n.z * n.xy, 2. * n.z * n.z - 1.);
  float F = .04 + .96 * pow(1. - n.z, 5.);
  float gap = yU - yL;
  float open = smoothstep(.03, .16, gap);
  /* the torch: a hard core, a soft halo */
  vec3 lT = normalize(vec3(L.xy - e, .72));
  float rl = max(dot(Rf, lT), 0.);
  vec3 col = TORCH * L.z * (pow(rl, 1000.) * 15. + pow(rl, 130.) * .40);
  /* the market, as a lit window reflected by the dome */
  vec2 wc = vec2(-.40, .31) + .02 * vec2(sin(uTime * .21), cos(uTime * .17));
  vec2 w = (Rf.xy - wc) / vec2(.30, .17);
  w.x += .16 * w.y;
  col += corneaChart(w, px * 3.) * uChart * (.75 + 2.5 * F) * (1. - smoothstep(.0, .5, uDive));
  /* sheen at grazing angles */
  col += (uC2 * .020 * uPower + vec3(.012, .011, .010) * L.z) * max(F - .05, 0.) * 5.;
  col *= (.30 + .70 * shade) * open;
  /* tear line along the lower lid, a thinner one under the upper lid */
  float glint = .30 + .70 * vnoise(vec2(e.x * 46., 2.));
  float near = exp(-pow(e.x - L.x, 2.) / .10);
  float tl = exp(-pow((e.y - yL - .009) / .0042, 2.));
  col += (TORCH * (.004 + 1.3 * L.z * near) * glint * glint + uC3 * .025 * uPower) * tl * open;
  return col;
}
`;
