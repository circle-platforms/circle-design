/* Banners: the close button takes the banner out of the page — it rises away, then the space it held closes —
   and focus moves on to what follows it. */
(() => {
  CH.closeBanner = (banner) => {
    if (!banner || banner.classList.contains('is-leaving')) return;
    const next = banner.nextElementSibling;
    banner.classList.add('is-leaving');
    const done = () => {
      banner.dispatchEvent(new CustomEvent('ch-close', { bubbles: true }));
      banner.remove();
      const target = next?.matches?.('a, button, input, select, textarea, [tabindex]') ? next : next?.querySelector?.('a, button, input, select, textarea, [tabindex]');
      target?.focus?.({ preventScroll: true });
    };
    const out = CH.dur('dur-slow') * 0.67;
    const collapse = () => {
      const close = CH.dur('dur-slow');
      if (!close) return done();
      banner.style.setProperty('height', `${banner.offsetHeight}px`);
      void banner.offsetHeight;
      banner.classList.add('is-collapsing');
      setTimeout(done, close + 20);
    };
    if (out > 0) setTimeout(collapse, out); else done();
  };
  document.addEventListener('click', (e) => {
    const close = e.target.closest?.('.ch-banner-close');
    if (close) CH.closeBanner(close.closest('.ch-banner'));
  });
})();
