/* Demo: search by title and a filter that keeps one state at a time; opening a row is written under the list. */
CH.init('[data-g-memory-list]', (box) => {
  const chips = [...box.querySelectorAll('[data-g-memory-filter]')];
  const out = box.querySelector('[data-g-memory-out]');
  const search = box.querySelector('.ch-search');
  let filter = 'all';
  let query = '';
  const apply = () => {
    let shown = 0;
    for (const row of box.querySelectorAll('.ch-memory[role="option"]')) {
      const title = row.querySelector('.ch-memory-title').textContent.toLowerCase();
      row.hidden = (filter !== 'all' && row.dataset.state !== filter) || (!!query && !title.includes(query.toLowerCase()));
      if (!row.hidden) shown++;
    }
    return shown;
  };
  for (const chip of chips) chip.addEventListener('click', () => {
    for (const c of chips) c.setAttribute('aria-pressed', String(c === chip));
    filter = chip.dataset.gMemoryFilter;
    apply();
  });
  search.addEventListener('ch-search', (e) => { query = e.detail.query; CH.searchDone(search, apply(), query); });
  box.addEventListener('ch-memory-open', (e) => {
    out.textContent = `已打开：${e.detail.title}`;
    out.classList.remove('ch-m-swap');
    void out.offsetWidth;
    out.classList.add('ch-m-swap');
  });
});

/* Demo: every change goes through the dialog — "检查更改" shows what will be saved, then the named confirmation saves it. */
CH.init('[data-g-memory]', (box) => {
  const $ = (s) => box.querySelector(s);
  const dialog = $('[data-g-memory-dialog]');
  const heading = dialog.querySelector('.ch-dialog-title');
  const fields = $('[data-g-memory-fields]');
  const nameInput = fields.querySelector('input');
  const textInput = fields.querySelector('textarea');
  const warn = $('[data-g-memory-warn]');
  const preview = $('[data-g-memory-preview]');
  const go = $('[data-g-memory-go]');
  const cancel = dialog.querySelector('.ch-dialog-foot > .ch-btn--ghost');
  const WORDS = {
    edit: { title: '修改本机内容', confirm: '确认保存', done: '已保存' },
    enable: { title: '修改本机内容', confirm: '确认启用', done: '已启用' },
    disable: { title: '修改本机内容', confirm: '确认停用', done: '已停用' },
    delete: { title: '删除内容', confirm: '确认删除', done: '已删除' },
  };
  const first = { status: 'enabled', title: '测试环境使用顺序', text: '- 优先使用 apv 10.5.1 的测试环境；离线时改用 apv 10.5。\n- 用完后释放环境，并在用例里写明用了哪一套。', gone: false };
  let state = { ...first };
  let action = 'edit';
  let draft = null;

  // The workbench renders the body's Markdown; this demo only needs list items and paragraphs.
  const body = (text) => {
    const out = document.createDocumentFragment();
    let ul = null;
    for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
      if (line.startsWith('- ')) {
        if (!ul) out.append(ul = document.createElement('ul'));
        const li = document.createElement('li');
        li.textContent = line.slice(2);
        ul.append(li);
      } else {
        ul = null;
        const p = document.createElement('p');
        p.textContent = line;
        out.append(p);
      }
    }
    return out;
  };
  const render = (swap) => {
    const st = $('[data-g-memory-state]');
    st.dataset.state = state.status;
    st.innerHTML = `<span class="ch-dot"></span>${state.status === 'enabled' ? '已启用' : '已停用'}`;
    if (swap) { st.classList.remove('ch-m-swap'); void st.offsetWidth; st.classList.add('ch-m-swap'); }
    $('[data-g-memory-title]').textContent = state.title;
    $('[data-g-memory-body]').replaceChildren(body(state.text));
    $('[data-g-memory-toggle-label]').textContent = state.status === 'enabled' ? '停用…' : '启用…';
    for (const el of box.children) if (el !== dialog) el.hidden = el.matches('[data-g-memory-none]') ? !state.gone : state.gone;
  };
  const begin = (act) => {
    action = act;
    draft = null;
    heading.textContent = WORDS[act].title;
    fields.hidden = act !== 'edit';
    warn.hidden = act !== 'delete';
    preview.hidden = true;
    go.removeAttribute('aria-busy');
    go.textContent = '检查更改';
    if (act === 'edit') { nameInput.value = state.title; textInput.value = state.text; }
  };
  const show = () => {
    dialog.showModal();
    (action === 'edit' ? nameInput : cancel).focus();
  };

  box.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-g-memory-act]');
    if (!trigger || trigger.closest('.ch-menu')) return;
    begin(trigger.dataset.gMemoryAct);
    show();
  });
  // From the 更多 menu: open once the menu has closed and handed focus back to its button.
  $('.ch-menu').addEventListener('ch-select', (e) => {
    const act = e.detail.item.dataset.gMemoryAct;
    begin(act === 'toggle' ? (state.status === 'enabled' ? 'disable' : 'enable') : act);
    setTimeout(show, 0);
  });

  go.addEventListener('click', () => {
    if (!draft) {
      go.setAttribute('aria-busy', 'true');
      go.textContent = '正在检查…';
      setTimeout(() => {
        draft = action === 'edit' ? { title: nameInput.value.trim() || state.title, text: textInput.value.trim() || state.text } : { title: state.title, text: state.text };
        $('[data-g-memory-preview-title]').textContent = draft.title;
        $('[data-g-memory-preview-text]').textContent = draft.text;
        $('[data-g-memory-preview-note]').textContent = action === 'delete' ? '将移除此内容，先前内容保留在版本记录中' : '确认后将保存已检查的本机内容';
        fields.hidden = true;
        warn.hidden = true;
        preview.hidden = false;
        go.removeAttribute('aria-busy');
        go.textContent = WORDS[action].confirm;
      }, 700);
      return;
    }
    dialog.close();
    if (action === 'edit') Object.assign(state, draft);
    else if (action === 'enable') state.status = 'enabled';
    else if (action === 'disable') state.status = 'disabled';
    else state.gone = true;
    render(action === 'enable' || action === 'disable');
    if (!state.gone) { box.classList.remove('ch-m-flash'); void box.offsetWidth; box.classList.add('ch-m-flash'); }
    CH.announce(WORDS[action].done);
  });

  box.addEventListener('ch:replay', () => {
    if (dialog.open) dialog.close();
    state = { ...first };
    render(false);
  });
});
