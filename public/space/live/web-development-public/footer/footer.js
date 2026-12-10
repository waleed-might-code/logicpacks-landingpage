// Footer behaviour: current year, newsletter validation (no network by default), smooth back-to-top.
(() => {
  const y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());

  const form = document.getElementById('newsletter');
  const msg = document.getElementById('nl-msg');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msg.dataset.kind = 'err'; msg.textContent = 'Enter a valid email address.'; form.email.focus(); return;
    }
    // Wire to your provider here (POST to your own endpoint; never put an API key in the browser).
    const endpoint = form.dataset.endpoint;
    try {
      if (endpoint) {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
      }
      msg.dataset.kind = 'ok'; msg.textContent = 'Thanks. Check your inbox to confirm.'; form.reset();
    } catch (err) {
      msg.dataset.kind = 'err'; msg.textContent = 'Could not subscribe right now. Try again later.';
    }
  });

  const top = document.getElementById('to-top');
  top.addEventListener('click', (e) => {
    e.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
})();
