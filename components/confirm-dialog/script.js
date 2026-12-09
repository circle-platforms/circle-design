/* icons: check x */
/* Confirmations.
   - data-ch-confirm-check on a checkbox: the confirm button stays unavailable until it is checked (“确认清除 Hub 上的私人空间内容”).
   - data-ch-confirm-type on an input: the confirm button stays unavailable until the input matches data-expect.
   - [data-ch-preflight] lists checks (.ch-confirm-check with data-state pending | running | pass | fail);
     CH.preflight(list, results) runs them one after another and opens the confirm button only when all pass.
     A failing check keeps the button unavailable and its tooltip says why. */
(() => {
  const confirmOf = (el) => el.closest('dialog, .ch-dialog')?.querySelector('[data-ch-confirm]');
  /* Unavailable: aria-disabled keeps it focusable, and its tooltip (data-why = the hint's id) says why. */
  const setAllowed = (btn, ok, why) => {
    if (!btn) return;
    const tip = btn.dataset.why && document.getElementById(btn.dataset.why);
    if (ok) {
      btn.removeAttribute('aria-disabled');
      btn.removeAttribute('interestfor');
      btn.removeAttribute('aria-describedby');
      if (tip?.matches(':popover-open')) tip.hidePopover();
    } else {
      btn.setAttribute('aria-disabled', 'true');
      if (tip) { tip.textContent = why; btn.setAttribute('interestfor', tip.id); btn.setAttribute('aria-describedby', tip.id); }
    }
  };

  CH.init('[data-ch-confirm-check]', (box) => {
    const btn = confirmOf(box);
    const label = box.closest('label')?.textContent.trim() || '确认';
    const check = () => setAllowed(btn, box.checked, `勾选“${label}”后才能继续`);
    box.addEventListener('change', check);
    box.closest('dialog')?.addEventListener('close', () => { box.checked = false; check(); });
    check();
  });

  CH.init('[data-ch-confirm-type]', (input) => {
    const btn = confirmOf(input);
    const check = () => setAllowed(btn, input.value.trim() === input.dataset.expect, `输入“${input.dataset.expect}”后才能删除`);
    input.addEventListener('input', check);
    input.closest('dialog')?.addEventListener('close', () => { input.value = ''; check(); });
    check();
  });

  const mark = (row, state) => {
    row.dataset.state = state;
    const m = row.querySelector('.ch-confirm-mark');
    if (!m) return;
    m.innerHTML = state === 'pass' ? CH.icon('check', 12, 'ch-m-draw') : state === 'fail' ? CH.icon('x', 12, 'ch-m-draw') : '';
    if (state === 'pass' || state === 'fail') { m.classList.remove('ch-m-pop'); void m.offsetWidth; m.classList.add('ch-m-pop'); }
  };
  CH.preflight = (list, results, { step = 520 } = {}) => {
    const rows = [...list.querySelectorAll('.ch-confirm-check')];
    const btn = confirmOf(list);
    clearTimeout(list._chTimer);
    for (const r of rows) mark(r, 'pending');
    setAllowed(btn, false, '正在检查…');
    const wait = CH.motionOK() ? step : 0;
    const run = (i) => {
      if (i >= rows.length) {
        const failed = rows.filter((r) => r.dataset.state === 'fail');
        setAllowed(btn, !failed.length, failed.map((r) => r.querySelector('small')?.textContent || r.textContent.trim()).join('；'));
        CH.announce(failed.length ? `检查完成，${failed.length} 项没有通过` : '检查全部通过');
        return;
      }
      mark(rows[i], 'running');
      list._chTimer = setTimeout(() => { mark(rows[i], results[i] ? 'pass' : 'fail'); run(i + 1); }, wait);
    };
    run(0);
  };
  CH.preflightSettle = (row, ok) => {
    const list = row.closest('[data-ch-preflight]');
    mark(row, ok ? 'pass' : 'fail');
    const failed = [...list.querySelectorAll('.ch-confirm-check')].filter((r) => r.dataset.state !== 'pass');
    setAllowed(confirmOf(list), !failed.length, failed.map((r) => r.querySelector('small')?.textContent || '').join('；'));
  };
})();
