/** Geometry of the eye: lids, the relief of the skin, the candles reflected and the world inside. */
export const SHAPE = /* glsl */ `
const float RI = .8;      /* iris radius, the eye runs from -1 to 1 */
const float PH = .46;     /* half height of the slit */

void lids(float x, out float yU, out float yL){
  float k = max(1. - x * x, 0.);
  float closed = -.10 * pow(k, 1.1);
  float o = uOpen;
  yU = closed * (1. - o) + o * (.56 * pow(k, .78) * (1. - .16 * x)) + uGaze.y * .045 * k * o;
  yL = closed * (1. - o) - o * (.35 * pow(k, 1.15) * (1. + .10 * x)) + uGaze.y * .02 * k * o;
}

/* large relief: the ball under the lids, the fold above, the bag below, the brow */
float macroH(vec2 e){
  float ax = abs(e.x);
  float k = max(1. - e.x * e.x * .62, 0.);
  float rho = length(vec2(e.x * .78, (e.y - .05) * 1.2));
  float h = .30 * sqrt(max(1. - rho * rho / 1.8, 0.));
  float side = smoothstep(1.6, .7, ax);
  float fy = .72 * pow(k, .8) * (1. - .12 * e.x);
  h += .16 * exp(-pow((e.y - fy) / .10, 2.)) * side;
  h -= .11 * exp(-pow((e.y - fy + .135) / .045, 2.)) * side;
  float by = -.50 * pow(k, 1.1);
  h += .07 * exp(-pow((e.y - by) / .10, 2.)) * side;
  h -= .055 * exp(-pow((e.y - by - .10) / .045, 2.)) * side;
  h += .05 * exp(-pow((e.y - fy - .42) / .16, 2.));
  return h;
}

float price(float i, float seed){
  return (vnoise(vec2(i * .37 + seed, seed)) - .5) * .5 + (vnoise(vec2(i * .09 + seed, 3.1)) - .5) * .55;
}

/* one row of candlesticks: rgb light, drawn in the space of p, "cols" candles per unit */
vec3 candleRow(vec2 p, float cols, float drift, float seed, float px, float lit){
  float x = p.x * cols + drift;
  float ci = floor(x);
  vec3 acc = vec3(0.);
  for (int j = -2; j <= 2; j++){
    float i = ci + float(j);
    float fx = (x - i - .5) / cols;
    float o = price(i - 1., seed), c = price(i, seed);
    float top = max(o, c), bot = min(o, c);
    float hi = top + .02 + .09 * h11(i + seed), lo = bot - .02 - .09 * h11(i * 1.7 + seed);
    float mid = (top + bot) * .5, half_ = max((top - bot) * .5, .008);
    float dB = sdBox(vec2(fx, p.y - mid), vec2(.30 / cols, half_));
    float dW = sdBox(vec2(fx, p.y - (hi + lo) * .5), vec2(.022 / cols, (hi - lo) * .5));
    float d = min(dB, dW);
    float fill = smoothstep(px, -px, d);
    float line = smoothstep(px * 2.2, 0., abs(d));
    float rise = step(o, c);
    float glow = exp(-max(d, 0.) * cols * 6.5);
    vec3 hot = uC2 * (fill * 1.15 + glow * .34) + uC3 * fill * smoothstep(.0, -.02, dB) * .5;
    vec3 cold = vec3(.25, .14, .05) * line * .55 + vec3(.045, .022, .006) * fill;
    acc += mix(cold, mix(cold * .55, hot, clamp(lit, 0., 1.)) * max(lit, 1.), rise);
  }
  return acc;
}

/* the dark behind the pupil: two depths of candles, quiet behind the text */
vec3 insideWorld(vec2 p, float px){
  float t = uTime;
  vec3 far = candleRow(vec2(p.x, p.y * 1.5 + .28), 13., t * .04 + 40., 7.3, px * 4., uLit) * .13;
  vec3 near = candleRow(vec2(p.x, p.y * .82 - .02), 5.2, t * .085, 2.1, px, uLit);
  float hush = 1. - .86 * exp(-(p.x * p.x / .9 + p.y * p.y / .03));
  return (far + near) * hush;
}

/* the market on the cornea: w is the place inside the reflected window, -1 to 1 */
vec3 corneaChart(vec2 w, float px){
  float m = smoothstep(1., .80, abs(w.x)) * smoothstep(1., .72, abs(w.y));
  if (m <= 0.) return vec3(0.);
  vec3 c = candleRow(vec2(w.x * .5, w.y * .40), 13., uTime * .22 + 3., 5.7, px, 1.);
  float lum = max(c.r, max(c.g, c.b));
  return (vec3(.96, .92, .84) * lum * 1.6 + vec3(.016, .015, .014)) * m;
}
`;
