/* icons: share-2 check file-text copy circle-dashed loader-circle */
/* Demo: walk a share through its states, and swap button labels. */
CH.init('[data-g-swap-share]', (card) => {
  const box = card.querySelector('[data-g-swap-box]');
  const states = [
    () => `<div class="g-swap-state"><div class="g-swap-head"><strong>分享到公共空间</strong><span class="ch-badge ch-badge--pending">${CH.icon('circle-dashed', 12)}草稿</span></div><ul class="g-swap-lines"><li>${CH.icon('file-text', 14)}接口规范 › 认证</li><li>${CH.icon('file-text', 14)}错误码对照表</li><li>${CH.icon('file-text', 14)}部署手册 › 回滚</li></ul><div class="g-row"><button type="button" class="ch-btn ch-btn--primary ch-btn--sm" data-next>${CH.icon('share-2', 14)}确认分享到公共空间</button></div></div>`,
    () => `<div class="g-swap-state"><div class="g-swap-head"><strong class="ch-m-sheen">正在分享 3 条</strong><span class="ch-badge ch-badge--info">${CH.icon('loader-circle', 12, 'ch-spinning')}进行中</span></div></div>`,
    () => `<div class="g-swap-state"><div class="g-swap-head"><strong>已分享到公共空间</strong><span class="ch-badge ch-badge--pass">${CH.icon('check', 12, 'ch-m-draw')}已分享</span></div><p class="g-note">3 条知识 · 全员可见 · 今天 10:24</p><div class="g-row"><button type="button" class="ch-btn ch-btn--ghost ch-btn--sm" data-next>重新开始</button></div></div>`,
  ];
  let i = 0, timer;
  const show = (n, instant) => {
    i = n; clearTimeout(timer);
    if (instant) box.innerHTML = states[i](); else CH.swap(box, states[i]());
    if (i === 1) timer = setTimeout(() => { show(2); CH.announce('已分享到公共空间'); }, 1600);
  };
  box.addEventListener('click', (e) => { if (e.target.closest('[data-next]')) show(i === 0 ? 1 : 0); });
  card.addEventListener('ch:replay', () => show(0, true));
  show(0, true);
});
CH.init('[data-g-swap-btn]', (box) => {
  let copied = false;
  box.addEventListener('click', () => {
    if (copied) return;
    copied = true;
    CH.swap(box, `<button type="button" class="ch-btn ch-btn--secondary">${CH.icon('check', 14, 'ch-m-draw')}已复制，可以粘贴给同事</button>`);
    setTimeout(() => { CH.swap(box, `<button type="button" class="ch-btn ch-btn--secondary">${CH.icon('copy', 14)}复制链接</button>`); copied = false; }, 1800);
  });
});
CH.init('[data-g-swap-range-next]', (btn) => {
  const box = btn.parentElement.querySelector('[data-g-swap-range]');
  const ranges = [['近 7 天', 312], ['近 30 天', 1284], ['近 14 天', 655]];
  let i = 0;
  btn.addEventListener('click', () => { i = (i + 1) % ranges.length; CH.swap(box, `<span class="g-swap-range">${ranges[i][0]} · 被引用 <b>${CH.fmt.num(ranges[i][1])}</b> 次</span>`); });
});
