/* Demo: two switches that save to a pretend server; the second one fails. */
CH.init('[data-g-switch-save]', (list) => {
  for (const row of list.querySelectorAll('.ch-switch')) {
    const input = row.querySelector('.ch-switch-ctl');
    const fails = row.hasAttribute('data-g-switch-fail');
    input.addEventListener('change', () => CH.saveSwitch(input, () => new Promise((ok, no) => setTimeout(() => (fails ? no(new Error('网络连接断开，已恢复原来的设置。连上网络后再试一次。')) : ok()), 1100))));
  }
});
