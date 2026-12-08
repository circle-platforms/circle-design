/* Demo: a check run advancing one step at a time. */
CH.init('[data-g-tl-live]', (box) => {
  const list = box.querySelector('[data-g-tl-list]');
  const steps = [
    ['开始判定', '17 条结果'],
    ['判定第 1–6 条', '6 条已通过'],
    ['判定第 7–12 条', '5 条已通过 · 1 条未通过'],
    ['判定第 13–17 条', '5 条已通过'],
    ['交付', '17 条 · 通过 16 · 未通过 1'],
  ];
  const times = ['10:24', '10:25', '10:26', '10:28', '10:29'];
  let i = 0;
  const item = (n, tone) => {
    const li = document.createElement('li');
    li.className = 'ch-timeline-item';
    if (tone) li.dataset.tone = tone;
    li.innerHTML = `<span class="ch-timeline-mark" aria-hidden="true"></span><div class="ch-timeline-body"><p class="ch-timeline-title"></p><p class="ch-timeline-meta"></p></div><time class="ch-timeline-time">${times[n]}</time>`;
    li.querySelector('.ch-timeline-title').textContent = n === steps.length - 1 ? steps[n][0] : `${steps[n][0]}${tone === 'info' ? ' · 正在判定' : ''}`;
    li.querySelector('.ch-timeline-meta').textContent = tone === 'info' ? '已等 0 秒' : steps[n][1];
    return li;
  };
  const settle = (li, n) => {
    li.dataset.tone = n === 2 ? 'warn' : 'pass';
    li.querySelector('.ch-timeline-title').textContent = steps[n][0];
    li.querySelector('.ch-timeline-meta').textContent = steps[n][1];
    const mark = li.querySelector('.ch-timeline-mark');
    mark.classList.remove('is-blip');
    void mark.offsetWidth;
    mark.classList.add('is-blip');
  };
  const reset = () => {
    i = 0;
    list.replaceChildren(item(0, 'info'));
  };
  box.querySelector('[data-g-tl-next]').addEventListener('click', () => {
    const current = list.lastElementChild;
    if (i >= steps.length) { reset(); return; }
    if (i === steps.length - 1) { settle(current, i); CH.announce(`${steps[i][0]}：${steps[i][1]}`); i++; return; }
    settle(current, i);
    i++;
    CH.timelineAdd(list, item(i, 'info'));
    CH.announce(`新事件：${steps[i][0]}`);
  });
  box.closest('.g-stage-inner')?.addEventListener('ch:replay', reset);
  reset();
});
