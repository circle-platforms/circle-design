/* The model button shows the current choice: name, effort, and a bolt while fast mode is on. */
document.addEventListener('ch-select', (e) => {
  const menu = e.target.closest?.('[data-ch-model]');
  if (!menu) return;
  const trigger = document.querySelector(`[commandfor="${CSS.escape(menu.id)}"]`);
  if (!trigger) return;
  const picked = (group) => menu.querySelector(`[data-ch-model-group="${group}"] [aria-checked="true"]`);
  const name = picked('name')?.dataset.value;
  const effort = picked('effort')?.dataset.value;
  const fast = menu.querySelector('[data-ch-model-fast]')?.getAttribute('aria-checked') === 'true';
  const set = (sel, text) => { const el = trigger.querySelector(sel); if (el && text && el.textContent !== text) { el.textContent = text; el.classList.remove('ch-m-swap'); void el.offsetWidth; el.classList.add('ch-m-swap'); } };
  set('[data-ch-model-name]', name);
  set('[data-ch-model-effort]', effort);
  trigger.toggleAttribute('data-fast', fast);
  trigger.setAttribute('aria-label', `模型：${name}，推理强度：${effort}${fast ? '，快速模式' : ''}`);
});
