// Text & UI animations driven by data attributes. No dependencies.
// data-split | data-type='["a","b"]' | data-scramble | data-marquee | data-count="123" | data-magnetic
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onEnter = (el, fn, opts = { threshold: 0.3 }) => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } }), opts);
    io.observe(el);
  };

  // Split reveal: wrap words (keeps the text readable to screen readers via aria-label).
  document.querySelectorAll('[data-split]').forEach((el) => {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
    if (reduce) el.classList.add('in'); else onEnter(el, (t) => t.classList.add('in'));
  });

  // Typewriter: cycles through words; static first word under reduced motion.
  document.querySelectorAll('[data-type]').forEach((el) => {
    let words; try { words = JSON.parse(el.dataset.type); } catch { return; }
    el.setAttribute('aria-live', 'off');
    if (reduce || words.length < 2) return;
    let wi = 0, ci = words[0].length, del = true;
    const step = () => {
      const w = words[wi];
      if (del) { ci--; if (ci <= 0) { del = false; wi = (wi + 1) % words.length; } }
      else { ci++; if (ci >= words[wi].length) { del = true; el.textContent = words[wi]; el.dataset.cycles = String((+el.dataset.cycles || 0) + 1); return setTimeout(step, 1400); } }
      el.textContent = (del ? w : words[wi]).slice(0, Math.max(0, ci)) || '​';
      setTimeout(step, del ? 35 : 70);
    };
    setTimeout(step, 1200);
  });

  // Scramble: random glyphs resolve left to right.
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*';
  document.querySelectorAll('[data-scramble]').forEach((el) => {
    const final = el.textContent;
    el.setAttribute('aria-label', final);
    if (reduce) return;
    onEnter(el, () => {
      const start = performance.now(), dur = 900 + final.length * 25;
      const frame = (now) => {
        const p = Math.min(1, (now - start) / dur), n = Math.floor(p * final.length);
        el.textContent = final.slice(0, n) + [...final.slice(n)].map((c) => (c === ' ' ? ' ' : glyphs[(Math.random() * glyphs.length) | 0])).join('');
        if (p < 1) requestAnimationFrame(frame); else { el.textContent = final; el.dataset.done = '1'; }
      };
      requestAnimationFrame(frame);
    });
  });

  // Marquee: duplicate items once for a seamless loop; the copy is hidden from assistive tech.
  document.querySelectorAll('[data-marquee] .marquee-track').forEach((track) => {
    if (reduce) return;
    [...track.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });
  });

  // Counters: ease-out count when visible; final value immediately under reduced motion.
  document.querySelectorAll('[data-count]').forEach((el) => {
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0);
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    const fmt = (v) => pre + v.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    if (reduce) { el.textContent = fmt(to); return; }
    onEnter(el, () => {
      const start = performance.now(), dur = 1400;
      const frame = (now) => { const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(frame); else el.dataset.done = '1'; };
      requestAnimationFrame(frame);
    });
  });

  // Magnetic button: follows the pointer a little (fine pointers only).
  if (!reduce && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
})();
