// Web Audio synthesis only: no sound files. Arms on the first real gesture.
let ctx = null, master = null, verb = null, dry = null, on = true, armed = false, drone = null;
const btn = () => document.getElementById('snd');

function impulse(sec = 3.2, decay = 2.6) {
  const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
  return b;
}
function noiseBuf(sec = 2) {
  const len = ctx.sampleRate * sec, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
let NB = null;
function init() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
  master = ctx.createGain(); master.gain.value = on ? 0.9 : 0;
  master.connect(comp); comp.connect(ctx.destination);
  verb = ctx.createConvolver(); verb.buffer = impulse(); const vg = ctx.createGain(); vg.gain.value = 0.55; verb.connect(vg); vg.connect(master);
  dry = ctx.createGain(); dry.connect(master);
  NB = noiseBuf();
}
function out(node, wet = 0.4) { node.connect(dry); if (wet > 0) { const g = ctx.createGain(); g.gain.value = wet; node.connect(g); g.connect(verb); } }
function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function noise(t, dur) { const s = ctx.createBufferSource(); s.buffer = NB; s.loop = true; s.start(t); s.stop(t + dur + 0.1); return s; }

const S = {
  drip(v = 1) { const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(320, t + 0.11);
    env(g, t, 0.004, 0.5 * v, 0.22); o.connect(g); out(g, 0.7); o.start(t); o.stop(t + 0.4); },
  whoosh(dur = 1.4, v = 1, f0 = 300, f1 = 2400) { const t = ctx.currentTime, n = noise(t, dur), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.Q.value = 1.3; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7); f.frequency.exponentialRampToValueAtTime(f0 * 0.6, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * v, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f); f.connect(g); out(g, 0.35); },
  splash() { const t = ctx.currentTime, n = noise(t, 0.9), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'highpass'; f.frequency.value = 900; env(g, t, 0.006, 0.55, 0.7); n.connect(f); f.connect(g); out(g, 0.5);
    [0.05, 0.13, 0.22, 0.34].forEach((d, i) => setTimeout(() => S.drip(0.45 - i * 0.08), d * 1000)); },
  boom() { const t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain(), ws = ctx.createWaveShaper(), curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 3); } ws.curve = curve;
    o.type = 'sine'; o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(31, t + 1.6);
    env(g, t, 0.01, 1.0, 2.2); o.connect(ws); ws.connect(g); out(g, 0.25); o.start(t); o.stop(t + 2.4);
    // braam: detuned saws through a closing lowpass
    const lp = ctx.createBiquadFilter(), bg = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(180, t + 2.6);
    env(bg, t, 0.03, 0.22, 2.8); lp.connect(bg); out(bg, 0.6);
    [55, 55.6, 82.4, 110.3, 164.6].forEach(fr => { const s = ctx.createOscillator(); s.type = 'sawtooth'; s.frequency.value = fr; s.connect(lp); s.start(t); s.stop(t + 3); });
    const n = noise(t, 0.4), nf = ctx.createBiquadFilter(), ng = ctx.createGain(); nf.type = 'lowpass'; nf.frequency.value = 400; env(ng, t, 0.003, 0.7, 0.35); n.connect(nf); nf.connect(ng); out(ng, 0.2); },
  shimmer(v = 1) { const t = ctx.currentTime;
    [1568, 2093, 2637, 3136, 4186].forEach((fr, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = fr * (1 + (Math.random() - .5) * .006);
      const st = t + i * 0.045; env(g, st, 0.02, 0.07 * v, 1.6); o.connect(g); out(g, 0.9); o.start(st); o.stop(st + 1.8); }); },
  tick() { const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(2400, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.05);
    env(g, t, 0.002, 0.18, 0.08); o.connect(g); out(g, 0.3); o.start(t); o.stop(t + 0.15); },
  riser(dur = 1.6) { const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(420, t + dur);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(3000, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + dur * 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.1);
    o.connect(f); f.connect(g); out(g, 0.5); o.start(t); o.stop(t + dur + 0.2); S.whoosh(dur, 0.7, 200, 3000); },
  warp() { S.whoosh(0.9, 1.1, 120, 5200); const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(60, t + 0.5); o.frequency.exponentialRampToValueAtTime(34, t + 1.2); env(g, t + 0.48, 0.01, 0.6, 0.8); o.connect(g); out(g, 0.2); o.start(t); o.stop(t + 1.5); },
};

export const sfx = {
  play(name, ...a) { if (!ctx || !on || !armed || document.hidden) return; try { if (ctx.state === 'suspended') ctx.resume(); S[name](...a); } catch (e) {} },
  drone(level) { // continuous low pad, level 0..1
    if (!ctx || !armed) return;
    if (!drone) { const g = ctx.createGain(); g.gain.value = 0; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320;
      [41.2, 61.7, 82.4, 123.5].forEach((fr, i) => { const o = ctx.createOscillator(); o.type = i % 2 ? 'triangle' : 'sawtooth'; o.frequency.value = fr; o.detune.value = (i - 1.5) * 7; o.connect(f); o.start(); });
      f.connect(g); out(g, 0.6); drone = g; }
    drone.gain.setTargetAtTime(on ? level * 0.09 : 0, ctx.currentTime, 0.3);
  },
  get on() { return on && armed; },
};

function setUI() { const b = btn(); if (!b) return; b.classList.toggle('on', on && armed); b.setAttribute('aria-pressed', on && armed ? 'true' : 'false'); }
function arm() { if (armed) return; init(); if (!ctx) return; armed = true; ctx.resume(); setUI(); S.shimmer(0.6); }
['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, ev => { if (ev.target.closest && ev.target.closest('#snd')) return; arm(); }, { passive: true, once: false }));
document.addEventListener('click', e => {
  const b = e.target.closest('#snd'); if (!b) return;
  if (!armed) { on = true; arm(); return; }
  on = !on; if (master) master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.05); setUI(); if (on) S.tick();
});
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : armed && ctx.resume(); });
