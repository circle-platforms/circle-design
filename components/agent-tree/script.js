/* Subagents: pressing a row selects it (aria-current) and emits ch-select { row }; the page opens that
   subagent's own conversation beside the list. */
CH.init('.ch-agents', (panel) => {
  panel.addEventListener('click', (e) => {
    const row = e.target.closest('button.ch-agents-row');
    if (!row || !panel.contains(row)) return;
    for (const r of panel.querySelectorAll('.ch-agents-row[aria-current]')) r.removeAttribute('aria-current');
    row.setAttribute('aria-current', 'true');
    panel.dispatchEvent(new CustomEvent('ch-select', { bubbles: true, detail: { row } }));
  });
});
/* CH.agentState(row, state, detail): the dot jumps once, the small words swap in. */
CH.agentState = (row, state, detail) => {
  const dot = row.querySelector('.ch-agents-dot');
  if (dot) { dot.dataset.state = state; dot.classList.remove('is-new'); void dot.offsetWidth; dot.classList.add('is-new'); }
  const small = row.querySelector('.ch-agents-detail');
  if (small && detail !== undefined) { small.textContent = detail; small.classList.remove('is-new'); void small.offsetWidth; small.classList.add('is-new'); }
};
