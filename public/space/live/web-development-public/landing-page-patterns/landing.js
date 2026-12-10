// Pricing period toggle (aria-pressed buttons). Prices live in data-monthly / data-yearly.
(() => {
  const buttons = document.querySelectorAll('.billing [data-period]');
  const prices = document.querySelectorAll('.price [data-monthly]');
  function set(period) {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.period === period)));
    prices.forEach((p) => { p.textContent = '$' + p.dataset[period]; });
    document.documentElement.dataset.billing = period;
  }
  buttons.forEach((b) => b.addEventListener('click', () => set(b.dataset.period)));
  set('monthly');
})();
