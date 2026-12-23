import { COMMON } from "../eye/glslCommon";

import { FALL_BACK, FALL_FLASH, FALL_GROW, FALL_LAND, FALL_SECONDS } from "./wallModel";

const f = (v: number) => v.toFixed(5);

/** The wall of scales: upright lenses in staggered rows, each one overlapping the row below. Lit by the torch only. */
export const WALL_FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes, uGrid;
uniform vec4 uBox;    /* left, top, width and height of one cell, in pixels, y from the top */
uniform vec3 uLight;  /* x, y from the top, strength */
uniform vec3 uEye;    /* column, row, how open */
uniform float uTime;
uniform float uFall;  /* seconds since the scales began to fall into place */
uniform vec3 uC0, uC1, uC2, uC3;
uniform sampler2D uData;
out vec4 outColor;
${COMMON}
const float B = 1.14;
const vec3 TORCH = vec3(.92, .80, .62);
const vec3 NIGHT = vec3(5., 4., 3.) / 255.;

/* seconds since this scale landed: columns land from left to right (wallModel.ts, landAt) */
float landed(vec2 id){
  float x = clamp((id.x + .5 * mod(id.y, 2.)) / (uGrid.x - .5), 0., 1.);
  return uFall - ${f(FALL_SECONDS)} * pow(x, .72);
}
/* from nothing, a little too large, then its size (wallModel.ts, fallSize) */
float sizeAt(float t){
  float u = clamp(t / ${f(FALL_GROW)} + ${f(FALL_LAND)}, 0., 1.) - 1.;
  return 1. + ${f(FALL_BACK + 1)} * u * u * u + ${f(FALL_BACK)} * u * u;
}

bool scaleAt(vec2 g, float r, out vec2 q, out vec2 id, out float ins){
  float xs = g.x - .5 * mod(r, 2.);
  float c = floor(xs);
  id = vec2(c, r);
  float s = sizeAt(landed(id));
  q = vec2((xs - c - .5) * 2., (g.y - r - .5) / B);
  if (s < .004){ ins = -1.; return false; }
  q /= vec2(min(s, 1.), s);
  float w = 1. - q.y * q.y;
  ins = w - abs(q.x);
  return ins > 0. && c >= 0. && c < uGrid.x && r >= 0. && r < uGrid.y;
}

void main(){
  vec2 f = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 g = (f - uBox.xy) / uBox.zw;
  float r0 = floor(g.y);
  vec2 q = vec2(0.), id = vec2(0.); float ins = 0.; bool hit = false;
  for (int k = -1; k <= 1; k++){
    vec2 q2, id2; float i2;
    if (scaleAt(g, r0 + float(k), q2, id2, i2)){ q = q2; id = id2; ins = i2; hit = true; break; }
  }
  vec3 col = vec3(0.);
  if (hit){
    /* the row above lies on top of this one and shades it */
    vec2 qa, ida; float insA;
    scaleAt(g, id.y - 1., qa, ida, insA);
    float shade = id.y < .5 ? 1. : 1. - .82 * smoothstep(-.34, 0., insA);
    vec4 d = texture(uData, (id + .5) / uGrid);
    float alive = d.r, glow = d.g, open = d.b, rnd = d.a;
    /* it catches the light as it lands */
    float since = landed(id);
    glow = max(glow, step(0., since) * max(0., 1. - since / ${f(FALL_FLASH)}) * .8);
    float w = max(1. - q.y * q.y, 1e-3);
    float u = q.x / w;
    float dome = sqrt(max(1. - u * u, 0.));
    float k = u / .17;
    float grainN = vnoise(vec2(q.x * 9. + rnd * 40., q.y * 2.6 + rnd * 9.)) - .5;
    /* a rounded scale with a keel down the middle, its free tip raised */
    vec3 n = normalize(vec3(u * 1.05 + .34 * k * exp(-k * k) + grainN * .34, .22 - q.y * .62, 1.));
    float groove = smoothstep(0., .22, ins);
    float mott = vnoise(id * .41 + 3.) * .5 + rnd * .5;
    vec3 alb = mix(vec3(.020, .015, .011), vec3(.115, .080, .046), mott * mott);
    alb *= groove * (.55 + .45 * vnoise(vec2(u * 13., q.y * 3.) + rnd * 20.)) * mix(.07, 1., alive);
    float gloss = alive * (.45 + .55 * rnd) * groove;
    vec3 V = vec3(0., 0., 1.);
    vec3 l = vec3((uLight.xy - f) / uRes.y, .21); l.y = -l.y;
    float dl = length(l); l /= dl;
    float att = uLight.z / (1. + pow(dl * 2.5, 3.2));
    float nh = max(dot(n, normalize(l + V)), 0.);
    col = TORCH * att * shade * (alb * max(dot(n, l), 0.) * 3.6 + (pow(nh, 80.) * 1.1 + pow(nh, 14.) * .13) * gloss);
    col += TORCH * alb * .035 * shade;
    /* the line of light that reads the list */
    col += glow * shade * (uC2 * (alb * 6.5 * (.35 + .65 * dome) + .30 * smoothstep(.20, .02, ins) * alive) + uC1 * .05 * dome);
    /* one scale opens like an eye */
    float eyeM = 0.;
    if (open > .003){
      float ap = open * w * .90 - abs(q.x);
      eyeM = smoothstep(0., .07, ap) * smoothstep(.97, .84, abs(q.y));
      float rr = length(vec2(q.x * 1.05, q.y * .86));
      float fib = .58 + .42 * vnoise(vec2(atan(q.y, q.x) * 9., rr * 3. + rnd * 9.));
      vec3 iris = mix(uC3, uC2, smoothstep(.05, .30, rr));
      iris = mix(iris, uC1, smoothstep(.30, .74, rr));
      iris = mix(iris, uC0, smoothstep(.72, 1., rr));
      iris *= fib * 2.1 * (.45 + .55 * smoothstep(0., .28, ap));
      float pw = (.085 + .05 * open) * (1. - pow(q.y / .80, 2.));
      iris *= 1. - smoothstep(.03, -.03, abs(q.x) - pw) * step(abs(q.y), .80);
      /* a wet glint */
      iris += vec3(1., .95, .85) * .9 * exp(-dot(q - vec2(-.16, -.30), q - vec2(-.16, -.30)) / .004);
      col = mix(col, iris, eyeM);
    }
    /* and its light spills on its neighbours */
    if (uEye.z > .003){
      vec2 ec = vec2(uEye.x + .5 + .5 * mod(uEye.y, 2.), uEye.y + .5);
      vec2 dv = (ec - g) * uBox.zw / uRes.y;
      vec3 l2 = vec3(dv.x, -dv.y, .03); float d2 = length(l2); l2 /= d2;
      float a2 = uEye.z / (1. + pow(d2 * 8.5, 2.3));
      float nh2 = max(dot(n, normalize(l2 + V)), 0.);
      col += uC2 * a2 * shade * (alb * max(dot(n, l2), 0.) * 10. + pow(nh2, 40.) * .7 * gloss) * (1. - eyeM);
    }
  }
  col = max(col, 0.);
  float mx = max(col.r, max(col.g, col.b));
  col *= (1. + mx / 16.) / (1. + mx);
  col = pow(col, vec3(1. / 2.2));
  vec2 uv = gl_FragCoord.xy / uRes;
  float edge = smoothstep(0., .035, uv.x) * smoothstep(0., .035, 1. - uv.x) * smoothstep(0., .05, uv.y) * smoothstep(0., .05, 1. - uv.y);
  float grain = (h21(gl_FragCoord.xy + fract(uTime) * 311.) - .5) * (2.4 / 255.);
  outColor = vec4(NIGHT + (col + grain * smoothstep(0., .02, mx)) * edge, 1.);
}`;
