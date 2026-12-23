// goldRenderer.ts: the robots' names as solid letters cast in gold. Raw WebGL2, no dependency.
// Finished like jewellery: mirror-polished chamfers and side walls, and a front face that is brushed (yellow gold),
// hammered (rose gold) or frosted (white gold).
// Gold has no colour of its own in the dark: it only shows the studio around it, and the studio answers the pointer.

export type Alloy = "yellow" | "rose" | "white";
export type GoldPointer = { x: number; y: number; at: number };          // client pixels, performance.now() of the last move
export type GoldOptions = { alloy: Alloy; still?: boolean; intro?: boolean; pointer?: GoldPointer; tilt?: () => { x: number; y: number } | null };

const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.-1., 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uShape; uniform vec2 uRes, uHalf, uTilt, uPan; uniform vec3 uLamp, uF0, uRim, uWarm; uniform float uTime, uKey, uFinish;
out vec4 o;
const float HZ = .19, CH = .085, FAR = 13.;                                // half thickness, chamfer, camera, all in cap heights
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y); }

float shape(vec2 p){                                                       // distance to the outline, smooth (B-spline)
  vec2 q=clamp(p,-uHalf,uHalf), s=vec2(textureSize(uShape,0)), t=(q/(2.*uHalf)+.5)*s-.5, i=floor(t), f=t-i;
  vec2 a=(1.-f)*(1.-f)*(1.-f)/6., b=(4.-6.*f*f+3.*f*f*f)/6., d=f*f*f/6., c=1.-a-b-d, g0=a+b, g1=c+d;
  vec2 h0=(i-.5+b/g0)/s, h1=(i+1.5+d/g1)/s;
  return mix(mix(texture(uShape,h1).r, texture(uShape,vec2(h0.x,h1.y)).r, g0.x), mix(texture(uShape,vec2(h1.x,h0.y)).r, texture(uShape,h0).r, g0.x), g0.y) + length(p-q);
}
float solid(vec3 p){ float d=shape(p.xy), z=abs(p.z)-HZ, a=max(d,z), b=(d+z+CH)*.70710678, k=.028, h=max(k-abs(a-b),0.)/k; return max(a,b)+h*h*k*.25; }

float win(vec2 q, vec2 b, float s){ vec2 e=smoothstep(b+s, b-s, abs(q)); return e.x*e.y; }
vec3 studio(vec3 r, float s){                                              // what the metal sees in direction r
  vec3 warm=uWarm, cool=vec3(.80,.89,1.), c=mix(vec3(.010,.008,.007), vec3(.060,.055,.050), smoothstep(-.6,1.,r.y));
  if(r.z>.02){ vec2 q=r.xy/r.z+uPan; q=mat2(.940,.342,-.342,.940)*q;       // the wall behind the visitor: tall slanted panels
    c+=warm*3.0*win(q-vec2(-.46,.1),vec2(.15,1.3),.03+s)*(.45+.55*smoothstep(-.7,.6,q.y));
    c+=warm*1.9*win(q-vec2(.06,.1),vec2(.035,1.3),.015+s)+warm*1.1*win(q-vec2(-.17,.1),vec2(.022,1.3),.012+s);
    c+=cool*2.0*win(q-vec2(.58,.1),vec2(.17,1.3),.04+s)*(.55+.45*smoothstep(.8,-.4,q.y));
    c+=warm*.10*exp(-dot(q,q)*1.2); }
  if(r.y>.02){ vec2 q=r.xz/r.y+vec2(uPan.x*1.4,-uPan.y); c+=warm*3.4*win(q-vec2(-.35,.15),vec2(.75,.34),.05+s)+cool*2.2*win(q-vec2(1.25,.1),vec2(.34,.5),.06+s); }        // ceiling
  if(abs(r.x)>.02){ vec2 q=r.zy/abs(r.x)+vec2(uPan.x*sign(r.x),uPan.y); c+=(r.x<0.?warm*2.4:cool*1.5)*win(q-vec2(.25,.25),vec2(.22,.9),.05+s)+uRim*1.5*win(q-vec2(-.75,0.),vec2(.30,1.4),.10+s); }  // side strips, coloured rim behind
  if(r.y<-.02){ vec2 q=r.xz/-r.y+vec2(uPan.x,uPan.y*1.5); c+=uRim*(.16*exp(-dot(q,q)*.5)+.9*win(q-vec2(0.,.42),vec2(2.4,.07),.05+s))+warm*.5*win(q-vec2(.5,-.30),vec2(.8,.05),.04+s); }  // floor: dark, with a low line of light
  return c*uKey;
}
vec3 filmic(vec3 x){ x=max(x,0.); return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }

void main(){
  vec2 q=(gl_FragCoord.xy/uRes*2.-1.)*uHalf; float px=2.*uHalf.x/uRes.x;
  float cy=cos(uTilt.x), sy=sin(uTilt.x), cx=cos(uTilt.y), sx=sin(uTilt.y);
  mat3 R=mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy)*mat3(1.,0.,0., 0.,cx,sx, 0.,-sx,cx), I=transpose(R);
  vec3 ro=I*vec3(0.,0.,FAR), wd=normalize(vec3(q,-FAR)), rd=I*wd;
  float t=(HZ-ro.z)/rd.z, te=(-HZ-ro.z)/rd.z, best=1e9, bt=t; bool hit=false;
  for(int i=0;i<44;i++){ float d=solid(ro+rd*t); if(d<best){ best=d; bt=t; } if(d<px*.3){ hit=true; break; } t+=max(d*.9,px*.25); if(t>te) break; }
  float cov=hit?1.:smoothstep(px*1.1,px*.1,best);
  if(cov<.004){ vec2 d=(q-uLamp.xy)*vec2(.30,.55), ed=1.-abs(q)/uHalf; o=smoothstep(0.,.3,ed.x)*smoothstep(0.,.5,ed.y)*vec4(pow(uF0,vec3(1.4))*uLamp.z*exp(-dot(d,d))*(.055*exp(-best*5.)+.030*exp(-best*1.4)),0.); return; }  // light spilling into the dark
  vec3 p=ro+rd*(hit?t:bt); vec2 e=vec2(max(px*.7,.0035),0.);
  vec3 n=normalize(vec3(solid(p+e.xyy)-solid(p-e.xyy), solid(p+e.yxy)-solid(p-e.yxy), solid(p+e.yyx)-solid(p-e.yyx)));

  float face=smoothstep(.90,.985,n.z), inside=-shape(p.xy);
  // hand finishing: a slightly crowned, slightly uneven surface, then brush lines on the front face only
  vec2 wob=vec2(n2(p.xy*1.7+3.),n2(p.xy*1.7+19.))-.5, fineW=vec2(n2(p.xy*6.3+7.),n2(p.xy*6.3+41.))-.5;
  float line=min(110.,.42/px), br=0.; vec2 rough=vec2(.13,.40), g=vec2(0.);
  if(uFinish<.5) br=n2(vec2(p.x*3.1,p.y*line))*.6+n2(vec2(p.x*9.7+5.,p.y*line*2.1))*.4-.5;   // brushed: long horizontal lines
  else if(uFinish<1.5){ rough=vec2(.10); vec2 u=p.xy*4.3, iu=floor(u); float sum=0.;                                      // hammered: round dimples, soft ridges
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=iu+vec2(x,y); c+=.5+.75*(vec2(hash(c+3.1),hash(c+17.7))-.5); vec2 v=u-c; float w=exp(-dot(v,v)*7.); g-=v*w; sum+=w; }
    g*=.34/sum; }
  else { rough=vec2(.34); g=(vec2(hash(floor(gl_FragCoord.xy)),hash(floor(gl_FragCoord.xy)+71.))-.5)*.065; }                // frosted: fine, even grain
  vec3 m=n; m.xy+=(wob*.075+fineW*.022)*mix(1.,.8,face)+g*face; m.y+=br*.085*face; m=normalize(m);
  vec3 N=R*m, P=R*p, r=reflect(wd,N); float nv=max(dot(N,-wd),0.);

  float s=mix(.012,uFinish<.5?.055:uFinish<1.5?.03:.20,face); vec3 env;
  if(face>.05){ env=vec3(0.); for(int k=-2;k<=2;k++){ vec3 rr=r; rr.y+=float(k)*.06*face; rr.x+=br*.03+float(k)*(uFinish>1.5?.07:0.); env+=studio(normalize(rr),s)*(k==0?.28:abs(k)==1?.22:.14); } } else env=studio(r,s);
  // neighbours hide part of the studio, and gold seen in gold is a deeper gold
  vec3 ro2=I*r; float occ=clamp(solid(p+ro2*.09)/.09,0.,1.)*.45+clamp(solid(p+ro2*.24)/.24,0.,1.)*.55;
  vec3 F=uF0+(1.-uF0)*pow(1.-nv,5.);
  float spot=mix(.34,1.22,uLamp.z*exp(-dot((uLamp.xy-P.xy)*vec2(.27,.36),(uLamp.xy-P.xy)*vec2(.27,.36))));          // the studio dims away from the visitor
  F=mix(pow(F,vec3(1.75)),F,smoothstep(.05,1.5,max(env.r,env.b)));           // dim gold is redder than bright gold
  vec3 c=(env*F*mix(.08,1.,occ)+uF0*uF0*(1.-occ)*(.06+.30*studio(normalize(r+vec3(0.,.4,.8)),.5)))*spot;

  // the visitor's lamp: a small softbox held just in front of the letters
  vec3 dl=vec3(uLamp.xy,1.25)-P; float d2=dot(dl,dl); vec3 l=dl/sqrt(d2), h=normalize(l-wd); float hn=max(dot(h,N),.05);
  vec2 ht=vec2(h.x-N.x*hn,h.y-N.y*hn)/hn; rough=mix(vec2(.055),rough,face);
  float lobe=exp(-(ht.x*ht.x/(rough.x*rough.x)+ht.y*ht.y/(rough.y*rough.y)))*mix(7.,2.6,face)*(1.+br*1.1*face), wash=pow(max(dot(N,l),0.),3.)*.16;
  float shade=mix(.25,1.,clamp(solid(p+I*l*.16)/.12,0.,1.));
  c+=uF0*vec3(1.,.93,.80)*uLamp.z*(lobe+wash)*shade/(.55+d2*.55);
  float gl=hash(floor(p.xy/px/1.5)+3.); c+=uF0*vec3(1.,.96,.88)*uLamp.z*face*smoothstep(uFinish>1.5?.985:.9965,1.,gl)*3.*exp(-dot(dl.xy,dl.xy)*.9)*(.5+.5*sin(uTime*2.+gl*4000.));  // a few grains catch the light

  float mx=max(c.r,max(c.g,c.b))+1e-5, lit=filmic(vec3(mx*.78)).r;            // tone-mapped on the brightest channel: gold stays gold
  c=mix(c/mx,vec3(1.,.975,.91),smoothstep(1.3,5.5,mx)*.88)*lit;               // only the hottest reflections turn white
  c=pow(c,vec3(1./2.2))+(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.012;
  o=vec4(clamp(c,0.,1.)*cov,cov);
}`;

const ALLOYS: Record<Alloy, { f0: number[]; rim: number[]; warm: number[]; finish: number }> = { // reflectance, coloured back light and studio light, linear
  yellow: { f0: [1.0, 0.735, 0.265], rim: [1.0, 0.48, 0.10], warm: [1.0, 0.95, 0.86], finish: 0 },
  rose: { f0: [1.0, 0.60, 0.38], rim: [1.4, 0.18, 0.04], warm: [1.0, 0.94, 0.88], finish: 1 },
  white: { f0: [0.88, 0.89, 0.91], rim: [0.16, 0.44, 1.7], warm: [0.86, 0.93, 1.0], finish: 2 },
};
const FONT = '"Archivo Variable", "Archivo", "Arial Black", sans-serif';
let family = FONT, casting: Promise<void> | null = null;
const font = (px: number) => `860 expanded ${px}px ${family}`;
/** Does this unicode-range hold the letter A? Reads "U+0-FF", "U+0041" and "U+??". */
const latin = (range: string) => !range || range.split(",").some((t) => {
  const m = /U\+([0-9a-f]*)(\?*)(?:-([0-9a-f]+))?/i.exec(t); if (!m) return false;
  const from = parseInt(m[1] + m[2].replace(/\?/g, "0"), 16), to = parseInt(m[3] ?? m[1] + m[2].replace(/\?/g, "f"), 16); return from <= 0x41 && to >= 0x41;
});
/** Safari ignores the width of a typeface inside a canvas. So the letters get a face of their own, made from the file the site
 *  already loads and fixed at the right width and weight. If it cannot be found, the site's face is used as it is. */
function castFace() {
  return (casting ??= (async () => {
    const wanted = FONT.split(",")[0].replace(/["']/g, "").trim();
    for (const sheet of Array.from(document.styleSheets)) {
      let rules: CSSRule[]; try { rules = Array.from(sheet.cssRules); } catch { continue; }          // a sheet from another site cannot be read
      for (const rule of rules) {
        if (!(rule instanceof CSSFontFaceRule)) continue;
        const get = (k: string) => rule.style.getPropertyValue(k);
        if (get("font-family").replace(/["']/g, "").trim() !== wanted || /italic|oblique/.test(get("font-style")) || !latin(get("unicode-range"))) continue;
        const src = get("src").replace(/url\(\s*["']?([^"')]+)["']?\s*\)/g, (_, u: string) => `url("${new URL(u, sheet.href ?? document.baseURI).href}")`);
        try { const face = new FontFace("Beast Cast", src, { weight: "860", stretch: "125%" }); await face.load(); document.fonts.add(face); family = `"Beast Cast"`; return; } catch { /* the next one */ }
      }
    }
    await document.fonts.load(font(100), "MY AI GOLD");
  })().catch(() => {}));
}

/** Squared distance to the nearest zero, in place (Felzenszwalb and Huttenlocher). */
function transform(g: Float64Array, w: number, h: number) {
  const n = Math.max(w, h), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const run = (start: number, step: number, len: number) => {
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let i = 0; i < len; i++) f[i] = g[start + i * step];
    for (let q = 1; q < len; q++) {
      let s = 0;
      do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    for (let q = 0, j = 0; q < len; q++) { while (z[j + 1] < q) j++; g[start + q * step] = f[v[j]] + (q - v[j]) ** 2; }
  };
  for (let x = 0; x < w; x++) run(x, w, h);
  for (let y = 0; y < h; y++) run(y * w, 1, w);
}

/** Three passes of a box blur, in place. */
function smooth(a: Float32Array, w: number, h: number, r: number) {
  const line = new Float32Array(Math.max(w, h)), n = 2 * r + 1;
  const pass = (count: number, len: number, step: number, next: number) => {
    for (let j = 0; j < count; j++) {
      const s = j * next, at = (k: number) => a[s + Math.min(Math.max(k, 0), len - 1) * step]; let sum = 0;
      for (let k = -r; k <= r; k++) sum += at(k);
      for (let k = 0; k < len; k++) { line[k] = sum / n; sum += at(k + r + 1) - at(k - r); }
      for (let k = 0; k < len; k++) a[s + k * step] = line[k];
    }
  };
  for (let k = 0; k < 3; k++) { pass(h, w, 1, w); pass(w, h, w, 1); }
}

/** The outline of the words as a distance field, in cap heights: negative inside the letters. */
function outline(lines: string[], aspect: number, W: number) {
  const H = Math.max(8, Math.round(W / aspect)), c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true })!;
  c.width = W; c.height = H;
  const set = (px: number) => { x.font = font(px); if ("letterSpacing" in x) x.letterSpacing = `${(0.012 * px).toFixed(2)}px`; };
  set(100);
  const wide = Math.max(...lines.map((l) => x.measureText(l).width)), cap100 = x.measureText("H").actualBoundingBoxAscent, lead = 1.3;
  const size = Math.min((W * 0.895) / wide, (H * 0.80) / (cap100 * (1 + lead * (lines.length - 1)))) * 100, cap = (cap100 * size) / 100;
  set(size); x.fillStyle = "#fff"; x.textAlign = "left";
  const top = (H - cap * (1 + lead * (lines.length - 1))) / 2;
  lines.forEach((l, i) => x.fillText(l, (W - (wide * size) / 100) / 2, top + cap + i * cap * lead));
  const a = x.getImageData(0, 0, W, H).data, N = W * H, outer = new Float64Array(N), inner = new Float64Array(N), out = new Float32Array(N);
  for (let i = 0; i < N; i++) { const d = 0.5 - a[i * 4 + 3] / 255; outer[i] = d >= 0.5 ? 1e20 : Math.max(0, d) ** 2; inner[i] = d <= -0.5 ? 1e20 : Math.max(0, -d) ** 2; }
  transform(outer, W, H); transform(inner, W, H);
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const k = (H - 1 - y) * W + i; out[y * W + i] = (Math.sqrt(outer[k]) - Math.sqrt(inner[k])) / cap; }
  smooth(out, W, H, Math.max(2, Math.round(cap * 0.016)));                  // exact on straight edges, it only removes the steps of the pixels
  return { W, H, out, half: [W / 2 / cap, H / 2 / cap] };
}

export function createGoldRenderer(canvas: HTMLCanvasElement, lines: string[], options: GoldOptions) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const { alloy, still = false, intro = false, tilt } = options, metal = ALLOYS[alloy];
  const own: GoldPointer = { x: 0, y: 0, at: -1e9 }, ptr = options.pointer ?? own;
  const move = (e: PointerEvent) => { own.x = e.clientX; own.y = e.clientY; own.at = performance.now(); };
  const touch = (e: TouchEvent) => { const t = e.touches[0]; if (t) { own.x = t.clientX; own.y = t.clientY; own.at = performance.now(); } };
  if (!options.pointer && !still) { addEventListener("pointermove", move, { passive: true }); addEventListener("touchmove", touch, { passive: true }); }

  let at: Record<string, WebGLUniformLocation | null> = {}, half = [6, 1], ready = false, alive = true, visible = true, raf = 0, last = 0, start = 0, quality = 1, slow = 0, lazy = false, drawn = 0;
  const now = { yaw: 0, pitch: 0, vy: 0, vp: 0, lx: 0, ly: 0, lamp: 0, key: 1 };

  function build() {
    const p = gl!.createProgram()!;
    for (const [type, src] of [[gl!.VERTEX_SHADER, VERT], [gl!.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl!.createShader(type)!; gl!.shaderSource(s, src); gl!.compileShader(s); gl!.attachShader(p, s);
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS) && !gl!.isContextLost()) throw new Error(gl!.getShaderInfoLog(s) ?? "gold shader");
    }
    gl!.linkProgram(p); gl!.useProgram(p); gl!.bindVertexArray(gl!.createVertexArray());
    at = Object.fromEntries(["uRes", "uHalf", "uTilt", "uPan", "uLamp", "uF0", "uRim", "uTime", "uKey", "uFinish", "uWarm"].map((k) => [k, gl!.getUniformLocation(p, k)]));
    gl!.uniform1i(gl!.getUniformLocation(p, "uShape"), 0); gl!.uniform3fv(at.uF0, metal.f0); gl!.uniform3fv(at.uRim, metal.rim); gl!.uniform3fv(at.uWarm, metal.warm); gl!.uniform1f(at.uFinish, metal.finish);
  }
  function cast() { // draws the letters once, then again only if the shape of the canvas changes
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || !gl) return;
    const o = outline(lines, w / h, w < 700 ? 1024 : 1536); half = o.half;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, o.W, o.H, 0, gl.RED, gl.FLOAT, o.out);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    ready = true;
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.max(1, Math.min(Math.max(devicePixelRatio || 1, 2), Math.sqrt(1.5e6 / Math.max(w * h, 1)), 2.5) * quality); // a budget in pixels, not in ratio. Ordinary screens get two samples each way, or thin reflections look like dotted lines
    canvas.width = Math.max(2, Math.round(w * dpr)); canvas.height = Math.max(2, Math.round(h * dpr));
  }
  function draw(time: number) {
    if (!gl || !ready) return;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(at.uRes, canvas.width, canvas.height); gl.uniform2fv(at.uHalf, half); gl.uniform2f(at.uTilt, now.yaw, now.pitch);
    gl.uniform2f(at.uPan, now.yaw * 1.1 - now.lx * 0.16, -now.pitch * 0.9 - now.ly * 0.10); gl.uniform3f(at.uLamp, now.lx * half[0], now.ly * half[1], now.lamp);
    gl.uniform1f(at.uTime, time); gl.uniform1f(at.uKey, now.key); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(ms: number) {
    raf = visible && alive ? requestAnimationFrame(frame) : 0;
    const dt = Math.min((ms - (last || ms)) / 1000, 0.05), t = ms / 1000; last = ms; if (!ready) return; start ||= ms;
    const b = canvas.getBoundingClientRect(), idle = ms - ptr.at > 2600, tl = tilt?.() ?? null;
    let x: number, y: number, strength = 1;                                 // -1 to 1 across the title
    if (intro && ms - start < 1900) { x = -1.25 + (2.5 * (ms - start)) / 1900; y = 0.2; }
    else if (tl && ms - ptr.at > 700) { x = tl.x; y = tl.y; }               // the phone leans, unless a thumb is holding the light
    else if (!idle) { x = ((ptr.x - b.left) / b.width) * 2 - 1; y = 1 - ((ptr.y - b.top) / b.height) * 2; }
    else { const s = Math.min(Math.max((innerHeight - b.top) / (innerHeight + b.height), 0), 1); x = -1.3 + 2.6 * s + 0.10 * Math.sin(t * 0.55); y = 0.35 + 0.3 * Math.sin(t * 0.4); strength = 0.85; }
    const near = Math.exp(-(Math.max(Math.abs(y) - 1.2, 0) ** 2) * 0.25), k = 1 - Math.exp(-dt * (idle ? 2.2 : 11));
    now.lx += (Math.max(-1.4, Math.min(1.4, x)) - now.lx) * k; now.ly += (Math.max(-3, Math.min(3, y)) - now.ly) * k; now.lamp += (strength * near - now.lamp) * k;
    // a heavy object on a spring: it leans towards the visitor, overshoots a little, settles
    const ty = Math.max(-1, Math.min(1, x)) * 0.17, tp = -Math.max(-1, Math.min(1, y * 0.5)) * 0.15;
    now.vy += ((ty - now.yaw) * 46 - now.vy * 8.4) * dt; now.vp += ((tp - now.pitch) * 46 - now.vp * 8.4) * dt; now.yaw += now.vy * dt; now.pitch += now.vp * dt;
    slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 0.25); if (slow > 24) { slow = 0; if (quality > 0.5) { quality *= 0.8; size(); } else lazy = true; }
    if (lazy && ms - drawn < 90) return; drawn = ms;                        // a computer without a graphics card: fewer frames, same metal
    draw(t);
  }
  const lost = (e: Event) => { e.preventDefault(); ready = false; }, back = () => { build(); cast(); };
  canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", back);
  let shape = 0; const watch = new ResizeObserver(() => { size(); const a = canvas.clientWidth / Math.max(canvas.clientHeight, 1); if (ready && Math.abs(a - shape) > 0.02) { shape = a; cast(); } if (still) draw(0); });
  build(); size();
  castFace().then(() => { if (!alive) return; shape = canvas.clientWidth / Math.max(canvas.clientHeight, 1); cast(); watch.observe(canvas); if (still) { now.lx = -0.3; now.ly = 0.5; now.lamp = 1; now.yaw = -0.07; now.pitch = 0.05; draw(0); } else raf = requestAnimationFrame(frame); });
  return {
    setVisible(v: boolean) { visible = v; last = 0; if (v && !raf && ready && !still) raf = requestAnimationFrame(frame); },
    /** For tests and for scenes that drive the light themselves. */
    pose(p: Partial<typeof now>) { Object.assign(now, p); draw(1); },
    destroy() { alive = false; cancelAnimationFrame(raf); watch.disconnect(); removeEventListener("pointermove", move); removeEventListener("touchmove", touch); canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", back); },
  };
}
