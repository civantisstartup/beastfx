import { COMMON } from "./glslCommon";

/** The finish: shallow focus, bloom, a trace of lens colour, tone map, grain, and the melt into the night. */
export const POST_FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform vec2 uRes, uCenter; uniform float uTime, uDive, uUnit, uEnc;
out vec4 outColor;
${COMMON}
const vec3 NIGHT = vec3(5., 4., 3.) / 255.;
vec3 tap(vec2 uv, float lod){ vec3 c = textureLod(uScene, uv, lod).rgb; return uEnc > .5 ? c * c * 4. : c; }
vec3 soft(vec2 uv, float lod){
  vec2 o = (exp2(lod) - 1.) * .8 / uRes;
  return (tap(uv + o, lod) + tap(uv - o, lod) + tap(uv + vec2(o.x, -o.y), lod) + tap(uv + vec2(-o.x, o.y), lod)) * .25;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
  vec2 e = (p - uCenter) / uUnit;
  float outside = 1. - smoothstep(.0, .4, uDive);
  /* the eye is sharp, the skin falls out of focus */
  float coc = smoothstep(.80, 2.3, length(e * vec2(.70, 1.2))) * 2.1 * outside;
  vec3 col = soft(uv, coc);
  vec2 ca = (uv - .5) * dot(uv - .5, uv - .5) * .0035 * outside;
  col.r = tap(uv + ca, coc).r;
  col.b = tap(uv - ca, coc).b;
  vec3 bloom = soft(uv, 2.6) * .42 + soft(uv, 4.3) * .34 + soft(uv, 6.) * .24;
  /* only what burns blooms: the pupil stays black */
  col += max(bloom - .22, 0.) * .30 + bloom * .012;
  /* tone map on the brightest channel so gold stays gold */
  col *= 1.25;
  float mx = max(col.r, max(col.g, col.b));
  col *= (1. + mx / 16.) / (1. + mx);
  col = pow(max(col, 0.), vec3(1. / 2.2));
  float edge = smoothstep(0., .13, uv.x) * smoothstep(0., .13, 1. - uv.x) * smoothstep(0., .10, uv.y) * smoothstep(0., .10, 1. - uv.y);
  edge = mix(edge, 1., smoothstep(.3, .8, uDive));
  float grain = (h21(gl_FragCoord.xy + fract(uTime) * 311.) - .5) * (2.4 / 255.);
  float a = textureLod(uScene, uv, 0.).a;
  outColor = vec4(NIGHT * a + (col + grain * smoothstep(0., .02, mx)) * edge, a);
}`;
