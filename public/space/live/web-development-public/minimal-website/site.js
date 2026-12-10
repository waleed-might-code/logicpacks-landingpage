// Copy-to-clipboard for the contact email, with a status message and a selection fallback.
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const out = btn.parentElement.querySelector('.copied');
    const text = btn.dataset.copy;
    try { await navigator.clipboard.writeText(text); out.textContent = 'Copied.'; }
    catch { out.textContent = 'Select and copy: ' + text; }
  });
});
