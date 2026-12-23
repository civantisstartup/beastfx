import { COMMON } from "./glslCommon";

/**
 * Iris, baked once in polar coordinates: x = angle, y = from pupil edge to rim.
 * R fibres, G tortoiseshell marbling, B slow tone drift, A fibre relief.
 */
export const BAKE_IRIS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
${COMMON}
void main(){
  float a = vUv.x, r = vUv.y;
  float wob = (pnoise(vec2(a * 22., r * 4.), 22.) - .5) * .014;
  float aa = a + wob;
  float f1 = pnoise(vec2(aa * 84., r * 1.6 + 3.), 84.);
  float f2 = pnoise(vec2(aa * 210., r * 3.2 + 9.), 210.);
  float f3 = pnoise(vec2(aa * 520., r * 6. + 5.), 520.);
  float fine = f1 * .42 + f2 * .34 + f3 * .24;
  float cord = pnoise(vec2(aa * 38., r * 1.1 + 1.), 38.);
  cord = pow(smoothstep(.42, .88, cord), 1.4);
  float fib = clamp(smoothstep(.28, .78, fine) * .72 + cord * .55, 0., 1.);
  vec2 c = vec2(cos(a * TAU), sin(a * TAU)) * (.4 + r);
  float m = fbm(c * 2.9 + fbm(c * 5.5 + 4.) * 1.1);
  float marb = smoothstep(.47, .63, m);
  float m2 = fbm(c * 8. + 31.);
  marb = max(marb, smoothstep(.58, .72, m2) * .8);
  marb *= .78 + .22 * smoothstep(.2, .7, fine);
  /* crypts: small radial pits near the collar */
  float cr = pnoise(vec2(aa * 60., r * 9. + 2.), 60.);
  marb = max(marb, smoothstep(.74, .86, cr) * smoothstep(.55, .1, r) * .9);
  float tone = fbm(c * 2.1 + 70.);
  o = vec4(fib, marb, tone, f2 * .6 + f3 * .4);
}`;

/**
 * Reptile scales, tileable every 8 cells. RG normal, B height, A one random value per scale.
 */
export const BAKE_SKIN = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
${COMMON}
const float N = 8.;
vec2 scaleAt(vec2 p){
  vec2 i = floor(p), f = fract(p);
  float d1 = 9., d2 = 9., id = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){
    vec2 g = vec2(x, y);
    vec2 cell = mod(i + g, N);
    vec2 r = g + .5 + vec2(.5 * mod(cell.y, 2.), 0.) + (h22(cell + 3.7) - .5) * .42 - f;
    float d = length(r * vec2(1., 1.08));
    if (d < d1){ d2 = d1; d1 = d; id = h21(cell + 11.3); } else if (d < d2){ d2 = d; }
  }
  float edge = d2 - d1;
  float h = smoothstep(.0, .26, edge);
  h *= .72 + .28 * (1. - smoothstep(0., .62, d1));
  h += (vnoise(p * 9.) - .5) * .05 * h;
  return vec2(h, id);
}
void main(){
  vec2 p = vUv * N;
  float e = N / 512.;
  vec2 c = scaleAt(p);
  float hx = scaleAt(p + vec2(e, 0.)).x - scaleAt(p - vec2(e, 0.)).x;
  float hy = scaleAt(p + vec2(0., e)).x - scaleAt(p - vec2(0., e)).x;
  vec3 n = normalize(vec3(-hx / (2. * e) * .16, -hy / (2. * e) * .16, 1.));
  o = vec4(n.xy * .5 + .5, c.x, c.y);
}`;

/** The same four channels, taken from the photographed iris (already unwrapped: x = angle, y = pupil edge to rim). */
export const BAKE_IRIS_PHOTO = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uSrc;
in vec2 vUv; out vec4 o;
${COMMON}
void main(){
  float a = vUv.x, r = vUv.y;
  float f = texture(uSrc, vUv).r;
  float mid = textureLod(uSrc, vUv, 3.).r;
  float low = textureLod(uSrc, vUv, 5.).r;
  vec2 c = vec2(cos(a * TAU), sin(a * TAU)) * (.4 + r);
  float m = fbm(c * 2.9 + fbm(c * 5.5 + 4.) * 1.1);
  /* tortoiseshell: the photo's own dark patches, plus a larger uneven marbling */
  float marb = max(smoothstep(.55, .68, m) * .8, smoothstep(.40, .24, low));
  marb *= .70 + .30 * smoothstep(.75, .25, f);
  o = vec4(f, marb, fbm(c * 2.1 + 70.), clamp((f - mid) * 1.5 + .5, 0., 1.));
}`;

/** Photographed scales: RG normal, B height, A the fine surface. The source mirrors, so it tiles. */
export const BAKE_SKIN_PHOTO = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uSrc;
in vec2 vUv; out vec4 o;
/* fine: the walls of the grooves. dome: every scale is rounded, not a plateau */
vec2 grad(float lod, float e){
  return vec2(textureLod(uSrc, vUv + vec2(e, 0.), lod).r - textureLod(uSrc, vUv - vec2(e, 0.), lod).r,
              textureLod(uSrc, vUv + vec2(0., e), lod).r - textureLod(uSrc, vUv - vec2(0., e), lod).r) / (2. * e);
}
void main(){
  vec2 g = grad(2., 2. / 1024.) * .016 + grad(4.6, 12. / 1024.) * .17;
  vec3 n = normalize(vec3(-g, 1.));
  o = vec4(n.xy * .5 + .5, textureLod(uSrc, vUv, 2.5).r, texture(uSrc, vUv).r);
}`;
