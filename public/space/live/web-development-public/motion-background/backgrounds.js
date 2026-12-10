// Motion backgrounds: pause everything off-screen / in hidden tabs; nothing animates under reduced motion.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motionOff = reduce.matches;

  // Tag sections that are off-screen (CSS pauses the mesh with .is-offscreen).
  const visible = new Map();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      visible.set(e.target, e.isIntersecting);
      e.target.classList.toggle('is-offscreen', !e.isIntersecting);
      e.target.dispatchEvent(new CustomEvent('mb:visibility', { detail: e.isIntersecting }));
    }
  }, { threshold: 0.05 });
  document.querySelectorAll('.mb').forEach((s) => io.observe(s));

  // ---------- WebGL shader ----------
  const canvas = document.getElementById('shader-canvas');
  const section = document.getElementById('shader');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  let shaderRunning = false, raf = 0, t0 = performance.now(), uTime, uRes;
  if (gl) {
    const vs = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
    const fs = `precision mediump float;
      uniform float t; uniform vec2 r;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(h(i), h(i+vec2(1,0)), u.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), u.x), u.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*n(p); p *= 2.02; a *= 0.5; } return v; }
      void main(){
        vec2 uv = gl_FragCoord.xy / r.xy; vec2 p = uv * vec2(r.x/r.y, 1.0) * 2.2;
        float q = fbm(p + vec2(0.0, t*0.05)); float w = fbm(p + q*1.8 + vec2(t*0.03, -t*0.02));
        vec3 a = vec3(0.04, 0.04, 0.09), b = vec3(0.43, 0.16, 0.85), c = vec3(0.05, 0.65, 0.91);
        vec3 col = mix(a, b, smoothstep(0.25, 0.75, w)); col = mix(col, c, smoothstep(0.55, 0.95, q*w*1.6));
        col *= 0.75 + 0.25*uv.y; gl_FragColor = vec4(col, 1.0);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
    const prog = gl.createProgram();
    if (v && f) { gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog); }
    if (v && f && gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.useProgram(prog);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      uTime = gl.getUniformLocation(prog, 't'); uRes = gl.getUniformLocation(prog, 'r');
      canvas.dataset.mode = 'webgl';
    }
  }
  if (!canvas.dataset.mode) canvas.dataset.mode = 'fallback'; // CSS gradient on the canvas element stays visible

  function resize() {
    if (canvas.dataset.mode !== 'webgl') return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // cap DPR: shaders are fill-rate bound
    const w = Math.round(canvas.clientWidth * dpr * 0.75), h = Math.round(canvas.clientHeight * dpr * 0.75);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  }
  function frame(now) {
    resize();
    gl.uniform1f(uTime, (now - t0) / 1000); gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset.frames = String((+canvas.dataset.frames || 0) + 1);
    if (shaderRunning) raf = requestAnimationFrame(frame);
  }
  function setShader(on) {
    if (canvas.dataset.mode !== 'webgl') return;
    if (on && !shaderRunning) { shaderRunning = true; raf = requestAnimationFrame(frame); }
    if (!on) { shaderRunning = false; cancelAnimationFrame(raf); }
  }
  if (canvas.dataset.mode === 'webgl') { resize(); frame(performance.now()); } // draw one still frame always
  section.addEventListener('mb:visibility', (e) => setShader(e.detail && !motionOff && !document.hidden));
  window.addEventListener('resize', () => { if (!shaderRunning && canvas.dataset.mode === 'webgl') frame(performance.now()); });

  // ---------- Video loop ----------
  const video = document.querySelector('[data-bg-video]');
  const vsec = document.getElementById('video');
  const toggle = document.getElementById('bg-toggle');
  let vraf = 0;
  const vtick = () => { if (video.duration) video.dataset.visible = String(video.currentTime > 0.1 && video.currentTime < video.duration - 0.5); vraf = requestAnimationFrame(vtick); };
  video.addEventListener('ended', () => { video.dataset.visible = 'false'; setTimeout(() => { video.currentTime = 0; playVideo(); }, 100); });
  function playVideo() { if (motionOff || !visible.get(vsec) || document.hidden) return; const p = video.play(); if (p && p.catch) p.catch(() => {}); cancelAnimationFrame(vraf); vraf = requestAnimationFrame(vtick); }
  function pauseVideo() { video.pause(); cancelAnimationFrame(vraf); }
  vsec.addEventListener('mb:visibility', (e) => (e.detail ? playVideo() : pauseVideo()));

  // ---------- global motion switch ----------
  function applyMotion() {
    document.documentElement.dataset.motion = motionOff ? 'off' : 'on';
    document.querySelectorAll('.mesh i').forEach((i) => { i.style.animationPlayState = motionOff ? 'paused' : ''; });
    if (motionOff) { setShader(false); pauseVideo(); } else { setShader(visible.get(section)); playVideo(); }
    toggle.setAttribute('aria-pressed', String(motionOff));
    toggle.textContent = motionOff ? 'Play motion' : 'Pause motion';
  }
  toggle.addEventListener('click', () => { motionOff = !motionOff; applyMotion(); });
  reduce.addEventListener('change', () => { motionOff = reduce.matches; applyMotion(); });
  document.addEventListener('visibilitychange', applyMotion);
  applyMotion();
})();
