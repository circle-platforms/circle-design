/* icons: chevron-down circle-alert circle-dot ellipsis pause pencil play rotate-cw trash-2 */
/* Demo: a card's head opens and closes it; "show more" shows the whole text; a form here is only looked at. */
document.addEventListener('click', (e) => {
  const head = e.target.closest?.('[data-g-goal-head]');
  if (head) {
    const open = head.getAttribute('aria-expanded') !== 'true';
    head.setAttribute('aria-expanded', String(open));
    head.closest('.ch-overview-card').querySelector('.ch-overview-body').hidden = !open;
  }
  const more = e.target.closest?.('[data-g-goal-more]');
  if (more) {
    const whole = more.previousElementSibling.classList.toggle('is-whole');
    more.setAttribute('aria-expanded', String(whole));
    more.textContent = whole ? '收起' : '显示更多';
  }
});
document.addEventListener('submit', (e) => { if (e.target.matches?.('[data-g-goal-form]')) e.preventDefault(); });

/* Demo: one goal in a window whose overview comes and goes. It is drawn in one of the two places, whichever can be seen;
   what is typed belongs to the goal, not to the place. */
CH.init('[data-g-goal]', (box) => {
  const $ = (s) => box.querySelector(s);
  const side = $('[data-g-goal-side]'), toggle = $('[data-g-goal-overview]'), say = $('[data-g-goal-say]');
  const composer = $('.ch-composer'), env = side.querySelector('.ch-overview-card'), frame = $('.g-goal-window');
  const FIRST = '刷新令牌过期时接口返回 401 和错误码 token_expired，补一条回归测试，认证相关的测试全部通过';
  const ERROR = 'request failed: insufficient quota. The account has no credit left for this model until it is topped up or its plan is renewed.';
  const LOOPS = ['检查部署是否完成，失败就把日志贴出来', '看一下排队的构建'];
  const LOOPS_WORDS = `${LOOPS.length} 个循环 · 下次 15:52`;
  const CASES = {
    active: () => ({ state: 'active', seconds: 134, loops: true }),
    error: () => ({ state: 'paused', seconds: 3900, why: ERROR, own: true }),
    budget: () => ({ state: 'paused', seconds: 1600, why: '已达到 token 预算', own: true, budget: 50000, spent: 60000 }),
    loops: () => ({ state: '', loops: true }),
  };
  let goal, edit, folded = false, drawn;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const time = (s) => (s < 60 ? `${s} 秒` : s < 3600 ? `${Math.floor(s / 60)} 分 ${s % 60} 秒` : `${Math.floor(s / 3600)} 小时 ${Math.floor(s / 60) % 60} 分`);
  const spent = () => goal.spent !== undefined && goal.spent >= goal.budget;
  const main = () => (goal.state === 'active' ? 'pause' : spent() ? 'raise' : 'resume');
  const WORDS = { pause: '暂停', resume: '继续', raise: '提高预算…', edit: '修改', clear: '清除', save: '保存', cancel: '取消' };
  /* The first button is one button whose word changes, so the keyboard stays on it. */
  const button = (act, key = act) => `<button type="${act === 'save' ? 'submit' : 'button'}" class="ch-btn ch-btn--secondary ch-btn--xs" data-g-goal-do="${act}" data-g-goal-key="${key}">${WORDS[act]}</button>`;
  const clock = () => `<span data-g-goal-clock>${time(goal.seconds)}</span>`;
  const form = () => `<form class="ch-goal-form" aria-label="修改目标" novalidate><div class="ch-goal-fields">
    <textarea class="ch-control ch-control--block ch-control--grow" rows="3" aria-label="目标" data-g-goal-key="text"${edit.wrong === 'text' ? ' aria-invalid="true" aria-describedby="goal-live-why"' : ''}>${esc(edit.text)}</textarea>
    ${goal.budget === undefined ? '' : `<label class="ch-field ch-field--short"><span class="ch-field-label">token 预算</span><input type="number" min="1" step="1" class="ch-control" value="${esc(edit.budget)}" data-g-goal-key="budget"${edit.wrong === 'budget' ? ' aria-invalid="true" aria-describedby="goal-live-why"' : ''}></label>`}</div>
    ${edit.error ? `<p class="ch-field-error" id="goal-live-why" role="alert">${CH.icon('circle-alert', 13)}${edit.error}</p>` : ''}
    <div class="ch-actions">${button('save')}${button('cancel')}</div></form>`;
  const card = () => {
    const alone = !goal.state;
    const summary = alone ? LOOPS_WORDS : `${goal.state === 'active' ? '执行中' : '已暂停'} · ${clock()}`;
    const row = (words) => `<div class="ch-overview-row" title="${words}">${CH.icon('rotate-cw', 16)}<span class="ch-overview-name">${words}</span></div>`;
    const body = alone ? `<div class="ch-goal-list">${LOOPS.map(row).join('')}</div>` : edit ? form() : `<div class="ch-goal-about"><p class="ch-goal-text">${esc(goal.text)}</p>${goal.state === 'active' ? '' : `<p class="ch-goal-note">${goal.why}</p>`}<div class="ch-actions">${button(main(), 'main')}${goal.state === 'active' ? '' : button('edit')}${button('clear')}</div></div>`;
    return `<section class="ch-overview-card" aria-labelledby="goal-live"><h3 id="goal-live"><button type="button" class="ch-overview-head" aria-expanded="${!folded}" data-g-goal-fold>${alone ? '循环' : '目标'}${CH.icon('chevron-down', 14, 'ch-overview-chev')}<span class="ch-overview-summary"><span class="ch-num">${summary}</span></span></button></h3>${folded ? '' : `<div class="ch-overview-body"><div class="ch-goal">${body}${goal.loops && !alone ? row(LOOPS_WORDS) : ''}</div></div>`}</section>`;
  };
  const line = () => {
    const loops = (size) => `${CH.icon('rotate-cw', size)}`;
    if (!goal.state) return `<section class="ch-goal-line" aria-label="循环" title="${LOOPS.join('&#10;')}">${loops(14)}<span class="ch-goal-time">${LOOPS_WORDS}</span></section>`;
    if (edit) return `<section class="ch-goal-panel" aria-label="目标">${form()}</section>`;
    const active = goal.state === 'active', act = main(), name = active ? '暂停目标' : '继续目标';
    const key = act === 'raise' ? button('raise', 'main') : `<button type="button" class="ch-icon-btn ch-icon-btn--sm" aria-label="${name}" title="${name}" data-g-goal-do="${act}" data-g-goal-key="main">${CH.icon(active ? 'pause' : 'play', 14, 'ch-goal-glyph')}</button>`;
    const item = (does, icon) => `<button type="button" class="ch-menu-item" data-g-goal-do="${does}">${CH.icon(icon, 14)}<span class="ch-menu-label">${WORDS[does]}</span></button>`;
    return `<section class="ch-goal-line" aria-label="目标" data-state="${goal.state}" title="${esc(goal.text)}">${CH.icon('circle-dot', 14, 'ch-goal-mark')}<strong class="ch-goal-state">${active ? '目标执行中' : '目标已暂停'}</strong><span class="ch-goal-time">${clock()}</span><span class="ch-goal-title" aria-hidden="true">${esc(goal.title || goal.text)}</span><span class="ch-visually-hidden">${esc(goal.text)}</span>${!active && goal.own ? `<span class="ch-goal-why" title="${goal.why}">${goal.why}</span>` : ''}<span class="ch-goal-loops">${goal.loops ? `<span>${loops(12)}${LOOPS_WORDS}</span>` : ''}</span>${key}<button type="button" id="goal-live-more" class="ch-icon-btn ch-icon-btn--sm" aria-label="目标操作" title="目标操作" commandfor="goal-live-menu" command="toggle-popover" data-g-goal-key="more">${CH.icon('ellipsis', 14)}</button><div id="goal-live-menu" popover="auto" class="ch-float ch-menu g-goal-menu" data-ch-menu><div class="ch-menu-list" focusgroup="menu nomemory">${active ? '' : item('edit', 'pencil')}${item('clear', 'trash-2')}</div></div></section>`;
  };
  /* Drawn anew in one step, in the place that can be seen; the keyboard and the caret go where the same control is. */
  const draw = (focus) => {
    const at = drawn?.contains(document.activeElement) ? document.activeElement : null;
    const key = focus ?? at?.dataset.gGoalKey;
    const caret = !focus && at?.matches('textarea') ? [at.selectionStart, at.selectionEnd] : null;
    drawn?.remove();
    drawn = null;
    if (!goal) { if (at) composer.querySelector('textarea').focus(); return; }
    const shown = !side.hidden;
    const holder = document.createElement('template');
    holder.innerHTML = shown ? card() : `<div class="ch-goal ch-goal--above">${line()}</div>`;
    drawn = holder.content.firstElementChild;
    if (shown) env.after(drawn); else composer.before(drawn);
    CH.scan(drawn);
    const target = key && (drawn.querySelector(`[data-g-goal-key="${key}"]`) ?? drawn.querySelector('[data-g-goal-key="main"]'));
    target?.focus({ preventScroll: true });
    if (target?.matches('textarea')) target.setSelectionRange(...(caret ?? [target.value.length, target.value.length]));
  };
  const show = (on) => { side.hidden = !on; toggle.setAttribute('aria-pressed', String(on)); };
  const start = (name) => { goal = { text: FIRST, title: '补上刷新令牌过期的处理', ...CASES[name]() }; edit = undefined; folded = false; say.textContent = ''; draw(); };
  const save = () => {
    const text = edit.text.trim(), budget = Number(edit.budget);
    if (!text) Object.assign(edit, { wrong: 'text', error: '目标不能为空' });
    else if (goal.budget !== undefined && !(Number.isInteger(budget) && budget > 0)) Object.assign(edit, { wrong: 'budget', error: '预算须为正整数，单位为 token' });
    else if (goal.budget !== undefined && budget <= goal.spent) Object.assign(edit, { wrong: 'budget', error: '目标已用掉这么多 token，请填更大的数' });
    else {
      if (text !== goal.text) goal.title = '';
      goal.text = text;
      if (goal.budget !== undefined) goal.budget = budget;
      edit = undefined;
      say.textContent = '已保存，目标仍是暂停的。';
      return draw('main');
    }
    draw(edit.wrong);
  };
  const act = {
    pause() { Object.assign(goal, { state: 'paused', why: '已手动暂停', own: false }); say.textContent = '目标已暂停。'; draw('main'); },
    resume() { goal.state = 'active'; say.textContent = '目标执行中。'; draw('main'); },
    raise() { edit = { text: goal.text, budget: goal.budget }; draw('budget'); },
    edit() { edit = { text: goal.text, budget: goal.budget }; draw('text'); },
    clear() { goal = edit = undefined; say.textContent = '目标已清除，两处都不再显示。在上面换一种情况再看。'; draw(); },
    cancel() { edit = undefined; draw('edit'); },
  };
  box.addEventListener('click', (e) => {
    if (e.target.closest('[data-g-goal-overview]')) { show(side.hidden); draw(); return; }
    if (e.target.closest('[data-g-goal-fold]')) { folded = !folded; draw(); drawn.querySelector('[data-g-goal-fold]').focus(); return; }
    act[e.target.closest('[data-g-goal-do]')?.dataset.gGoalDo]?.();
  });
  box.addEventListener('submit', (e) => { e.preventDefault(); save(); });
  box.addEventListener('input', (e) => { const key = e.target.dataset.gGoalKey; if (edit && key) edit[key] = e.target.value; });
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.isComposing && e.target.closest('.ch-goal-form')) { e.preventDefault(); act.cancel(); } });
  $('[data-g-goal-case]').addEventListener('ch-change', (e) => start(e.detail.value));
  setInterval(() => { if (goal?.state === 'active') { goal.seconds++; for (const el of box.querySelectorAll('[data-g-goal-clock]')) el.textContent = time(goal.seconds); } }, 1000);
  show(frame.clientWidth >= 800);
  start('active');
});
