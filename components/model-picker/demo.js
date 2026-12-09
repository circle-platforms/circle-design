/* Demo: a stopped runtime restarts. The button waits (not clickable), then the model button comes back; replay resets it. */
CH.init('[data-g-model-restart]', (box) => {
  const stopped = box.querySelector('[data-g-model-stopped]');
  const ready = box.querySelector('[data-g-model-ready]');
  if (!stopped || !ready) return;
  const words = stopped.querySelector('span');
  const dot = stopped.querySelector('.ch-model-dot');
  let timer;
  const swap = (el) => { el.classList.remove('ch-m-swap'); void el.offsetWidth; el.classList.add('ch-m-swap'); };
  const reset = () => {
    clearTimeout(timer);
    const menu = document.getElementById(ready.getAttribute('commandfor'));
    if (menu?.matches(':popover-open')) menu.hidePopover();
    ready.hidden = true;
    stopped.hidden = false;
    stopped.removeAttribute('aria-disabled');
    dot.dataset.state = 'stopped';
    dot.classList.remove('ch-m-pulse');
    words.textContent = '运行时已停止 · 重启';
  };
  stopped.addEventListener('click', () => {
    if (stopped.getAttribute('aria-disabled') === 'true') return;
    stopped.setAttribute('aria-disabled', 'true');
    dot.dataset.state = 'restarting';
    dot.classList.add('ch-m-pulse');
    words.textContent = '等待运行时重启中…';
    swap(words);
    timer = setTimeout(() => {
      const hadFocus = document.activeElement === stopped;
      stopped.hidden = true;
      ready.hidden = false;
      swap(ready.querySelector('.ch-model-name'));
      ready.querySelector('.ch-model-dot').classList.remove('ch-m-blip');
      void ready.offsetWidth;
      ready.querySelector('.ch-model-dot').classList.add('ch-m-blip');
      if (hadFocus) ready.focus({ focusVisible: false });
      CH.announce('运行时已重启');
    }, 2200);
  });
  box.addEventListener('ch:replay', reset);
});
