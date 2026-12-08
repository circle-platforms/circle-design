/* Demo: "检查连接" — busy for a moment, then the result fades in and the card lights once. */
CH.init('[data-g-env-checker]', (btn) => {
  const card = btn.closest('.ch-env');
  const out = card.querySelector('[data-g-env-check]') || card.querySelectorAll('.ch-env-facts dd')[1];
  btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-busy') === 'true') return;
    btn.setAttribute('aria-busy', 'true');
    setTimeout(() => {
      btn.removeAttribute('aria-busy');
      const fail = btn.hasAttribute('data-g-env-fail');
      out.classList.toggle('is-fail', fail);
      out.innerHTML = `<span class="ch-m-swap">${fail ? '刚刚 · 未响应' : '刚刚 · 正常 · 38 毫秒'}</span>`;
      card.style.setProperty('--flash', fail ? 'var(--status-fail-bg)' : 'color-mix(in srgb, var(--status-pass) 12%, transparent)');
      card.classList.remove('ch-m-flash');
      void card.offsetWidth;
      card.classList.add('ch-m-flash');
      CH.announce(fail ? '测试环境 C 仍然没有响应' : '连接正常');
    }, 1200);
  });
});
