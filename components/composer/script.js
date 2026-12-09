/* icons: hand file-check list-checks zap chevron-down */
/* Composer: grows with its text, sends on Enter, pauses and resumes the turn, cycles the approval mode on Shift+Tab.
   Emits on the composer element: ch-send { text, kind: 'steering' | 'follow-up', working }, ch-pause, ch-resume,
   ch-mode { mode }. The page decides what they do and sets data-state (idle | working | waiting | paused). */
(() => {
  const MODES = {
    manual: { label: '手动', icon: 'hand', detail: '每次修改和执行命令前都询问' },
    'accept-edits': { label: '自动接受编辑', icon: 'file-check', detail: '直接编辑工作区文件并执行已验证的只读命令；写入命令和删除仍会询问' },
    plan: { label: '计划', icon: 'list-checks', detail: '只读：调研并写出计划，不做任何修改' },
    auto: { label: '自动', icon: 'zap', detail: '不再询问任何操作：删除命令、证书警告和文件上传都会直接执行，只在安全的环境下使用' },
  };
  const ORDER = Object.keys(MODES);
  const WORDS = { working: 'Circle 开始工作', waiting: '等待回应中', paused: '已暂停对话' };
  const growable = CSS.supports('field-sizing', 'content');
  const modeOf = (box) => (MODES[box.dataset.mode] ? box.dataset.mode : 'manual');

  /* CH.composerMode(box, mode): put the composer in an approval mode; the frame and the mode button under it follow. */
  CH.composerMode = (box, mode) => {
    if (!box || !MODES[mode]) return;
    if (mode === 'manual') box.removeAttribute('data-mode'); else box.dataset.mode = mode;
    const bar = box.nextElementSibling?.matches('.ch-composer-bar') ? box.nextElementSibling : box.parentElement?.querySelector('.ch-composer-bar');
    const chip = bar?.querySelector('.ch-composer-mode');
    if (!chip) return;
    const m = MODES[mode];
    if (mode === 'manual') chip.removeAttribute('data-mode'); else chip.dataset.mode = mode;
    chip.title = m.detail;
    chip.innerHTML = `${CH.icon(m.icon, 13)}<span>${m.label}</span>${CH.icon('chevron-down', 11)}`;
    if (CH.motionOK()) chip.querySelector('span').classList.add('ch-m-swap');
    const menu = chip.getAttribute('commandfor') && document.getElementById(chip.getAttribute('commandfor'));
    for (const item of menu?.querySelectorAll('[role="menuitemradio"]') ?? []) item.setAttribute('aria-checked', String(item.dataset.value === mode));
  };

  CH.init('.ch-composer', (box) => {
    const input = box.querySelector('.ch-composer-input');
    const send = box.querySelector('.ch-composer-send');
    const pause = box.querySelector('.ch-composer-pause');
    if (!input || !send) return;
    const state = () => box.dataset.state || 'idle';
    const turnOn = () => ['working', 'waiting'].includes(state());

    const fit = () => {
      if (growable) return;
      input.style.setProperty('height', 'auto');
      input.style.setProperty('height', `${Math.min(input.scrollHeight, 158)}px`);
    };
    const sync = () => {
      send.setAttribute('aria-disabled', String(!input.value.trim()));
      pause?.setAttribute('aria-label', state() === 'paused' ? '继续对话' : '暂停对话');
    };
    const submit = (kind) => {
      const text = input.value.trim();
      if (!text) return;
      box.dispatchEvent(new CustomEvent('ch-send', { bubbles: true, detail: { text, kind, working: turnOn() } }));
      input.value = '';
      fit();
      sync();
    };
    const fire = (name) => box.dispatchEvent(new CustomEvent(name, { bubbles: true }));

    input.addEventListener('input', () => { fit(); sync(); });
    input.addEventListener('keydown', (e) => {
      if (e.isComposing) return;
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        /* A line that ends in a backslash takes a new line instead. */
        if (input.value.endsWith('\\')) { input.value = `${input.value.slice(0, -1)}\n`; fit(); return; }
        submit(e.altKey ? 'follow-up' : 'steering');
      } else if (e.key === 'Tab' && e.shiftKey) {
        e.preventDefault();
        const next = ORDER[(ORDER.indexOf(modeOf(box)) + 1) % ORDER.length];
        CH.composerMode(box, next);
        CH.announce(`审批模式：${MODES[next].label}`);
        box.dispatchEvent(new CustomEvent('ch-mode', { bubbles: true, detail: { mode: next } }));
      } else if (e.key === 'Escape') {
        if (turnOn()) { e.preventDefault(); fire('ch-pause'); } else if (input.value) { e.preventDefault(); input.value = ''; fit(); sync(); }
      }
    });
    send.addEventListener('click', () => { if (send.getAttribute('aria-disabled') !== 'true') submit('steering'); });
    pause?.addEventListener('click', () => fire(state() === 'paused' ? 'ch-resume' : 'ch-pause'));

    /* Removing an attachment: it leaves in two thirds of the entry time, then focus returns to the text. */
    box.addEventListener('click', (e) => {
      const x = e.target.closest('.ch-composer-att-x');
      if (!x) return;
      const att = x.closest('.ch-composer-att');
      const name = att.querySelector('.ch-composer-att-name')?.textContent.trim() || '附件';
      const gone = () => { att.remove(); input.focus(); };
      if (CH.motionOK()) { att.classList.add('is-leaving'); att.addEventListener('animationend', gone, { once: true }); } else gone();
      CH.announce(`已移除 ${name}`);
    });

    let last = state();
    /* Several state changes in one task arrive as one record: always resync, announce only a real change. */
    new MutationObserver(() => {
      const now = state();
      if (now !== last) {
        if (WORDS[now]) CH.announce(WORDS[now]);
        else if (last === 'working' || last === 'waiting') CH.announce('Circle 已停下');
        last = now;
      }
      sync();
    }).observe(box, { attributeFilter: ['data-state'] });

    fit();
    sync();
  });

  /* The mode menu under the composer: picking an item puts the composer in that mode. */
  document.addEventListener('ch-select', (e) => {
    const menu = e.target.closest?.('[data-ch-composer-modes]');
    if (!menu) return;
    const chip = document.querySelector(`[commandfor="${CSS.escape(menu.id)}"]`);
    const box = chip?.closest('.ch-composer-bar')?.previousElementSibling;
    if (box?.matches('.ch-composer')) {
      CH.composerMode(box, e.detail.value);
      box.dispatchEvent(new CustomEvent('ch-mode', { bubbles: true, detail: { mode: e.detail.value } }));
    }
  });
})();
