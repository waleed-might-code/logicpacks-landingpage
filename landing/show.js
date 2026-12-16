// LogicPacks "Marvel title": one drop -> the pool -> atoms bond into the pack (C60) -> it turns, morphs, explodes into many packs
// -> through a ring of the pack into hyperspace across your apps -> the red hourglass -> out into the business.
import * as THREE from './vendor/three.module.min.js';
import { sfx } from './sfx.js';
window.lpSfx = sfx;
import { SHAPES, C60, NA, bfsDepth, assign } from './geo.js';
window.lpShapes = SHAPES; // the quiet house draws the same packs

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ss = (a, b, x) => { const t = seg(x, a, b); return t * t * (3 - 2 * t); };
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const ein = t => t * t;
const eout = t => 1 - (1 - t) * (1 - t);
const ebk = t => { const c = .9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const eback = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const bell = (p, c, w) => { const d = (p - c) / w; return Math.abs(d) >= 1 ? 0 : Math.pow(Math.cos(d * Math.PI / 2), 2); };
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const M = matchMedia('(max-width: 760px)').matches;
const FIXT = parseFloat(new URLSearchParams(location.search).get('t') ?? '-1');
const FIXMT = parseFloat(new URLSearchParams(location.search).get('mt') ?? '-1'); // test hook: freeze a shape morph at this fraction
const FIXSH = parseInt(new URLSearchParams(location.search).get('msh') ?? '1'); // test hook: freeze the title intro at t seconds
let introDone = false, jumped = false;
const T_IMP = .72, T_RF = 1.25; // first drop hits the pool; the hanging drop starts to form
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- the score (units: vh of pinned scroll) ---------------- */
const B = {
  fallA: 4, hit: 15, rainA: 18, rainB: 34, riseA: 33, bondA: 48, lock: 76, wsA: 100,
  ws: [122, 148, 174, 200], wsB: 218, expA: 224, expB: 234, gatA: 232, gatB: 248, wordA: 250, wordB: 300, diveA: 308, dive: 346,
  tun: [368, 422, 476, 530, 584], wh: 638, whIn: 700, exitA: 734, exitB: 752, END: 758,
};
const SHOW_VH = 100, HERO_U = 280, NIGHT = new URLSearchParams(location.search).get('hero') !== 'sky';
document.body.classList.toggle('hero-dark', NIGHT);

const show = document.getElementById('show');
show.style.height = SHOW_VH + 'vh';
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
let DPR = M ? 1 : Math.min(devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(DPR);
THREE.ColorManagement.enabled = false;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
let W = innerWidth, H = innerHeight;

const rtOpt = { depthBuffer: true, type: THREE.HalfFloatType, samples: M ? 0 : 4 };
const rtS = new THREE.WebGLRenderTarget(4, 4, { ...rtOpt, samples: 0 }), rtA = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtB = new THREE.WebGLRenderTarget(4, 4, rtOpt);

const camA = new THREE.PerspectiveCamera(40, W / H, 0.05, 400);
const camB = new THREE.PerspectiveCamera(55, W / H, 0.05, 900);
const sceneA = new THREE.Scene(), dropScene = new THREE.Scene(), sceneB = new THREE.Scene();
sceneA.add(camA); sceneB.add(camB);

/* ---------------- GLSL ---------------- */
const NOISE = /* glsl */`
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+17.1; a*=.5; } return s; }
uniform float uWA; uniform vec4 uWT;
vec3 wcol(int i){ if(i==0) return vec3(.16,.42,1.); if(i==1) return vec3(.62,.26,1.); if(i==2) return vec3(.04,.86,.74); return vec3(.13,.8,.45); }
vec3 waves(vec2 q, float t){
  vec3 col = vec3(.005,.008,.02);
  float n = fbm(q*.6 + vec2(0., t*.03));
  col += vec3(.018,.03,.085)*n*2.2;
  for(int i=0;i<4;i++){
    float fi=float(i);
    float y = q.y - (fi-1.5)*.36 + .3*sin(q.x*(.8+fi*.21) + t*(.22+fi*.06) + fi*1.7) + .4*(fbm(q*vec2(.5,.8)+fi*3.1+t*.02)-.5);
    float line = .0016/(abs(y)+.0016);
    float glow = exp(-abs(y)*4.5)*.2;
    col += mix(wcol(i), uWT.rgb, uWT.a)*(line*.55+glow)*(.5+.5*sin(q.x*.7+fi*1.3+t*.25))*uWA;
  }
  return col;
}`;
// the day: a live sky over a live sea. Cloud decks at three depths (warped fbm eroded by cells, lit by marching toward the sun),
// drifting, sliding against each other with the scroll and the pointer; a sun with slow rays; near wisps you fly through.
// The sea is a real surface: crossing swells with sharp crests, ripples on top, Fresnel sky in it, depth colour, light in the crests,
// a sun road, cloud shadows, haze at the edge of sight.
const SKY = /* glsl */`
#define SKY_OCT ${M ? 4 : 5}
#define SKY_DECKS ${M ? 2 : 3}
#define SEA_OCT ${M ? 5 : 7}
#define TF .9
uniform float uHorY, uTime, uFly, uPart, uClear, uNight; uniform vec2 uPtr, uCamS, uPartC; uniform vec3 uSun;
float sn2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float cfbm(vec2 p){ float s=0., a=.5; for(int i=0;i<SKY_OCT;i++){ s+=a*sn2(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
float cell(vec2 p){ vec2 i=floor(p), f=fract(p); float d=1.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y));
  vec2 o=vec2(h21(i+g), h21(i+g+17.3)); d=min(d, length(g+o-f)); } return d; }
float cdens(vec2 p, float cover){ // one deck's density: big billows, eaten at the rim into cauliflower
  vec2 w = vec2(sn2(p*.55+3.1), sn2(p*.55+9.7))-.5;
  float d = cfbm(p + w*.9);
  d = (d-cover)/(1.-cover);
  d -= (1.-cell(p*3.2+w))*.10 + (1.-cell(p*7.5))*.045 - .07;
  return d; }
vec3 skyAt(vec2 uv, float asp, float shift){
  float t = (uv.y-uHorY)/(1.-uHorY+.001);
  vec3 col = mix(vec3(.60,.80,.97), vec3(.04,.30,.84), pow(clamp(t,0.,1.), .6));
  vec2 sd = (uv-uSun.xy)*vec2(asp,1.); float sr = length(sd), ang = atan(sd.y, sd.x);
  float rays = sn2(vec2(ang*5., uTime*.04))*sn2(vec2(ang*13.+3., -uTime*.06));
  col += vec3(1.,.97,.88)*(exp(-sr*sr*60.)*1.2 + exp(-sr*4.2)*.22 + rays*rays*exp(-sr*2.4)*.4)*uSun.z;
  float e = max(uv.y-uHorY, 0.) + .035;                     // height above the horizon: decks compress toward it
  vec2 sdir = normalize(uSun.xy - uv + vec2(1e-4));
  float clr = uClear*smoothstep(.95,.15,uv.x)*smoothstep(.25,.75,uv.y)*.16; // the words keep a patch of open blue
  for(int i=0;i<SKY_DECKS;i++){
    float fi = float(i), near = 1. + fi*.9;                 // 0 = far deck
    float ee = min(e, .46);
    vec2 p = vec2((uv.x-.5)*asp*.85, .62 + (e-ee)*1.2)/(ee + .2*near)*(1.05/near);
    p += vec2(uTime*.010*near + shift*near*1.6 + uPtr.x*.07*near + fi*5.1, uCamS.y*near + uPtr.y*.05*near + fi*3.7);
    float cover = .50 - fi*.012 + clr;
    float d = cdens(p, cover);
    float a = smoothstep(0., .16, d);
    if(a > .003){
      float od = 0.; for(int k=1;k<=3;k++) od += max(cdens(p + sdir*.11*float(k), cover), 0.);   // how much cloud the light crossed
      float T = exp(-od*3.2);
      float thick = smoothstep(.1,.55,d);
      vec3 c = mix(vec3(.50,.60,.80), vec3(1.,.985,.96), T);
      c = mix(c, vec3(.62,.71,.87), thick*(1.-T)*.55);          // the shaded heart
      c = mix(c, vec3(1.), (1.-smoothstep(0.,.22,d))*.55);       // thin rims take the light
      c += vec3(1.,.93,.8)*exp(-sr*2.6)*.3*uSun.z*(1.-thick);    // silver lining toward the sun
      float hz = exp(-max(uv.y-uHorY,0.)*7.)*(1.-fi*.3);
      c = mix(c, vec3(.83,.91,1.), hz*.6);                        // far cloud sinks into the air
      col = mix(col, c, a*(.9+.1*fi/float(SKY_DECKS)));
    }
  }
  col = mix(col, vec3(.84,.93,1.), exp(-max(uv.y-uHorY,0.)*13.)*.55);   // haze on the horizon
  if(uFly > .002){ // near wisps: the cloud you are passing through
    vec2 q = vec2((uv.x-.5)*asp, uv.y)*1.1 + vec2(uTime*.03 + uPtr.x*.3, uCamS.y*6. + uPtr.y*.2);
    float w = smoothstep(.62,.95, cfbm(q) + .25*cfbm(q*2.7+3.));
    float hole = uPart > 0. ? smoothstep(uPart*.7, uPart*1.9, length((uv-uPartC)*vec2(asp,1.))) : 1.;
    col = mix(col, vec3(1.), w*uFly*hole*.8);
  }
  return col; }
vec3 skyRef(vec3 rd, float asp){
  vec2 uv = vec2(.5 + rd.x/(abs(rd.z)+.35)*.34, uHorY + max(rd.y,0.)*(1.-uHorY)*1.15);
  return skyAt(uv, asp, 0.); }
// the sea
float seaH(vec2 p, float tm){
  vec2 q = p + 1.6*(vec2(sn2(p*.09 + tm*.02), sn2(p*.09 + 7.3 - tm*.02))-.5);
  float h = 0., a = .5, f = .21, s = 0.;
  for(int i=0;i<SEA_OCT;i++){ float fi = float(i);
    float an = .5 + fi*2.39996 + (mod(fi,2.)-.5)*.5; vec2 dir = vec2(sin(an)*.55, -cos(an)*.55 - .45); dir = normalize(dir + vec2(.35*sin(fi*1.7), 0.));
    float ph = dot(dir, q)*f + tm*sqrt(f)*1.9 + fi*1.3;
    float w = 1.-abs(sin(ph)); w = w*w*(1.5-.5*w);                // sharp crest, wide trough
    float w2 = .5+.5*sin(ph*.5 + sn2(q*f*.5)*3.);                  // sets: not every wave the same height
    h += a*w*mix(.55,1.,w2); s += a;
    q += dir*(w-.5)*a*.9;                                          // crests lean forward
    a *= .58; f *= 1.72; }
  return h/s; }
vec3 seaAt(vec2 uv, float asp){
  float tm = uTime*.55;
  vec3 rd = normalize(vec3((uv.x-.5)*asp*TF, (uv.y-uHorY)*TF, -1.));
  float hc = 2.2, t = hc/max(-rd.y, 1e-4);
  vec2 p = vec2(uPtr.x*.6, 0.) + rd.xz*t + vec2(0., -uCamS.y*90.);
  float eps = max(.03, t*.004), amp = 1.35;
  float h = seaH(p, tm), hx = seaH(p+vec2(eps,0.), tm), hz = seaH(p+vec2(0.,eps), tm);
  vec3 n = normalize(vec3(-(hx-h)*amp/eps, 1., -(hz-h)*amp/eps));
  // ripples: fine detail that dies out with distance instead of shimmering
  float rf = 1.-smoothstep(4., 60., t);
  vec2 rp = p*2.6; float re = .06;
  float r0 = sn2(rp+tm*vec2(.9,.6))+.5*sn2(rp*2.3-tm*vec2(.7,1.1)), r1 = sn2(rp+vec2(re,0.)+tm*vec2(.9,.6))+.5*sn2((rp+vec2(re,0.))*2.3-tm*vec2(.7,1.1)), r2 = sn2(rp+vec2(0.,re)+tm*vec2(.9,.6))+.5*sn2((rp+vec2(0.,re))*2.3-tm*vec2(.7,1.1));
  n = normalize(n + vec3(-(r1-r0), 0., -(r2-r0))/re*.05*rf);
  n = normalize(mix(n, vec3(0.,1.,0.), smoothstep(30., 420., t)*.86));
  vec3 r = reflect(rd, n); r.y = abs(r.y); float rz = min(r.z, -.08);
  vec2 ruv = vec2(.5 + (r.x/-rz)/(asp*TF), uHorY + (r.y/-rz)/TF);
  vec3 refl = skyAt(vec2(ruv.x, min(ruv.y, 1.6)), asp, 0.);
  float ndv = max(dot(n, -rd), 0.), fr = .02 + .98*pow(1.-ndv, 5.);
  vec3 sunD = normalize(vec3((uSun.x-.5)*asp*TF, (uSun.y-uHorY)*TF, -1.));
  // the body of the water: clear turquoise close by, deep blue far out; light scattered back out of the crests
  vec3 body = mix(vec3(.02,.42,.56), vec3(.008,.15,.40), smoothstep(3., 55., t));
  float crest = smoothstep(.45, .95, h);
  float toSun = pow(max(dot(normalize(vec3(rd.x, 0., rd.z)), normalize(vec3(sunD.x, 0., sunD.z))), 0.), 3.);
  body += vec3(.04,.62,.60)*crest*(.25+.75*toSun)*(1.-smoothstep(10.,140.,t))*.55;
  body *= .55 + .45*ndv;
  vec3 col = mix(body, refl, fr);
  float sp = max(dot(r, sunD), 0.);
  col += vec3(1.,.96,.86)*(pow(sp, 900.)*14. + pow(sp, 90.)*.55 + pow(sp, 12.)*.06)*uSun.z;   // the sun road
  col *= mix(.80, 1., smoothstep(.42, .62, cfbm(p*.035 + vec2(uTime*.01, 0.))));                // cloud shadows crossing
  { float gx = (uv.x-uPartC.x + n.x*.10)*asp, gy = uHorY-uv.y;                                   // the pack, mirrored and stretched
    col += vec3(.10,.95,.5)*exp(-gx*gx*26.)*smoothstep(0.,.05,gy)*exp(-gy*5.)*uPart*.5*(.4+.6*crest); }
  col = mix(col, vec3(.80,.91,1.), exp(-(uHorY-uv.y)*30.)*.9);                                   // haze at the edge of sight
  return col; }`;
const FS_VERT = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const fsQuad = mat => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); m.frustumCulled = false; return m; };

/* ================= SCENE A ================= */
const U = { uTime: { value: 0 }, uDark: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uShift: { value: new THREE.Vector2() }, uPaper: { value: new THREE.Color('#f5efe4') },
  uInk: { value: new THREE.Vector4(0, 0, 0, -9) }, uHorY: { value: .45 }, uSun: { value: new THREE.Vector3(.84, .9, 1) }, uPtr: { value: new THREE.Vector2() }, uCamS: { value: new THREE.Vector2() }, uFly: { value: 0 }, uPart: { value: 0 }, uPartC: { value: new THREE.Vector2(.5, .5) }, uClear: { value: 1 }, uNight: { value: 0 }, uGl: { value: Array.from({ length: 9 }, () => new THREE.Vector3(.5, .5, 0)) }, uWA: { value: .4 }, uWT: { value: new THREE.Vector4(.16, .42, 1, .5) } }; // xy: impact (buffer px), z: radius (px), w: impact time
const bgA = fsQuad(new THREE.ShaderMaterial({
  uniforms: U, depthTest: false, depthWrite: false, vertexShader: FS_VERT,
  fragmentShader: NOISE + SKY + `
  uniform vec2 uRes, uShift; uniform vec3 uGl[9]; varying vec2 vUv;
  void main(){
    float asp = uRes.x/uRes.y; vec2 uv = vUv; vec3 col;
    if(uv.y >= uHorY) col = skyAt(uv, asp, uShift.x);
    else col = seaAt(uv, asp);
    if(uNight > .5){ vec2 c = (uv-uPartC)*vec2(asp,1.); float r2 = dot(c,c);
      col = vec3(.010,.016,.028) + vec3(.0,.085,.05)*exp(-r2*1.6)*.6 + vec3(.0,.03,.05)*exp(-r2*.35)*.5;
      col += vec3(.02,.16,.09)*pow(sn2(c*1.3+vec2(uTime*.02,0.))*sn2(c*2.9-vec2(0.,uTime*.015)), 2.)*exp(-r2*.9)*.9;
      for(int i=0;i<9;i++){ vec2 g = (uv-uGl[i].xy)*vec2(asp,1.); float rr = uGl[i].z; if(rr > 0.) col += vec3(.02,.42,.22)*(exp(-dot(g,g)/(rr*rr))*.20 + exp(-dot(g,g)/(rr*rr*.16))*.10); } }
    col += (h21(gl_FragCoord.xy)-.5)*.012;
    gl_FragColor = vec4(col, 1.);
  }`,
}));
bgA.renderOrder = -10; sceneA.add(bgA);

// dust / stars
{
  const N = M ? 600 : 1400, pos = new Float32Array(N * 3), sd = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = -14 + 30 * hash(i * 3.1); pos[i * 3 + 1] = -42 + 50 * hash(i * 7.7); pos[i * 3 + 2] = -18 + 20 * hash(i * 1.3); sd[i] = hash(i * 9.1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('sd', new THREE.BufferAttribute(sd, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uDark: U.uDark, uTime: U.uTime, uPx: { value: DPR } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float sd; uniform float uTime, uPx; varying float vA, vS; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv;
      gl_PointSize = uPx*(1.2+sd*2.6)*(9./-mv.z); vA = .35+.65*abs(sin(uTime*(.6+sd)+sd*40.)); vS=sd; }`,
    fragmentShader: `uniform float uDark; varying float vA, vS; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,0.,d);
      vec3 c = mix(vec3(.7,.8,1.), vec3(.6,1.,.8), step(.85,vS)); gl_FragColor=vec4(c, a*vA*uDark*.9); }` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.visible = NIGHT; sceneA.add(pts);
}

// the river: a real water surface to the horizon. It runs off the right edge; the shore on the left creeps out as drops collect.
const Pc = V(3.2, -30, 0);
const NIMP = M ? 6 : 12, impacts = Array.from({ length: NIMP }, () => new THREE.Vector4(0, 0, -99, 0)); // fewer rings on a phone
const poolU = { uWA: U.uWA, uWT: U.uWT, uImp: { value: impacts }, uTime: U.uTime, uFill: { value: 0 }, uVis: { value: 0 }, uC: { value: new THREE.Vector2(Pc.x, Pc.z) }, uPR: { value: new THREE.Vector2(5, 2.6) },
  uDrop: { value: new THREE.Vector4(0, 0, 0, 0) }, uPack: { value: new THREE.Vector4(0, 0, 0, 0) }, uPackA: { value: 0 }, uLight: { value: new THREE.Vector3(.42, .035, -1).normalize() },
  tGhost: { value: null }, uGhost: { value: new THREE.Vector4(0, 0, 1, 1) }, uGhostA: { value: 0 }, uRes: U.uRes, uHorY: U.uHorY, uSun: U.uSun, uPtr: U.uPtr, uCamS: U.uCamS, uFly: { value: 0 }, uPart: { value: 0 }, uPartC: U.uPartC, uClear: { value: 0 }, uNight: U.uNight };
const POOL_TILT = 0;
const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
  uniforms: poolU, transparent: true, depthWrite: false,
  vertexShader: `uniform vec2 uC; varying vec3 vW;
    void main(){ vec3 p = vec3(uC.x + 30. + position.x*160., 0., uC.y - 50. - position.y*160.); vec4 w = modelMatrix*vec4(p - vec3(uC.x,0.,uC.y), 1.); vW = w.xyz;
      gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + SKY + `
  uniform vec4 uImp[${NIMP}], uDrop, uPack, uGhost; uniform float uFill, uVis, uPackA, uGhostA; uniform vec2 uC, uPR, uRes; uniform vec3 uLight; uniform sampler2D tGhost; varying vec3 vW;
  vec2 g2(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))); return -1.+2.*fract(sin(p)*43758.5453); }
  float gn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*f*(f*(f*6.-15.)+10.);
    return mix(mix(dot(g2(i),f), dot(g2(i+vec2(1,0)),f-vec2(1,0)), u.x), mix(dot(g2(i+vec2(0,1)),f-vec2(0,1)), dot(g2(i+vec2(1,1)),f-vec2(1,1)), u.x), u.y); }
  // height: rings from every drop that lands + the river's own small waves, flowing to the right
  float hgt(vec2 xz, float amp){ float h=0.;
    for(int i=0;i<${NIMP};i++){ vec4 im=uImp[i]; if(im.w<=0.) continue; float age=uTime-im.z; if(age<0.||age>6.) continue;
      float r=length((xz-im.xy)*vec2(1.,1.)); float k=r-age*1.5;
      h += im.w*sin(k*9.)*exp(-k*k*2.2)*exp(-age*.55)/(1.+r*.5); }
    h += amp*(.05*gn(xz*vec2(.55,1.1)+vec2(-uTime*.35,uTime*.05)) + .025*gn(xz*vec2(1.4,2.6)+vec2(-uTime*.6,-uTime*.1)) + .012*gn(xz*4.1-vec2(uTime*.9,0.)));
    return h; }
  // closest approach of a ray to a point: a soft reflection of a glowing body
  float glowHit(vec3 ro, vec3 rd, vec3 c, float R){ float t=max(dot(c-ro,rd),0.); float d=length(ro+rd*t-c); return exp(-d*d/(R*R)); }
  void main(){
    vec2 l = vec2(vW.x-uC.x, -(vW.z-uC.y));                  // river coords: x along the flow, y into the distance
    vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC/dist;
    float amp = 1./(1.+dist*.06);
    // shore: the left edge, wobbling, moves out as the water collects; far away it melts into the night
    float shore = -uPR.x*1.15 + gn(vec2(l.y*.22, 3.1))*1.2 + gn(vec2(l.y*.9, 7.7))*.3 - max(l.y, 0.)*.75; // a river near you, opening into a lake far out
    float m = 1. - smoothstep(16., 40., dist);
    if(m<=.003) discard;
    float e=.035, h0=hgt(l,amp), hx=hgt(l+vec2(e,0.),amp), hz=hgt(l+vec2(0.,e),amp);
    vec3 n = normalize(vec3(-(hx-h0)/e, 1., (hz-h0)/e));
    vec3 rd = reflect(-v, n);
    float ndv = max(dot(n,v),0.);
    float fres = .07 + .93*pow(1.-ndv,4.);
    // the sky it mirrors: the same blue and violet waves, plus a faint band at the horizon
    vec3 sky = skyRef(rd, uRes.x/uRes.y);
    // what lies under: a dark green body, a little light at the floor near you
    vec2 fl = l + n.xz*.8;
    float ca = pow(clamp(1.-abs(gn(fl*1.2+vec2(-uTime*.12,0.))*2.4),0.,1.),8.)*.5 + pow(clamp(1.-abs(gn(fl*2.3+vec2(uTime*.08,uTime*.1))*2.4),0.,1.),10.)*.4;
    float near = exp(-dist*.09);
    vec3 deep = vec3(.03,.24,.38) + vec3(.02,.16,.14)*near*(.4+uFill) + vec3(.45,.95,.85)*ca*near*.22*(.5+uFill);
    vec3 col = mix(deep, sky, fres);
    // the light path: a low cold light behind, broken into glitter by the waves
    float gl = max(dot(rd, uLight), 0.);
    col += vec3(1.,.98,.9)*(pow(gl, 700.)*1.2 + pow(gl, 60.)*.08 + pow(gl, 8.)*.02)*smoothstep(-7., 2., l.y);
    // the pack is already in the water: a green fullerene, latent under the surface, bent by every ring
    if(uGhostA>.001){ vec2 sp = gl_FragCoord.xy + n.xz*vec2(28.,50.)*uRes.y/900.; vec2 gq = (sp - uGhost.xy)/uGhost.zw + .5;
      if(gq.x>0.&&gq.x<1.&&gq.y>0.&&gq.y<1.){ vec4 gt = texture2D(tGhost, gq); float sh = .75+.25*sin(uTime*1.3+gq.y*9.);
        col = mix(col, vec3(.02,.46,.22), clamp(gt.g*.85*uGhostA*sh, 0., 1.)); col = mix(col, vec3(.62,1.,.74), clamp(gt.r*.85*uGhostA*sh, 0., 1.)); } }
    // the drop and the pack, mirrored
    col += vec3(.55,.8,1.)*glowHit(vW, rd, uDrop.xyz, uDrop.w*1.3)*.9*step(.001,uDrop.w);
    col += vec3(.12,.8,.42)*glowHit(vW, rd, uPack.xyz, uPack.w)*.2*uPackA;
    // rings of light where drops land
    for(int i=0;i<${NIMP};i++){ vec4 im=uImp[i]; if(im.w<=0.) continue; float age=uTime-im.z; if(age<0.||age>6.) continue;
      float rr=length(l-im.xy); float k=rr-age*1.5;
      col += vec3(.55,.95,1.)*(exp(-k*k*40.)*.45*im.w*2.*exp(-age*.8)) + vec3(.7,1.,.9)*exp(-rr*rr*5.)*exp(-age*5.)*im.w*1.5; }
    // the waterline at the shore
    
    gl_FragColor = vec4(col, m*uVis);
  }`,
}));
pool.frustumCulled = false;
// the latent pack: a ball-and-stick C60, drawn flat and turned slowly, that the water carries before anything is built
const ghost = { can: document.createElement('canvas'), tex: null, n: 0 };
ghost.can.width = ghost.can.height = M ? 256 : 384; ghost.g = ghost.can.getContext('2d');
ghost.tex = new THREE.CanvasTexture(ghost.can); ghost.tex.colorSpace = THREE.NoColorSpace; ghost.tex.minFilter = THREE.LinearFilter; ghost.tex.generateMipmaps = false;
poolU.tGhost.value = ghost.tex;
function drawGhost(yaw) {
  const g = ghost.g, Z = ghost.can.width, R = Z * .4, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(.38), sp = Math.sin(.38);
  const P = C60.pos.map(p => { const x = p.x * cy + p.z * sy, z = -p.x * sy + p.z * cy, y = p.y * cp - z * sp, z2 = p.y * sp + z * cp; return [Z / 2 + x / C60.S * R, Z / 2 - y / C60.S * R, z2 / C60.S]; });
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, Z, Z); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  C60.bonds.forEach(([a, b]) => { const A = P[a], Bb = P[b], d = (A[2] + Bb[2]) / 2; g.strokeStyle = `rgba(0,${Math.round(110 + 120 * (d * .5 + .5))},0,1)`; g.lineWidth = Z * (.009 + .006 * (d * .5 + .5)); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(Bb[0], Bb[1]); g.stroke(); });
  P.forEach(([x, y, z]) => { const k = z * .5 + .5, r = Z * (.014 + .012 * k); g.fillStyle = `rgba(${Math.round(90 + 165 * k)},255,0,1)`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  ghost.tex.needsUpdate = true;
}
pool.position.copy(Pc); pool.renderOrder = -5; sceneA.add(pool);

// rain into the pool
const rainMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN, vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vV=mv.xyz; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN, vV; void main(){ vec3 n=normalize(vN), v=normalize(-vV); float f=pow(1.-max(dot(n,v),0.),2.5);
    float sp=pow(max(dot(n,normalize(normalize(vec3(-.4,.8,.5))+v)),0.),60.); float up=smoothstep(-.3,.8,n.y)*(1.-f);
    gl_FragColor=vec4(vec3(.04,.1,.22) + vec3(.55,.78,1.)*f*1.5 + vec3(.15,.5,1.)*up*.6 + sp*1.5, 1.); }` });
const rainGeo = new THREE.SphereGeometry(1, 20, 14);
const rains = Array.from({ length: 0 }, (_, i) => {
  const m = new THREE.Mesh(rainGeo, rainMat); m.visible = false; sceneA.add(m);
  return { m, t: B.rainA + (i + .3 + hash(i) * .5) * (B.rainB - B.rainA) / 9.5, dx: (hash(i * 4.1) - .45) * (M ? 2.4 : 5), z: (hash(i * 2.7) - .5) * 1.2, r: .045 + hash(i * 5.3) * .035, fired: false };
});

const idleDrip = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), rainMat); idleDrip.visible = false; sceneA.add(idleDrip);
// splash burst
const splashU = { uT0: { value: -99 }, uTime: U.uTime, uC: { value: Pc.clone() }, uPx: { value: DPR } };
{
  const N = 320, sd = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { sd[i * 3] = hash(i * 1.7) * 6.283; sd[i * 3 + 1] = hash(i * 3.3); sd[i * 3 + 2] = hash(i * 8.9); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('sd', new THREE.BufferAttribute(sd, 3));
  const m = new THREE.ShaderMaterial({ uniforms: splashU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 sd; uniform float uT0, uTime, uPx; uniform vec3 uC; varying float vA;
      void main(){ float age=uTime-uT0; float sp=(.6+sd.y*2.4); vec3 v=vec3(cos(sd.x)*sp, 2.5+sd.z*4.5, sin(sd.x)*sp*.6);
        vec3 p = uC + v*age + vec3(0.,-6.5,0.)*age*age; p.y=max(p.y,uC.y);
        vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=uPx*(2.+sd.z*4.)*(8./-mv.z);
        vA = (age>0. && age<1.6) ? (1.-age/1.6) : 0.; }`,
    fragmentShader: `varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(.7,.85,1.), smoothstep(.5,.1,d)*vA); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; sceneA.add(p);
}

// shock ring for the lock
const ringU = { uA: { value: 0 } };
const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: ringU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float uA; varying vec2 vUv; void main(){ float d=length(vUv-.5)*2.; float r=exp(-pow((d-.86)*14.,2.))+exp(-pow((d-.76)*30.,2.))*.5;
    vec3 c=vec3(.25,1.,.55); gl_FragColor=vec4(c*r*1.1, r*uA); }` }));
ring.renderOrder = 6; sceneA.add(ring);

/* ---------------- glyphs: the headline, cut into letters once; they ride and shatter on the GPU ---------------- */
const F = '"Alexandria", system-ui, sans-serif';
const gCan = document.createElement('canvas'), gg = gCan.getContext('2d');
const gTex = new THREE.CanvasTexture(gCan); gTex.colorSpace = THREE.NoColorSpace; gTex.minFilter = THREE.LinearFilter; gTex.generateMipmaps = false;
const MAXG = 40;
const glyphGeo = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1));
const aRect = new THREE.InstancedBufferAttribute(new Float32Array(MAXG * 4), 4), aCol = new THREE.InstancedBufferAttribute(new Float32Array(MAXG * 4), 4);
aRect.setUsage(THREE.DynamicDrawUsage); aCol.setUsage(THREE.DynamicDrawUsage);
glyphGeo.setAttribute('aRect', aRect); glyphGeo.setAttribute('aCol', aCol);
const glyphs = new THREE.InstancedMesh(glyphGeo, new THREE.ShaderMaterial({
  uniforms: { map: { value: gTex }, uWipe: { value: -1e6 }, uTime: U.uTime, uSc: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false,
  vertexShader: `attribute vec4 aRect, aCol; varying vec2 vUv; varying vec4 vC; varying vec4 vR;
    void main(){ vUv = aRect.xy + uv*aRect.zw; vR = aRect; vC = aCol; gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
  // the wet wipe: the headline is there from the first frame, dry and dim; the splash runs a wet front across it (right to left),
  // a bright film on the front that bends the letters a little as it passes, and leaves them wet and lit
  fragmentShader: `uniform sampler2D map; uniform float uWipe, uTime, uSc; varying vec2 vUv; varying vec4 vC; varying vec4 vR;
    void main(){
      float x = gl_FragCoord.x, y = gl_FragCoord.y;
      float wob = (sin(y*.0075/uSc + uTime*1.6)*18. + sin(y*.0029/uSc - uTime*.7)*26.)/uSc; // a curved, slow front: no slicing
      float dfr = (x + wob - uWipe)/uSc;
      float wet = smoothstep(-10., 46., dfr);
      float film = exp(-pow((dfr-16.)/40., 2.));
      float slope = -(dfr-16.)/40.*film; // the lens: letters bulge and bend smoothly under the passing film
      vec2 uv = vUv + vec2(slope*.018, film*.014) * vR.zw;
      uv = clamp(uv, vR.xy, vR.xy + vR.zw);
      float a = texture2D(map, uv).a; float A = a*vC.a*mix(.13, 1., wet);
      float sh = 0.; vec2 px = vR.zw*vec2(.05,.045); for(int i=0;i<8;i++){ float an=float(i)*.7854; vec2 o=vec2(cos(an),sin(an)); sh += texture2D(map, clamp(uv+o*px, vR.xy, vR.xy+vR.zw)).a + texture2D(map, clamp(uv+o*px*.5+vec2(0.,px.y*.4), vR.xy, vR.xy+vR.zw)).a; }
      sh = smoothstep(0., 1., sh/16.)*vC.a*mix(.13, 1., wet);
      float lum = dot(vC.rgb, vec3(.3,.6,.1)); vec4 shc = lum > .55 ? vec4(.02,.18,.46,.26) : vec4(1.,1.,1.,.7);
      if(max(A, sh*shc.a) < .004) discard;
      vec3 c = mix(vC.rgb*vec3(.5,.62,.75), vC.rgb, wet) + vec3(.6,1.,.9)*film*.55 + vec3(.8,.95,1.)*max(slope,0.)*.5;
      float sa = sh*shc.a*(1.-A);
      gl_FragColor = vec4(mix(shc.rgb, c, A/max(A+sa, 1e-3)), A + sa); }`,
}), MAXG);
glyphs.frustumCulled = false; glyphs.renderOrder = 30;
const glyphGroup = new THREE.Group(); glyphGroup.add(glyphs);
const glyphCam = new THREE.PerspectiveCamera(40, 1, .1, 10), glyphScene = new THREE.Scene(); glyphScene.add(glyphCam); glyphCam.add(glyphGroup); // the words sit above the water, never inside its lens
const GD = 3.5; // plane distance in front of the camera

/* ---------------- the drop ---------------- */
const HU = { tScene: { value: rtS.texture }, uRes: { value: new THREE.Vector2(1, 1) }, uStretch: { value: 0 }, uPinch: { value: 0 }, uWob: { value: .04 }, uTime: U.uTime,
  uScale: { value: 1 }, uDark: U.uDark, uRefr: { value: .06 }, uSquash: { value: 0 } };
const drop = new THREE.Mesh(new THREE.SphereGeometry(1, M ? 64 : 96, M ? 48 : 72), new THREE.ShaderMaterial({ uniforms: HU,
  vertexShader: `uniform float uStretch, uPinch, uWob, uTime, uScale, uSquash; varying vec3 vN, vV;
  void main(){
    vec3 s = normalize(position); vec3 d = s; float top = max(s.y,0.);
    d.xz *= 1. - uPinch*top*top*top*.85; d.y += uPinch*.55*pow(top,5.);
    d.y *= 1. + uStretch - uSquash; d.xz *= 1. + uSquash*.6;
    d += s*sin(s.x*4.+uTime*2.1)*sin(s.y*3.3+uTime*1.7)*sin(s.z*4.4+uTime*2.6)*uWob;
    vec4 mv = modelViewMatrix*vec4(d*uScale,1.); vV = mv.xyz; vN = normalize(normalMatrix*s); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D tScene; uniform vec2 uRes; uniform float uDark, uRefr, uTime; varying vec3 vN, vV;
  void main(){
    vec3 n=normalize(vN), v=normalize(-vV); float ndv=max(dot(n,v),0.); float fres=pow(1.-ndv,2.6);
    // a drop is a lens: the world shows through it upside down and magnified
    vec2 suv=gl_FragCoord.xy/uRes; vec2 off = n.xy*uRefr*(.5+1.6*(1.-ndv));
    vec3 refr = vec3(texture2D(tScene, suv+off).r, texture2D(tScene, suv+off*1.06).g, texture2D(tScene, suv+off*1.12).b);
    float upper = smoothstep(-.3,.8,n.y)*(1.-fres);
    vec3 col = refr*.85 + vec3(.06,.12,.22)*(1.-fres);
    col += vec3(.12,.55,.9)*upper*.45 + vec3(.2,1.,.6)*upper*upper*.22;          // the pool's light, flipped into the top of the drop
    float foc = exp(-dot(n.xy-vec2(.12,-.58), n.xy-vec2(.12,-.58))*16.);            // light focused at the bottom
    col += vec3(.6,1.,.8)*foc*.9;
    col += mix(vec3(.5,.8,1.), vec3(.45,1.,.7), smoothstep(.3,-.6,n.y))*fres*.95;   // rim: cold on top, the pool's green below
    vec3 L1=normalize(vec3(-.45,.75,.55)); float nh=max(dot(n,normalize(L1+v)),0.);
    col += pow(nh,160.)*2.6 + pow(nh,18.)*.12;
    float nh2=max(dot(n,normalize(normalize(vec3(.6,-.2,.7))+v)),0.); col += pow(nh2,70.)*vec3(.6,.8,1.)*.6;
    gl_FragColor=vec4(col,1.); }` }));
drop.frustumCulled = false; dropScene.add(drop);

/* ---------------- the pack: atoms + bonds, glowing like the old hero ---------------- */
const atomGeo = new THREE.IcosahedronGeometry(1, 2), bondGeo = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
const molU = { uTime: U.uTime, uPx: { value: DPR } };
// atoms: glowing green beads; "wet" atoms are still water (glass beads with a cold rim) and cool into green as they bond
const makeAtomMat = wetOn => new THREE.ShaderMaterial({ uniforms: { ...molU, uGlow: { value: 1 } }, defines: wetOn ? { WET: 1 } : {},
  vertexShader: `varying vec3 vN, vV, vC; varying float vWet;
    #ifdef WET
    attribute float aWet;
    #endif
    void main(){ vec4 mv = modelViewMatrix*instanceMatrix*vec4(position,1.); vV=mv.xyz;
    vN = normalize(normalMatrix*mat3(instanceMatrix)*normal);
    #ifdef USE_INSTANCING_COLOR
      vC = instanceColor;
    #else
      vC = vec3(.13,.77,.37);
    #endif
    #ifdef WET
      vWet = aWet;
    #else
      vWet = 0.;
    #endif
    gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform float uGlow; varying vec3 vN, vV, vC; varying float vWet; void main(){ vec3 n=normalize(vN), v=normalize(-vV); float ndv=max(dot(n,v),0.);
    float sp=pow(max(dot(n,normalize(normalize(vec3(-.4,.7,.6))+v)),0.),50.);
    vec3 col = vC*(.55+.6*ndv)*uGlow + mix(vC, vec3(.85,1.,.9), .6)*pow(1.-ndv,2.)*1.3 + sp*.9;
    if(vWet>0.){
      float f = pow(1.-ndv,2.2); float sp2 = pow(max(dot(n,normalize(normalize(vec3(-.4,.7,.6))+v)),0.),160.);
      float rim = pow(max(dot(n,normalize(normalize(vec3(.6,-.4,.3))+v)),0.),20.);
      vec3 glass = vec3(.07,.15,.2)*(.6+.4*ndv) + vec3(.55,.82,1.)*pow(1.-ndv,2.2)*1.35 + sp2*2. + rim*vec3(.6,.9,1.)*.6 + vec3(.5,1.,.85)*pow(ndv,8.)*.22; // clear water: a lens, not a marble
      col = mix(col, glass, vWet);
    }
    gl_FragColor = vec4(col,1.); }` });
const atomMat = makeAtomMat(false), atomMatW = makeAtomMat(true);
const bondMat = new THREE.ShaderMaterial({ uniforms: { uGlow: { value: 1 } },
  vertexShader: `varying vec3 vN, vV; varying float vY; void main(){ vec4 mv = modelViewMatrix*instanceMatrix*vec4(position,1.); vV=mv.xyz; vY=position.y+.5;
    vN = normalize(normalMatrix*mat3(instanceMatrix)*normal); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform float uGlow; varying vec3 vN, vV; varying float vY; void main(){ vec3 n=normalize(vN), v=normalize(-vV); float ndv=abs(dot(n,v));
    vec3 col = mix(vec3(.08,.55,.27), vec3(.53,.94,.67), ndv)*(.7+.5*ndv)*uGlow;
    gl_FragColor = vec4(col,1.); }` });
const glowMat = new THREE.ShaderMaterial({ uniforms: { ...molU, uA: { value: 1 }, uSize: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float aS; uniform float uPx, uSize; varying float vS; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv;
    gl_PointSize = uPx*uSize*aS*260./-mv.z; vS=aS; }`,
  fragmentShader: `uniform float uA; varying float vS; void main(){ float d=length(gl_PointCoord-.5)*2.; float a = exp(-d*d*5.)*.55 + exp(-d*18.)*.6;
    gl_FragColor = vec4(vec3(.35,1.,.6)*a*uA*step(.001,vS), 1.); }` });

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(), _p = V(), _d = V(), _Y = V(0, 1, 0);
class Mol {
  constructor(parent, maxBonds = 90, opt = {}) {
    this.g = new THREE.Group(); parent.add(this.g);
    this.wet = null; let ag = atomGeo;
    if (opt.wet) { ag = atomGeo.clone(); this.wet = new Float32Array(NA); ag.setAttribute('aWet', new THREE.InstancedBufferAttribute(this.wet, 1).setUsage(THREE.DynamicDrawUsage)); }
    this.atoms = new THREE.InstancedMesh(ag, opt.wet ? atomMatW : atomMat, NA); this.atoms.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.atoms.setColorAt(0, new THREE.Color()); this.atoms.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.bonds = new THREE.InstancedMesh(bondGeo, bondMat, maxBonds); this.bonds.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.atoms.frustumCulled = this.bonds.frustumCulled = false;
    this.g.add(this.atoms, this.bonds);
    this.gPos = new Float32Array(NA * 3); this.gS = new Float32Array(NA);
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(this.gPos, 3)); gg.setAttribute('aS', new THREE.BufferAttribute(this.gS, 1));
    this.glowMat = opt.glowMat || glowMat;
    this.glow = new THREE.Points(gg, this.glowMat); this.glow.frustumCulled = false; this.g.add(this.glow);
    this.pos = Array.from({ length: NA }, () => V()); this.scale = new Float32Array(NA).fill(1); this.col = Array.from({ length: NA }, () => new THREE.Color('#22c55e'));
    this.bondList = []; this.grow = []; this.atomR = opt.atomR || .062; this.bondR = opt.bondR || .016;
  }
  commit() {
    for (let i = 0; i < NA; i++) {
      const s = this.scale[i] * this.atomR; _m.makeScale(s, s, s).setPosition(this.pos[i]); this.atoms.setMatrixAt(i, _m); this.atoms.setColorAt(i, this.col[i]);
      this.gPos[i * 3] = this.pos[i].x; this.gPos[i * 3 + 1] = this.pos[i].y; this.gPos[i * 3 + 2] = this.pos[i].z; this.gS[i] = this.scale[i] * (this.wet ? 1 - this.wet[i] : 1);
    }
    this.atoms.instanceMatrix.needsUpdate = true; this.atoms.instanceColor.needsUpdate = true; if (this.wet) this.atoms.geometry.attributes.aWet.needsUpdate = true;
    this.glow.geometry.attributes.position.needsUpdate = true; this.glow.geometry.attributes.aS.needsUpdate = true;
    let n = 0;
    for (let k = 0; k < this.bondList.length; k++) {
      const gr = this.grow[k]; if (gr <= .002) continue; const [a, b, from] = this.bondList[k];
      const pa = from ? this.pos[b] : this.pos[a], pb = from ? this.pos[a] : this.pos[b];
      _d.subVectors(pb, pa); const L = _d.length() * gr; if (L < 1e-4) continue; _d.normalize();
      _q.setFromUnitVectors(_Y, _d); _p.copy(pa).addScaledVector(_d, L / 2); _s.set(this.bondR, L, this.bondR);
      _m.compose(_p, _q, _s); this.bonds.setMatrixAt(n++, _m);
    }
    this.bonds.count = n; this.bonds.instanceMatrix.needsUpdate = true;
  }
}

// main pack
const Cc = V(Pc.x, Pc.y + 2.4, 0);
const pack = new THREE.Group(); pack.position.copy(Cc); sceneA.add(pack);
const spin = new THREE.Group(); pack.add(spin); // rotation lives here
const main = new Mol(spin, 380, { atomR: .066, bondR: .017, wet: true });
// cores: the old hero's black glossy heart, one per shape
const coreMat = (rim, glass = false) => new THREE.ShaderMaterial({ uniforms: { uRim: { value: new THREE.Color(rim) }, uFlat: { value: 0 }, uPulse: { value: 0 }, uTime: U.uTime, uGlass: { value: glass ? 1 : 0 }, uFade: { value: 1 } }, transparent: glass, depthWrite: !glass, side: glass ? THREE.DoubleSide : THREE.FrontSide,
  vertexShader: `varying vec3 vN, vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vV=mv.xyz; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 uRim; uniform float uFlat, uPulse, uTime, uGlass, uFade; varying vec3 vN, vV;
    void main(){ vec3 n = normalize(vN); if(uFlat>.5) n = normalize(cross(dFdx(vV), dFdy(vV)));
      vec3 v = normalize(-vV); float ndv=max(dot(n,v),0.); float f = pow(1.-ndv,3.);
      float sp = pow(max(dot(n,normalize(normalize(vec3(-.5,.8,.6))+v)),0.),90.);
      float sp2 = pow(max(dot(n,normalize(normalize(vec3(.7,-.2,.5))+v)),0.),30.);
      float spk = uFlat>.5 ? pow(max(dot(n,normalize(normalize(vec3(-.5,.8,.6))+v)),0.),400.)*.35 : sp*.55;
      vec3 col = vec3(.006,.022,.014) + uRim*.035*(1.+uPulse*3.) + uRim*f*(uFlat>.5 ? .35 : .75) + spk + sp2*uRim*.2;
      gl_FragColor = uGlass > .5 ? ${NIGHT ? 'vec4(vec3(.03,.30,.17)*(.25+.75*f) + uRim*f*.4 + spk*.7, (.10 + f*.42)*uFade)' : 'vec4(vec3(.78,.92,1.)*(.55+.45*f) + uRim*f*.2 + spk*.9, (.14 + f*.5)*uFade)'} : vec4(col,1.); }` });
const cores = [
  new THREE.Mesh(new THREE.IcosahedronGeometry(SHAPES[0].S * .8, 10), coreMat('#22c55e', true)),
  new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).scale(...Array(3).fill(SHAPES[1].S * 2 / Math.sqrt(3) * .96)), coreMat('#22c55e', true)),
  new THREE.Mesh(new THREE.TetrahedronGeometry(SHAPES[2].S * .95), coreMat('#22c55e', true)),
  new THREE.Mesh(new THREE.OctahedronGeometry(SHAPES[3].S * .95), coreMat('#22c55e', true)),
];
cores.forEach((c, i) => { c.material.uniforms.uFlat.value = i ? 1 : 0; spin.add(c); });
// the shell wire of the old hero (geodesic), faint
const shell = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(SHAPES[0].S * 1.18, 2)),
  new THREE.LineBasicMaterial({ color: 0x22c55e, transparent: true, opacity: .0, blending: THREE.AdditiveBlending, depthWrite: false }));
spin.add(shell);
// halo behind the pack (cheap bloom)
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color('#22c55e') } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float uA; uniform vec3 uC; varying vec2 vUv; void main(){ float d=length(vUv-.5)*2.; float a=exp(-d*d*3.2)*.42 + exp(-d*d*14.)*.25; gl_FragColor=vec4(uC*a*uA,1.); }` }));
halo.renderOrder = -2; pack.add(halo); halo.visible = false;
// ambient motes (old hero: 200 particles)
const motes = (() => {
  const N = 200, p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const r = 2.2 + hash(i * 3.3) * 3.6, t = hash(i * 1.1) * 6.283, f = Math.acos(2 * hash(i * 7.7) - 1); p[i * 3] = r * Math.sin(f) * Math.cos(t); p[i * 3 + 1] = r * Math.cos(f); p[i * 3 + 2] = r * Math.sin(f) * Math.sin(t); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ color: 0x86efac, size: .035, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(g, m); pack.add(pts); return pts;
})();

// state for the main pack
const PK = { shape: 0, from: SHAPES[0].pos.map(p => p.clone()), to: SHAPES[0].pos.map(p => p.clone()), bonds: SHAPES[0].bonds.map(b => [...b]), old: [], t0: -99, dur: .9,
  manual: -1, depth: bfsDepth(SHAPES[0].bonds), atomOf: [...Array(NA).keys()], expClick: 0, expT: 0,
  scFrom: SHAPES[0].sc.slice(), scTo: SHAPES[0].sc.slice(), rodFrom: 1, rodTo: 1, snapped: true, spinDir: 1 };
const riseStart = Array.from({ length: NA }, () => V());
const riseAt = i => B.riseA + 1 + hash(i * 2.9) * 14;
const leftF = new Array(NA).fill(false);
function setShape(si, now) {
  if (si === PK.shape) return;
  const tgt = SHAPES[si];
  const cur = main.pos.map(p => p.clone());
  const a = assign(cur, tgt.pos); // atom -> target index
  const inv = []; a.forEach((t, i) => inv[t] = i);
  PK.old = PK.bonds; PK.bonds = tgt.bonds.map(([x, y]) => [inv[x], inv[y]]);
  PK.from = cur; PK.to = a.map(t => tgt.pos[t].clone()); PK.atomOf = inv;
  PK.scFrom = Array.from(main.scale); PK.scTo = a.map(t => tgt.sc[t]); PK.rodFrom = main.bondR / .017; PK.rodTo = tgt.rod;
  PK.prev = PK.shape; PK.shape = si; PK.t0 = now; PK.snapped = false; PK.spinDir = si > PK.prev ? 1 : -1;
  sfx.play('shimmer', .7); sfx.play('whoosh', .7, .6, 400, 2600);
  shapesUI.forEach((b, i) => b.classList.toggle('on', i === si));
}

// windows on faces: real apps, at depth
const HIDE = (window.LPflags && window.LPflags.hide) || []; // flags.js: apps kept off the page; a face never stays empty
const APPS = ['openseo', 'plausible', 'n8n', 'excalidraw', 'umami-live', 'listmonk-dash', 'listmonk-campaigns'].filter(a => !HIDE.includes(a));
const appTex = {}, hiTex = {};
const WIN_FRAG = `uniform sampler2D map; uniform float uA, uTexA, uPlaneA, uLit, uDist, uGlowW, uR, uShape, uShapeR, uRot, uBz, uExpo, uNight; uniform vec3 uEdge; varying vec2 vUv; varying vec3 vWN, vWP;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  float sdTri(vec2 p, float r){ const float k=1.7320508; p.x=abs(p.x)-r; p.y=p.y+r/k; if(p.x+k*p.y>0.) p=vec2(p.x-k*p.y,-k*p.x-p.y)/2.; p.x-=clamp(p.x,-2.*r,0.); return -length(p)*sign(p.y); }
  float sdHex(vec2 p, float r){ const vec3 k=vec3(-.866025404,.5,.577350269); p=abs(p); p-=2.*min(dot(k.xy,p),0.)*k.xy; p-=vec2(clamp(p.x,-k.z*r,k.z*r),r); return length(p)*sign(p.y); }
  void main(){
    vec2 p = (vUv-.5)*vec2(uPlaneA,1.); float r=uR, d;
    if(uShape < .5){ vec2 hb = vec2(uPlaneA,1.)*.5; vec2 q = abs(p)-(hb-r); d = length(max(q,0.)) + min(max(q.x,q.y),0.) - r; }
    else { float c=cos(uRot), s=sin(uRot); vec2 q = mat2(c,-s,s,c)*p; d = (uShape < 1.5 ? sdTri(q, uShapeR-r*1.7) : sdHex(q, uShapeR-r)) - r; }
    if(d > 0.) discard;
    if(h(gl_FragCoord.xy) > uA) discard;
    vec2 cu = vUv;
    if(uPlaneA > uTexA){ cu.y = 1.-(1.-cu.y)*(uTexA/uPlaneA); } else { cu.x = .08*(1.-uPlaneA/uTexA) + cu.x*(uPlaneA/uTexA); }
    vec3 c = texture2D(map, cu).rgb;
    // dark glass: light app screens turned to their night version (lightness flipped, hues kept), tinted green
    if(uNight>.001){ float Y=dot(c,vec3(.299,.587,.114)), I=dot(c,vec3(.596,-.274,-.322)), Q=dot(c,vec3(.211,-.523,.312));
      Y = .035 + .8*pow(1.-Y, 1.35); vec3 d = vec3(Y+.956*I+.621*Q, Y-.272*I-.647*Q, Y-1.106*I+1.703*Q);
      float L=dot(d,vec3(.299,.587,.114)); d = mix(max(d,0.), L*vec3(.45,1.,.72)*1.25, .4); c = mix(c, d, uNight); }
    // a lit screen, not white paper: whites sit well under the glow
    // a lit screen: whites at ~0.9, contrast kept, a faint glow of its own
    c = pow(c, vec3(1.08))*uExpo;
    vec3 v = normalize(cameraPosition - vWP); float ndv = abs(dot(normalize(vWN), v));
    c *= mix(1., .42 + .58*pow(ndv,.8), uLit); c = c*(1.+uGlowW) + c*c*.06;
    // dark glass bezel round the screen, a cold sheen on it, a thin lit edge
    float inner = 1. - smoothstep(-uBz-.003, -uBz+.003, d);
    vec3 bz = vec3(.01,.022,.02) + uEdge*.06 + vec3(.55,.85,.75)*pow(1.-ndv,3.)*.16;
    vec3 col = mix(bz, c, inner);
    col += uEdge*exp(d*150.)*.6 + vec3(.8,1.,.9)*exp(-abs(d+uBz)*500.)*.05;
    col += vec3(.7,.9,.85)*smoothstep(.95,1.25,vUv.x+vUv.y*.6)*.05;
    float fog = uDist>0. ? smoothstep(uDist, uDist*.35, length(cameraPosition - vWP)) : 1.;
    gl_FragColor = vec4(col*fog, 1.);
  }`;
const WIN_VERT = `varying vec2 vUv; varying vec3 vWN, vWP; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vWP=w.xyz; vWN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const winMat = (edge = '#86efac', lit = 1, dist = 0) => new THREE.ShaderMaterial({ uniforms: { map: { value: null }, uA: { value: 1 }, uTexA: { value: 1.6 }, uPlaneA: { value: 1.6 }, uLit: { value: lit }, uDist: { value: dist }, uGlowW: { value: 0 }, uR: { value: .045 }, uEdge: { value: new THREE.Color(edge) }, uShape: { value: 0 }, uShapeR: { value: .4 }, uRot: { value: 0 }, uBz: { value: .03 }, uExpo: { value: .93 }, uNight: { value: 0 } },
  vertexShader: WIN_VERT, fragmentShader: WIN_FRAG, side: THREE.DoubleSide });
const winGeo = new THREE.PlaneGeometry(1, 1);
const faceWins = SHAPES.map(() => []); // per shape
const faceGroups = SHAPES.map(() => { const g = new THREE.Group(); spin.add(g); g.visible = false; return g; });
function faceBasis(n, hint) {
  let up0 = Math.abs(n.y) > .92 ? V(0, 0, -Math.sign(n.y)) : V(0, 1, 0);
  if (hint) up0 = Math.abs(hint.dot(n)) > .92 ? V(1, -1, 0).normalize() : hint.clone();
  const up = up0.clone().addScaledVector(n, -up0.dot(n)).normalize(), right = V().crossVectors(up, n).normalize();
  return new THREE.Matrix4().makeBasis(right, up, n);
}
function addWin(si, tex, c, basis, w, aspect, n, opt = {}) {
  const mat = winMat(opt.edge || '#86efac', 0); const m = new THREE.Mesh(winGeo, mat);
  m.position.copy(c); m.quaternion.setFromRotationMatrix(basis); m.scale.set(w, w / aspect, 1);
  const U2 = mat.uniforms; U2.uPlaneA.value = aspect; U2.map.value = tex; U2.uTexA.value = tex.image.width / tex.image.height;
  U2.uGlowW.value = 0; U2.uR.value = opt.r ?? .04; U2.uShape.value = opt.shape || 0; U2.uShapeR.value = opt.shapeR || .4; U2.uRot.value = opt.rot || 0;
  U2.uBz.value = opt.bz ?? .045; U2.uExpo.value = opt.expo ?? .93; U2.uNight.value = opt.night ?? 0; // real, lit screens: a workspace you can read
  faceGroups[si].add(m); faceWins[si].push({ m, mat, n, w, a: aspect, c: c.clone(), q: m.quaternion.clone(), turn: !!opt.turn });
}
// one app per face, chosen so every visible face is a bright, readable screen
const FACE_APPS = [
  ['openseo', 'plausible', 'n8n', 'excalidraw', 'umami-live', 'listmonk-dash'],
  ['openseo', 'n8n', 'plausible', 'excalidraw', 'umami-live', 'listmonk-dash'],
  ['plausible', 'n8n', 'excalidraw', 'openseo'],
  ['openseo', 'plausible', 'n8n', 'excalidraw', 'umami-live', 'listmonk-dash', 'listmonk-campaigns', 'openseo'],
].map(l => l.map(a => HIDE.includes(a) ? 'listmonk-campaigns' : a));
// angle of a face corner in the face's own frame (so a clipped window lines up with the real edges)
function cornerAngle(B0, c, v) { const rt = V().setFromMatrixColumn(B0, 0), up = V().setFromMatrixColumn(B0, 1), d = v.clone().sub(c); return Math.atan2(d.dot(up), d.dot(rt)); }
function buildFaceWindows() {
  SHAPES.forEach((s, si) => {
    let ai = 0;
    s.faces.forEach((f, fi) => {
      const B0 = faceBasis(f.n, si === 2 ? V(1, 1, 1).normalize() : null);
      if (si === 0) { // fullerene: the hexagons are screens, flush in their faces; the ones that face you light up
        if (f.pent) return;
        const b = s.S * 2 / 4.956, w = b * 2.1;
        addWin(si, appTex[FACE_APPS[0][(ai++) % 6]], f.c.clone().addScaledVector(f.n, -.07), B0, w, 1, f.n,
          { turn: true, r: .02, shape: 2, shapeR: .476 * .866 * .78, rot: cornerAngle(B0, f.c, s.pos[f.idx[0]]), bz: .03, expo: .95 });
        return;
      }
      if (si === 1) { // cube: edge to edge in a dark glass bezel
        const edge = s.S * 2 / Math.sqrt(3), w = edge * .93;
        addWin(si, appTex[FACE_APPS[1][fi % 6]], f.c.clone().addScaledVector(f.n, .015), B0, w, 1, f.n, { r: .035, bz: .05, expo: .94 });
        return;
      }
      // triangles: the window is the face, clipped to it, in its plane
      const edge = si === 2 ? s.S * Math.sqrt(8 / 3) : s.S * Math.SQRT2, w = edge * 1.2;
      const cv = s.corners.find(v => Math.abs(v.clone().sub(f.c).dot(f.n)) < 1e-3 * s.S * 10) || s.corners[0];
      addWin(si, appTex[FACE_APPS[si][fi % FACE_APPS[si].length]], f.c.clone().addScaledVector(f.n, .015), B0, w, 1, f.n,
        { r: .02, shape: 1, shapeR: (.5 / 1.2) * .95, rot: cornerAngle(B0, f.c, cv) - Math.PI / 2, bz: .035, expo: .94 });
    });
  });
}

/* ---------------- many packs ---------------- */
const NSM = M ? 6 : 8;
const HOMES = M ? [[-1.6, 2.75, -.4, .40], [1.6, 2.3, -2.6, .40], [1.85, -2.5, .2, .42], [-1.7, -2.3, -.3, .44], [-2.0, .3, -3.2, .32], [2.05, -.1, -1.8, .30]]
  : [[-5.9, 1.25, -.4, .60], [-2.6, 2.3, -3.6, .52], [3.0, 2.0, -.9, .50], [6.3, .6, 0, .58], [-3.9, -1.75, .5, .58], [4.1, -1.95, .5, .56], [-7.6, -1.6, -3.2, .46], [8.1, 2.7, -4.6, .46]];
const smallGlow = glowMat.clone(); smallGlow.uniforms = { uPx: molU.uPx, uA: { value: 1 }, uSize: { value: .62 } };
const smalls = Array.from({ length: NSM }, (_, i) => {
  const sh = SHAPES[[0, 1, 0, 2, 3, 0, 1, 2, 0, 3, 1, 0, 2, 0, 3][i % 15]];
  const mol = new Mol(sceneA, sh.bonds.length, { atomR: .10, bondR: .032, glowMat: smallGlow });
  sh.pos.forEach((p, k) => { mol.pos[k].copy(p); mol.col[k].set(HOMES[i][2] < -2.5 ? '#12864a' : '#22c55e'); mol.scale[k] = sh.sc[k]; }); mol.bondR *= sh.rod;
  mol.bondList = sh.bonds.map(([a, b]) => [a, b, 0]); mol.grow = mol.bondList.map(() => 1); mol.commit();
  mol.g.visible = false;
  const hm = HOMES[i], home = V(hm[0], hm[1], hm[2]);
  return { mol, home, s: hm[3], rot: V(hash(i) * 6, hash(i * 3) * 6, 0), spin: .2 + hash(i * 7) * .5, R: sh.S, hov: 0 };
});
// packs bond to each other: rods like the pack's own, grown one by one, each snapping shut with a flash
const netPairs = [];
for (let i = 0; i < NSM; i++) { const d = smalls.map((s, j) => [s.home.distanceTo(smalls[i].home), j]).sort((a, b) => a[0] - b[0]); for (const [, j] of d.slice(1, 2)) if (!netPairs.some(([x, y]) => (x === j && y === i) || (x === i && y === j))) netPairs.push([i, j]); if (i < (M ? 4 : 6)) netPairs.push([i, -1]); }
netPairs.forEach((p, k) => { p.t = B.gatB - 2 + (k / netPairs.length) * 16; p.fired = false; });
const NET_END = Math.max(...netPairs.map(p => p.t)) + 4.5; // the last bond between packs snaps shut here
const netMat = new THREE.ShaderMaterial({ uniforms: { uA: { value: 1 } },
  vertexShader: `varying vec3 vN, vV, vC; void main(){ vec4 mv = modelViewMatrix*instanceMatrix*vec4(position,1.); vV=mv.xyz; vN = normalize(normalMatrix*mat3(instanceMatrix)*normal);
    #ifdef USE_INSTANCING_COLOR
      vC = instanceColor;
    #else
      vC = vec3(1.);
    #endif
    gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform float uA; varying vec3 vN, vV, vC; void main(){ vec3 n=normalize(vN), v=normalize(-vV); float ndv=abs(dot(n,v));
    vec3 col = mix(vec3(.08,.55,.27), vec3(.53,.94,.67), ndv)*(.7+.5*ndv)*vC.r + vec3(.7,1.,.8)*vC.g;
    gl_FragColor = vec4(col*uA,1.); }` });
const net = new THREE.InstancedMesh(bondGeo, netMat, netPairs.length); net.instanceMatrix.setUsage(THREE.DynamicDrawUsage); net.frustumCulled = false;
net.setColorAt(0, new THREE.Color(1, 0, 0)); sceneA.add(net);
const netBeads = new THREE.InstancedMesh(atomGeo, atomMat, netPairs.length * 2); netBeads.instanceMatrix.setUsage(THREE.DynamicDrawUsage); netBeads.frustumCulled = false;
netBeads.setColorAt(0, new THREE.Color('#22c55e')); sceneA.add(netBeads);

// explosion particles: the pack opens into a field, the field becomes many packs
const NP = M ? 2600 : 5200;
const partU = { uExp: { value: 0 }, uGat: { value: 0 }, uTime: U.uTime, uPx: { value: DPR }, uMain: { value: new THREE.Matrix4() }, uC: { value: Cc.clone() },
  uPC: { value: Array.from({ length: 16 }, () => V()) }, uPS: { value: new Array(16).fill(.3) }, uA: { value: 0 } };
{
  const home = new Float32Array(NP * 3), dir = new Float32Array(NP * 3), loc = new Float32Array(NP * 4);
  const L = C60.pos, Bd = C60.bonds;
  for (let i = 0; i < NP; i++) {
    let p;
    if (i % 3 === 0) p = L[i % NA].clone().add(V(hash(i) - .5, hash(i * 2) - .5, hash(i * 3) - .5).multiplyScalar(.12));
    else { const [a, b] = Bd[i % Bd.length]; p = L[a].clone().lerp(L[b], hash(i * 1.7)); }
    home.set([p.x, p.y, p.z], i * 3);
    const y = 1 - 2 * (i + .5) / NP, r = Math.sqrt(1 - y * y), th = i * 2.39996, R = 2.6 + Math.pow(hash(i * 5.1), .6) * 7;
    dir.set([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R], i * 3);
    const pi = i % (NSM + 1); // 0..NSM-1 small packs, NSM = main
    const lp = L[(i * 7) % NA].clone().normalize().multiplyScalar(.92 + hash(i * 9) * .16);
    loc.set([lp.x, lp.y, lp.z, pi], i * 4);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(home, 3)); g.setAttribute('aDir', new THREE.BufferAttribute(dir, 3)); g.setAttribute('aLoc', new THREE.BufferAttribute(loc, 4));
  const m = new THREE.ShaderMaterial({ uniforms: partU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aDir; attribute vec4 aLoc; uniform float uExp, uGat, uTime, uPx; uniform mat4 uMain; uniform vec3 uC, uPC[16]; uniform float uPS[16]; varying float vK; varying vec3 vCol;
      void main(){
        vec3 home = (uMain*vec4(position,1.)).xyz;
        float e = uExp; float sw = e*1.4;
        vec3 d = aDir; d.xz = mat2(cos(sw),-sin(sw),sin(sw),cos(sw))*d.xz;
        vec3 ex = uC + d*(.25+.75*e) + vec3(sin(uTime*.7+aDir.x), cos(uTime*.6+aDir.y), sin(uTime*.5+aDir.z))*.12*e;
        int k = int(aLoc.w+.5);
        vec3 ga = uPC[k] + aLoc.xyz*uPS[k];
        vec3 p = mix(mix(home, ex, smoothstep(0.,1.,e)), ga, smoothstep(0.,1.,uGat));
        vec4 mv = viewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = uPx*(2.2+fract(aDir.x*13.1)*3.4)*(17./-mv.z);
        vK = fract(aDir.y*7.3);
        vCol = vK>.86 ? vec3(.45,.6,1.) : vK>.78 ? vec3(.75,.45,1.) : mix(vec3(.13,.77,.37), vec3(.6,1.,.75), fract(aDir.z*3.1));
      }`,
    fragmentShader: `uniform float uA; varying float vK; varying vec3 vCol; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vCol*smoothstep(.5,.05,d)*uA*1.5, 1.); }` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; sceneA.add(pts);
}

/* ================= SCENE B: hyperspace through your apps ================= */
const NB = { uTime: U.uTime, uRot: { value: new THREE.Matrix3() }, uTan: { value: .5 }, uAsp: { value: 1 }, uTravel: { value: 0 }, uWarp: { value: 0 }, uRed: { value: 0 },
  uHA: { value: new THREE.Color('#2f5bff') }, uHB: { value: new THREE.Color('#8a3dff') } };
const OCT = M ? 2 : 3;
const nebula = fsQuad(new THREE.ShaderMaterial({ uniforms: NB, depthTest: false, depthWrite: false, vertexShader: FS_VERT,
  fragmentShader: `
  uniform mat3 uRot; uniform float uTan, uAsp, uTime, uTravel, uWarp, uRed; uniform vec3 uHA, uHB; varying vec2 vUv;
  float h31(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float vn3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
    return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x), mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x), mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y), f.z); }
  float fbm3(vec3 p){ float s=0.,a=.5; for(int i=0;i<${OCT};i++){ s+=a*vn3(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=.5; } return s; }
  void main(){
    vec2 ndc = vUv*2.-1.;
    vec3 rd = normalize(uRot*vec3(ndc.x*uTan*uAsp, ndc.y*uTan, -1.));
    float r = length(rd.xy); vec2 an = rd.xy/max(r,1e-4); float th = atan(an.y, an.x);
    float dep = .55/max(r,.05) + uTravel*.012;
    vec3 A = mix(uHA, vec3(.1,.85,.45), uRed), Bc = mix(uHB, vec3(.42,.12,.95), uRed);
    vec3 col = mix(vec3(.004,.006,.018), vec3(.004,.014,.02), uRed);
    // nebula: drifting gas wrapped around the travel axis
    vec3 tp = mix(vec3(an*1.7, dep*.8), rd*2.4 + vec3(3.1,1.7,.4), uRed);
    float n1 = fbm3(tp + vec3(0.,0.,uTime*.015)), n2 = fbm3(tp*2.2 + vec3(5.2,1.3,uTime*.02));
    float dust = fbm3(tp*4.1 + 9.);
    col += A*pow(n1, 2.4+uRed*1.2)*(1.4+uRed*1.1) + Bc*pow(n2, 2.8+uRed)*(1.+uRed*.6);
    col *= mix(1., .55+.9*dust, .6);
    if(uRed>.001) col *= mix(1., smoothstep(.28,.62,fbm3(rd*5.+7.))*1.25, uRed*.85);
    // light streaks along the tunnel (ref: cockpit hyperspace)
    float st = vn3(vec3(an*46., dep*.22 + uTime*.04)); st = pow(st, 7.)*(1.2+uWarp*5.)*(1.-uRed*.85);
    col += mix(A, vec3(.85,.9,1.), .35)*st*smoothstep(.05,.7,r)*(1.-uRed*.7);
    // multicolour waves
    for(int i=0;i<3;i++){ float fi=float(i);
      float band = sin(2.*th + fi*2.1 + dep*(.5+fi*.17) - uTime*(.22+fi*.06));
      vec3 wc = i==0 ? vec3(.16,.42,1.) : i==1 ? vec3(.62,.26,1.) : vec3(.13,.8,.45);
      col += wc*(.022/(abs(band)+.022))*.13*smoothstep(.12,.75,r)*(1.-uRed); }
    // vanishing point
    col += mix(A, vec3(1.), .45)*exp(-r*8.)*(.18+uWarp*1.1)*(1.-uRed*.6);
    // stars
    vec3 sp = rd*vec3(220.); float s = h31(floor(sp)); vec3 f = fract(sp)-.5;
    col += step(.997-uRed*.006, s)*smoothstep(.5,.0,length(f))*mix(vec3(.8,.85,1.), vec3(.85,1.,.92), uRed)*(1.4+uRed*.8);
    gl_FragColor = vec4(col, 1.);
  }` }));
nebula.renderOrder = -10; sceneB.add(nebula);

// warp streaks
const LAYER = 260;
const streakU = { uTravel: { value: 0 }, uLen: { value: .3 }, uCamZ: { value: 0 }, uBright: { value: 1 }, uHA: NB.uHA, uHB: NB.uHB, uRed: NB.uRed };
{
  const N = M ? 900 : 2200, pos = new Float32Array(N * 6), sd = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) {
    const th = hash(i * 1.31) * 6.283, r = 1.6 + Math.pow(hash(i * 2.71), .7) * 22, z = hash(i * 5.13) * LAYER;
    for (let e = 0; e < 2; e++) { pos.set([Math.cos(th) * r, Math.sin(th) * r * .8, z], (i * 2 + e) * 3); sd.set([e, hash(i * 9.7), hash(i * 4.4)], (i * 2 + e) * 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('sd', new THREE.BufferAttribute(sd, 3));
  const m = new THREE.ShaderMaterial({ uniforms: streakU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 sd; uniform float uTravel, uLen, uCamZ, uRed; uniform vec3 uHA, uHB; varying float vA; varying vec3 vC;
      void main(){ float L=${LAYER.toFixed(1)}; float d = mod(position.z - uTravel, L) + 1.;
        d += sd.x*uLen*(.6+sd.y*.8);
        gl_Position = projectionMatrix*viewMatrix*vec4(position.xy, uCamZ - d, 1.);
        vA = smoothstep(L, L*.55, d) * (sd.x>.5 ? .04 : 1.);
        vC = mix(mix(uHA, uHB, sd.z), vec3(.85,.92,1.), step(.8,sd.y)*.7); vC = mix(vC, vec3(.6,1.,.8), uRed*.6); }`,
    fragmentShader: `uniform float uBright; varying float vA; varying vec3 vC; void main(){ gl_FragColor=vec4(vC*uBright, vA); }` });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; sceneB.add(l);
}

// stations: real app windows left and right; each holds 3 tabs you can swipe
const NST = B.tun.length, ZS = k => -30 - k * 38;
// screens in space bow a little toward you
const curvGeo = (() => { const g = new THREE.PlaneGeometry(1, 1, 28, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2; p.setZ(i, (1 - x * x) * .2); } g.computeVertexNormals(); return g; })();
// one drift, blue -> violet -> green, ending in the green wormhole: the colour change is progress
const HUES = [['#22c55e', '#2f6bff'], ['#1fd18a', '#5a3dff'], ['#22c55e', '#3a8bff'], ['#2fe08a', '#7a3dff'], ['#22c55e', '#2f6bff'], ['#22c55e', '#2a3a8a']]; // our green leads, the multiverse colours ride along
const stations = [];
for (let k = 0; k < NST; k++) {
  const side = k % 2 ? 1 : -1, mat = winMat(HUES[k][0], .0, 0);
  const mesh = new THREE.Mesh(curvGeo, mat), w = M ? 2.6 : 5.2;
  mesh.scale.set(w, w / 1.55, 1); mat.uniforms.uPlaneA.value = 1.55; mat.uniforms.uR.value = .03;
  mesh.position.set(side * (M ? .85 : 3.0), .2, ZS(k)); const base = -side * (M ? .28 : .46); mesh.rotation.y = base;
  const back = new THREE.Mesh(curvGeo, new THREE.MeshBasicMaterial({ color: 0x05070c, side: THREE.DoubleSide })); back.position.z = -.06; back.scale.set(1.02, 1.03, 1); mesh.add(back);
  sceneB.add(mesh);
  // the next tab, peeking in at the outer edge, tilted away: swipe to bring it in
  const pm = winMat(HUES[k][1], .0, 0), peek = new THREE.Mesh(curvGeo, pm);
  peek.scale.set(w * .9, w * .9 / 1.55, 1); pm.uniforms.uPlaneA.value = 1.55; pm.uniforms.uR.value = .03;
  peek.position.set(side * (M ? .85 + w * .66 : 3.0 + w * .78), .2, ZS(k) - (M ? .9 : 1.6)); peek.rotation.y = base * (M ? 3.2 : 2.3);
  sceneB.add(peek);
  stations.push({ mesh, mat, peek, pm, side, base, tabs: [APPS[k % APPS.length], APPS[(k + 3) % APPS.length], APPS[(k + 5) % APPS.length]], cur: 0, flip: 0, dir: 1, swapped: true });
}
// the route is a vector path you could grab (ref-line): one blue bezier through the tunnel, an anchor and a tangent handle at every stop
const routeK = [];
{
  const pts = [V(0, -1.5, 6)]; for (let k = 0; k < NST; k++) pts.push(V((k % 2 ? 1 : -1) * (M ? .5 : 1.1), -1.45 + Math.sin(k * 1.7) * .25, ZS(k) + (M ? 3.5 : 2.5)));
  pts.push(V(0, -1.6, ZS(NST - 1) - 50));
  const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const lineMat = new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uA: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uTime, uA; varying vec2 vUv; varying float vD; void main(){ float run = .55+.45*smoothstep(.85,1.,fract(vUv.x*14.-uTime*.35));
      gl_FragColor = vec4(vec3(.24,.55,1.)*run*1.4, uA*smoothstep(140.,20.,vD)*smoothstep(.4,2.5,vD)); }` });
  sceneB.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 600, M ? .03 : .035, 6, false), lineMat));
  const anchorMat = new THREE.MeshBasicMaterial({ color: 0xf4f8ff }), gripMat = new THREE.MeshBasicMaterial({ color: 0x3d8bff }), barMat = new THREE.MeshBasicMaterial({ color: 0x3d8bff, transparent: true, opacity: .85 });
  for (let k = 1; k <= NST; k++) {
    const t = k / (pts.length - 1), tg = cv.getTangent(t).normalize();
    const g = new THREE.Group(); g.position.copy(cv.getPoint(t)); sceneB.add(g);
    const a = new THREE.Mesh(new THREE.BoxGeometry(.11, .11, .11), anchorMat); a.rotation.set(.6, .7, 0); g.add(a);
    const L = M ? 1.2 : 1.9, bar = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, L * 2, 6), barMat); bar.quaternion.setFromUnitVectors(V(0, 1, 0), tg); g.add(bar);
    [-1, 1].forEach(sg => { const gr = new THREE.Mesh(new THREE.SphereGeometry(.085, 14, 10), gripMat); gr.position.copy(tg).multiplyScalar(L * sg); g.add(gr); });
    routeK.push(g);
  }
}
// the walls: app windows line both sides of the route and fly past as you hop
const Zw = ZS(NST - 1) - 80;
const farWins = [];
{
  const XW = M ? 2.6 : 6.2, STEP = M ? 6.5 : 7.5;
  let i = 0;
  for (let z = -4; z > ZS(NST - 1) - 70; z -= STEP) for (const side of [-1, 1]) {
    const mat = winMat('#7fb2ff', .1, M ? 90 : 140); const mesh = new THREE.Mesh(winGeo, mat);
    const s = (M ? 1.3 : 2.3) * (.7 + hash(i * 7.1) * .6), up = (hash(i * 3.3) - .5) * (M ? 4.5 : 7);
    mesh.position.set(side * (XW + hash(i * 1.9) * (M ? 2.5 : 6)), up, z - hash(i * 5.5) * STEP * .5 - (side > 0 ? STEP * .5 : 0));
    mesh.scale.set(s * 1.55, s, 1); mat.uniforms.uPlaneA.value = 1.55; mat.uniforms.uR.value = .04;
    mesh.rotation.set((hash(i * 8.3) - .5) * .2, -side * (.22 + hash(i * 2) * .38), (hash(i * 4.9) - .5) * .12);
    if (mesh.position.z < Zw + 50) { i++; continue; } // nothing sticks to the wormhole's walls
    sceneB.add(mesh); farWins.push({ mesh, mat, app: APPS[(i * (APPS.length % 3 ? 3 : 5)) % APPS.length] }); i++;
  }
}
// the hourglass: glowing wireframe wormhole, seen from outside, then entered
const wormU = { uTime: U.uTime, uA: { value: 0 } };
const worm = (() => {
  const pts = [], RINGS = 34, SEG = 80, MER = 36, MS = 60, len = 30, neck = 1.7, flare = 8.5, tw = .7;
  const R = t => neck + flare * t * t;
  for (let i = 0; i < RINGS; i++) { const t = -1 + 2 * i / (RINGS - 1), r = R(t), z = t * len / 2;
    for (let j = 0; j < SEG; j++) { const a0 = j / SEG * 6.283 + t * tw, a1 = (j + 1) / SEG * 6.283 + t * tw; pts.push(Math.cos(a0) * r, Math.sin(a0) * r, z, Math.cos(a1) * r, Math.sin(a1) * r, z); } }
  for (let j = 0; j < MER; j++) for (let i = 0; i < MS; i++) { const t0 = -1 + 2 * i / MS, t1 = -1 + 2 * (i + 1) / MS, a = j / MER * 6.283;
    pts.push(Math.cos(a + t0 * tw) * R(t0), Math.sin(a + t0 * tw) * R(t0), t0 * len / 2, Math.cos(a + t1 * tw) * R(t1), Math.sin(a + t1 * tw) * R(t1), t1 * len / 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
  const m = new THREE.ShaderMaterial({ uniforms: wormU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying float vZ; varying vec3 vP; void main(){ vP=position; vec4 mv=modelViewMatrix*vec4(position,1.); vZ=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uTime, uA; varying float vZ; varying vec3 vP; void main(){ float pulse=.6+.4*sin(vP.z*.9-uTime*2.4);
      float a=smoothstep(.3,4.,vZ)*uA; vec3 wc = mix(vec3(.3,1.,.6), vec3(.62,.4,1.), smoothstep(-12.,12.,vP.z)); gl_FragColor=vec4(wc*pulse*1.3, a*.85); }` });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; l.position.set(0, 0, Zw); sceneB.add(l); return l;
})();

// the pack at the far end of the wormhole: the tunnel lands on our object, and you fly into its lit face
const ZC = Zw - 30;
const cubeB = new THREE.Group(); cubeB.position.set(0, 0, ZC); cubeB.visible = false; sceneB.add(cubeB);
const cubeBSpin = new THREE.Group(); cubeB.add(cubeBSpin);
{ const S = SHAPES[1], mol = new Mol(cubeBSpin, S.bonds.length, { atomR: .06, bondR: .013 * S.rod });
  S.pos.forEach((p, k) => { mol.pos[k].copy(p); mol.scale[k] = S.sc[k]; mol.col[k].set('#22c55e'); }); mol.bondList = S.bonds.map(([a, b]) => [a, b, 0]); mol.grow = mol.bondList.map(() => 1); mol.commit(); }
function buildCubeB() {
  const S = SHAPES[1];
  S.faces.forEach((f, fi) => { const tex = appTex[APPS[fi % APPS.length]]; if (!tex) return;
    const mat = winMat('#86efac', 0), m = new THREE.Mesh(winGeo, mat), w = S.S * 2 / Math.sqrt(3) * .93;
    m.position.copy(f.c).addScaledVector(f.n, .015); m.quaternion.setFromRotationMatrix(faceBasis(f.n, null)); m.scale.set(w, w, 1);
    const U2 = mat.uniforms; U2.uPlaneA.value = 1; U2.uR.value = .035; U2.uBz.value = .05; U2.uExpo.value = .95; U2.map.value = tex; U2.uTexA.value = fi === 0 ? 1 : tex.image.width / tex.image.height;
    U2.uNight.value = 0; cubeBSpin.add(m); });
}

/* ================= POST ================= */
const PU = { tA: { value: rtA.texture }, tB: { value: rtB.texture }, uRes: U.uRes, uTime: U.uTime, uBlur: { value: 0 }, uCA: { value: 0 }, uVig: { value: 0 },
  uPortal: { value: new THREE.Vector3(.5, .5, -1) }, uMode: { value: 0 }, uWarpC: { value: new THREE.Color('#6f9bff') }, uWarp: { value: 0 } };
const postScene = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
postScene.add(fsQuad(new THREE.ShaderMaterial({ uniforms: PU, depthTest: false, depthWrite: false, vertexShader: FS_VERT,
  fragmentShader: `uniform sampler2D tA, tB; uniform vec2 uRes; uniform vec3 uPortal, uWarpC; uniform float uTime, uBlur, uCA, uVig, uMode, uWarp; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  vec3 sampleB(vec2 uv, vec2 d){
    vec3 c = vec3(0.);
    if(uBlur>.002){ for(int i=0;i<6;i++){ float k=float(i)/5.; vec2 o=d*uBlur*k; c.r+=texture2D(tB,uv-o-d*uCA).r; c.g+=texture2D(tB,uv-o).g; c.b+=texture2D(tB,uv-o+d*uCA).b; } c/=6.; }
    else c = vec3(texture2D(tB,uv-d*uCA).r, texture2D(tB,uv).g, texture2D(tB,uv+d*uCA).b);
    return c; }
  void main(){ vec2 uv=vUv; vec2 d=uv-.5; vec3 col;
    if(uMode < .5){ col = vec3(texture2D(tA,uv-d*uCA).r, texture2D(tA,uv).g, texture2D(tA,uv+d*uCA).b); }
    else if(uMode > 1.5){ col = sampleB(uv, d); }
    else {
      vec2 px = (uv - uPortal.xy)*uRes; float rr = length(px)/max(uPortal.z,1.);
      vec3 a = texture2D(tA, uv).rgb;
      vec2 pd = (uv-uPortal.xy);
      vec3 b = sampleB(uv, pd);
      float m = smoothstep(1., .94, rr);
      col = mix(a, b, m);
      col += mix(vec3(.3,1.,.6), uWarpC, .5)*exp(-abs(rr-1.)*28.)*1.2*step(.0,uPortal.z);
    }
    col += uWarpC*uWarp*.12*smoothstep(.15,.7,length(d));
    col *= 1. - uVig*smoothstep(.35,.95,length(d*vec2(1.1,1.)));
    col += (h(vUv*uRes+fract(uTime))-.5)*.02*uVig;
    gl_FragColor=vec4(col,1.); }` })));
const copyMat = new THREE.ShaderMaterial({ uniforms: { t: { value: rtS.texture } }, depthTest: false, depthWrite: false, vertexShader: FS_VERT,
  fragmentShader: `uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor = texture2D(t, vUv); }` });
const copyScene = new THREE.Scene(); copyScene.add(fsQuad(copyMat));

/* ================= layout ================= */
const $ = s => document.querySelector(s);
const threadEl = $('#thread'), shapesEl = $('#shapes'), shapesUI = [...document.querySelectorAll('#shapes button')], scrollInd = $('#scrollInd'), exitEl = $('#exit');
const edit = { svg: $('#edit'), path: $('#eP'), h: $('#eH'), a0: $('#eA0'), a1: $('#eA1'), a2: $('#eA2') };
let fs = 100, pad = 40, G = [], arabI = -1, WD = [], TR = null;
const CAM0 = V(0, 0, 9);
const wpp = () => 2 * CAM0.z * Math.tan(THREE.MathUtils.degToRad(20)) / H;
let D0 = V(), dotR = .1, swellR = .3, P1 = V(), P1base = V(), Pi = V(), dropPx = { x: 0, y: 0, r: 10 };
const dotPx = { x: 0, y: 0, r: 8 };
const toWorld = (sx, sy) => { const k = wpp(); return V((sx - W / 2) * k, -(sy - H / 2) * k, 0); };

function layoutText() {
  const TD = Math.min(2, (devicePixelRatio || 1));
  pad = M ? W * .06 : clamp(W * .04, 20, 64);
  const lines = ['Every app.', 'Yours to edit.'], TRK = -.058;
  gg.font = `800 100px ${F}`;
  const w100 = gg.measureText(lines[1]).width + lines[1].length * TRK * 100;
  // big and bold: the headline is the upper-left end of one diagonal (words -> drop -> pool)
  fs = M ? Math.min(W * .115, (W - pad * 2) / (w100 / 100) * .98) : clamp(Math.min(W * .088, (W * .6 - pad) / (w100 / 100)), 56, 170);
  const lh = fs * .92, track = fs * TRK, top = M ? H * .27 + fs * .6 : H * .29 + fs * .55;
  gg.font = `800 ${fs}px ${F}`;
  const spaceW = gg.measureText(' ').width + track; // the real space advance
  const items = []; WD = [];
  lines.forEach((ln, li) => {
    const pre = []; for (let i = 0; i <= ln.length; i++) pre.push(gg.measureText(ln.slice(0, i)).width + i * track);
    const y = top + li * lh;
    let wi = -1, inWord = false;
    for (let i = 0; i < ln.length; i++) {
      const ch = ln[i]; if (ch === ' ') { inWord = false; continue; }
      if (!inWord) { inWord = true; WD.push({ li, x0: 1e9, x1: -1e9, base: y, gi: [] }); wi = WD.length - 1; }
      const x = pad - fs * .02 + pre[i], aw = gg.measureText(ch).width;
      items.push({ ch, x, y, aw, li, wi });
      WD[wi].x0 = Math.min(WD[wi].x0, x); WD[wi].x1 = Math.max(WD[wi].x1, x + aw + track);
    }
  });
  const ar = 'كل تطبيق، ملكك لتعدّله', asz = Math.max(M ? 22 : 26, fs * (M ? .34 : .3));
  gg.font = `700 ${asz}px ${F}`; const aw = gg.measureText(ar).width;
  const ay = top + lh + fs * .42 + asz * 1.1;
  const cellH = fs * 1.32, padX = fs * .16;
  let cx = 0, cy = 0, rowW = 0; const maxW = 2400;
  items.forEach(it => { const cw = it.aw + padX * 2; if (cx + cw > maxW) { cx = 0; cy += cellH; } it.cell = { x: cx, y: cy, w: cw, h: cellH }; cx += cw; rowW = Math.max(rowW, cx); });
  cy += cellH; const arCell = { x: 0, y: cy, w: aw + asz * .4, h: asz * 1.7 }; cy += arCell.h;
  gCan.width = Math.ceil(Math.max(rowW, arCell.w) * TD); gCan.height = Math.ceil(cy * TD);
  gg.setTransform(TD, 0, 0, TD, 0, 0); gg.clearRect(0, 0, gCan.width, gCan.height); gg.fillStyle = '#fff'; gg.textBaseline = 'alphabetic';
  gg.font = `800 ${fs}px ${F}`;
  items.forEach(it => gg.fillText(it.ch, it.cell.x + padX, it.cell.y + fs * 1.0));
  gg.font = `700 ${asz}px ${F}`; gg.direction = 'rtl'; gg.textAlign = 'right'; gg.fillText(ar, arCell.x + arCell.w - asz * .2, arCell.y + asz * 1.2); gg.direction = 'ltr'; gg.textAlign = 'left';
  gTex.dispose(); gTex.needsUpdate = true;
  const CW = gCan.width / TD, CH = gCan.height / TD;
  G = items.map(it => ({ ...it, ar: false, w: it.cell.w, h: it.cell.h, cx0: it.x - padX + it.cell.w / 2, cy0: it.y - fs * 1.0 + it.cell.h / 2,
    rect: [it.cell.x / CW, 1 - (it.cell.y + it.cell.h) / CH, it.cell.w / CW, it.cell.h / CH] }));
  const arX0 = pad - asz * .2;
  G.push({ ar: true, li: 2, wi: WD.length, w: arCell.w, h: arCell.h, cx0: arX0 + arCell.w / 2, cy0: ay - asz * 1.2 + arCell.h / 2,
    rect: [arCell.x / CW, 1 - (arCell.y + arCell.h) / CH, arCell.w / CW, arCell.h / CH] });
  WD.push({ li: 2, x0: arX0 + asz * .2, x1: arX0 + arCell.w - asz * .2, base: ay, gi: [], ar: true });
  arabI = G.length - 1;
  G.forEach((g, i) => { aRect.setXYZW(i, ...g.rect); WD[g.wi].gi.push(i); }); aRect.needsUpdate = true; glyphs.count = G.length;
  WD.forEach(w => { w.cx = (w.x0 + w.x1) / 2; w.cy = w.ar ? G[arabI].cy0 : w.base - fs * .36; w.w = w.x1 - w.x0; w.gi.forEach(i => { G[i].ox = G[i].cx0 - w.cx; G[i].oy = G[i].cy0 - w.cy; }); w.plunged = false; });
  // the headline block (both lines), one liquid mass: its centre, and each word's place inside it
  const EN0 = WD.filter(w => !w.ar); HB.x = (Math.min(...EN0.map(w => w.x0)) + Math.max(...EN0.map(w => w.x1))) / 2; HB.y = (EN0[0].cy + EN0[EN0.length - 1].cy) / 2;
  // the train: one sentence, real spaces between the words (cum = distance from the end of "edit." to the word centre)
  const EN = WD.filter(w => !w.ar); let acc = 0;
  for (let k = EN.length - 1; k >= 0; k--) { EN[k].cum = acc + EN[k].w / 2; acc += EN[k].w + spaceW; }
  TR = { spaceW, n: EN.length, len: acc - spaceW, y: top + lh - fs * .36 };
  // the drop hangs on the diagonal, right of the words; the pool lies low on the right, fully in frame
  dropPx = M ? { x: W * .74, y: H * .105, r: H * .024 } : { x: W * .655, y: H * .05, r: H * .05 };
  dotPx.x = dropPx.x; dotPx.y = dropPx.y; dotPx.r = dropPx.r;
  D0.copy(toWorld(dropPx.x, dropPx.y)); swellR = dropPx.r * wpp(); dotR = swellR;
  Pc.copy(M ? toWorld(W * .58, H * .74) : toWorld(W * .8, H * .8));
  pool.position.copy(Pc); poolU.uC.value.set(Pc.x, Pc.z); poolU.uPR.value.set(M ? 1.6 : 3.3, M ? 1.0 : 1.55); poolPR.copy(poolU.uPR.value); splashU.uC.value.copy(Pc);
  Pi.copy(toWorld(dropPx.x, 0)); Pi.y = Pc.y; Pi.x = Math.min(Pi.x, Pc.x + poolU.uPR.value.x * .5); // where the first drop lands (in the pool)
  Cc.set(Pc.x - (M ? 0 : .2), Pc.y + (M ? 2.3 : 2.55), 0); pack.position.copy(Cc); partU.uC.value.copy(Cc);
  P1base.copy(M ? toWorld(W * 1.0, H * .5) : toWorld(W * .98, H * .42)); P1.copy(P1base); // the drop swings right before it lands
  smalls.forEach(s => s.mol.g.position.copy(Cc));
  riseStart.forEach((r, i) => r.set((hash(i * 3.7) - .5) * poolU.uPR.value.x * 1.0, -.05, (hash(i * 9.1) - .5) * poolU.uPR.value.y * .7).add(Pc).sub(Cc));
}
const HB = { x: 0, y: 0 }, poolPR = new THREE.Vector2();

function resize() {
  W = innerWidth; H = innerHeight;
  renderer.setPixelRatio(DPR); renderer.setSize(W, H, false);
  const bw = Math.floor(W * DPR), bh = Math.floor(H * DPR);
  rtS.setSize(bw, bh); rtA.setSize(bw, bh); rtB.setSize(bw, bh);
  U.uRes.value.set(bw, bh); HU.uRes.value.set(bw, bh); molU.uPx.value = DPR; partU.uPx.value = DPR; splashU.uPx.value = DPR;
  camA.aspect = camB.aspect = glyphCam.aspect = W / H; camA.updateProjectionMatrix(); camB.updateProjectionMatrix(); glyphCam.updateProjectionMatrix();
  layoutText();
  const hh = 2 * GD * Math.tan(THREE.MathUtils.degToRad(20)), k = hh / H;
  glyphGroup.position.set(0, 0, -GD); glyphGroup.scale.set(k, k, 1);
}

/* ================= the drop's path (editable: drag the middle handle and the water follows) ================= */
const bez = (a, b, c, t) => V((1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * b.x + t * t * c.x, (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * b.y + t * t * c.y, 0);
function dropAt(u) {
  const s = seg(u, B.fallA, B.hit), t = s * s * (.6 + .4 * s);
  return bez(D0, P1, Pc, t);
}
// the drop's route in screen space, sampled by arc length (the words ride on it)
const PS = { n: 72, x: new Float32Array(73), y: new Float32Array(73), L: new Float32Array(73), len: 1 };
function samplePath() { // the rail the sentence rides: level with the headline, then a gentle dip into the pool
  const pc = project(Pc, camA), x0 = pad + (M ? 0 : fs * .1), y0 = TR.y, x2 = pc.x, y2 = pc.y - (M ? 6 : 10);
  const x1 = lerp(x0, x2, .72), y1 = y0 + (y2 - y0) * .08;
  for (let j = 0; j <= PS.n; j++) { const t = j / PS.n, it = 1 - t; const x = it * it * x0 + 2 * it * t * x1 + t * t * x2, y = it * it * y0 + 2 * it * t * y1 + t * t * y2;
    PS.x[j] = x; PS.y[j] = y; PS.L[j] = j ? PS.L[j - 1] + Math.hypot(x - PS.x[j - 1], y - PS.y[j - 1]) : 0; }
  PS.len = PS.L[PS.n];
}
function pathAt(d, out) { // point + tangent at arc length d; past either end it runs on along the end tangent
  if (d < 0 || d > PS.len) {
    const st = d < 0, i0 = st ? 0 : PS.n - 1, i1 = st ? 1 : PS.n, a = Math.atan2(PS.y[i1] - PS.y[i0], PS.x[i1] - PS.x[i0]), e = st ? d : d - PS.len;
    const bx = st ? PS.x[0] : PS.x[PS.n], by = st ? PS.y[0] : PS.y[PS.n];
    out.x = bx + Math.cos(a) * e; out.y = by + Math.sin(a) * e; out.a = a; return out;
  }
  let j = 1; while (j < PS.n && PS.L[j] < d) j++;
  const f = (d - PS.L[j - 1]) / Math.max(1e-3, PS.L[j] - PS.L[j - 1]);
  out.x = lerp(PS.x[j - 1], PS.x[j], f); out.y = lerp(PS.y[j - 1], PS.y[j], f); out.a = Math.atan2(PS.y[j] - PS.y[j - 1], PS.x[j] - PS.x[j - 1]); return out;
}
function arcOfT(t) { const j = clamp(t * PS.n, 0, PS.n), i = Math.floor(j), f = j - i; return i >= PS.n ? PS.len : lerp(PS.L[i], PS.L[i + 1], f); }

/* ================= cameras ================= */
const pose = { p: V(), t: V() }, ptr = { x: 0, y: 0 };
function camAPose(u) {
  const p = pose.p, t = pose.t;
  const s = ss(B.fallA, B.hit + 10, u);
  p.set(Pc.x * .12 * s, Pc.y * .08 * s, CAM0.z - .25 * s); t.set(Pc.x * .12 * s, Pc.y * .1 * s, 0);
  // rise: frame the pack on the right (old hero)
  const heroP = M ? V(Cc.x, Cc.y - 1.6, 11.5) : V(Cc.x - 2.3, Cc.y + .1, 8.6), heroT = M ? V(Cc.x, Cc.y - 1.4, 0) : V(Cc.x - 2.3, Cc.y, 0);
  { const w = ss(B.riseA + 4, B.lock - 2, u); p.lerp(heroP, w); t.lerp(heroT, w); }
  // workspaces: centre it, closer
  const wsP = M ? V(Cc.x, Cc.y + .2, 10.2) : V(Cc.x, Cc.y + .3, 5.7), wsT = M ? V(Cc.x, Cc.y - .1, 0) : V(Cc.x, Cc.y + .02, 0);
  { const w = ss(B.wsA, B.ws[0] - 4, u); p.lerp(wsP, w); t.lerp(wsT, w); }
  // many packs: pull back
  const mP = M ? V(Cc.x + ptr.x * .5, Cc.y - 1.0 + ptr.y * .3, 17) : V(Cc.x + ptr.x * 1.1, Cc.y - .75 + ptr.y * .5, 14.5), mT = M ? V(Cc.x, Cc.y - 1.3, 0) : V(Cc.x, Cc.y - .95, 0);
  { const w = ss(B.wsB, B.gatA, u); p.lerp(mP, w); t.lerp(mT, w); }
  // dive: through a ring of the pack
  if (u > B.diveA) { const w = eio(seg(u, B.diveA, B.dive)); p.lerp(V(Cc.x, Cc.y, Cc.z + .4), w); t.lerp(V(Cc.x, Cc.y, Cc.z - 5), w); }
}

/* ================= interaction ================= */
let pointer = { x: 0, y: 0 }, mouse = { x: -999, y: -999 }, hoverK = 0, drag = null, dragYaw = 0, dragV = 0, editDrag = null;
const stage = $('.stage');
function eventIsUI(e) { return e.target.closest && e.target.closest('button, a, .shapes'); }
stage.addEventListener('pointerdown', e => {
  if (eventIsUI(e)) return;
  const tgt = e.target.closest && e.target.closest('circle'); if (tgt && edit.svg.contains(tgt)) { editDrag = { x: e.clientX, y: e.clientY, id: tgt.id, P1: P1.clone(), yaw: dragYaw }; return; }
  drag = { x: e.clientX, y: e.clientY, yaw: dragYaw, moved: 0, t: performance.now() };
});
addEventListener('pointermove', e => {
  pointer.x = e.clientX / W - .5; pointer.y = e.clientY / H - .5; mouse.x = e.clientX; mouse.y = e.clientY;
  if (editDrag) {
    const dx = e.clientX - editDrag.x, dy = e.clientY - editDrag.y;
    if (phase === 'hero') { const k = wpp() / .5; P1.set(editDrag.P1.x + dx * k, clamp(editDrag.P1.y - dy * k, Pc.y + .5, D0.y + 3), 0); P1.x = clamp(P1.x, D0.x - 6, Pc.x + 6); }
    else if (phase === 'ws' || phase === 'many') dragYaw = editDrag.yaw + dx * .01;
    return;
  }
  if (!drag) return; const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx));
  if (phase === 'ws' || phase === 'many' || phase === 'hold') dragYaw = drag.yaw + dx * .008;
});
addEventListener('pointerup', e => {
  if (editDrag) { if (phase === 'tun' && Math.abs(e.clientX - editDrag.x) > 30) swipe(e.clientX < editDrag.x ? 1 : -1); editDrag = null; return; }
  if (!drag) return; const dx = e.clientX - drag.x;
  if (drag.moved < 6 && (phase === 'ws' || phase === 'hold')) { PK.expClick = PK.expClick > .5 ? 0 : 1; sfx.play(PK.expClick ? 'splash' : 'shimmer', .8); } // old hero: click opens / closes the pack
  if (phase === 'tun' && Math.abs(dx) > 40) swipe(dx < 0 ? 1 : -1);
  drag = null;
});
const skipEl = null;
shapesUI.forEach((b, i) => b.addEventListener('click', e => { e.stopPropagation(); PK.manual = i; setShape(i, performance.now() / 1000); }));
let curStation = -1;
const demo = { i: -1, t0: 0, k: 0, done: new Set(), user: -1e9 }, ghostHand = $('#ghostHand');
stage.addEventListener('pointerdown', () => { demo.user = performance.now(); demo.i = -1; }, true);
function swipe(d) { const st = stations[curStation]; if (!st || st.flip > 0) return; st.flip = .0001; st.dir = d; st.swapped = false; sfx.play('whoosh', .5, .7, 600, 3000); }

/* ---- no forced scroll: the hero is one screen. The flight through the apps is a mode you choose ("Fly inside"); Esc or the cross leaves it ---- */
const fly = { on: false, u: HERO_U, a: null, i: -1, acc: 0, cool: 0, ty: null };
const flyStops = B.tun;
function flyAnim(to, dur) { fly.a = { u0: fly.u, u1: to, t0: performance.now(), dur: RM ? 10 : dur }; }
function flyEnter() {
  if (fly.on) return; fly.on = true; fly.u = HERO_U; fly.i = 0; fly.acc = 0;
  document.documentElement.classList.add('fly'); document.body.classList.add('fly');
  flyAnim(flyStops[0], 3000); sfx.play('riser', .8); sfx.play('warp');
}
function flyExit() {
  if (!fly.on || fly.out) return; fly.out = true; document.body.classList.add('fly-out');
  setTimeout(() => { fly.on = false; fly.out = false; fly.a = null; fly.u = HERO_U; document.documentElement.classList.remove('fly'); document.body.classList.remove('fly', 'fly-out'); }, 380);
}
function flyStep(d) {
  if (!fly.on || fly.out || (fly.a && performance.now() - fly.a.t0 < fly.a.dur * .7)) return;
  const j = fly.i + d; if (j < 0 || j >= flyStops.length) { flyExit(); return; }
  fly.i = j; flyAnim(flyStops[j], 1000); sfx.play('warp');
}
window.LPfly = { enter: flyEnter, exit: flyExit, get on() { return fly.on; } };
addEventListener('wheel', e => { if (!fly.on || window.LPapp?.open) return; e.preventDefault();
  const dy = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY, now = performance.now(); if (now < fly.cool) return;
  fly.acc = Math.sign(dy) === Math.sign(fly.acc) ? fly.acc + dy : dy; if (Math.abs(fly.acc) > 90) { flyStep(Math.sign(fly.acc)); fly.acc = 0; fly.cool = now + 700; } }, { passive: false });
addEventListener('touchstart', e => { if (fly.on) fly.ty = e.touches[0].clientY; }, { passive: true });
addEventListener('touchmove', e => { if (!fly.on || window.LPapp?.open) return; e.preventDefault(); const y = e.touches[0].clientY; if (fly.ty != null && Math.abs(fly.ty - y) > 56) { flyStep(Math.sign(fly.ty - y)); fly.ty = null; } }, { passive: false });
addEventListener('keydown', e => {
  if (!fly.on || window.LPapp?.open || window.LPfind?.open) return;
  if (e.key === 'Escape') { flyExit(); return; }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { swipe(e.key === 'ArrowRight' ? 1 : -1); return; }
  const fwd = ['ArrowDown', 'PageDown', ' '].includes(e.key), back = ['ArrowUp', 'PageUp'].includes(e.key);
  if (fwd || back) { e.preventDefault(); flyStep(fwd ? 1 : -1); }
});
$('#flyX')?.addEventListener('click', flyExit);
let heroT0 = -1, hovPack = -1;
const _ray = new THREE.Raycaster(), _nd = new THREE.Vector2();
function pickB(x, y) { // which app window of the tunnel is under the pointer
  _nd.set(x / W * 2 - 1, -(y / H) * 2 + 1); _ray.setFromCamera(_nd, camB);
  const list = []; stations.forEach(st => { list.push([st.mesh, st.tabs[st.cur]], [st.peek, st.tabs[(st.cur + 1) % st.tabs.length]]); }); farWins.forEach(w => list.push([w.mesh, w.app]));
  let best = null, bd = 1e9; for (const [m, app] of list) { if (!m.visible) continue; const h = _ray.intersectObject(m, false)[0]; if (h && h.distance < bd) { bd = h.distance; best = app; } }
  return best; }
let flyDown = null;
stage.addEventListener('pointerdown', e => { flyDown = { x: e.clientX, y: e.clientY }; }, true);
stage.addEventListener('click', e => {
  if (eventIsUI(e)) return;
  if (fly.on) { if (fly.a || !flyDown || Math.hypot(e.clientX - flyDown.x, e.clientY - flyDown.y) > 8) return; const app = pickB(e.clientX, e.clientY); if (app) window.LPapp?.show(app, { left: e.clientX - 160, top: e.clientY - 100, width: 320, height: 200 }); return; }
  if (hovPack < 0) return; document.getElementById(window.LPflags && window.LPflags.apps === false ? 'packs' : 'apps')?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
});
let flyHovT = 0;
stage.addEventListener('pointermove', e => { if (!fly.on) return; const n = performance.now(); if (n - flyHovT < 90) return; flyHovT = n; stage.style.cursor = pickB(e.clientX, e.clientY) ? 'pointer' : ''; });
function scoreU(now) {
  if (fly.on) { const a = fly.a; if (a) { const k = clamp((now - a.t0) / a.dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; fly.u = lerp(a.u0, a.u1, e); if (k >= 1) fly.a = null; } return fly.u; }
  if (RM || FIXT >= 0) return HERO_U;
  if (heroT0 < 0) heroT0 = now;
  const k = clamp((now - heroT0) / 3400); return lerp(B.gatB - 9, HERO_U, 1 - Math.pow(1 - k, 2.2)); // the packs fly in and bond, once, on time
}

/* ---- riders: words tied to packs ---- */
class Rider {
  constructor(el, text) {
    this.el = el; el.innerHTML = ''; this.L = [...text].map(ch => { const s = document.createElement('span'); s.textContent = ch === ' ' ? '\u00a0' : ch; el.appendChild(s); return { s, x: 0, y: 0, vx: 0, vy: 0, w: 0 }; });
    this.init = false; this.o = 0; this.W = 0; this.ax = 0; this.ay = 0;
  }
  measure() { let x = 0; this.L.forEach(l => { l.w = l.s.offsetWidth || l.s.getBoundingClientRect().width; l.off = x; x += l.w; }); this.W = x; this.Hh = this.el.offsetHeight || 40; }   // layout widths: a letter that is mid-spin or mid-load must not skew the spacing
  update(ax, ay, side, op, dt) {
    if (!this.W) this.measure();
    let x0 = side > 0 ? ax : ax - this.W, y0 = ay - this.Hh * .55;
    const safe = M ? 16 : 28;
    x0 = clamp(x0, safe, Math.max(safe, W - safe - this.W)); y0 = clamp(y0, 84, H - 40 - this.Hh);
    this.ax = side > 0 ? x0 - 6 : x0 + this.W + 6; this.ay = y0 + this.Hh * .55;
    this.o += (op - this.o) * (1 - Math.exp(-dt * 10)); this.el.style.opacity = this.o.toFixed(3); if (this.say) this.say.style.opacity = this.o.toFixed(3);
    if (this.o < .01) { this.init = false; return; }
    this.L.forEach((l, i) => {
      const tx = x0 + l.off, ty = y0, j = side > 0 ? i : this.L.length - 1 - i;
      if (!this.init) { l.x = tx; l.y = ty + 70 + j * 9; l.vx = l.vy = 0; }
      const k = 140, c = 2 * Math.sqrt(k) * .6, n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; // one spring for every letter: the spacing never breaks
      if (RM) { l.x = tx; l.y = ty; } else for (let q = 0; q < n; q++) { l.vx += ((tx - l.x) * k - l.vx * c) * h; l.vy += ((ty - l.y) * k - l.vy * c) * h; l.x += l.vx * h; l.y += l.vy * h; }
      if (!isFinite(l.x) || Math.abs(l.x - tx) > 2000) { l.x = tx; l.y = ty; l.vx = l.vy = 0; }
      const rot = clamp(l.vy * .015, -7, 7);
      l.s.style.transform = `translate3d(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px,0) rotate(${rot.toFixed(1)}deg)`;
    });
    this.init = true;
  }
}
const riders = [new Rider($('#rideA'), 'For people and AI agents.'), new Rider($('#rideB'), 'Outcomes.')];
riders[1].say = $('#heroSay');   // the plain sentence under the big words comes and goes with them
{ const re = () => riders.forEach(r => { r.W = 0; }); document.fonts && document.fonts.ready.then(re); addEventListener('load', re); addEventListener('resize', re); setTimeout(re, 2500); }
/* ================= main loop ================= */
let exitWh = null, exitH = null;
let uS = 0, uPrev = 0, phase = 'hero', tPrev = performance.now(), t0 = performance.now(), ready = false, impN = 0, mainHit = false, introHit = false;
let yawV = 0, yawX = .5, pitchX = .3, lastShapeU = 0, titleAt = -1, frames = 0, slow = 0;
const _qs = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _qc = new THREE.Quaternion(), _wn = V(), _wc = V(), _wt = V();
const _v = V(), _e = new THREE.Euler(), qDive = new THREE.Quaternion(), qCur = new THREE.Quaternion();
const PENT = C60.faces.findIndex(f => f.pent && f.n.z > .5 && Math.abs(f.n.x) < .01) >= 0 ? C60.faces.findIndex(f => f.pent && f.n.z > .5 && Math.abs(f.n.x) < .01) : 0;
qDive.setFromUnitVectors(C60.faces[PENT].n.clone().normalize(), V(0, 0, 1));
function project(v, cam) { _v.copy(v).project(cam); return { x: (_v.x + 1) / 2 * W, y: (1 - _v.y) / 2 * H, z: _v.z }; }
function addImpact(x, z, amp) { impacts[impN++ % impacts.length].set(x - Pc.x, -(z - Pc.z), U.uTime.value, amp); } // pool-local
function fire(name, at, ...a) { if (uPrev < at && uS >= at && uS - at < 12) sfx.play(name, ...a); }
const inkC = [new THREE.Color('#15160f'), new THREE.Color('#f5efe4')], arC = [new THREE.Color('#0f4a38'), new THREE.Color('#0a6b3c')], _c = new THREE.Color(), _c2 = new THREE.Color(), _pp = { x: 0, y: 0, a: 0 };
const scrollShape = u => u < (B.ws[0] + B.ws[1]) / 2 ? 0 : u < (B.ws[2] + B.ws[3]) / 2 ? 1 : u < B.wsB - 6 ? 2 : 0;
const stopYaw = [.55, -.62, -.62 - Math.PI / 2, .2618 - Math.PI * 2 / 3];
const stopPitch = [.32, .4, .4, .2];
const WS_COL = ['#22c55e', '#2f7bff', '#8a3dff', '#0bbfa6'];
// the pyramid stands on its base, apex up (pre-rotation (1,1,1) -> +Y), then turns about its own axis
const qTet = new THREE.Quaternion().setFromUnitVectors(V(1, 1, 1).normalize(), V(0, 1, 0)), qPre = new THREE.Quaternion(), qI = new THREE.Quaternion();
let preW = 0;
// the pyramid shows a whole face to you, base edge level: it stands, it does not balance on a corner
{ const want = stopYaw[3]; let best = want, bd = 1e9;
  SHAPES[2].faces.forEach(f => { const n = f.n.clone().applyQuaternion(qTet); if (n.y < -.9) return; let a = Math.atan2(-n.x, n.z);
    while (a - want > Math.PI) a -= Math.PI * 2; while (want - a > Math.PI) a += Math.PI * 2; if (Math.abs(a - want) < bd) { bd = Math.abs(a - want); best = a; } });
  stopYaw[3] = best; stopPitch[3] = .12; }
function wsTarget(u) {
  const S = B.ws; if (u <= S[0]) return [stopYaw[0], stopPitch[0]];
  for (let i = 0; i < S.length - 1; i++) if (u < S[i + 1]) { const f = ss(.3, .7, (u - S[i]) / (S[i + 1] - S[i])); return [lerp(stopYaw[i], stopYaw[i + 1], f), lerp(stopPitch[i], stopPitch[i + 1], f)]; }
  return [stopYaw[3] - (u - S[3]) * .02, stopPitch[3]];
}

let suspended = 0, wordsIn = 0, cutAt = -1e9, glLost = 0;
canvas.addEventListener('webglcontextlost', e => e.preventDefault());
canvas.addEventListener('webglcontextrestored', () => { glLost = 0; suspended = 20; });
function loop(now) { requestAnimationFrame(loop); frame(now); } // one loop for the whole page's GL
function frame(now) {
  const dt = Math.min(.1, (now - tPrev) / 1000); tPrev = now;
  if (document.hidden) { tPrev = now; return; }
  const r = show.getBoundingClientRect();
  if ((!fly.on && (r.bottom < 0 || r.top > H)) || !ready) { // past the show: let it go. On a phone the whole GL context is destroyed, and rebuilt on the way back
    if (ready && ++suspended === 20) { rtS.setSize(1, 1); rtA.setSize(1, 1); rtB.setSize(1, 1); renderer.setSize(1, 1, false); if (M && !glLost) { glLost = 1; renderer.forceContextLoss(); } }
    return; }
  if (glLost) { if (glLost === 1) { glLost = 2; renderer.forceContextRestore(); } return; } // wait for 'webglcontextrestored'
  if (suspended >= 20) resize(); suspended = 0;
  // adaptive resolution on slow GPUs
  if (!M && dt > .028) { if (++slow > 90 && DPR > .76) { DPR = Math.max(.75, DPR - .25); slow = 0; resize(); } } else slow = Math.max(0, slow - 1);
  const time = (now - t0) / 1000; U.uTime.value = RM ? 1.0 : time;
  const tu = scoreU(now), sc = fly.on ? 0 : clamp(-r.top / H);
  ptr.x += ((RM ? 0 : pointer.x) - ptr.x) * (1 - Math.exp(-dt * 2.5)); ptr.y += ((RM ? 0 : pointer.y) - ptr.y) * (1 - Math.exp(-dt * 2.5));
  jumped = Math.abs(tu - uS) > 60; // a big jump (scrollbar, anchor, key): land on it, and let every state snap
  uS = tu;
  const u = uS;
  phase = u < B.riseA ? 'hero' : u < B.wsA ? 'hold' : u < B.wsB ? 'ws' : u < B.dive ? 'many' : u < B.END ? 'tun' : 'out';
  document.body.dataset.phase = phase;
  // the show opens in the dark; the title runs on time, not scroll: a drop falls into the pool, the words rise out of the splash,
  // then a new drop gathers at the top and hangs there, waiting for you
  const dark = 1; U.uDark.value = 1; const front = 1e5; U.uInk.value.set(0, 0, 1e6, -99);
  introDone = true;
  const iT = RM || introDone ? 99 : FIXT >= 0 ? FIXT : time;
  let warp = 0, portal = -1, modeB = u >= B.dive;
  const needA = u < B.dive, needB = u > B.diveA + 18;

  /* ---------- SCENE A ---------- */
  if (needA) {
    camAPose(u);
    const par = 0;
    camA.position.copy(pose.p).add(_v.set(-pointer.x * .22 * par, pointer.y * .16 * par, 0));
    const shake = bell(u, B.lock + 1.5, 5) * (RM ? 0 : 1) * (titleAt > 0 ? 1 : 0);
    camA.position.x += Math.sin(time * 53) * .05 * shake; camA.position.y += Math.cos(time * 47) * .04 * shake;
    camA.lookAt(pose.t); camA.updateMatrixWorld();
    U.uShift.value.set(camA.position.x * .03, camA.position.y * .045);
    // the sky is alive: it leans with the pointer, streams past with the scroll, and you fall through a cloud on the way down
    U.uPtr.value.x += ((RM ? 0 : pointer.x) - U.uPtr.value.x) * (1 - Math.exp(-dt * 3)); U.uPtr.value.y += ((RM ? 0 : -pointer.y) - U.uPtr.value.y) * (1 - Math.exp(-dt * 3));
    U.uCamS.value.set(0, (RM ? 0 : time * .004) + sc * .05); U.uNight.value = NIGHT && !modeB ? 1 : 0;
    U.uFly.value = RM || NIGHT ? 0 : (1 - ss(B.gatB - 9, B.gatB + 14, u)) * .75 + sc * .8 + ss(B.diveA - 20, B.diveA, u) * .5;
    U.uClear.value = 0; U.uSun.value.set(M ? .8 : .79, M ? .9 : .86, 1);
    { const pc = project(Cc, camA); U.uPartC.value.set(pc.x / W, 1 - pc.y / H); U.uPart.value = (M ? .22 : .3) * (1 - ss(B.diveA, B.diveA + 14, u)); }
    // the horizon: where the camera's level gaze meets the sky. Once the water has gone it settles low, like a wide plain
    { camA.getWorldDirection(_wn); const fl = Math.hypot(_wn.x, _wn.z) || 1; _wt.set(camA.position.x + _wn.x / fl * 1e4, camA.position.y, camA.position.z + _wn.z / fl * 1e4).project(camA);
      U.uHorY.value = lerp(clamp((_wt.y + 1) / 2 - .06, .05, .8), lerp((M ? .21 : .27) + ptr.y * .012 - sc * .1, -.3, ss(B.diveA, B.diveA + 26, u)), ss(B.lock + 4, B.wsA - 2, u)); }
    // the waves: quiet behind the drop, nearly gone behind the shapes (tinted to the workspace), so the warp is a new world
    { const wsI = clamp(Math.round(((u - B.ws[0]) / (B.ws[1] - B.ws[0]))), 0, 3), wc = WS_COL[PK.manual >= 0 ? PK.shape : wsI];
      const shp = ss(B.riseA, B.lock, u);
      U.uWA.value = lerp(.34, .07, shp) + bell(u, B.hit, 10) * .1;
      _c.set(wc); U.uWT.value.set(lerp(.16, _c.r, shp), lerp(.42, _c.g, shp), lerp(1, _c.b, shp), lerp(.55, .9, shp)); }

    // the drop: the hero. A first drop falls into the river (title); then the next one gathers at its anchor (the top edge on desktop,
    // the underside of the Arabic line on phone), swells, trembles, lets go when you scroll and falls under gravity.
    let pos = V(), scale = swellR, stretch = 0, pinch = 0, wob = .035, squash = 0, dvx = 0, dvy = -1;
    const sR = seg(u, B.fallA, B.hit), tD = sR * sR;
    const topY = toWorld(0, -dropPx.r * 3).y;
    if (iT < T_IMP) { // the first drop, falling from the top into the river
      const k = clamp((iT - .08) / (T_IMP - .08));
      pos.set(Pi.x, lerp(topY, Pi.y + swellR * .5, ein(k)), 0); scale = swellR * .7; stretch = .3 + .9 * k; pinch = .5;
    } else if (iT < T_RF) { pos.copy(Pi); scale = 0; }
    else if (u <= B.fallA) {
      const k = clamp((iT - T_RF) / 1.2), g = eout(k);
      scale = swellR * lerp(.18, 1, g); stretch = .08 + .1 * (1 - g); pinch = .78;
      const anchorY = D0.y + swellR * .95; pos.set(D0.x, anchorY - scale * (1 + stretch) * .95, 0);
      const st2 = iT - T_RF - 1.2; if (st2 > 0) squash = Math.sin(st2 * 13) * Math.exp(-st2 * 4) * .12;
      if (!RM && iT > 50) { const ph = (time + 2) % 3.4; squash += Math.sin(ph * 11) * Math.exp(-ph * 4) * .08 * (ph > .2 ? 1 : 0); }
      // scrolling: it stretches, about to let go
      const tr = ss(.2, B.fallA, u); wob += tr * .03; stretch += tr * .45; pos.y -= tr * swellR * .4;
    } else {
      pos = bez(D0, P1, Pc, tD);
      const d1 = bez(D0, P1, Pc, Math.min(1, tD + .01)), d0 = bez(D0, P1, Pc, Math.max(0, tD - .01)); dvx = d1.x - d0.x; dvy = d1.y - d0.y;
      stretch = .25 + .55 * sR; pinch = .7; wob = .03; scale = swellR * lerp(1, .82, sR);
      if (sR >= 1) { const sink = seg(u, B.hit, B.hit + 3); scale *= 1 - sink; pos.y -= sink * .5; }
    }
    // idle drips: while it waits, small drops let go of it and ring the water (the river is alive before you touch anything)
    if (!RM && iT > T_RF + 1.6 && u <= B.fallA - .5) {
      const per = 3.1, ph = ((time - T_RF - 1.6) % per) / per, fallT = .34;
      if (ph < fallT) { const k = ph / fallT; idleDrip.visible = true; const y0 = pos.y - scale * (1 + stretch), y1 = Pc.y;
        idleDrip.position.set(pos.x, lerp(y0, y1, k * k), 0); idleDrip.scale.set(swellR * .2, swellR * (.25 + k * .5), swellR * .2); idleDrip._f = false; }
      else { idleDrip.visible = false; if (!idleDrip._f) { idleDrip._f = true; addImpact(pos.x, 0, .22); sfx.play('drip', .3); } squash += 0; }
    } else idleDrip.visible = false;
    if (iT >= T_IMP && !introHit) { introHit = true; addImpact(Pi.x, Pi.z, .55); splashU.uC.value.copy(Pi); splashU.uT0.value = U.uTime.value; sfx.play('drip', .9); sfx.play('boom', .4); }
    if (u >= B.hit && !mainHit) { mainHit = true; addImpact(Pc.x, Pc.z, .5); splashU.uC.value.copy(Pc); splashU.uT0.value = U.uTime.value; }
    if (u < B.hit - 4) mainHit = false;
    drop.position.copy(pos); HU.uScale.value = Math.max(scale, 1e-4); HU.uStretch.value = stretch; HU.uPinch.value = pinch; HU.uWob.value = RM ? 0 : wob; HU.uSquash.value = squash;
    drop.rotation.z = clamp(Math.atan2(dvx, -dvy), -.42, .42);
    HU.uRefr.value = .085;
    drop.visible = scale > .002 && u < B.hit + 4;
    poolU.uDrop.value.set(pos.x, pos.y, pos.z, drop.visible ? scale : 0);
    if (threadEl) threadEl.style.opacity = 0;

    // the words. The headline is in place from the first frame; the splash runs a wet front across it.
    // Once the drop has gone, the words follow it: one by one, the last word first, each lets go of the line and falls under
    // gravity on an arc to the right, into the same water, with a splash the size of the word. The rest wait in place.
    const creamC = _c2.set('#ffffff'), waterC = _c.set('#e6f6ff').clone();
    const spl = project(Pi, camA), pcs = project(Pc, camA);
    let anyG = false; wordsIn = 0;
    const EN = WD.filter(w => !w.ar), NW = EN.length;
    // wet wipe
    const wk = clamp((iT - T_IMP - .04) / .9);
    glyphs.material.uniforms.uWipe.value = (RM || introDone || iT >= 90) ? -1e6 : iT < T_IMP ? 1e6 : lerp(spl.x + 80, -260, eio(wk)) * DPR;
    glyphs.material.uniforms.uSc.value = DPR;
    WD.forEach((w, wi) => {
      let cx = w.cx, cy = w.cy, rot = 0, sc = 1, a = 1, sy = 1, wet = 0;
      if (w.ar) { a = 1 - ss(.3, B.fallA - .5, u); cy += ss(.3, B.fallA, u) * 12; }
      else {
        const idx = EN.indexOf(w), k = NW - 1 - idx, s0 = B.hit - 3 + k * 3.6, t = seg(u, s0, s0 + 7.5);
        if (t > 0) {
          const xL = M ? w.cx + W * .05 : pcs.x + (k - (NW - 1) / 2) * W * .028, yL = pcs.y - fs * .04;
          const v = M ? fs * .25 : fs * .55, g = yL - w.cy + v, x0 = w.cx, y0 = w.cy;
          const tf = t * t * (1.6 - .6 * t); // it hangs on for a beat, then gravity has it
          cx = lerp(x0, xL, tf); cy = y0 - v * tf + g * tf * tf;
          const vx = (xL - x0), vy = -v + 2 * g * tf;
          rot = clamp(Math.atan2(vy, Math.abs(vx) + 1e-3) * (M ? .1 : .22), -.3, .3) * Math.sign(vx || 1) * ss(0, .2, t);
          sc = lerp(1, M ? .62 : .44, Math.pow(tf, 1.2));
          wet = ss(.04, .5, t);
          const pk = seg(t, .86, 1); a = 1 - pk; sy = 1 - .75 * pk; cy += pk * fs * .2 * sc;
          wordsIn += seg(t, .86, 1);
          if (t >= .88 && !w.plunged) { w.plunged = true; const wx = Pc.x + (xL - pcs.x) * wpp(), amp = .22 + .3 * clamp(w.w / (fs * 3));
            addImpact(wx, (hash(wi * 5.7) - .5) * .5, amp); splashU.uC.value.set(wx, Pc.y, 0); splashU.uT0.value = U.uTime.value; sfx.play('drip', .55 + amp * .8); }
          if (t < .8) w.plunged = false;
        } else w.plunged = false;
      }
      const cr = Math.cos(rot), sr = Math.sin(rot);
      w.gi.forEach(i => {
        const g = G[i];
        const x = cx + (g.ox * cr - g.oy * sr) * sc, y = cy + (g.ox * sr + g.oy * cr) * sc * sy, gsx = sc, gsy = sc * (g.ar ? 1 : sy), ga = a;
        if (ga > .003) anyG = true;
        _m.compose(_p.set(x - W / 2, H / 2 - y, 0), _q.setFromEuler(_e.set(0, 0, -rot)), _s.set(g.w * gsx, g.h * gsy, 1));
        glyphs.setMatrixAt(i, _m);
        const c = g.ar ? _c.copy(arC[1]) : _c.copy(creamC).lerp(waterC, wet);
        aCol.setXYZW(i, c.r, c.g, c.b, ga);
      });
    });
    glyphs.visible = anyG;
    glyphs.instanceMatrix.needsUpdate = true; aCol.needsUpdate = true;

    // pool + rain: the water collects, each drop lights it
    poolU.uVis.value = 1 - ss(B.lock + 4, B.wsA - 2, u);
    { const gw = M ? W * .86 : W * .3; poolU.uGhost.value.set(pcs.x * DPR, (H - pcs.y - H * (M ? .05 : .075)) * DPR, gw * DPR, gw * .56 * DPR);
      poolU.uGhostA.value = (M ? .75 : .7) * (1 - ss(B.riseA, B.bondA - 4, u)) * (.85 + .15 * Math.sin(time * 1.7));
      if (poolU.uGhostA.value > .002 && (ghost.n++ % (M ? 4 : 2)) === 0) drawGhost(RM ? .5 : .5 + time * .3); }
    poolU.uPack.value.set(Cc.x, Cc.y, Cc.z, SHAPES[0].S * 1.25); poolU.uPackA.value = u > B.riseA ? ss(B.riseA + 8, B.lock, u) : 0;
    poolU.uFill.value = (.55 + .2 * ss(T_IMP, T_IMP + .6, iT) + .9 * wordsIn / 5) * (1 - ss(B.bondA, B.lock, u) * .5);
    poolU.uPR.value.copy(poolPR).multiplyScalar(lerp(.5, 1.35, ss(T_IMP, T_IMP + 1.2, iT) * .15 + ss(B.hit - 1, B.hit + 3, u) * .2 + wordsIn / 5 * .65)); // every drop, every word, adds water
    rains.forEach(d => {
      const f = seg(u, d.t - 6, d.t); d.m.visible = f > 0 && f < 1;
      if (d.m.visible) { d.m.position.set(Pc.x + d.dx, Pc.y + 9 * (1 - ein(f)), d.z); d.m.scale.set(d.r, d.r * (2.2 + f * 2.4), d.r); }
      if (u >= d.t && !d.fired) { d.fired = true; addImpact(Pc.x + d.dx, d.z, .3); sfx.play('drip', .5 + hash(d.t) * .4); }
      if (u < d.t - 2) d.fired = false;
    });

    /* ---- the pack ---- */
    const showPack = u > B.riseA - 2;
    pack.visible = showPack;
    if (showPack) {
      const tnow = now / 1000;
      // which shape
      if (u >= B.wsA - 6 && u < B.wsB + 10) { if (PK.manual < 0) setShape(scrollShape(u), tnow); }
      else if (PK.shape !== 0 && u >= B.wsB + 10) { PK.manual = -1; setShape(0, tnow); }
      else if (u < B.wsA - 6 && PK.shape !== 0) { PK.manual = -1; setShape(0, tnow); }
      if (jumped && PK.t0 > 0) { PK.t0 = tnow - PK.dur * 2; PK.old = []; } // skipped stops snap: no half-built shape, no stray core
      const mt = FIXMT >= 0 && PK.t0 > 0 && PK.shape === FIXSH ? FIXMT : clamp((tnow - PK.t0) / PK.dur);
      const rise = u < B.lock + 2;
      for (let i = 0; i < NA; i++) {
        const P = main.pos[i];
        if (rise) {
          const st = riseAt(i), tt = eio(seg(u, st, st + 13)), arr = st + 13;
          const a = riseStart[i], tgt = C60.pos[i];
          P.copy(a).lerp(tgt, tt); P.y += Math.sin(tt * Math.PI) * 1.1; // arc up out of the water
          if (!RM && tt < 1) { P.x += Math.sin(time * 2 + i) * .03 * (1 - tt); P.z += Math.cos(time * 1.7 + i) * .03 * (1 - tt); }
          const fl = bell(u, arr + .6, 2.2); // the snap: a white-green flash as it lands and bonds
          main.scale[i] = lerp(1.9, 1, ss(.85, 1, tt)) * ss(0, .1, tt + .001) * (1 + fl * .6);
          main.wet[i] = 1 - ss(.9, 1, tt); // clear water all the way up; it turns green only as it bonds
          if (u >= st && u < st + 3 && !leftF[i]) { leftF[i] = true; addImpact(riseStart[i].x + Cc.x, riseStart[i].z + Cc.z, .14); }
          if (u < st - 1) leftF[i] = false;
          main.col[i].setRGB(.13, .77, .37).lerp(_c2.setRGB(.7, 1, .82), fl * .5);
        } else {
          // a tight swarm: every atom flies on an arc, pulled in toward the centre, and opens onto the new shape
          const st = hash(i * 4.7) * .14, k = clamp((mt - st) / .76), e = eio(k), arc = Math.sin(k * Math.PI);
          P.copy(PK.from[i]).lerp(PK.to[i], e).multiplyScalar(1 - .3 * arc);
          const sw = arc * .55 * PK.spinDir, cs = Math.cos(sw), sn = Math.sin(sw), px = P.x; P.x = px * cs - P.z * sn; P.z = px * sn + P.z * cs;
          const land = bell(k, .94, .06); // it lands and snaps: a flash
          main.scale[i] = lerp(PK.scFrom[i], PK.scTo[i], PK.scTo[i] > PK.scFrom[i] ? ss(.02, .35, k) : ss(.72, .96, k)) * (1 + land * .55); // atoms appear early and leave late: no bond ever hangs off nothing
          main.col[i].set('#22c55e').lerp(_c2.setRGB(.8, 1, .88), land * .8); main.wet[i] = 0;
        }
      }
      // bonds
      if (rise) {
        main.bondList = C60.bonds.map(([a, b]) => [a, b, PK.depth[a] > PK.depth[b] ? 1 : 0]);
        main.grow = C60.bonds.map(([a, b]) => { const st = Math.max(riseAt(a), riseAt(b)) + 13; return eout(seg(u, st, st + 2.5)); });
        if (PK.shape === 0) { PK.bonds = C60.bonds.map(b => [...b]); PK.to = C60.pos.map(p => p.clone()); PK.from = PK.to; PK.t0 = -99; }
      } else {
        // morph: every bond stays attached. The old ones draw back into their two atoms (two halves, each on its atom),
        // the atoms swarm, and each new bond grows out of both atoms at once and meets in the middle with a snap.
        // old bonds ride along and stretch with their atoms, then each lets go at its own moment (snaps back into its atoms);
        // new bonds start reaching out of both atoms while they are still flying, and close as they land
        const arr = k => clamp((mt - hash(k * 4.7) * .14) / .76);
        main.bondList = []; main.grow = [];
        PK.old.forEach(([a, b], q) => { const ts = .16 + hash(q * 3.3 + a) * .26, g = .5 * (1 - eio(ss(ts, ts + .1, mt))); if (g > .002) { main.bondList.push([a, b, 0], [a, b, 1]); main.grow.push(g, g); } });
        PK.bonds.forEach(([a, b]) => { const g = mt >= 1 ? .5 : .5 * ss(.66, .97, Math.min(arr(a), arr(b))); if (g > .002) { main.bondList.push([a, b, 0], [a, b, 1]); main.grow.push(g, g); } });
        if (mt >= 1) { main.bondList = PK.bonds.map(([a, b]) => [a, b, 0]); main.grow = PK.bonds.map(() => 1); PK.old = []; }
        if (!PK.snapped && mt > .93 && PK.t0 > 0) { PK.snapped = true; sfx.play('tick'); sfx.play('boom', .22); }
      }
      // explode (scroll beat + click), then the field gathers into many packs
      PK.expT += ((PK.expClick) - PK.expT) * (1 - Math.exp(-dt * (PK.expClick ? 2.4 : 3.2)));
      if (phase !== 'ws' && phase !== 'hold') PK.expClick = 0;
      const expS = ss(B.expA, B.expB, u) * (1 - ss(B.gatA, B.gatB, u));
      const exp = Math.max(expS, PK.expT), gat = ss(B.gatA, B.gatB, u);
      const vis = 1 - ss(.02, .35, PK.expT); // a click opens the pack; the scroll beat only sprays from it, the pack stays
      const reform = ss(B.expA, B.gatB, u);
      const packVis = Math.max(vis, reform);
      const mainScale = (u > B.expA ? lerp(1, .78, reform) : 1) * (1 + bell(u, B.expA + 3, 4) * .08);
      spin.scale.setScalar(Math.max(1e-3, packVis * mainScale)); spin.visible = packVis > .02;
      main.bondR = .017 * (rise ? 1 : lerp(PK.rodFrom, PK.rodTo, ss(.3, 1, mt)));
      main.commit();
      // cores
      const coreIn = rise ? ss(B.lock - 2, B.lock + 3, u) : 1;
      cores.forEach((c, i) => {
        let s = 0;
        if (i === PK.shape) s = ss(.9, 1, mt);
        if (i === PK.prev && mt < .2) s = 1 - ss(0, .15, mt);
        if (PK.t0 < 0 && i === PK.shape) s = 1;
        s *= coreIn * (1 - ss(B.diveA, B.diveA + 16, u));
        c.material.uniforms.uFade.value = s * (i === 0 ? .7 : 1); c.visible = s > .002;
        c.material.uniforms.uPulse.value = bell(u, B.lock + 1, 6);
      });
      // faces
      const facesOn = ss(B.wsA - 8, B.ws[0] - 6, u) * (1 - ss(B.wsB, B.expA, u)) * ss(.9, 1, mt) * (1 - ss(.02, .2, PK.expT));
      spin.getWorldQuaternion(_qs); _qi.copy(_qs).invert(); _qc.copy(_qi).multiply(camA.quaternion);
      cores.forEach(c => { c.material.uniforms.uFade.value *= 1 - facesOn * .8; });
      faceGroups.forEach((g, i) => { g.visible = i === PK.shape && facesOn > .01; if (!g.visible) return;
        // the hexagons that face you light up (six to eight of them); the one looking straight at you swells out of the ball into a window you can read
        let best = -1, bd = -2; const dots = faceWins[i].map((w, k) => { if (!w.turn) return 0;
          _wn.copy(w.n).applyQuaternion(_qs); _wc.copy(w.c).applyQuaternion(_qs).add(pack.position); _wt.subVectors(camA.position, _wc).normalize(); const d = _wn.dot(_wt); if (d > bd) { bd = d; best = k; } return d; });
        faceWins[i].forEach((w, k) => {
          let e = eback(clamp(facesOn * 1.4 - (k % 6) * .06)), out = w.turn ? -(1 - clamp(facesOn * 1.3)) * .18 : 0; // screens light up in their faces, nothing flies in loose
          if (w.turn) {
            e *= ss(.05, .42, dots[k]);
            w.f = (w.f || 0) + ((k === best && !RM ? ss(.8, .95, bd) : 0) - (w.f || 0)) * (1 - Math.exp(-dt * 5));
            e *= 1 + 1.25 * w.f; out += w.f * .62; w.mat.uniforms.uGlowW.value = w.f * .12; w.mat.uniforms.uExpo.value = .78 + .2 * w.f;
          }
          w.m.position.copy(w.c).addScaledVector(w.n, out);
          w.m.visible = e > .01; w.m.scale.set(w.w * e, w.w / w.a * e, 1); }); });
      // glow
      const lockGlow = bell(u, B.lock + 1, 7);
      glowMat.uniforms.uA.value = (rise ? ss(B.riseA, B.bondA, u) : 1) * (1 + lockGlow * 1.6) * lerp(1, .22, facesOn);
      atomMat.uniforms.uGlow.value = 1 + lockGlow * 1.5; bondMat.uniforms.uGlow.value = (1 + lockGlow * 1.2) * lerp(1, .7, facesOn);
      halo.material.uniforms.uA.value = ss(B.bondA, B.lock, u) * (1 + lockGlow * 1.3) * packVis * (1 - ss(B.diveA, B.dive - 10, u)) * (phase === 'ws' ? .35 : 1);
      halo.scale.setScalar(SHAPES[0].S * 5.2); halo.quaternion.copy(camA.quaternion);
      shell.visible = false; shell.material.opacity = 0 * (PK.shape === 0 ? ss(.6, 1, mt) || (PK.t0 < 0 ? 1 : 0) : 0) * packVis * (1 - ss(B.wsA - 6, B.ws[0], u) * .6);
      motes.material.opacity = ss(B.lock, B.lock + 10, u) * .22 * (1 - ss(B.diveA, B.dive, u));
      motes.rotation.y = time * .03;
      // rotation: spring with overshoot, 3/4 view
      let tYaw, tPitch;
      if (u < B.wsA) { tYaw = .5 + (RM ? 0 : time * .12) + (u - B.lock) * .01; tPitch = .3; }
      else if (u < B.wsB) { [tYaw, tPitch] = wsTarget(u); }
      else { tYaw = stopYaw[3] - (u - B.wsB) * .02 - (RM ? 0 : time * .08); tPitch = .3; }
      // a cold visitor gets shown once per stop: a hand takes the pack and turns it half way, then lets it settle back
      let demoYaw = 0;
      if (phase === 'ws' && !RM) { const si = nearestStop(REG[0], u), at = Math.abs(u - B.ws[si]) < 1.5;
        if (at && !demo.done.has(si) && now - demo.user > 5000) { if (demo.i !== si) { demo.i = si; demo.t0 = now + 650; } } else if (!at) demo.i = -1; } else demo.i = -1;
      if (demo.i >= 0) { const k = (now - demo.t0) / 2000; if (k >= 1) { demo.done.add(demo.i); demo.i = -1; } else if (k > 0) { demoYaw = Math.sin(Math.min(1, k * 1.25) * Math.PI) * .95 * ss(0, .15, k); demo.k = k; } }
      if (ghostHand) { const on = demo.i >= 0 && now > demo.t0; ghostHand.style.opacity = on ? Math.min(1, (1 - (demo.k || 0)) * 4) : 0;
        if (on) { const pc = project(pack.position, camA), k = demo.k || 0, dx = (Math.sin(Math.min(1, k * 1.25) * Math.PI) - .5) * (M ? 90 : 160); ghostHand.style.transform = `translate(${(pc.x + dx).toFixed(1)}px,${(pc.y + (M ? 70 : 110)).toFixed(1)}px) scale(${k < .12 ? .9 : 1})`; } }
      tYaw += dragYaw + demoYaw;
      if (!drag && !editDrag && (phase === 'ws')) { const q = PK.shape === 1 ? Math.PI / 2 : PK.shape === 2 || PK.shape === 3 ? Math.PI * 2 / 3 : Math.PI * 2 / 5; dragYaw += (Math.round(dragYaw / q) * q - dragYaw) * (1 - Math.exp(-dt * 5)); }
      if (u < B.wsA - 2 || jumped) { yawX = tYaw; pitchX = tPitch; yawV = 0; }
      else { const kS = phase === 'ws' ? 240 : 70, kD = phase === 'ws' ? 22 : 9.5; yawV += ((tYaw - yawX) * kS - yawV * kD) * dt; yawX += yawV * dt; pitchX += (tPitch - pitchX) * (1 - Math.exp(-dt * 6)); }
      if (!RM && phase === 'ws') { _e.set(pitchX + Math.sin(time * .5) * .03, yawX + Math.sin(time * .37) * .04, 0, 'XYZ'); } else _e.set(pitchX, yawX, 0, 'XYZ');
      qCur.setFromEuler(_e);
      if (u > B.diveA - 6) qCur.slerp(qDive, eio(seg(u, B.diveA - 6, B.diveA + 18)));
      preW += ((PK.shape === 2 ? 1 : 0) - preW) * (1 - Math.exp(-dt * 5)); qPre.copy(qI).slerp(qTet, preW);
      spin.quaternion.copy(qCur).multiply(qPre);
      pack.updateMatrixWorld(true);
      // ring at the lock
      const rk = seg(u, B.lock, B.lock + 14); ring.visible = false; ring.position.copy(Cc); ring.quaternion.copy(camA.quaternion); ring.scale.setScalar(3.4 + 7 * eout(rk)); ringU.uA.value = (1 - rk) * .55;
      // explosion field
      const expAll = Math.max(ss(B.expA, B.expB, u), PK.expT);
      partU.uExp.value = expAll; partU.uGat.value = gat;
      partU.uA.value = ss(0, .08, expAll) * (1 - ss(B.gatB - 6, B.gatB + 2, u)) * (PK.expT > .05 ? 1 : .55);
      partU.uMain.value.copy(spin.matrixWorld);
    } else { partU.uA.value = 0; }

    // many packs: they fly in from the spray and lock onto each other
    const mk = ss(B.gatB - 8, B.gatB + 2, u), mOut = ss(B.diveA, B.diveA + 20, u);
    hovPack = -1;
    smalls.forEach((s, i) => {
      const vis = mk * (1 - mOut);
      s.mol.g.visible = vis > .01;
      const snap = eback(seg(u, B.gatB - 8 + i * .7, B.gatB + 2 + i * .7));
      const hp = Cc.clone().addScaledVector(s.home, lerp(1.45, 1, Math.min(snap, 1.08))); if (!RM) hp.y += Math.sin(time * .5 + i) * .12;
      s.mol.g.position.copy(hp); s.mol.g.scale.setScalar(Math.max(1e-3, s.s * eback(clamp(vis))));
      s.mol.g.rotation.set(s.rot.x + time * s.spin * .3, s.rot.y + time * s.spin * .4, 0);
      partU.uPC.value[i].copy(hp); partU.uPS.value[i] = s.s * 1.6;
      const sp = project(hp, camA), rpx = s.s * s.R * H / (2 * Math.tan(20 * Math.PI / 180) * Math.max(1, camA.position.z - hp.z));
      const over = !fly.on && Math.hypot(mouse.x - sp.x, mouse.y - sp.y) < rpx * 1.15; if (over) hovPack = i;
      s.hov += ((over ? 1 : 0) - s.hov) * (1 - Math.exp(-dt * 9));
      s.mol.g.scale.multiplyScalar(1 + s.hov * .14); s.mol.g.rotation.y += s.hov * .5;
      U.uGl.value[i].set(sp.x / W, 1 - sp.y / H, vis > .5 ? rpx / H * (1.25 + s.hov * .5) : 0);
    });
    { const sp = project(Cc, camA), rpx = SHAPES[0].S * .78 * H / (2 * Math.tan(20 * Math.PI / 180) * camA.position.z); if (!fly.on && Math.hypot(mouse.x - sp.x, mouse.y - sp.y) < rpx) hovPack = NSM;
      U.uGl.value[8].set(sp.x / W, 1 - sp.y / H, rpx / H * 1.5); if (M) { U.uGl.value[6].z = 0; U.uGl.value[7].z = 0; } }
    if (!fly.on) stage.style.cursor = hovPack >= 0 ? 'pointer' : '';
    partU.uPC.value[NSM].copy(Cc); partU.uPS.value[NSM] = SHAPES[0].S * .78;
    smallGlow.uniforms.uA.value = 1;
    // the bonds between packs
    const nv = mk * (1 - mOut);
    net.visible = netBeads.visible = nv > .01;
    if (net.visible) {
      let n = 0, nb = 0;
      netPairs.forEach((pr, k) => {
        const [a, b] = pr, sa = smalls[a], pa = sa.mol.g.position, pb = b < 0 ? Cc : smalls[b].mol.g.position;
        const ra = sa.s * sa.R * .95, rb = b < 0 ? SHAPES[0].S * .78 * 1.02 : smalls[b].s * smalls[b].R * .95;
        _d.subVectors(pb, pa); const L = _d.length(); _d.normalize();
        const A = _p.copy(pa).addScaledVector(_d, ra), full = Math.max(.01, L - ra - rb);
        const g = eout(seg(u, pr.t, pr.t + 4)); if (g <= .002) return;
        if (g >= 1 && !pr.fired && uPrev < pr.t + 4) { pr.fired = true; sfx.play('tick'); } if (u < pr.t) pr.fired = false;
        const flash = bell(u, pr.t + 4.5, 2.5);
        _q.setFromUnitVectors(_Y, _d); _s.set(.03 * (1 + flash * .8), full * g, .03 * (1 + flash * .8));
        _m.compose(_v.copy(A).addScaledVector(_d, full * g / 2), _q, _s); net.setMatrixAt(n, _m); net.setColorAt(n, _c.setRGB(1, flash * 1.6, 0)); n++;
        const bs = .075 * (1 + flash * 1.4);
        _m.makeScale(bs, bs, bs).setPosition(A); netBeads.setMatrixAt(nb, _m); netBeads.setColorAt(nb, _c.set('#22c55e').lerp(_c2.set('#d9ffe6'), flash)); nb++;
        if (g > .97) { _m.makeScale(bs, bs, bs).setPosition(_v.copy(A).addScaledVector(_d, full)); netBeads.setMatrixAt(nb, _m); netBeads.setColorAt(nb, _c.set('#22c55e').lerp(_c2.set('#d9ffe6'), flash)); nb++; }
      });
      net.count = n; netBeads.count = nb; net.instanceMatrix.needsUpdate = true; net.instanceColor.needsUpdate = true; netBeads.instanceMatrix.needsUpdate = true; netBeads.instanceColor.needsUpdate = true;
      netMat.uniforms.uA.value = nv;
    }
    // the attitude: two words, big, in the middle of the network
    // "Open source." small, in mono, as the first bonds grow; "All of it." lands hard on the last bond's snap
    riders.forEach((rd, wi) => {
      const a0 = wi ? NET_END : B.gatB + 2, op = (wi ? ss(a0, a0 + 1.2, u) : ss(a0, a0 + 5, u)) * (1 - ss(B.diveA - 10, B.diveA - 2, u));
      if (wi) { const on = u >= a0; if (on !== rd.el.classList.contains('flash')) rd.el.classList.toggle('flash', on); }
      if (op <= 0 && rd.o < .01) { rd.update(0, 0, 1, 0, dt); return; }
      if (!rd.W) rd.measure();
      const y = wi ? H * (M ? .85 : .86) : H * (M ? .775 : .765);   // room underneath for the plain sentence
      rd.update(W / 2 - rd.W / 2, y, 1, op, dt);
    });
    // render A
    if (drop.visible) {
      renderer.setRenderTarget(rtS); renderer.render(sceneA, camA);
      renderer.setRenderTarget(rtA); renderer.autoClear = false; renderer.clear(); renderer.render(copyScene, postCam); renderer.render(dropScene, camA);
      if (glyphs.visible) renderer.render(glyphScene, glyphCam); renderer.autoClear = true;
    } else { renderer.setRenderTarget(rtA); renderer.render(sceneA, camA); if (glyphs.visible) { renderer.autoClear = false; renderer.render(glyphScene, glyphCam); renderer.autoClear = true; } }

    // portal: the ring we fly through
    if (u > B.diveA + 18) {
      const f = C60.faces[PENT], c = f.c.clone().applyMatrix4(spin.matrixWorld), pc = project(c, camA);
      const e = C60.pos[f.idx[0]].clone().applyMatrix4(spin.matrixWorld), pe = project(e, camA);
      const rpx = Math.hypot(pe.x - pc.x, pe.y - pc.y) * .86;
      portal = rpx; PU.uPortal.value.set(pc.x / W, 1 - pc.y / H, rpx * DPR);
    }
  }

  if (!needA) riders.forEach(rd => { if (rd.o > 0) { rd.o = 0; rd.el.style.opacity = 0; rd.init = false; if (rd.say) rd.say.style.opacity = 0; } });
  /* ---------- SCENE B ---------- */
  if (needB) {
    const UT = [B.dive, ...B.tun, B.wh];
    const NSEG = UT.length - 1;
    let j = 0; while (j < NSEG - 1 && u >= UT[j + 1]) j++;
    const f = u < B.dive ? 0 : seg(u, UT[j], UT[j + 1]);
    const stopP = k => k < 0 ? V(0, 0, 9) : k >= NST ? V(40, 2, Zw) : V(stations[k].side * (M ? .3 : .95), .12, ZS(k) + (M ? 7.4 : 6.4));
    const stopL = k => k < 0 ? V(0, 0, -20) : k >= NST ? V(0, 0, Zw) : stations[k].mesh.position.clone();
    const HOLD = .42; // hold at the window you reached, then the push
    const pushK = f < HOLD ? 0 : (f - HOLD) / (1 - HOLD);
    const gk = f < HOLD ? .03 * ss(0, HOLD, f) : .03 + .97 * eio(pushK);
    const pos = stopP(j - 1).lerp(stopP(j), gk);
    warp = u < B.dive ? .85 + ss(B.diveA + 18, B.dive, u) * .3 : Math.pow(Math.sin(Math.min(1, pushK * 1.15) * Math.PI), 2.2);
    if (u >= B.dive && j === 0) warp = Math.max(warp, (1 - ss(B.dive, B.dive + 12, u)) * .8);
    const lk = stopL(j - 1).lerp(stopL(j), ss(.2, .85, pushK));
    lk.lerp(pos.clone().add(V(0, 0, -30)), warp * .8);
    // the hourglass beat: seen from outside, then swing onto its axis and fall in
    camB.up.set(0, 1, 0);
    if (j === NSEG - 1) camB.up.set(0, 1 - ss(.3, 1, gk), ss(.3, 1, gk)).normalize();
    if (u > B.wh - 2) {
      const s = seg(u, B.wh, B.whIn), a = (1 - eio(seg(s, 0, .55))) * Math.PI * .5;
      const rad = lerp(40, 18, ss(0, .55, s));
      const side = V(Math.sin(a) * rad, 2 * Math.sin(a), Zw + Math.cos(a) * rad);
      pos.lerp(side, ss(0, .12, s));
      if (s > .55) pos.copy(V(0, 0, Zw + lerp(18, -2, eio(seg(s, .55, 1)))));
      lk.copy(V(0, 0, Zw)); if (s > .55) lk.set(0, 0, ZC);
      if (u > B.whIn) { const k = eio(seg(u, B.whIn, B.exitA + 10)); pos.set(0, 0, lerp(Zw - 2, ZC + 1.03 + .7, k)); }
      camB.up.set(0, Math.cos(a), Math.sin(a)).normalize();
      warp = Math.max(warp, ss(.6, 1, s) * .9) * (1 - ss(B.whIn, B.whIn + 14, u) * .85);
    }
    camB.position.copy(pos); if (!RM) { camB.position.x += pointer.x * .3 * (1 - warp); camB.position.y -= pointer.y * .2 * (1 - warp); }
    camB.lookAt(lk);
    if (u < B.wh) camB.rotation.z += Math.sin(pushK * Math.PI) * .06 * (stations[clamp(j, 0, NST - 1)].side);
    camB.fov = 52 + warp * 38; camB.updateProjectionMatrix(); camB.updateMatrixWorld();
    NB.uRot.value.setFromMatrix4(camB.matrixWorld); NB.uTan.value = Math.tan(THREE.MathUtils.degToRad(camB.fov / 2)); NB.uAsp.value = camB.aspect;
    NB.uTravel.value = -camB.position.z + 9; NB.uWarp.value = warp;
    const hp = clamp((u - B.dive) / (B.tun[NST - 1] - B.dive) * (NST - 1), 0, NST - 1), hi = Math.floor(hp), hf = ss(.3, .7, hp - hi);
    const ha = HUES[hi], hb = HUES[Math.min(NST - 1, hi + 1)];
    NB.uHA.value.set(ha[0]).lerp(_c.set(hb[0]), hf); NB.uHB.value.set(ha[1]).lerp(_c.set(hb[1]), hf);
    NB.uRed.value = ss(B.tun[NST - 1] + 14, B.wh - 4, u);
    wormU.uA.value = ss(B.tun[NST - 1] + 18, B.wh - 6, u);
    streakU.uTravel.value = -camB.position.z; streakU.uCamZ.value = camB.position.z; streakU.uLen.value = .4 + warp * 14; streakU.uBright.value = (.5 + warp * 1.3) * (1 - NB.uRed.value * .65);
    const tunVis = u >= B.dive - 4; stations.forEach(st => { st.mesh.visible = st.peek.visible = tunVis; }); farWins.forEach(w => { w.mesh.visible = tunVis; });
    curStation = -1;
    stations.forEach((st, k) => {
      if (st.flip > 0) { st.flip = Math.min(1, st.flip + dt * 2.2); if (st.flip >= .5 && !st.swapped) { st.cur = (st.cur + st.dir + 3) % 3; st.swapped = true; } if (st.flip >= 1) st.flip = 0; }
      const fl = st.flip > 0 ? (st.flip < .5 ? eio(st.flip * 2) * Math.PI / 2 : -(1 - eio((st.flip - .5) * 2)) * Math.PI / 2) * st.dir : 0;
      st.mesh.rotation.y = st.base - fl;
      const tex = hiTex[st.tabs[st.cur]] || appTex[st.tabs[st.cur]]; if (tex && st.mat.uniforms.map.value !== tex) { st.mat.uniforms.map.value = tex; st.mat.uniforms.uTexA.value = tex.image.width / tex.image.height; }
      const tx2 = appTex[st.tabs[(st.cur + 1) % 3]]; if (tx2 && st.pm.uniforms.map.value !== tx2) { st.pm.uniforms.map.value = tx2; st.pm.uniforms.uTexA.value = tx2.image.width / tx2.image.height; }
      st.peek.rotation.y = st.base * (M ? 3.2 : 2.3) + (st.flip > 0 ? Math.sin(st.flip * Math.PI) * -st.side * .5 : 0);
      if (!RM) { st.mesh.position.y = .2 + Math.sin(time * .6 + k) * .08; st.peek.position.y = .2 + Math.sin(time * .6 + k + .8) * .1; }
      st.mat.uniforms.uEdge.value.set(HUES[k][0]);
    });
    const atStop = u >= B.dive && f < HOLD + .05 && j >= 1 && j <= NST;
    if (atStop) curStation = j - 1;
    cubeB.visible = u > B.wh + 20;
    if (cubeB.visible) { const k2 = ss(B.whIn - 16, B.exitA + 6, u); cubeBSpin.rotation.set(.45 * (1 - k2), (1 - k2) * 2.6 + (RM ? 0 : Math.sin(time * .5) * .03 * (1 - k2)), 0); }
    renderer.setRenderTarget(rtB); renderer.render(sceneB, camB);
  }

  /* ---------- POST ---------- */
  PU.uMode.value = modeB ? 2 : portal > 0 ? 1 : 0;
  PU.uBlur.value = RM ? 0 : warp * .011;
  PU.uCA.value = RM ? 0 : warp * .005 + bell(u, B.lock + 1, 4) * .004;
  PU.uWarp.value = RM ? 0 : warp; PU.uWarpC.value.copy(NB.uHA.value);
  PU.uVig.value = modeB || NIGHT ? .85 : .12;
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);

  /* ---------- DOM ---------- */
  const introUI = ss(T_IMP + 1.1, T_IMP + 1.8, iT);
  if (scrollInd) scrollInd.style.opacity = fly.on ? 0 : ss(HERO_U - 4, HERO_U, u) * (1 - sc * 4);
  document.body.classList.toggle('dark-top', true);
  document.body.classList.toggle('night', RM || front > Math.hypot(dotPx.x - pad, dotPx.y - 100));
  // the lock: one bass hit, the ring, and the wordmark in the nav catches the light
  if (uPrev < B.lock && u >= B.lock && u < B.lock + 24 && titleAt < 0) { titleAt = now; document.body.classList.remove('lock'); void document.body.offsetWidth; document.body.classList.add('lock'); sfx.play('boom'); sfx.play('shimmer', .9); }
  if (u < B.lock - 4 && titleAt > 0) { titleAt = -1; document.body.classList.remove('lock'); }
  shapesEl.classList.toggle('on', u > B.lock + 8 && u < B.wsB + 4);
  if (skipEl) skipEl.classList.toggle('on', u > 1 && u < B.exitA);
  if (ghostHand && phase !== 'ws' && ghostHand.style.opacity !== '0') { ghostHand.style.opacity = 0; demo.i = -1; }
  // the blue edit path: a vector handle that stays alive on the pack and in the tunnel
  drawEdit(u, time);
  sfx.drone(phase === 'tun' ? 1 : dark * .4 * (u < B.dive ? 1 : 0));

  fire('whoosh', B.fallA + 1, 2.4, 1, 180, 1800);
  fire('splash', B.hit - 1);
  fire('riser', B.riseA + 2, 2.2);
  fire('splash', B.expA + 2);
  fire('riser', B.diveA + 4, 1.6);
  fire('warp', B.dive - 2);
  fire('boom', B.whIn - 4);
  fire('shimmer', B.exitA + 10, 1);
  uPrev = u;
}

function setLine(x0, y0, x1, y1, xm, ym, on) {
  edit.svg.style.opacity = on; edit.a1.style.opacity = edit.h.style.opacity = 1;
  if (on <= .01) return;
  edit.path.setAttribute('d', `M${x0.toFixed(1)} ${y0.toFixed(1)} Q${(2 * xm - (x0 + x1) / 2).toFixed(1)} ${(2 * ym - (y0 + y1) / 2).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`);
  const tx = x1 - x0, ty = y1 - y0, tl = Math.hypot(tx, ty) || 1, hl = M ? 34 : 54;
  edit.h.setAttribute('x1', (xm - tx / tl * hl).toFixed(1)); edit.h.setAttribute('y1', (ym - ty / tl * hl).toFixed(1));
  edit.h.setAttribute('x2', (xm + tx / tl * hl).toFixed(1)); edit.h.setAttribute('y2', (ym + ty / tl * hl).toFixed(1));
  [[edit.a0, x0, y0], [edit.a1, xm, ym], [edit.a2, x1, y1]].forEach(([c, x, y]) => { c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); });
}
function drawEdit() { edit.svg.style.opacity = 0; } // the edit handle lives in one place only: on the walk cube, where it really edits an app

/* ================= boot ================= */
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
async function boot() {
  try { await Promise.all([document.fonts.load(`800 100px ${F}`), document.fonts.load(`700 40px ${F}`, 'كل تطبيق')]); } catch (e) {}
  resize(); t0 = performance.now();
  addEventListener('resize', () => { clearTimeout(window.__rz); window.__rz = setTimeout(() => { if (Math.abs(innerWidth - W) > 2 || Math.abs(innerHeight - H) > 120) resize(); }, 150); });
  requestAnimationFrame(loop);
  ready = true; document.body.classList.add('ready');
  const imgs = {}; await Promise.all(APPS.map(async a => { imgs[a] = await loadImg(`assets/tex/${a}.jpg`); }));
  APPS.forEach(a => { if (!imgs[a]) return; const t = new THREE.Texture(imgs[a]); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; appTex[a] = t; });
  farWins.forEach(w => { const t = appTex[w.app]; if (t) { w.mat.uniforms.map.value = t; w.mat.uniforms.uTexA.value = t.image.width / t.image.height; w.mat.uniforms.uNight.value = 1; w.mat.uniforms.uExpo.value = .8; } });
  // the hero windows at each stop: full colour, 2x screens
  APPS.forEach(a => loadImg(`assets/tex2/${a}.jpg`).then(im => { if (!im) return; const t = new THREE.Texture(im); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 12; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; hiTex[a] = t; }));
  buildFaceWindows();
  buildCubeB();
}

boot();
