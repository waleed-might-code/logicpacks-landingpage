// Video hero: manual loop with 0.5s fade-in/out (hides the loop seam), pause when off-screen,
// respects prefers-reduced-motion and Save-Data, and offers a visible pause control (WCAG 2.2.2).
(() => {
  const video = document.getElementById('hero-video');
  const toggle = document.getElementById('video-toggle');
  const FADE = 0.5;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = navigator.connection && navigator.connection.saveData;
  let userPaused = false;
  let raf = 0;

  function tick() {
    if (video.duration && !video.paused) {
      const t = video.currentTime, d = video.duration;
      // Visible except during the first and last FADE seconds.
      video.dataset.visible = String(t > FADE * 0.2 && t < d - FADE);
    }
    raf = requestAnimationFrame(tick);
  }
  video.addEventListener('ended', () => {
    video.dataset.visible = 'false';
    setTimeout(() => { video.currentTime = 0; play(); }, 100);
  });

  function play() {
    if (userPaused || reduce.matches || saveData) return;
    const p = video.play();
    if (p && p.catch) p.catch(() => { /* autoplay blocked: poster stays */ });
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  function pause() { video.pause(); cancelAnimationFrame(raf); }

  function syncToggle() {
    const paused = userPaused || reduce.matches || saveData;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video');
  }
  toggle.addEventListener('click', () => {
    userPaused = !userPaused;
    if (userPaused) { pause(); } else { play(); }
    syncToggle();
  });
  reduce.addEventListener('change', () => { if (reduce.matches) pause(); else play(); syncToggle(); });

  // Only play while the hero is on screen and the tab is visible.
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()), { threshold: 0.15 });
  io.observe(video);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  syncToggle();
})();
