import { COMMON } from "./glslCommon";
import { SHAPE } from "./glslShape";

/** The eye itself: every frame it only lights and combines the two baked textures. */
export const EYE_FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime;
uniform float uOpen, uPupil, uCandle, uDive, uChart, uLit, uPower, uUnit;
uniform vec2 uCenter, uGaze; uniform vec3 uLight;
uniform vec3 uC0, uC1, uC2, uC3;
uniform sampler2D uIris, uSkin;
out vec4 outColor;
${COMMON}
${SHAPE}
const vec3 NIGHT = vec3(5., 4., 3.) / 255.;
const vec3 TORCH = vec3(.90, .80, .64);

vec3 ramp(float v){
  vec3 c = mix(uC0, uC1, smoothstep(0., .34, v));
  c = mix(c, uC2, smoothstep(.30, .70, v));
  c = mix(c, uC3, smoothstep(.72, 1.15, v));
  return c * max(1., v);
}

vec3 skin(vec2 e, float dOut, vec3 L, vec2 ic, float openF){
  float eps = .012;
  float h0 = macroH(e);
  vec2 g = vec2(macroH(e + vec2(eps, 0.)) - h0, macroH(e + vec2(0., eps)) - h0) / eps;
  vec2 q = vec2(e.x, (e.y - .04) * 1.5);
  float rho = max(length(q), 1e-3);
  vec2 er = q / rho, et = vec2(-er.y, er.x);
  vec2 suv = vec2(atan(q.y, q.x) / TAU * 72., log(rho) * 72. / TAU) / 8.;
  vec4 s = texture(uSkin, suv);
  /* small beads at the rim, larger plates away from it */
  s = mix(s, texture(uSkin, suv * 2. + .37), smoothstep(.15, .06, dOut));
  vec2 sn = s.rg * 2. - 1.;
  /* the rim of the lid: a smooth wet lip, the scales start behind it */
  float lip = smoothstep(.026, .0, dOut);
  float relief = (1. - lip) * (.55 + .45 * smoothstep(.0, .5, dOut));
  vec3 n = normalize(vec3(-g * .9 + (sn.x * et + sn.y * er) * 1.25 * relief + er * lip * .5, 1.));
  float sh = mix(s.b, .8, lip);
  vec3 alb = mix(vec3(.030, .024, .017), vec3(.20, .155, .10), s.a * .65 + .15) * (.25 + .75 * sh);
  alb = mix(alb, vec3(.045, .032, .022), lip);
  vec3 pos = vec3(e, h0 * .5);
  vec3 V = vec3(0., 0., 1.);
  /* the torch */
  vec3 l1 = vec3(L.xy, .34) - pos; float d1 = length(l1); l1 /= d1;
  float a1 = L.z / (1. + d1 * d1 * d1 * 7.);
  float df1 = max(dot(n, l1), 0.);
  float sp1 = pow(max(dot(n, normalize(l1 + V)), 0.), 70.) * (.25 + .75 * sh);
  vec3 col = TORCH * a1 * (alb * df1 * 3.4 + sp1 * 1.1);
  /* the iris spilling onto the lids, low and grazing */
  vec3 l2 = vec3(ic, .09) - pos; float d2 = length(l2); l2 /= d2;
  float a2 = uPower * mix(.5, 1., openF) * exp(-dOut / mix(.07, .15, openF)) * (.35 + .65 * exp(-d2 * 1.3));
  float df2 = max(dot(n, l2), 0.);
  float sp2 = pow(max(dot(n, normalize(l2 + V)), 0.), 40.) * (.2 + .8 * sh);
  col += uC2 * a2 * (alb * df2 * 5.5 + sp2 * .55) + uC3 * a2 * lip * df2 * .10;
  return col;
}

vec3 eyeball(vec2 e, float yU, float yL, vec2 ic, vec3 L, float px, out float dP){
  vec2 d = e - ic; float r = length(d); float a = atan(d.y, d.x);
  float w = mix(.020, .34, pow(clamp(uPupil, 0., 1.), 1.25));
  float R = (PH * PH + w * w) / (2. * w);
  float dS = sdVesica(d, R, R - w);
  float dC = min(sdBox(d, vec2(.135, .27)), sdBox(d, vec2(.014, .47)));
  dP = mix(dS, dC, uCandle);
  float ex = mix(w, .135, uCandle);
  float rp = ex * PH / sqrt(pow(PH * cos(a), 2.) + pow(ex * sin(a), 2.));
  float rn = clamp((r - rp) / max(RI - rp, 1e-3), 0., 1.);
  vec4 t = texture(uIris, vec2(a / TAU + .5, rn * .96 + .02));
  float collar = exp(-max(dP, 0.) / .045);
  float v = .16 + .80 * t.r;
  v *= mix(1., .10, t.g * smoothstep(.05, .28, rn));
  v *= .78 + .5 * t.b;
  collar *= smoothstep(.015, .12, yU - yL);
  v = v * (.62 + 1.25 * collar) + collar * .30;
  v *= 1. - .93 * smoothstep(.62, 1., rn);
  vec2 toL = L.xy - ic; float lL = max(length(toL), 1e-3);
  float ca = .5 - .5 * dot(d / max(r, 1e-3), toL / lL);
  v *= .50 + 1.05 * pow(ca, 1.4) * smoothstep(0., .25, lL) + .5 * smoothstep(.25, 0., lL);
  /* fibre relief catching the torch sideways */
  v *= 1. + (t.a - .5) * .7 * L.z;
  v *= uPower;
  vec3 col = ramp(v);
  /* dark rim, then almost nothing: a reptile shows no white */
  float lim = smoothstep(RI - .035, RI + .012, r);
  vec3 scl = uC0 * (.35 + .5 * vnoise(e * 9.)) * .55;
  col = mix(col, scl, lim);
  /* the upper lid shades the ball */
  float shade = smoothstep(-.01, .20, yU - e.y) * (.45 + .55 * smoothstep(-.005, .07, e.y - yL));
  float gap = yU - yL;
  shade = max(shade, .8 * (1. - smoothstep(.0, .10, gap)));
  col *= shade;
  /* cornea: the market, the catchlight, the tear line */
  col += corneaChart(d, px) * uChart * (1. - lim) * shade * (1. - smoothstep(.0, .5, uDive));
  vec2 cl = ic + clamp(toL * .42, vec2(-.30), vec2(.30));
  float cd = length((e - cl) * vec2(1., 1.25));
  col += TORCH * L.z * (exp(-cd * cd / .0016) * 1.1 + exp(-cd * cd / .02) * .07);
  float tear = exp(-pow((e.y - yL - .016) / .0075, 2.)) * smoothstep(.03, .16, gap);
  col += (TORCH * (.10 + .55 * L.z * exp(-pow(e.x - L.x, 2.) / .12)) + uC3 * .10 * uPower) * tear;
  return col;
}

void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
  float asp = uRes.x / uRes.y;
  float zoom = exp(uDive * 3.3);
  float hold = 1. - smoothstep(0., .35, uDive);
  float tilt = .087 * (1. - smoothstep(.05, .6, uDive));
  mat2 rot = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt));
  vec2 ic = vec2(uGaze.x * .17, .03 + uGaze.y * .075) * hold;
  vec2 e = rot * (p - uCenter) / uUnit;
  e = ic + (e - ic) / zoom;
  vec3 L = vec3(rot * (uLight.xy - uCenter) / uUnit, uLight.z);
  L.xy = ic + (L.xy - ic) / zoom;
  float px = 1. / (uRes.y * uUnit * zoom);

  float yU, yL; lids(e.x, yU, yL);
  float ax = abs(e.x);
  float ins = ax < 1. ? min(yU - e.y, e.y - yL) : -length(vec2(ax - 1., e.y));
  float m = smoothstep(-px, px, ins);
  float openF = smoothstep(0., .22, uOpen);

  vec3 col = vec3(0.);
  float dP = 1.;
  if (m > 0.) col = eyeball(e, yU, yL, ic, L, px, dP) * m;
  if (m < 1.){
    vec3 sk = skin(e, max(-ins, 0.), L, ic, openF);
    /* a breath of bloom leaking out of the opening */
    sk += uC2 * uPower * mix(.5, 1., openF) * .050 * exp(-max(-ins, 0.) / mix(.035, .09, openF));
    col += sk * (1. - m);
  }
  /* the pupil: pure black, then a window on the inside */
  float pm = smoothstep(px, -px, dP) * m * smoothstep(.015, .10, yU - yL);
  float deep = smoothstep(.80, 1., uDive);
  vec3 world = insideWorld(p, 1. / uRes.y) * smoothstep(.32, .78, uDive);
  col = mix(col, world, max(pm, deep));

  /* embers in the air */
  float air = 1. - smoothstep(.2, .6, uDive);
  for (int i = 0; i < 9; i++){
    float fi = float(i);
    vec2 s = vec2(h11(fi + 1.3), h11(fi * 3.1 + 7.));
    vec2 ep = vec2((s.x - .5) * asp + .04 * sin(uTime * .3 + fi), fract(s.y + uTime * (.012 + .012 * s.x)) - .5);
    float dd = length(p - ep);
    float fl = .5 + .5 * sin(uTime * (1.3 + s.y) + fi * 2.);
    col += uC2 * air * fl * (.000010 / (dd * dd + .000016)) * (.4 + .6 * s.x);
  }

  /* tone map on the brightest channel so gold stays gold */
  col *= 1.25;
  float mx = max(col.r, max(col.g, col.b));
  col *= (1. + mx / 16.) / (1. + mx);
  col = pow(max(col, 0.), vec3(1. / 2.2));

  vec2 uv = gl_FragCoord.xy / uRes;
  float edge = smoothstep(0., .13, uv.x) * smoothstep(0., .13, 1. - uv.x) * smoothstep(0., .10, uv.y) * smoothstep(0., .10, 1. - uv.y);
  edge = mix(edge, 1., smoothstep(.3, .8, uDive));
  float grain = (h21(gl_FragCoord.xy + fract(uTime) * 311.) - .5) * (2.2 / 255.);
  outColor = vec4(NIGHT + (col + grain * smoothstep(0., .02, mx)) * edge, 1.);
}`;
