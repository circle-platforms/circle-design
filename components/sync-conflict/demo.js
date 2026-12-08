/* icons: triangle-alert circle-check */
/* Demo: resolving — the badge turns, the foot gives way to what was kept. */
CH.init('[data-g-conflict]', (box) => {
  const state = box.querySelector('[data-g-conflict-state]');
  const done = box.querySelector('[data-g-conflict-done]');
  const doneText = box.querySelector('[data-g-conflict-done-text]');
  const foot = box.querySelector('[data-g-conflict-foot]');
  const sides = box.querySelector('.ch-conflict-sides');
  const before = state.innerHTML;
  const OTHER = { local: '团队服务器的版本已存进版本记录', server: '本机的版本已存进版本记录', merge: '两边原来的版本都已存进版本记录' };
  box.addEventListener('ch-conflict-resolve', (e) => {
    const { side, action } = e.detail;
    const apply = box.querySelector('[data-ch-conflict-apply]');
    apply.setAttribute('aria-busy', 'true');
    setTimeout(() => {
      apply.removeAttribute('aria-busy');
      state.innerHTML = `<span class="ch-badge ch-badge--pass ch-m-swap">${CH.icon('circle-check', 12, 'ch-m-pop')}已解决</span>`;
      doneText.textContent = `${side === 'merge' ? '已保存合并结果' : action.replace('保留', '已保留').replace('使用', '已使用')} · ${OTHER[side]}`;
      done.hidden = false;
      foot.hidden = true;
      box.querySelector('.ch-conflict-merge').hidden = true;
      sides.hidden = side === 'merge';
      box.classList.remove('ch-m-flash');
      void box.offsetWidth;
      box.classList.add('ch-m-flash');
      CH.announce(doneText.textContent);
    }, 700);
  });
  document.addEventListener('ch:replay', (e) => {
    if (!e.target.contains(box)) return;
    state.innerHTML = before;
    done.hidden = true;
    foot.hidden = false;
    sides.hidden = false;
    for (const i of box.querySelectorAll('.ch-conflict-sides input')) i.checked = false;
    box.querySelector('.ch-conflict-sides input').dispatchEvent(new Event('change', { bubbles: true }));
  });
});
