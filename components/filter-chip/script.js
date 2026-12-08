/* Filter chips: pressed toggles, chips with options (a checklist in a popover), removable active filters.
   Every change is a "ch-change" event on the chip (detail.pressed or detail.values); removals are "ch-remove". */

document.addEventListener('click', (e) => {
  const chip = e.target.closest?.('.ch-chip[aria-pressed]');
  if (!chip || chip.dataset.toggle === 'manual') return;
  const pressed = chip.getAttribute('aria-pressed') !== 'true';
  chip.setAttribute('aria-pressed', String(pressed));
  chip.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { pressed } }));
});

/* Chips with options: the chevron follows the popover; the label says what is chosen. */
document.addEventListener('toggle', (e) => {
  const pop = e.target;
  if (!pop.classList?.contains('ch-chip-pop')) return;
  const chip = document.querySelector(`.ch-chip[commandfor="${pop.id}"]`);
  chip?.setAttribute('aria-expanded', String(e.newState === 'open'));
}, true);

CH.chipLabel = (chip) => {
  const pop = document.getElementById(chip.getAttribute('commandfor'));
  if (!pop) return [];
  const values = [...pop.querySelectorAll('input:checked')].map((i) => i.closest('label').textContent.trim());
  const name = chip.dataset.label || '';
  const unit = chip.dataset.unit || '项';
  const text = chip.querySelector('.ch-chip-text');
  if (text) {
    text.replaceChildren();
    if (!values.length) text.textContent = name;
    else {
      const v = document.createElement('span');
      v.className = 'ch-chip-value';
      v.textContent = values.length <= 2 ? values.join('、') : `${values[0]} 等 ${values.length} ${unit}`;
      text.append(`${name}：`, v);
    }
  }
  chip.classList.toggle('is-active', values.length > 0);
  return values;
};

document.addEventListener('change', (e) => {
  const pop = e.target.closest?.('.ch-chip-pop');
  if (!pop) return;
  const chip = document.querySelector(`.ch-chip[commandfor="${pop.id}"]`);
  if (!chip) return;
  const values = CH.chipLabel(chip);
  chip.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { values } }));
});
CH.init('.ch-chip[aria-haspopup][commandfor]', (chip) => CH.chipLabel(chip));

/* Changing a filter row in place: chips that stay glide to their new places, a chip that goes blurs away.
   Uses a view transition where there is one; otherwise the chip just fades out. */
CH.chipTransition = (row, update) => {
  if (!document.startViewTransition || !CH.motionOK() || document.visibilityState !== 'visible') { update(); return Promise.resolve(); }
  const els = [...row.querySelectorAll(':scope > .ch-chip, :scope > [data-chip-clear], :scope > .ch-chip-label, :scope > .ch-chip-sep')];
  for (const el of els) { el.style.setProperty('view-transition-name', CH.uid('chip')); el.style.setProperty('view-transition-class', 'ch-chip'); }
  const t = document.startViewTransition(update);
  /* A transition the browser skips (another one started, the page hid) still runs the update; only the animation is lost. */
  t.ready.catch(() => {});
  return t.finished.catch(() => {}).finally(() => { for (const el of els) { el.style.removeProperty('view-transition-name'); el.style.removeProperty('view-transition-class'); } });
};

/* Removing an active filter; "清除筛选" removes them all. */
CH.removeChip = (chip) => {
  const row = chip.closest('.ch-chip-row');
  const done = () => {
    chip.remove();
    const clear = row?.querySelector('[data-chip-clear]');
    if (clear) clear.hidden = row.querySelectorAll('.ch-chip--removable').length < 2;
  };
  const after = () => row?.dispatchEvent(new CustomEvent('ch-remove', { bubbles: true, detail: { chip } }));
  if (row && document.startViewTransition && CH.motionOK()) { CH.chipTransition(row, done).then(after); return; }
  if (!CH.motionOK()) { done(); after(); return; }
  chip.classList.add('is-leaving');
  chip.addEventListener('animationend', () => { done(); after(); }, { once: true });
};
document.addEventListener('click', (e) => {
  const x = e.target.closest?.('.ch-chip-remove');
  if (x) {
    const chip = x.closest('.ch-chip');
    const next = chip.nextElementSibling?.querySelector?.('.ch-chip-remove') || chip.nextElementSibling;
    CH.announce(`已移除筛选 ${chip.querySelector('.ch-chip-text')?.textContent.trim() || ''}`);
    CH.removeChip(chip);
    (next?.focus ? next : chip.closest('.ch-chip-row'))?.focus?.();
    return;
  }
  const clear = e.target.closest?.('[data-chip-clear]');
  if (clear) {
    const row = clear.closest('.ch-chip-row');
    const removable = [...row.querySelectorAll('.ch-chip--removable')];
    if (removable.length) CH.chipTransition(row, () => { for (const chip of removable) chip.remove(); clear.hidden = true; }).then(() => row.dispatchEvent(new CustomEvent('ch-remove', { bubbles: true, detail: { all: true } })));
    for (const chip of row.querySelectorAll('.ch-chip[aria-pressed="true"]')) { chip.setAttribute('aria-pressed', 'false'); chip.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { pressed: false } })); }
    for (const chip of row.querySelectorAll('.ch-chip[aria-haspopup][commandfor]')) {
      const pop = document.getElementById(chip.getAttribute('commandfor'));
      for (const i of pop?.querySelectorAll('input:checked') || []) i.checked = false;
      chip.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { values: CH.chipLabel(chip) } }));
    }
    CH.announce('已清除筛选');
  }
});
