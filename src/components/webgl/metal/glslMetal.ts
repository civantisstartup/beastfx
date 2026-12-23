import { COMMON } from "../eye/glslCommon";

/**
 * The metal title. uText holds the letters: r sharp, g blurred. The blur is the bevel: its slope gives the normal.
 * Faces are brushed, edges catch the light. Without light it is almost black.
 */
export const METAL_FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uText;
uniform vec2 uRes;
uniform vec3 uLight;   /* x, y from the top in pixels, strength */
uniform vec3 uBase, uSpec;
uniform float uBevel, uSharp, uTime;
in vec2 vUv; out vec4 o;
${COMMON}
/* a straight ramp: a chamfer cut by a machine, not a pillow */
float H(vec2 uv){ return clamp((texture(uText, uv).g - .5) / .40, 0., 1.); }
void main(){
  vec2 uv = vec2(vUv.x, 1. - vUv.y);
  float mask = smoothstep(.30, .70, texture(uText, uv).r);
  if (mask <= 0.){ o = vec4(0.); return; }
  vec2 e = 1.5 / uRes;
  float h = H(uv);
  vec2 g = vec2(H(uv + vec2(e.x, 0.)) - H(uv - vec2(e.x, 0.)), H(uv + vec2(0., e.y)) - H(uv - vec2(0., e.y)));
  vec2 slope = g * uBevel / 3. * 1.15;
  float bevel = 1. - h;
  /* brushed along the width of the letters */
  float br = vnoise(vec2(gl_FragCoord.x * .011, gl_FragCoord.y * .95));
  float fine = vnoise(vec2(gl_FragCoord.x * .06, gl_FragCoord.y * 1.9));
  vec3 n = normalize(vec3(-slope.x, slope.y + ((br - .5) * .16 + (fine - .5) * .07) * h, 1.));
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec3 l = vec3((uLight.xy - P) / uRes.y, .50); l.y = -l.y;
  float d = length(l); l /= d;
  float att = uLight.z / (1. + pow(d * .62, 3.));
  vec3 V = vec3(0., 0., 1.);
  float nh = max(dot(n, normalize(l + V)), 0.);
  float ndl = max(dot(n, l), 0.);
  float face = pow(nh, mix(10., 60., uSharp)) * (.50 + .50 * br) * h;
  float edge = (pow(nh, 60.) * 2.4 + ndl * ndl * .9) * smoothstep(.0, .25, bevel);
  /* a horizon reflected in the bevels: bright above, dark under */
  float env = smoothstep(-.35, .55, n.y) * smoothstep(.02, .5, bevel);
  vec3 col = uBase * (att * (face * 2.6 + ndl * (.30 + .9 * h)) + .012 + env * .030) + uSpec * (att * (edge + face * .5) + env * .022);
  col *= 1. + (fine - .5) * .25;
  float mx = max(col.r, max(col.g, col.b));
  col *= (1. + mx / 16.) / (1. + mx);
  col = pow(max(col, 0.), vec3(1. / 2.2));
  col += (h21(gl_FragCoord.xy) - .5) * (2. / 255.);
  o = vec4(col * mask, mask);
}`;
