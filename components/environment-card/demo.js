/* icons: play square */
/* Demo: the first executor starts or ends one run. The state and latest-run cells swap, the row lights once, the counts follow. */
CH.init('[data-g-env-run]', (btn) => {
  const stage = btn.closest('.g-stage-inner') || document;
  const row = stage.querySelector('[data-g-env-live]');
  const state = row?.querySelector('[data-g-env-state]');
  const latest = row?.querySelector('[data-g-env-latest]');
  const summary = stage.querySelector('[data-g-env-summary]');
  if (!row || !state || !latest || !summary) return;
  const idle = { state: state.innerHTML, latest: latest.innerHTML, summary: summary.textContent };
  const busy = {
    state: '<span class="ch-status ch-status--info"><span class="ch-dot ch-m-pulse"></span>使用中</span><ul class="ch-env-why"><li>执行（效果结局：已发出）</li></ul>',
    latest: '<a href="#"><time class="ch-when ch-when--mono" datetime="2026-12-09T10:31:00+08:00">今天 10:31</time></a><span class="ch-table-sub">已发出</span>',
    summary: '可用 1 个，共 6 个执行器，分属 5 个运行环境；使用中 2，已冻结 1，已停用 1，未知 1',
  };
  const swap = (el, markup) => {
    el.innerHTML = markup;
    if (!CH.motionOK()) return;
    for (const child of el.children) child.classList.add('ch-m-swap');
  };
  const show = (on) => {
    const next = on ? busy : idle;
    swap(state, next.state);
    swap(latest, next.latest);
    summary.textContent = next.summary;
    btn.setAttribute('aria-pressed', String(on));
    btn.innerHTML = `${CH.icon(on ? 'square' : 'play', 14)}${on ? '结束这次执行' : '模拟一次执行'}`;
    row.classList.remove('ch-m-flash');
    void row.offsetWidth;
    if (CH.motionOK()) row.classList.add('ch-m-flash');
    CH.announce(on ? '测试环境 A 使用中' : '测试环境 A 可用');
  };
  btn.addEventListener('click', () => show(btn.getAttribute('aria-pressed') !== 'true'));
  stage.addEventListener('ch:replay', () => { if (btn.getAttribute('aria-pressed') === 'true') show(false); });
});
