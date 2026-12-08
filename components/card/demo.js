/* Demo: a task arrives. Its row rises in at the top of the list and flashes once; the list keeps four rows; the
   figure rolls to the new count. */
(() => {
  const TASKS = [['接口巡检', '钱七', 'info', '等待提交中'], ['用例评审', '孙七', 'pass', '已交付'], ['生成用例', '李四', 'info', '等待提交中']];
  CH.init('[data-g-card-live]', (box) => {
    const list = box.querySelector('[data-g-card-rows]');
    let n = 0;
    box.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); });
    box.querySelector('[data-g-card-add]').addEventListener('click', () => {
      const [title, who, tone, word] = TASKS[n++ % TASKS.length];
      const row = document.createElement('a');
      row.className = 'ch-card-row is-new';
      row.href = '#';
      row.innerHTML = `<span class="ch-card-row-main"><span class="ch-card-row-title"></span><span class="ch-card-row-meta"></span></span><span class="ch-card-row-end"><span class="ch-badge ch-badge--${tone}"><span class="ch-dot ch-dot--${tone}"></span>${word}</span></span>`;
      row.querySelector('.ch-card-row-title').textContent = title;
      row.querySelector('.ch-card-row-meta').textContent = `${who} · 刚刚`;
      list.prepend(row);
      while (list.children.length > 4) list.lastElementChild.remove();
      const tasks = document.querySelector('[data-g-n="tasks"]');
      if (tasks) CH.roll(tasks, 12 + n);
      CH.announce(`新任务：${title}`);
    });
  });
})();
