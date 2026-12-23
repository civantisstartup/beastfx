import { BALL } from "./glslBall";
import { COMMON } from "./glslCommon";
import { SHAPE } from "./glslShape";
import { SKIN } from "./glslSkin";

/** The eye in linear light. Every frame it only lights and combines the two baked textures; glslPost finishes it. */
export const EYE_FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime;
uniform float uOpen, uPupil, uCandle, uDive, uChart, uLit, uPower, uUnit, uMirror, uEnc, uStretch;
uniform vec2 uCenter, uGaze; uniform vec3 uLight;
uniform vec3 uC0, uC1, uC2, uC3;
uniform sampler2D uIris, uSkin;
out vec4 outColor;
const vec3 TORCH = vec3(.92, .80, .62);
${COMMON}
${SHAPE}
${SKIN}
${BALL}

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
  float dP = 1., shade = 1.;
  if (m > 0.) col = eyeball(e, yU, yL, ic, L, px, dP, shade) * m;
  if (m < 1.){
    vec3 sk = skin(e, max(-ins, 0.), L, ic, openF, px);
    /* a breath of light leaking out of the opening */
    sk += uC2 * uPower * mix(.5, 1., openF) * .035 * exp(-max(-ins, 0.) / mix(.03, .08, openF));
    col += sk * (1. - m);
  }
  /* the pupil: pure black, then a window on the inside */
  float pm = smoothstep(px, -px, dP) * m * smoothstep(.015, .10, yU - yL);
  float deep = smoothstep(.80, 1., uDive);
  vec3 world = insideWorld(p, 1. / uRes.y) * smoothstep(.32, .78, uDive);
  col = mix(col, world, max(pm, deep));
  if (m > 0.) col += cornea(e, ic, L, yU, yL, px, shade) * m * (1. - smoothstep(.0, .2, uDive));

  /* embers in the air */
  float air = 1. - smoothstep(.2, .6, uDive);
  for (int i = 0; i < 9; i++){
    float fi = float(i);
    vec2 s = vec2(h11(fi + 1.3), h11(fi * 3.1 + 7.));
    vec2 ep = vec2((s.x - .5) * asp + .04 * sin(uTime * .3 + fi), fract(s.y + uTime * (.012 + .012 * s.x)) - .5);
    /* thrown by the scroll, they stretch along it */
    float dd = length((p - ep) * vec2(1., 1. / (1. + 7. * uStretch)));
    float fl = .5 + .5 * sin(uTime * (1.3 + s.y) + fi * 2.);
    col += uC2 * air * fl * (.000010 / (dd * dd + .000016)) * (.4 + .6 * s.x);
  }
  col = max(col, 0.);
  /* without a float target, store the light compressed */
  outColor = vec4(uEnc > .5 ? sqrt(min(col, 4.) * .25) : col, 1.);
}`;
