// descent.ts: the fall inside the eye. One single shot, looking up from the bottom of a city made of candles.
// Tired: nights go by and the windows go out. Greedy: every window comes loose and rains down as gold.
// Scared: the towers were candles, and they crash. It waits: everything freezes in the dark, and only its heart lights it.
// Then it strikes: three claws, gold, ember and volt. They lie down, each one reaches a closed eye of the next section, and becomes it.
// Raw WebGL2, no dependency. The same boxes play every part: windows, ingots, shards, sparks.
// The sentences are real text, laid over the picture by this file: always as sharp as the screen, whatever the picture does.

export type DescentMoment = { line: number } | { beat: number } | { thunder: number } | { strike: true };
/** One closed eye, in pixels from the top left corner of the stage: the middle of its slit, its half width, its slope in radians, and the column in which it shows. */
export type Nest = { x: number; y: number; half: number; tilt: number; left: number; right: number; away?: boolean };
export type DescentOptions = {
  /** The five sentences, in the language of the visitor. */
  lines: string[];
  /** An element that carries the style of the sentences (font, size, weight, spacing). It can be the hidden text itself. */
  style: HTMLElement;
  /** An empty element that covers the canvas, just above it. The sentences are written in it. Without it the module adds its own. */
  words?: HTMLElement | null;
  /** Where the three claws land. See landing.ts. */
  nests?: () => Nest[] | null;
  /** Called on the exact frame where something happens, for the sound. `thunder` is a pan from -1 to 1, `beat` goes from 0 to 1 as the strike comes closer. */
  on?: (moment: DescentMoment) => void;
  /** Client pixels and time of the last move. Without it the module listens by itself. */
  pointer?: { x: number; y: number; at: number };
  tilt?: () => { x: number; y: number } | null;
};
/** Where each sentence starts, as a fraction of the scene. The last value is the end: the three claws have become three eyes. */
export const DESCENT_MARKS = [0, 0.19, 0.38, 0.57, 0.75, 1];
/** Seconds between two claws. The same as in the sound. */
const CLAWS = 0.105;
/** How far each eye is open when its claw reaches it, before it closes. */
export const WAKE = 0.14;

const HEAD = `#version 300 es
precision highp float;
#define S(a,b,x) smoothstep(a,b,x)
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*n2(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.; a*=.5; } return s; }
vec3 enc(vec3 c){ c=max(c,0.); return sqrt(c/(c+1.)); }  vec3 dec(vec3 e){ e=min(e*e,vec3(.985)); return e/(1.-e); }
uniform float uAct, uClock, uBeat, uFlash, uCold, uBlast; uniform vec2 uAsp;
// the light above the well, for each moment
vec3 above(){ return mix(mix(vec3(.16,.22,.42), vec3(1.5,.92,.36), S(.8,1.15,uAct)), vec3(1.5,.16,.05)*(1.+uFlash*1.2), S(1.8,2.1,uAct))*(1.-.94*uCold); }
`;

const SCENE_V = HEAD + `
layout(location=0) in vec3 aC; layout(location=1) in vec3 aK; layout(location=2) in vec3 aN;   // corner, face axis, normal of a bevelled box
layout(location=3) in vec4 iA; layout(location=4) in vec4 iS; layout(location=5) in vec2 iB;   // its place in the city, four seeds, top and column width
uniform mat3 uView; uniform vec4 uCam; uniform vec2 uGrid; uniform float uKind, uRise, uFall;
out vec3 vP, vN, vL; flat out vec3 vH; flat out vec4 vM; flat out vec4 vS; flat out float vFree;
mat3 turn(vec3 a){ vec3 c=cos(a), s=sin(a); return mat3(c.y*c.z, c.y*s.z, -s.y,  s.x*s.y*c.z-c.x*s.z, s.x*s.y*s.z+c.x*c.z, s.x*c.y,  c.x*s.y*c.z+s.x*s.z, c.x*s.y*s.z-s.x*c.z, c.x*c.y); }
mat3 along(vec3 d){ vec3 u=normalize(cross(d,vec3(.13,.97,.21))), v=cross(d,u); return mat3(u,v,d); }
void main(){
  vec3 h, p; mat3 R=mat3(1.); float bevel=.02; vec4 m=vec4(0.);                                 // m: glow, gold, ember, facade
  vec3 seed=iS.xyz; vFree=0.;
  if(uKind<.5){
    bool ax=iA.w<.5;                                                                            // a window, on a wall that faces x or y
    vec3 h0=ax?vec3(.02,iB.y*uGrid.y,.42):vec3(iB.y*uGrid.x,.02,.42), p0=vec3(iA.xy*uGrid, iA.z+uRise);
    float ph=uClock*.62+iS.y*9., n=floor(ph), tired=S(.02,.86,uAct), lim=mix(.86,.03,tired);
    float on=mix(step(hash(iS.xz*91.+(n-1.)*.37),lim), step(hash(iS.xz*91.+n*.37),lim), S(0.,.05,fract(ph)));
    float k1=S(.74+iS.w*.26, 1.02+iS.w*.26, uAct), k2=S(1.80+iS.w*.2, 2.02+iS.w*.2, uAct);
    // an ingot in the rain: it falls towards us, and leaves the middle of the frame to the gaze
    float L=58., th=iS.z*6.2832+.10*sin(uClock*.4+iS.w*6.), rr=3.3+8.2*pow(iS.w,.72);
    vec2 xy=vec2(cos(th)*uAsp.x, sin(th)*uAsp.y)*rr;
    vec3 p1=vec3(xy, mod(iS.x*L-uFall*(8.+5.*iS.y),L)-2.2), h1=vec3(.22,.13,.47)*(.75+.5*iS.y);
    // then sparks and black glass
    bool spark=iS.y<.62; vec3 p2=vec3(xy*(spark?.86:1.05), mod(iS.x*L-uFall*(spark?17.+12.*iS.z:9.+4.*iS.z),L)-2.2), h2=spark?vec3(.022,.022,.34+.5*iS.z):vec3(.46,.30,.035)*(.6+.9*iS.z);
    h=mix(mix(h0,h1,k1),h2,k2); p=mix(mix(p0,p1,k1),p2,k2);
    vec3 spin=(seed*6.2832+uFall*vec3(.9,.6,.75)*(.35+iS.yzx)); R=turn(spin*k1*(spark?1.-k2:1.));
    if(k1<.02 && on<.01) h*=0.;
    m=vec4(mix(on*(.55+1.5*iS.x*iS.x),0.,k1)+(spark?k2*2.6:0.)*(1.-.93*uCold), k1*(1.-k2), k2*(spark?1.:.0), 0.);
    bevel=mix(.01,.045,k1)*(1.-k2*.8); vFree=k1;
    if(uBlast>0.){ vec3 d=normalize(vec3(p.xy*1.1,(p.z-8.)*.55)+(seed-.5)*2.); p+=d*uBlast*(16.+46.*iS.w); R=along(d); h=vec3(h.x*.5,h.y*.5,h.z*.6+uBlast*(1.-uBlast)*5.); m.x+=.5*(1.-uBlast); }
  } else {
    float k=S(1.86+iS.w*.26, 2.16+iS.w*.26, uAct), top=iB.x;                                     // a tower, then a candle that falls
    vec3 h0=vec3(iA.zw*uGrid,(top+9.)*.5), p0=vec3(iA.xy*uGrid,(top-9.)*.5+uRise);
    float L=66., th=iS.z*6.2832, rr=4.9+5.4*iS.y; vec3 h1=vec3(vec2(.50+.42*iS.x),1.0+2.9*iS.w*iS.w), p1=vec3(cos(th)*rr*uAsp.x, sin(th)*rr*uAsp.y, mod(iS.x*L-uFall*(6.5+6.*iS.y),L)-5.);
    h=mix(h0,h1,k); p=mix(p0,p1,k); R=turn((iS.yzx-.5)*vec3(1.1,1.1,1.5)*k+k*.16*sin(uFall*vec3(.5,.7,.4)+seed*6.));
    if(uKind>1.5){ h=vec3(.075,.075,h.z*1.4+1.1)*S(.2,1.,k); }                                        // its wick
    m=vec4(uKind>1.5?k*1.1*(1.-.97*uCold):0.,0.,k*(iS.w<.74?1.:.18),1.-k); bevel=mix(.03,.07,k)*(uKind>1.5?.3:1.); vFree=k;
    if(uBlast>0.){ vec3 d=normalize(vec3(p.xy,(p.z-10.)*.5)); p+=d*uBlast*(26.+30.*iS.x); R=turn(uBlast*(seed-.5)*9.)*R; }
  }
  vL=aC*(h-bevel)+aK*aC*bevel; if(uKind<.5) vL.x*=1.-.16*max(aC.y,0.)*m.y;                       // an ingot is narrower on top
  vec3 w=uView*(R*vL+p); vP=w; vN=uView*(R*aN); vH=h; vM=m; vS=iS;
  gl_Position=vec4(w.x*uCam.x+uCam.z*w.z, w.y*uCam.y+uCam.w*w.z, w.z*1.004-.4, w.z);
}`;

const SCENE_F = HEAD + `
in vec3 vP, vN, vL; flat in vec3 vH; flat in vec4 vM; flat in vec4 vS; flat in float vFree; uniform vec3 uLamp; uniform float uKind; out vec4 o;
vec3 room(vec3 r){                                                                              // what polished gold sees in the well
  vec3 c=vec3(.020,.013,.008); c+=vec3(1.,.90,.74)*4.2*S(.74,.95,r.z);                          // the light it falls from
  c+=vec3(1.,.80,.52)*2.4*S(.16,.02,abs(r.y-.22))*S(.15,.75,abs(r.x))+vec3(1.,.66,.30)*1.1*S(.10,.0,abs(r.x*.9+r.y*.4+.1));
  c+=vec3(.62,.76,1.)*1.0*S(.55,.95,-r.y)*S(.8,.1,abs(r.x)); return c+vec3(1.,.42,.10)*.20*S(.2,-1.,r.z); }
void main(){
  vec3 N=normalize(vN), V=normalize(vP), r=reflect(V,N); float d=length(vP), nv=max(-dot(N,V),0.), fr=pow(1.-nv,5.); vec3 sky=above(), c=vec3(0.);
  vec3 a=abs(vL)/max(vH,1e-3); float hi=max(a.x,max(a.y,a.z)), lo=min(a.x,min(a.y,a.z)), mid=a.x+a.y+a.z-hi-lo;
  vec3 dl=uLamp-vP; float ld=dot(dl,dl); vec3 l=dl/sqrt(ld), hv=normalize(l-V); float lamp=1./(1.+ld*.10), spec=pow(max(dot(N,hv),0.),70.);
  float wave=(d-uBeat*19.)/2.4, ring=uCold*exp(-wave*wave)*exp(-uBeat*1.05);                     // a heartbeat going through the dark
  if(vM.w>.001){                                                                                // glass towers, windows of the people who sleep
    float u=abs(N.x)>.5?vL.y/.86:vL.x/.86, v=vL.z/1.25; vec2 id=floor(vec2(u,v)), f=abs(fract(vec2(u,v))-.5); float pane=S(.42,.36,f.x)*S(.44,.40,f.y)*S(26.,8.,d)*step(abs(N.z),.5);
    float hs=hash(id+vS.xy*40.), sash=S(.03,.05,abs(fract(u)-.5))*S(.02,.035,abs(fract(v)-.68)); pane*=.55+.45*sash;
    vec3 t=vec3(.0022,.0028,.0046)+pane*vec3(.0045,.0062,.0110)*(.2+1.6*hs*hs); t+=sky*(.012+.040*step(.80,hs)*pane+.60*fr)*(.25+.75*S(-4.,26.,vP.z))*(.35+.65*pane)*(1.-.55*S(.9,1.2,uAct));
    t+=S(.85,1.2,uAct)*vec3(1.,.50,.12)*.10*pow(n2(vec2(u*1.3,v*.5+uClock*2.6)),4.)*pane*3.; c+=t*vM.w; }
  if(vM.y>.001){ vec3 F=vec3(1.,.70,.225); F+=(1.-F)*fr; vec2 g=vec2(n2(vL.xy*5.+vS.xy*50.),n2(vL.yz*4.+vS.zw*50.))-.5; float seal=S(.62,.66,mid)*S(.74,.70,mid)*S(.95,.99,hi);
    vec3 rr=normalize(r+vec3(g*.20,g.x*.12)+vL*.22+N*seal*.5); vec3 e=room(rr)*(1.-.45*seal); float mx=max(e.r,e.b); c+=vM.y*mix(pow(F,vec3(1.7)),F,S(.05,1.4,mx))*e*(1.-.965*uCold)+vM.y*F*(spec*9.+.35*max(dot(N,l),0.))*lamp; }
  if(vM.z>.001 && uKind>.5){                                                                    // a crashing candle: dark red glass with burning edges
    float edge=S(.80,.985,mid), up=.5+.5*vL.z/vH.z, hot=.35+.65*up; vec3 g=vec3(.40,.013,.004)*(.05+.26*hot*hot)+vec3(1.9,.30,.055)*edge*(.35+1.1*hot)+vec3(1.,.07,.02)*.35*fr;
    g=g*(1.-.55*uFlash)+uFlash*vec3(1.,.40,.26)*(.75*fr+.10*S(.3,1.,N.z)); c+=g*vM.z*(1.-.985*uCold)+vec3(.016,.014,.013)*vM.z+vM.z*vec3(1.,.62,.24)*(spec*2.+.10*max(dot(N,l),0.))*lamp*uCold; }
  if(vM.z<.5 && vM.y<.5 && vM.w<.5 && vM.x<.5) c+=(vec3(.010,.009,.009)+sky*(.10+1.1*fr)*S(-.2,.9,r.z)+uFlash*vec3(.5,.18,.12)*S(.7,.98,r.z))+vec3(1.,.8,.55)*spec*4.*lamp;  // black glass
  if(vM.x>.001 && vM.y<.02 && vM.z<.02){                                                        // a lit window: a ceiling lamp, a frame, sometimes a blind
    vec2 q=vec2(abs(N.x)>.5?vL.y/vH.y:vL.x/vH.x, vL.z/vH.z); float fr2=S(.05,.09,abs(q.x))*S(.03,.05,abs(q.y-.30))*S(1.,.90,max(abs(q.x),abs(q.y)));
    vec3 w=mix(vec3(1.,.50,.14),vec3(1.,.80,.52),vS.z); w=mix(w,vec3(.50,.74,1.),step(.92,vS.z));
    float in2=.30+1.5*exp(-dot(q-vec2(.25*(vS.x-.5),.62),q-vec2(.25*(vS.x-.5),.62))*2.6)+.25*n2(q*3.+vS.xy*30.); if(vS.w>.7) in2*=mix(.35,1.,S(-.1,.1,sin(q.y*26.)))*.8;
    c+=vM.x*w*in2*mix(.12,1.,fr2); }
  else if(vM.x>.001){ vec3 w=mix(vec3(1.,.60,.20),vec3(1.,.86,.66),vS.z); w=mix(w,vec3(.62,.80,1.),step(.93,vS.z)); c+=vM.x*mix(w,vec3(1.8,.40,.08),clamp(vM.z,0.,1.)); }
  if(uBlast>0.){ vec3 k=vP.x<-abs(vP.z)*.22?vec3(1.,.62,.18):vP.x>abs(vP.z)*.22?vec3(.24,.48,1.):vec3(1.,.24,.08); c+=k*(1.-uBlast)*(1.-uBlast)*(S(.80,.985,mid)*3.+.35*nv+1.6*(1.-vFree*0.)*step(vH.x,.03)); }
  c+=ring*(vec3(1.,.56,.15)*(.10+1.5*pow(nv,2.))*(vM.y+.55)+vec3(1.,.66,.26)*S(.80,.985,mid)*1.1);
  float fog=1.-exp(-max(d-2.,0.)/mix(mix(30.,24.,S(.8,1.2,uAct)),mix(22.,13.,uCold),S(1.8,2.2,uAct)));
  vec3 fc=mix(mix(vec3(.0035,.006,.014),vec3(.060,.034,.010),S(.8,1.2,uAct)),vec3(.034,.0020,.0011)*(1.+uFlash*2.2),S(1.8,2.2,uAct))*(1.-.97*uCold);
  c=mix(c,fc,fog*(1.-.55*clamp(vM.x*(1.-vM.z),0.,1.)));
  o=vec4(enc(c*S(.35,1.1,d)), 1.);
}`;

const FULL_V = `#version 300 es
out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); uv=p; gl_Position=vec4(p*2.-1.,.9999,1.); }`;

const SKY_F = HEAD + `
in vec2 uv; uniform vec4 uCam; out vec4 o;
void main(){
  vec2 q=(uv*2.-1.-uCam.zw)/uCam.xy; float r=length(q), a=atan(q.y,q.x); vec3 c=vec3(0.);
  float w1=1.-S(.95,1.25,uAct), w2=S(.75,1.1,uAct)*(1.-S(1.85,2.15,uAct)), w3=S(1.8,2.1,uAct);
  if(w1>0.){                                                                                    // nights and days, seen in time-lapse
    float day=uClock*.62, s=(.5-.5*cos(day*6.2832))*S(.0,.22,uAct), dawn=exp(-pow((s-.42)*5.,2.)); vec2 e=vec2(cos(day*3.1416),.35);
    vec3 n=vec3(.006,.011,.030)+vec3(.010,.016,.040)*S(.9,0.,r), k=mix(n, vec3(.15,.25,.46)*.62, S(.45,1.,s)*.55); k+=vec3(.75,.24,.08)*.30*dawn*S(-.8,1.,dot(q,e));
    float ring=r*74., id=floor(ring), sp=hash(vec2(id,3.)), f=abs(fract(ring)-.5), cnt=2.+floor(sp*4.), ar=fract(a/6.2832*cnt+hash(vec2(id,9.))+uClock*.055*(1.+.4*sp)/1.);
    float len=.16+.5*hash(vec2(id,21.)), trail=S(0.,.03,ar)*S(len,len-.05,ar)*S(.42,.08,f)*step(.36,hash(vec2(id,5.)));
    k+=trail*mix(vec3(.55,.72,1.),vec3(1.,.82,.58),hash(vec2(id,14.)))*(.22+1.2*pow(hash(vec2(id,31.)),4.))*(1.-.92*S(.3,.8,s));
    vec2 mo=vec2(cos(uClock*.5),sin(uClock*.5))*.30; k+=vec3(.86,.92,1.)*(1.6*S(.034,.026,length(q-mo))+.10*exp(-length(q-mo)*9.))*(1.-S(.3,.8,s)); c+=k*w1; }
  if(w2>0.){ float ray=fbm(vec2(a*3.2+uClock*.05,uClock*.10)); c+=w2*(vec3(1.,.60,.20)*(.95*exp(-r*7.)+.20*exp(-r*2.1)*(.35+1.3*ray*ray))+vec3(.020,.011,.004)); }
  if(w3>0.){ vec2 p=q*1.5; float m=fbm(p*1.6+vec2(0.,uClock*.10)+fbm(p*2.1-uClock*.07)*1.3), core=exp(-r*2.6);
    vec3 k=vec3(.085,.0050,.0022)*m*m*2.4+vec3(.62,.050,.014)*core*(.10+m*m*1.3)+uFlash*(vec3(1.,.22,.11)*(.06+m*m*1.5)*exp(-r*1.3));
    float th=floor(uClock*.21)*2.4+.6, y=dot(q,vec2(-sin(th),cos(th))), x=dot(q,vec2(cos(th),sin(th))), bolt=abs(y-.24*(fbm(vec2(x*3.+th*7.,th))-.5)-.05*(n2(vec2(x*22.,th))-.5));
    k+=uFlash*S(0.,.12,x)*(vec3(1.,.86,.80)*7.*S(.009,.0,bolt)+vec3(1.,.34,.20)*1.1*exp(-bolt*26.)); c+=k*w3*(1.-.985*uCold); }
  c+=uCold*vec3(.0040,.0040,.0052)*S(1.6,.2,r); o=vec4(enc(c),0.);
}`;

const BLUR_F = HEAD + `
in vec2 uv; uniform sampler2D uTex; uniform vec2 uStep; uniform float uCut; out vec4 o;
vec3 g(vec2 p){ vec3 c=dec(texture(uTex,p).rgb); return uCut>0.?c*S(uCut,uCut*2.6,max(c.r,max(c.g,c.b))):c; }
void main(){ vec3 c=g(uv)*.227; c+=(g(uv+uStep*1.385)+g(uv-uStep*1.385))*.316; c+=(g(uv+uStep*3.231)+g(uv-uStep*3.231))*.0703; o=vec4(enc(c),1.); }`;

const FINAL_F = HEAD + `
in vec2 uv; uniform sampler2D uScene, uB1, uB2; uniform vec2 uRes, uHalf, uShake; uniform float uTime, uWord, uStrike, uSettle, uIn, uGap; uniform vec4 uNest[3]; uniform vec2 uCol[3]; out vec4 o;
const vec3 CLAW[3]=vec3[3](vec3(1.,.66,.20), vec3(1.,.27,.10), vec3(.28,.52,1.));
vec3 film(vec3 x){ x=max(x,0.); return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  float A=uRes.x/uRes.y, light=0.; vec2 q=(uv*2.-1.)*vec2(A,1.)+uShake, off=vec2(0.); vec3 claw=vec3(0.);
  if(uCold>0. && uStrike<0.){ float r=length(q), w=(r-uBeat*1.55)/.16; off-=q/max(r,.01)*exp(-w*w)*exp(-uBeat*2.)*.030*uCold; }                   // a heartbeat bends the picture
  if(uStrike>=0.){                                                                              // three claws. The picture is cut and slides along the wounds
    for(int i=0;i<3;i++){
      float k=float(i)-1., t=max(uStrike-${CLAWS}*float(i),0.), m=S(.09*float(i),.82+.09*float(i),uSettle); vec4 N=uNest[i];                     // m: how far it has lain down
      float an=mix(1.08,N.w,m), len=mix(1.42-.16*abs(k)+.10*k,N.z,m); vec2 dir=vec2(cos(an),sin(an)), nr=vec2(-dir.y,dir.x), p=q-mix(vec2(k*.40*min(A,1.25),-k*.03),N.xy,m);
      float x=dot(p,dir), y=dot(p,nr), xx=x/len, kk=max(1.-xx*xx,0.), gap=uGap*S(.50,1.,m), up=.56*pow(kk,.78)*(1.-.16*xx), dn=.35*pow(kk,1.15)*(1.+.10*xx);
      float bend=mix(.10*(1.-x*x*.35), N.z*(-.10*pow(kk,1.1)*(1.-gap)+gap*.5*(up-dn)), m), dd=abs(y-bend), sd=sign(y-bend);                       // from the arc of a blow to the very line of a closed lid
      float drawn=S(0.,.11,t), head=mix(len,-len,drawn), body=pow(kk,.75)*S(head-.02,head+.25,x)*mix(1.,S(len+.02,len-.25,x),m);
      float cutw=(.060*exp(-t*2.3)+.0055)*body, wdt=mix(cutw, max(N.z*gap*.5*(up+dn),cutw*.5), S(.45,1.,m));
      float core=mix(S(wdt+.004,wdt*.35,dd), S(wdt+.0035,wdt-.0015,dd), m)*step(.0004,wdt), glow=body*(exp(-dd*30.)*.55+exp(-dd*7.)*.20)*(exp(-t*1.7)*2.2+.55);
      vec2 col=uCol[i], e=vec2(xx,y/N.z)-vec2(0.,.03); float shade=clamp((q.x-col.x)/(.22*(col.y-col.x)),0.,1.)*clamp((col.y-q.x)/(.22*(col.y-col.x)),0.,1.); shade=mix(1.,shade*shade,m);
      vec3 hot=CLAW[i]*(glow+core*1.6)+vec3(1.,.95,.86)*core*(3.2*exp(-t*1.4)+.55);
      float r=length(e), a=atan(e.y,abs(e.x)), fib=n2(vec2(a*34.+float(i)*7.,r*4.))*.55+n2(vec2(a*88.+3.,r*9.))*.45;                                // the light of the claw goes into the eye: fibres, a black slit
      vec3 deep=CLAW[i]*CLAW[i]*CLAW[i]*.42, iris=mix(deep*.35,mix(CLAW[i],CLAW[i]*CLAW[i],.6)*.62,S(.34,.72,fib)); iris=mix(iris,mix(CLAW[i],vec3(1.,.93,.82),.55)*(.25+1.1*fib),.85*exp(-abs(e.x)*13.));
      iris=(iris*mix(1.,.16,S(.12,.74,r))*S(.018,.032,abs(e.x))*core+CLAW[i]*glow*mix(.55,.20,S(.7,1.,m)));
      claw+=mix(hot,iris,S(.62,1.,m))*shade; light+=(i==2?.46:.07)*exp(-max(t-.05,0.)*17.)*S(0.,.05,t);
      off+=(dir*sd*.085+nr*sd*.03)*exp(-dd*2.2)*body*exp(-t*4.2)*(1.-m); } }
  vec2 s=uv+uShake/vec2(A,1.)*.5+off/vec2(A,1.)*.5; float ab=.0011+.005*uFlash+(uStrike>=0.?.016*exp(-uStrike*4.):0.); vec2 e=(uv-.5)*ab*length(q);
  vec4 sc=texture(uScene,s); vec3 c=dec(vec3(texture(uScene,s+e).r,sc.g,texture(uScene,s-e).b));
  c+=(dec(texture(uB1,s).rgb)*.55+dec(texture(uB2,s).rgb)*.75)*(1.-.42*S(1.9,2.2,uAct));
  vec2 g=q/(uHalf+vec2(.34,.30)); c*=1.-min(.64+.25*uFlash,.87)*exp(-dot(g,g)*1.25)*uWord;                                                          // the picture steps back behind the sentence
  c*=1.-.75*S(.30,1.,uSettle); c+=claw; if(uStrike>=0.) c+=vec3(1.,.86,.66)*light;
  float vig=1.-.42*dot(uv-.5,uv-.5)*1.6; c*=vig*.92; float mc=max(c.r,max(c.g,c.b))+1e-5; c=mix(film(c), mix(c/mc,vec3(1.,.96,.88),S(2.2,11.,mc)*.85)*film(vec3(mc)).r, .90); c=pow(c,vec3(1./2.2)); c+=(hash(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.022;
  o=vec4(mix(vec3(.0196,.0157,.0118),c,uIn),1.);
}`;

const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b), smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** A box with bevelled edges: 24 corners on its faces, joined by strips and small triangles. The size is decided in the shader. */
function bevelBox() {
  const v: number[] = [], id: number[] = [], at = new Map<string, number>();
  const push = (c: number[], k: number, n: number[]) => { const l = Math.hypot(...n), key = [...c, k, ...n].join(); let i = at.get(key); if (i === undefined) { i = v.length / 9; at.set(key, i); v.push(...c, +(k === 0), +(k === 1), +(k === 2), ...n.map((x) => x / l)); } return i; };
  const tri = (a: number, b: number, c: number) => id.push(a, b, c);
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const n = [0, 0, 0]; n[k] = s; const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const c = [0, 0, 0]; c[k] = s; c[(k + 1) % 3] = a; c[(k + 2) % 3] = b; return push(c, k, n); }); tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); }
  for (let k = 0; k < 3; k++) for (const a of [-1, 1]) for (const b of [-1, 1]) { const i = (k + 1) % 3, j = (k + 2) % 3, n = [0, 0, 0]; n[i] = a; n[j] = b; const p = (t: number, f: number) => { const c = [0, 0, 0]; c[k] = t; c[i] = a; c[j] = b; return push(c, f, n); }; tri(p(-1, i), p(1, i), p(1, j)); tri(p(-1, i), p(1, j), p(-1, j)); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const c = [x, y, z]; tri(push(c, 0, c), push(c, 1, c), push(c, 2, c)); }
  return { v: new Float32Array(v), id: new Uint16Array(id) };
}

type Piece = { x: number; y: number; clip: string };
/** The sentences: four sheets of real text, one for each side of the three wounds. Before the strike only the first one shows. */
function createWords(host: HTMLElement, like: HTMLElement) {
  host.setAttribute("aria-hidden", "true"); host.textContent = ""; Object.assign(host.style, { position: "absolute", inset: "0", overflow: "hidden", pointerEvents: "none", contain: "strict", visibility: "hidden" });
  const sheets = [0, 1, 2, 3].map(() => {
    const s = document.createElement("div"), p = document.createElement("p"); s.append(p); host.append(s);
    Object.assign(s.style, { position: "absolute", inset: "0", display: "grid", placeItems: "center", visibility: "hidden" }); Object.assign(p.style, { margin: "0", textAlign: "center" }); p.style.setProperty("text-wrap", "balance"); return { s, p };
  });
  let text = "", ink = "", from = -1, shown = 0;
  const half = { x: 0.5, y: 0.1 };
  const fit = () => { // the style of the page, a little smaller only if one word is wider than the screen
    const c = getComputedStyle(like), W = host.clientWidth, H = host.clientHeight, room = W - 2 * Math.max(16, W * 0.04), px = parseFloat(c.fontSize), lh = (parseFloat(c.lineHeight) || px * 1.05) / px, sp = (parseFloat(c.letterSpacing) || 0) / px; if (!W || !H) return;
    for (const { p } of sheets) { for (const k of ["fontFamily", "fontWeight", "fontStretch", "fontStyle", "textTransform", "fontFeatureSettings"] as const) p.style[k] = c[k]; Object.assign(p.style, { fontSize: `${px}px`, lineHeight: `${lh}`, letterSpacing: `${sp}em`, maxWidth: `${room}px` }); }
    const wide = sheets[0].p.scrollWidth; if (wide > room + 1) for (const { p } of sheets) p.style.fontSize = `${(px * room) / wide}px`;
    const r = document.createRange(); r.selectNodeContents(sheets[0].p); const was = host.style.transform; host.style.transform = "none"; const b = r.getBoundingClientRect(); host.style.transform = was; if (b.width) { half.x = b.width / H; half.y = b.height / H; }
  };
  return {
    half, fit,
    /** The colour goes from 0 to 255 or more, `lid` opens the sentence like an eye (1: open), `pieces` cuts it. */
    show(next: string, colour: number[], alpha: number, lid: number, pieces: Piece[] | null, move: string) {
      if (next !== text) { text = next; for (const { p } of sheets) p.textContent = next; fit(); }
      const rgb = `rgb(${colour.map((v) => Math.round(clamp(v, 0, 255))).join(" ")})`; if (rgb !== ink) { ink = rgb; host.style.color = rgb; }
      host.style.visibility = alpha > 0.004 ? "visible" : "hidden"; host.style.opacity = alpha.toFixed(3); if (host.style.transform !== move) host.style.transform = move;
      const n = pieces ? 4 : 1; if (n !== shown) { shown = n; sheets.forEach(({ s }, i) => { s.style.visibility = i < n ? "inherit" : "hidden"; }); }
      if (pieces) { from = -1; pieces.forEach((c, i) => { sheets[i].s.style.clipPath = c.clip; sheets[i].s.style.transform = `translate3d(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px,0)`; }); }
      else if (lid !== from) { from = lid; const { s } = sheets[0], H = host.clientHeight, W = host.clientWidth; s.style.transform = "none"; s.style.clipPath = lid >= 1 ? "none" : `ellipse(${(half.x * H * 0.5 * 1.32 + W * 0.02).toFixed(1)}px ${(half.y * H * 0.5 * 1.65 * lid).toFixed(1)}px at 50% 50%)`; }
    },
    hide() { if (host.style.visibility !== "hidden") host.style.visibility = "hidden"; },
    clear() { host.textContent = ""; host.removeAttribute("style"); },
  };
}

export function createDescent(canvas: HTMLCanvasElement, o: DescentOptions) {
  const context = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" }); if (!context) return null;
  const gl: WebGL2RenderingContext = context;
  const small = Math.min(innerWidth, innerHeight) < 600, LIGHTS = small ? 1100 : 2300, TOWERS = small ? 44 : 56, on = o.on ?? (() => {});
  const make = (vs: string, fs: string) => { const p = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) { const h = gl.createShader(t)!; gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h) ?? "shader"); gl.attachShader(p, h); } gl.linkProgram(p); const u: Record<string, WebGLUniformLocation> = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i)!.name; u[n] = gl.getUniformLocation(p, n)!; } return { p, u }; };
  type Prog = ReturnType<typeof make>; type Target = { f: WebGLFramebuffer; t: WebGLTexture; w: number; h: number };
  let scene!: Prog, sky!: Prog, blur!: Prog, final!: Prog, lights!: WebGLVertexArrayObject, towers!: WebGLVertexArrayObject, empty!: WebGLVertexArrayObject, count = 0, ms!: WebGLFramebuffer, msC!: WebGLRenderbuffer, msD!: WebGLRenderbuffer, sc!: Target, b1!: Target, b1x!: Target, b2!: Target, b2x!: Target;

  function city() { // slots for the windows: on the walls that face the middle of the well
    const r = rng(11), T: number[] = [], slots: number[][] = [], cells: [number, number][] = [];
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i || j) cells.push([i, j]); cells.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
    cells.slice(0, TOWERS).forEach(([i, j]) => {
      const ring = Math.max(Math.abs(i), Math.abs(j)), hx = 0.30 + 0.11 * r(), hy = 0.30 + 0.11 * r(), top = ring === 1 ? 9 + 13 * r() : ring === 2 ? 11 + 19 * r() : 15 + 20 * r(), x = i + (r() - 0.5) * 0.10, y = j + (r() - 0.5) * 0.10;
      T.push(x, y, hx, hy, r(), r(), r(), r(), top, 0);
      if (ring < 3) for (const axis of [0, 1]) { const s = axis ? Math.sign(j) : Math.sign(i); if (!s) continue; const half = axis ? hx : hy, n = 7, cw = (half * 2) / n; for (let c = 0; c < n; c++) for (let z = -2; z < top - 1; z += 1.25) slots.push(axis ? [x - half + (c + 0.5) * cw, y - s * (hy + 0.004), z, 1, cw * 0.33] : [x - s * (hx + 0.004), y - half + (c + 0.5) * cw, z, 0, cw * 0.33]); }
    });
    for (let i = slots.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
    const L = new Float32Array(LIGHTS * 10); for (let i = 0; i < LIGHTS; i++) { const s = slots[i % slots.length]; L.set([s[0], s[1], s[2], s[3], r(), r(), r(), r(), 0, s[4]], i * 10); }
    return { L, T: new Float32Array(T) };
  }
  function build() {
    scene = make(SCENE_V, SCENE_F); sky = make(FULL_V, SKY_F); blur = make(FULL_V, BLUR_F); final = make(FULL_V, FINAL_F); empty = gl.createVertexArray()!;
    const box = bevelBox(), { L, T } = city(), vb = gl.createBuffer(), ib = gl.createBuffer(); count = box.id.length;
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, box.v, gl.STATIC_DRAW);
    const vao = (data: Float32Array) => { const a = gl.createVertexArray()!; gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, vb); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, box.id, gl.STATIC_DRAW); const d = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, d); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); [[3, 4, 0], [4, 4, 16], [5, 2, 32]].forEach(([l, n, at]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, at); gl.vertexAttribDivisor(l, 1); }); return a; };
    lights = vao(L); towers = vao(T); gl.bindVertexArray(null); ms = gl.createFramebuffer()!; msC = gl.createRenderbuffer()!; msD = gl.createRenderbuffer()!;
    const target = (): Target => ({ f: gl.createFramebuffer()!, t: gl.createTexture()!, w: 0, h: 0 }); [sc, b1, b1x, b2, b2x] = [target(), target(), target(), target(), target()];
  }

  let kept: { quality: number; few: number; sharp: number; pace: number } | null = null, pace = 0.016, locked = false;
  let W = 0, H = 0, dpr = 1, scale = 1, quality = 1, sharp = 1, slow = 0, few = 1, dead = false, nests: number[][] = [], fresh = false, jump = true, left = -1e9, visible = false, raf = 0, last = 0;
  let want = 0, act = 0, clock = 0, fall = 0, speed = 0, beatAt = -9, strikeAt = -1, flashAt = -9, nextFlash = 0, line = -1, openAt = 0, closing = false, lamp = { x: 0, y: 0 }, view = { x: 0, y: 0 };
  const host = o.words ?? (canvas.insertAdjacentElement("afterend", document.createElement("div")) as HTMLElement), words = createWords(host, o.style), SNAP = 0.27;                                      // SNAP: the third claw has landed, the roar bursts
  const own = { x: innerWidth / 2, y: innerHeight / 2, at: -1e9 }, ptr = o.pointer ?? own, samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);
  const shape = (t: Target, w: number, h: number) => { t.w = Math.max(2, Math.round(w)); t.h = Math.max(2, Math.round(h)); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, t.w, t.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, 0); };
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const changed = w !== W || h !== H; W = w; H = h;
    dpr = Math.max(1, Math.min(devicePixelRatio || 1, 3, Math.sqrt(4.6e6 / (w * h))) * sharp); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);        // for the three claws, which are thin
    scale = Math.min(Math.max(dpr, 1), Math.sqrt((small ? 1.05e6 : 2.1e6) / (w * h))) * quality; const sw = Math.round(w * scale), sh = Math.round(h * scale);              // the scene has its own budget
    shape(sc, sw, sh); shape(b1, sw / 3, sh / 3); shape(b1x, sw / 3, sh / 3); shape(b2, sw / 10, sh / 10); shape(b2x, sw / 10, sh / 10);
    gl.bindRenderbuffer(gl.RENDERBUFFER, msC); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, sc.w, sc.h); gl.bindRenderbuffer(gl.RENDERBUFFER, msD); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, sc.w, sc.h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, msC); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, msD); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (changed) { words.fit(); land(); }
  }
  /** Where the claws land, in the units of the scene: half the height of the picture is 1, up is positive. */
  function land() {
    const A = W / H, h = H / 2, list = o.nests?.() ?? null;
    nests = list?.length === 3 ? list.map((n) => [(n.x - W / 2) / h, (h - n.y) / h, n.half / h, n.tilt, (n.left - W / 2) / h, (n.right - W / 2) / h, n.away ? 1 : 0])
      : [-1, 0, 1].map((k) => (A > 1 ? [k * A * 0.6667, 0.16, 0.36 * A, 0.087, (k - 0.5) * A * 0.6667, (k + 0.5) * A * 0.6667, 0] : [0, 0.16 - 0.52 * (k + 1), A * 1.5, 0.087, -A, A, k < 0 ? 0 : 1]));
  }
  const settling = () => clamp((act - 4.34) / 0.48), leaving = (n: number[]) => (n[6] ? 2.4 * smooth(4.62, 4.92, act) : 0);
  /** The sentence cut by the three wounds: four pieces that slide along them, then snap back around the light. */
  function pieces(since: number, settle: number): Piece[] {
    const A = W / H, h = H / 2, mix = (a: number, b: number, k: number) => a + (b - a) * k, slid = (u: number) => (u <= 0 ? 0 : since < SNAP ? 0.050 * (1 - Math.exp(-u * 16)) + 0.12 * u : 0.050 * Math.exp(-(since - SNAP) * 7));
    const cuts = [0, 1, 2].map((i) => {
      const k = i - 1, u = since - CLAWS * i - 0.03, m = smooth(0.09 * i, 0.82 + 0.09 * i, settle), n = nests[i], an = mix(1.08, n[3], m), c = Math.cos(an), d = Math.sin(an), cx = mix(k * 0.40 * Math.min(A, 1.25), n[0], m), cy = mix(-k * 0.03, n[1], m), gap = u <= 0 ? -0.6 : (0.060 * Math.exp(-(u + 0.03) * 2.3) + 0.0055) * h * 0.9 + 0.5;
      const line = Array.from({ length: 9 }, (_, j) => { const x = 2.2 - j * 0.55, y = 0.10 * (1 - x * x * 0.35) * (1 - m); return [W / 2 + (cx + c * x - d * y) * h, h - (cy + d * x + c * y) * h]; });
      return { line, gap, c, d, by: slid(u) * h };
    });
    const edge = (i: number, side: number) => cuts[i].line.map(([x, y]) => `${(x + cuts[i].d * cuts[i].gap * side).toFixed(1)}px ${(y + cuts[i].c * cuts[i].gap * side).toFixed(1)}px`);
    return [0, 1, 2, 3].map((s) => ({
      x: cuts.reduce((v, q, i) => v + (s > i ? 1 : -1) * q.by * (q.c + q.d * 0.35), 0), y: cuts.reduce((v, q, i) => v + (s > i ? 1 : -1) * q.by * (-q.d + q.c * 0.35), 0),
      clip: `polygon(${[...(s ? edge(s - 1, 1) : [`-400px -400px`, `-400px ${H + 400}px`]), ...(s < 3 ? edge(s, -1).reverse() : [`${W + 400}px ${H + 400}px`, `${W + 400}px -400px`])].join(",")})`,
    }));
  }

  const bind = (p: Prog, unit: number, name: string, t: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u[name], unit); };
  function draw(now: number) {
    if (!W) return; const A = W / H, cold = smooth(2.86, 3.08, act), since = strikeAt < 0 ? -1 : (now - strikeAt) / 1000, blast = since < 0.2 ? 0 : 1 - Math.exp(-(since - 0.2) * 2.1), t = now / 1000, roar = since < 0 ? 0 : smooth(0.20, 0.34, since) * Math.exp(-Math.max(since - 0.95, 0) * 1.7);
    const flash = clamp(Math.exp(-(now - flashAt) / 150) + 0.55 * Math.exp(-Math.abs(now - flashAt - 190) / 60)) * smooth(1.95, 2.1, act) * (1 - cold), beat = (now - beatAt) / 1000;
    const far = clamp(-act), fov = (A < 1 ? 1.06 : 1.22) * (1 + 1.7 * far * far), fx = fov / A, fy = fov, quake = smooth(1.9, 2.2, act) * (1 - cold) * (0.004 + 0.022 * flash) + (since >= 0 ? [0.022, 0.022, 0.05].reduce((v, a, i) => { const u = since - CLAWS * i; return u > 0 ? v + a * Math.exp(-u * 6) : v; }, 0.013 * roar) : 0), shx = Math.sin(t * 61) * quake + Math.sin(t * 37) * quake * 0.6, shy = Math.sin(t * 53 + 2) * quake + Math.sin(t * 29) * quake * 0.6;
    const asp = [clamp(A * 0.72, 0.56, 1.22), clamp(0.86 / A ** 0.2, 0.8, 1.05)], ax = view.x * 0.10, ay = view.y * 0.08, V = [Math.cos(ax), Math.sin(ax) * Math.sin(ay), -Math.sin(ax) * Math.cos(ay), 0, Math.cos(ay), Math.sin(ay), Math.sin(ax), -Math.cos(ax) * Math.sin(ay), Math.cos(ax) * Math.cos(ay)];
    const common = (p: Prog) => { gl.useProgram(p.p); const f = (n: string, v: number) => p.u[n] && gl.uniform1f(p.u[n], v); f("uAct", act); f("uClock", clock); f("uBeat", beat); f("uFlash", flash); f("uCold", cold); f("uBlast", blast); if (p.u.uAsp) gl.uniform2f(p.u.uAsp, asp[0], asp[1]); if (p.u.uCam) gl.uniform4f(p.u.uCam, fx, fy, shx, shy); return f; };
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.viewport(0, 0, sc.w, sc.h); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); if (act > -0.15) { const f = common(scene); gl.uniformMatrix3fv(scene.u.uView, false, V); gl.uniform2f(scene.u.uGrid, 8.4 * asp[0], 6.9 * asp[1]); gl.uniform3f(scene.u.uLamp, lamp.x * 4.2 * A * 0.6, lamp.y * 3.4, 3.4); f("uRise", 26 * (1 - Math.exp(-Math.max(act, 0) * 3.2)) - 20 - 7 * far + 2.2 * Math.sin(clock * 0.13)); f("uFall", fall);
    gl.bindVertexArray(towers); f("uKind", 1); gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0, Math.min(TOWERS, 48)); if (act > 1.8) { f("uKind", 2); gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0, Math.min(TOWERS, 48)); }
    gl.bindVertexArray(lights); f("uKind", 0); gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0, Math.round(LIGHTS * few)); }                                    // seen through the pupil there is only the sky
    common(sky); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sc.f); gl.blitFramebuffer(0, 0, sc.w, sc.h, 0, 0, sc.w, sc.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(empty); gl.useProgram(blur.p);
    const pass = (from: Target, to: Target, x: number, y: number, cut = 0) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); bind(blur, 0, "uTex", from.t); gl.uniform2f(blur.u.uStep, x / from.w, y / from.h); gl.uniform1f(blur.u.uCut, cut); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    pass(sc, b1x, 2, 0, 0.55); pass(b1x, b1, 0, 1.2); pass(b1, b1x, 1.6, 0); pass(b1x, b1, 0, 1.6); pass(b1, b2x, 2.4, 0); pass(b2x, b2, 0, 1.3); pass(b2, b2x, 1.7, 0); pass(b2x, b2, 0, 1.7);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); const g = common(final), settle = settling(), quiver = [(Math.sin(t * 47) * 0.6 + Math.sin(t * 83 + 1) * 0.4) * 0.0062 * roar, (Math.sin(t * 59 + 2) * 0.6 + Math.sin(t * 71) * 0.4) * 0.0050 * roar];   // the whole picture trembles while it roars
    // the sentence
    let word = 0; const dt = (now - openAt) / 1000;
    if (line < 0 || want < -0.25) words.hide(); else {                                             // back out of the eye in one go: no sentence stays over it
      const cut = line === 4 && since >= 0, torn = cut && since < SNAP, lid = line === 4 ? 1 : closing ? 1 - clamp(dt / 0.2) : smooth(0, 1, clamp((dt - 0.05) / 0.42)), alpha = 1 - smooth(0.06, 0.50, settle); word = lid * alpha;
      const warm = 0.42 * smooth(0.9, 1.1, act) * (1 - smooth(1.85, 2.1, act)), dim = line === 3 || torn ? 0.70 + 0.30 * (1 - cold) + cold * 0.42 * Math.exp(-Math.max(beat, 0) * 2.6) : 1, hit = cut && !torn ? Math.exp(-(since - SNAP) * 5) : 0;
      const colour = [[243, 255, 40], [234, 208, 6], [215, 132, 0]].map(([bone, gold, fl]) => (bone + (gold - bone) * warm) * dim + flash * fl + hit * 40);
      words.show(o.lines[torn ? 3 : clamp(line, 0, 4)] ?? "", colour, alpha, lid, cut ? pieces(since, settle) : null, cut ? `translate3d(${(-quiver[0] * H * 0.5).toFixed(2)}px,${(quiver[1] * H * 0.5).toFixed(2)}px,0) scale(${(1 + 0.08 * (torn ? 0 : Math.exp(-(since - SNAP) * 9))).toFixed(4)})` : "none");
    }
    bind(final, 0, "uScene", sc.t); bind(final, 1, "uB1", b1.t); bind(final, 2, "uB2", b2.t); gl.uniform2f(final.u.uRes, canvas.width, canvas.height); gl.uniform2f(final.u.uHalf, words.half.x, words.half.y); gl.uniform2f(final.u.uShake, quiver[0], quiver[1]);
    gl.uniform4fv(final.u["uNest[0]"], nests.flatMap((n) => [n[0], n[1] - leaving(n), n[2], n[3]])); gl.uniform2fv(final.u["uCol[0]"], nests.flatMap((n) => [n[4], n[5]]));
    g("uTime", t); g("uWord", word); g("uStrike", since); g("uSettle", settle); g("uGap", WAKE); g("uIn", smooth(-1, -0.8, act)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function frame(now: number) {
    if (!visible || dead) { raf = 0; return; } raf = requestAnimationFrame(frame); const dt = clamp((now - last) / 1000, 0.001, 0.05); last = now;
    if (jump) { jump = false; act = want; line = act < -0.03 ? -1 : Math.min(4, Math.floor(act + 0.02)); openAt = now - 2000; closing = false; strikeAt = act >= 4 ? now - 9000 : -1; if (line >= 0 && line < 4) on({ line }); }        // coming back to the middle of the scene: nothing is played again
    const before = act;
    act += (want - act) * (1 - Math.exp(-dt * 11)); if (Math.abs(want - act) < 1e-4) act = want; speed += (Math.abs(act - before) / dt - speed) * 0.12;
    const frozen = smooth(2.86, 3.08, act), rate = act < 1 ? 0.55 : 1; clock += dt * (rate + Math.min(speed, 2.5) * 0.9) * (1 - 0.985 * frozen); fall += dt * (1 + Math.min(speed, 3) * 1.4) * (1 - 0.992 * frozen);
    const mark = act < -0.03 ? -1 : Math.min(4, Math.floor(act + 0.02)), say = () => { line = mark; openAt = now; if (mark >= 0) on({ line }); }; if (mark !== line && !closing) { if (line < 0 || mark === 4 || line === 4) say(); else { closing = true; openAt = now; } } if (closing && now - openAt > 210) { closing = false; say(); }
    if (act >= 4 && strikeAt < 0) { strikeAt = now; on({ strike: true }); } if (act < 3.93 && strikeAt >= 0) strikeAt = -1; if (act < 4) fresh = false; else if (!fresh) { fresh = true; land(); }                  // the places are measured again just before the claws leave for them
    const near = clamp((act - 3.02) / 0.9); if (act > 3.02 && act < 4 && now - beatAt > 1150 - 430 * near) { beatAt = now; on({ beat: near }); }   // faster as the strike comes closer
    if (act > 2.08 && act < 2.9 && now > nextFlash) { flashAt = now; nextFlash = now + 2300 + Math.random() * 1700; on({ thunder: Math.random() * 1.6 - 0.8 }); } if (act < 2 || act > 2.95) nextFlash = now + 260;
    const tl = o.tilt?.() ?? null, idle = now - ptr.at > 1500, tx = idle ? (tl ? tl.x : Math.sin(now / 2600) * 0.35) : (ptr.x / W) * 2 - 1, ty = idle ? (tl ? -tl.y : Math.cos(now / 3300) * 0.25) : 1 - (ptr.y / H) * 2, k = 1 - Math.exp(-dt * 5); lamp.x += (tx - lamp.x) * k; lamp.y += (ty - lamp.y) * k; view.x += (tx - view.x) * k * 0.6; view.y += (ty - view.y) * k * 0.6;
    pace += (dt - pace) * 0.06; slow = act < 0 || locked ? 0 : dt > 0.024 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 30) { // too slow: the picture gives up some of its pixels, never the sentences. If that changes nothing, it is the browser that saves energy: the pixels come back
      slow = 0; if (kept && pace > kept.pace * 0.92) { ({ quality, few, sharp } = kept); locked = true; size(); }
      else { kept = { quality, few, sharp, pace }; if (quality > 0.55) { quality *= 0.82; size(); } else if (few > 0.5) few *= 0.8; else if (sharp > 0.6) { sharp *= 0.8; size(); } else locked = true; }
    }
    if (act > 4.98 && want >= 5 && o.nests && now - strikeAt > 1500) { words.hide(); return; }                                      // the three eyes of the page have taken over: nothing to draw
    draw(now);
  }
  const move = (e: PointerEvent) => { own.x = e.clientX; own.y = e.clientY; own.at = performance.now(); }, thumb = (e: TouchEvent) => { const t = e.touches[0]; if (t) { own.x = t.clientX; own.y = t.clientY; own.at = performance.now(); } };
  if (!o.pointer) { addEventListener("pointermove", move, { passive: true }); addEventListener("touchmove", thumb, { passive: true }); }
  const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; }, back = () => { build(); W = 0; size(); if (visible) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  canvas.addEventListener("webglcontextlost", lost); canvas.addEventListener("webglcontextrestored", back);
  const watch = new ResizeObserver(() => size()), refit = () => { if (!dead) words.fit(); }; build(); size(); watch.observe(canvas); document.fonts?.addEventListener?.("loadingdone", refit);

  return {
    /** Progress of the scene, 0 to 1. Tie it to the scroll. From -1 to 0: the city seen from outside, through the pupil, before the first sentence. */
    set(p: number) { if (p < 0) { want = Math.max(p, -1); return; } const v = clamp(p), i = Math.max(0, DESCENT_MARKS.findIndex((m, k) => k > 0 && v < m) - 1); const k = v >= 1 ? 4 : i; want = v >= 1 ? 5 : k + (v - DESCENT_MARKS[k]) / (DESCENT_MARKS[k + 1] - DESCENT_MARKS[k]); },
    /** Where the scene really is, from -1 to 5: below 0 still outside, 0 to 1 tired, 1 to 2 greedy, 2 to 3 scared, 3 to 4 waiting, 4 to 5 the strike. For the sound. */
    act: () => act,
    setVisible(v: boolean) { if (v === visible) return; visible = v; if (!v) { cancelAnimationFrame(raf); raf = 0; words.hide(); left = performance.now(); } else if (performance.now() - left > 700) jump = true; if (v && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } },
    /** Another language: same scene, other words. */
    setLines(lines: string[]) { o.lines = lines; },
    /** From 0 to 1: how far the three claws have become the three closed eyes. */
    born: () => smooth(4.74, 4.95, act),
    /** Draws one still frame of a moment (0 to 5), without moving anything. */
    pose(a: number, s: { clock?: number; beat?: number; strike?: number; flash?: number; lamp?: [number, number] } = {}) { const now = 1e6; act = want = a; clock = s.clock ?? 6 + a * 3; fall = clock * 1.3; line = a < -0.03 ? -1 : Math.min(4, Math.floor(a + 0.02)); openAt = now - 2000; closing = false; beatAt = now - (s.beat ?? 9) * 1000; strikeAt = s.strike === undefined ? -1 : now - s.strike * 1000; flashAt = now - (s.flash ?? 9) * 1000; lamp = view = { x: s.lamp?.[0] ?? 0.2, y: s.lamp?.[1] ?? 0.2 }; draw(now); },
    destroy() { dead = true; visible = false; cancelAnimationFrame(raf); watch.disconnect(); document.fonts?.removeEventListener?.("loadingdone", refit); words.clear(); if (!o.words) host.remove(); removeEventListener("pointermove", move); removeEventListener("touchmove", thumb); canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", back); [sc, b1, b1x, b2, b2x].forEach((t) => { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }); gl.deleteRenderbuffer(msC); gl.deleteRenderbuffer(msD); gl.deleteFramebuffer(ms); },
  };
}
