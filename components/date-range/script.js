/* Date range: presets on the left apply at once; a month calendar on the right picks a custom range
   (first click the start, second the end, then 应用). Days after today cannot be picked: the records end there.
   The popover carries the state: data-today, data-start, data-end (YYYY-MM-DD). */
(() => {
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const short = (d) => `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const days = (a, b) => Math.round((b - a) / 86400000) + 1;
  const WD = ['一', '二', '三', '四', '五', '六', '日'];
  const WDL = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  CH.init('[data-ch-daterange]', (pop) => {
    const trigger = document.querySelector(`[commandfor="${CSS.escape(pop.id)}"]`);
    const today = parse(pop.dataset.today || iso(new Date()));
    let start = parse(pop.dataset.start), end = parse(pop.dataset.end);
    let draftStart = start, draftEnd = end, hover = null;
    let view = new Date(end.getFullYear(), end.getMonth(), 1);
    let focusDay = end;
    const grid = pop.querySelector('.ch-daterange-days');
    const title = pop.querySelector('[data-ch-dr-title]');
    const summary = pop.querySelector('[data-ch-dr-summary]');
    const apply = pop.querySelector('[data-ch-dr-apply]');
    const presets = [...pop.querySelectorAll('[data-days], [data-preset]')];

    const presetRange = (b) => {
      if (b.dataset.days) return [addDays(today, -Number(b.dataset.days) + 1), today];
      if (b.dataset.preset === 'month') return [new Date(today.getFullYear(), today.getMonth(), 1), today];
      if (b.dataset.preset === 'last-month') return [new Date(today.getFullYear(), today.getMonth() - 1, 1), new Date(today.getFullYear(), today.getMonth(), 0)];
      return null;
    };
    const describe = (a, b) => `${short(a)} – ${short(b)} · ${days(a, b)} 天`;

    /* Build the month once per view; painting the range only toggles classes, so hovering is cheap. */
    const render = () => {
      title.textContent = `${view.getFullYear()} 年 ${view.getMonth() + 1} 月`;
      const first = new Date(view.getFullYear(), view.getMonth(), 1);
      const from = addDays(first, -((first.getDay() + 6) % 7));
      const rows = [];
      for (let w = 0; w < 6; w++) {
        const cells = [];
        for (let i = 0; i < 7; i++) {
          const d = addDays(from, w * 7 + i);
          const key = iso(d);
          const label = `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 ${WDL[d.getDay()]}`;
          cells.push(`<td><button type="button" class="ch-daterange-day${d.getMonth() !== view.getMonth() ? ' is-out' : ''}" data-date="${key}" tabindex="-1" aria-label="${label}"${key === iso(today) ? ' aria-current="date"' : ''}${d > today ? ' aria-disabled="true"' : ''}>${d.getDate()}</button></td>`);
        }
        rows.push(`<tr>${cells.join('')}</tr>`);
      }
      grid.innerHTML = `<thead><tr>${WD.map((w) => `<th scope="col" abbr="星期${w}">${w}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>`;
      paint();
    };
    const paint = () => {
      const lo = draftStart;
      const hi = draftEnd || (hover && hover >= draftStart ? hover : draftStart);
      for (const b of grid.querySelectorAll('.ch-daterange-day')) {
        const d = parse(b.dataset.date);
        const key = b.dataset.date;
        const isStart = key === iso(lo), isEnd = key === iso(hi);
        b.classList.toggle('is-in', d >= lo && d <= hi);
        b.classList.toggle('is-start', isStart);
        b.classList.toggle('is-end', isEnd);
        b.classList.toggle('is-edge', isStart || isEnd);
        b.classList.toggle('is-draft', !draftEnd && d > lo && d <= hi);
        if (isStart || (isEnd && draftEnd)) b.setAttribute('aria-pressed', 'true'); else b.removeAttribute('aria-pressed');
        b.tabIndex = key === iso(focusDay) ? 0 : -1;
      }
      summary.textContent = draftEnd ? describe(draftStart, draftEnd) : `${short(draftStart)} – 选择结束日期`;
      apply.disabled = !draftEnd || (iso(draftStart) === iso(start) && iso(draftEnd) === iso(end));
      for (const b of presets) { const r = presetRange(b); b.setAttribute('aria-pressed', String(!!r && !!draftEnd && iso(r[0]) === iso(draftStart) && iso(r[1]) === iso(draftEnd))); }
    };

    const commit = (a, b, label) => {
      start = a; end = b; draftStart = a; draftEnd = b;
      pop.dataset.start = iso(a); pop.dataset.end = iso(b);
      const name = label || '自定义';
      const nameEl = trigger?.querySelector('[data-ch-dr-label]');
      const spanEl = trigger?.querySelector('[data-ch-dr-span]');
      if (nameEl) nameEl.textContent = name;
      if (spanEl) spanEl.textContent = `${short(a)} – ${short(b)}`;
      trigger?.setAttribute('aria-label', `时间范围：${name}，${describe(a, b)}`);
      if (pop.matches(':popover-open')) pop.hidePopover();
      pop.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { start: iso(a), end: iso(b), label: name } }));
    };

    pop.addEventListener('click', (e) => {
      const p = e.target.closest('[data-days], [data-preset]');
      if (p) { const r = presetRange(p); if (r) commit(r[0], r[1], p.textContent.trim()); return; }
      const nav = e.target.closest('[data-ch-dr-nav]');
      if (nav) { view = new Date(view.getFullYear(), view.getMonth() + Number(nav.dataset.chDrNav), 1); render(); return; }
      const day = e.target.closest('.ch-daterange-day');
      if (day && day.getAttribute('aria-disabled') !== 'true') {
        const d = parse(day.dataset.date);
        focusDay = d;
        if (!draftStart || draftEnd) { draftStart = d; draftEnd = null; }
        else if (d < draftStart) { draftEnd = draftStart; draftStart = d; }
        else draftEnd = d;
        paint();
        grid.querySelector(`[data-date="${iso(d)}"]`)?.focus();
        return;
      }
      if (e.target.closest('[data-ch-dr-apply]') && draftEnd) commit(draftStart, draftEnd);
      if (e.target.closest('[data-ch-dr-cancel]') && pop.matches(':popover-open')) pop.hidePopover();
    });
    grid.addEventListener('pointerover', (e) => {
      const day = e.target.closest('.ch-daterange-day');
      if (!day || draftEnd) return;
      hover = parse(day.dataset.date);
      paint();
    });
    grid.addEventListener('keydown', (e) => {
      const day = e.target.closest('.ch-daterange-day');
      if (!day) return;
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      let next;
      if (step) next = addDays(parse(day.dataset.date), step);
      else if (e.key === 'PageUp' || e.key === 'PageDown') { const d = parse(day.dataset.date); next = new Date(d.getFullYear(), d.getMonth() + (e.key === 'PageUp' ? -1 : 1), d.getDate()); }
      else if (e.key === 'Home') next = addDays(parse(day.dataset.date), -((parse(day.dataset.date).getDay() + 6) % 7));
      else if (e.key === 'End') next = addDays(parse(day.dataset.date), 6 - ((parse(day.dataset.date).getDay() + 6) % 7));
      if (!next) return;
      e.preventDefault();
      focusDay = next;
      if (!draftEnd) hover = next;
      if (next.getMonth() !== view.getMonth() || next.getFullYear() !== view.getFullYear()) { view = new Date(next.getFullYear(), next.getMonth(), 1); render(); } else paint();
      grid.querySelector(`[data-date="${iso(next)}"]`)?.focus();
    });
    if (trigger && !trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'false');
    pop.addEventListener('toggle', (e) => {
      trigger?.setAttribute('aria-expanded', String(e.newState === 'open'));
      if (e.newState !== 'open') return;
      draftStart = start; draftEnd = end; hover = null; focusDay = end;
      view = new Date(end.getFullYear(), end.getMonth(), 1);
      render();
    });
    render();
  });
})();
