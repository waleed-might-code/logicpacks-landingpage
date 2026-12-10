// Navbar behaviour: solid on scroll, hide on scroll down / show on scroll up, accessible mobile drawer.
(() => {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const drawer = document.getElementById('nav-drawer');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastY = window.scrollY;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    header.dataset.state = y > 24 ? 'scrolled' : 'top';
    const open = toggle.getAttribute('aria-expanded') === 'true';
    // Never hide while the drawer is open, near the top, or with reduced motion.
    header.dataset.hidden = String(!open && !reduce.matches && y > 240 && y > lastY + 4);
    if (y < lastY - 4) header.dataset.hidden = 'false';
    lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    if (open) { header.dataset.hidden = 'false'; drawer.querySelector('a').focus(); }
  }
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
  });
  drawer.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  // Close the drawer if the viewport grows past the breakpoint.
  window.matchMedia('(min-width: 861px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });
})();
