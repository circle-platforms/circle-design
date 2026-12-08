/* Tables: sort by a header, check rows for bulk actions. */
(() => {
  const collator = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' });
  const ICON = '<svg class="ch-table-sort-icon" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path class="ch-table-sort-up" d="M3.5 5 6 2.5 8.5 5"/><path class="ch-table-sort-down" d="M3.5 7 6 9.5 8.5 7"/></svg>';
  const WORDS = { number: ['从少到多', '从多到少'], date: ['从旧到新', '从新到旧'], text: ['从 A 到 Z', '从 Z 到 A'] };
  const valueOf = (td, type) => {
    const raw = td?.dataset.value ?? td?.textContent.trim() ?? '';
    if (type === 'number') return Number(String(raw).replace(/,/g, '')) || 0;
    if (type === 'date') return new Date(raw).getTime() || 0;
    return raw;
  };

  CH.init('.ch-table', (table) => {
    const head = table.tHead?.rows[0];
    const body = table.tBodies[0];
    if (!head || !body) return;
    const wrap = table.closest('.ch-table-wrap');
    const uid = CH.uid('tr');

    /* Sorting. Numbers and dates start from the largest and newest, text from A. */
    for (const btn of head.querySelectorAll('.ch-table-sort')) {
      if (!btn.querySelector('.ch-table-sort-icon')) btn.insertAdjacentHTML('beforeend', ICON);
      btn.addEventListener('click', () => {
        const th = btn.closest('th');
        const col = [...head.cells].indexOf(th);
        const type = btn.dataset.type || (th.classList.contains('is-num') ? 'number' : 'text');
        const cur = th.getAttribute('aria-sort');
        const dir = cur === 'descending' ? 'ascending' : cur === 'ascending' ? 'descending' : type === 'text' ? 'ascending' : 'descending';
        for (const c of head.cells) if (c !== th) c.removeAttribute('aria-sort');
        th.setAttribute('aria-sort', dir);
        const rows = [...body.rows].filter((r) => !r.classList.contains('is-placeholder'));
        const sign = dir === 'ascending' ? 1 : -1;
        const sorted = [...rows].sort((a, b) => {
          const x = valueOf(a.cells[col], type), y = valueOf(b.cells[col], type);
          return sign * (type === 'text' ? collator.compare(x, y) : x - y);
        });
        const apply = () => { for (const r of sorted) body.append(r); };
        const say = () => CH.announce(`已按 ${btn.textContent.trim()} ${WORDS[type][dir === 'ascending' ? 0 : 1]}排序`);
        if (!CH.motionOK() || !document.startViewTransition) { apply(); say(); return; }
        rows.forEach((r, i) => { r.style.setProperty('view-transition-name', `${uid}-${i}`); r.style.setProperty('view-transition-class', 'ch-table-row'); });
        const vt = document.startViewTransition(apply);
        vt.finished.finally(() => {
          for (const r of rows) { r.style.removeProperty('view-transition-name'); r.style.removeProperty('view-transition-class'); }
          say();
        });
      });
    }

    /* Checking rows: select all with indeterminate, shift-click for a range, the bulk bar counts. */
    const all = head.querySelector('.ch-table-checkbox');
    const bulk = wrap?.querySelector('.ch-table-bulk');
    const count = bulk?.querySelector('.ch-table-bulk-count');
    const boxes = () => [...body.querySelectorAll('.ch-table-checkbox')];
    let last = null;
    const sync = () => {
      const list = boxes();
      const n = list.filter((b) => b.checked).length;
      for (const b of list) b.closest('tr').classList.toggle('is-selected', b.checked);
      if (all) { all.checked = n > 0 && n === list.length; all.indeterminate = n > 0 && n < list.length; }
      if (bulk) {
        const wasHidden = bulk.hidden;
        bulk.hidden = n === 0;
        if (count) count.textContent = `已选 ${n} 条`;
        if (wasHidden && n) { bulk.classList.remove('ch-m-rise'); void bulk.offsetWidth; bulk.classList.add('ch-m-rise'); }
      }
      return n;
    };
    all?.addEventListener('change', () => {
      for (const b of boxes()) b.checked = all.checked;
      const n = sync();
      CH.announce(n ? `已选 ${n} 条` : '已取消选择');
    });
    body.addEventListener('click', (e) => {
      const box = e.target.closest('.ch-table-checkbox');
      if (!box) return;
      const list = boxes();
      if (e.shiftKey && last && last !== box) {
        const [a, b] = [list.indexOf(last), list.indexOf(box)].sort((x, y) => x - y);
        for (let i = a; i <= b; i++) list[i].checked = box.checked;
      }
      last = box;
      sync();
    });
    bulk?.querySelector('[data-table-clear]')?.addEventListener('click', () => {
      for (const b of boxes()) b.checked = false;
      sync();
      all?.focus();
      CH.announce('已取消选择');
    });
    if (all || bulk) sync();
  });
})();
