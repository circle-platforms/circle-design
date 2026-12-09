/* icons: check x circle-dashed shield */
(() => {
/* Both demos run their automatic checks the same way: one after another, a comet while running, then the result. */
const gShareRun = (items, timers, done) => {
  const ICON = { pass: 'check', fail: 'x' };
  const WORD = { pass: '通过', fail: '未通过' };
  const setMark = (li, html, land) => {
    const mark = li.querySelector('.ch-share-check-mark');
    mark.innerHTML = html;
    mark.classList.remove('is-in');
    if (land) { void mark.offsetWidth; mark.classList.add('is-in'); }
  };
  const say = (li, text) => { li.querySelector('.ch-share-check-state').textContent = text; };
  for (const t of timers.splice(0)) clearTimeout(t);
  for (const li of items) { li.dataset.state = 'pending'; setMark(li, CH.icon('circle-dashed', 14)); say(li, '未运行'); li.querySelector('.ch-share-check-text > span').classList.remove('ch-m-sheen'); }
  const step = 520;
  items.forEach((li, i) => {
    timers.push(setTimeout(() => {
      li.dataset.state = 'running';
      say(li, '正在检查');
      setMark(li, '<span class="ch-share-spin" aria-hidden="true"></span>');
      li.querySelector('.ch-share-check-text > span').classList.add('ch-m-sheen');
    }, i * step));
    timers.push(setTimeout(() => {
      const r = li.dataset.gShareResult || 'pass';
      li.dataset.state = r;
      say(li, WORD[r]);
      li.querySelector('.ch-share-check-text > span').classList.remove('ch-m-sheen');
      setMark(li, `<span class="ch-m-draw" data-vars="--len:24">${CH.icon(ICON[r], 12)}</span>`, true);
      CH.vars(li);
    }, i * step + step));
  });
  timers.push(setTimeout(done, items.length * step + step));
};
const gShareReset = (items) => {
  for (const li of items) {
    li.dataset.state = 'pending';
    li.querySelector('.ch-share-check-mark').innerHTML = CH.icon('circle-dashed', 14);
    li.querySelector('.ch-share-check-state').textContent = '未运行';
  }
};

/* Demo 1: a folder's shares. Pre-check, then share; a share is taken back after a confirmation. */
CH.init('[data-g-share]', (panel) => {
  const fact = panel.querySelector('[data-g-share-fact]');
  const bar = panel.querySelector('[data-g-share-revoke]');
  const grants = panel.querySelector('[data-g-share-grants]');
  const grant = panel.querySelector('[data-g-share-grant]');
  const why = panel.querySelector('[data-g-share-grant-why]');
  const note = panel.querySelector('[data-g-share-pre-note]');
  const checks = [...panel.querySelectorAll('[data-g-share-prechecks] .ch-share-check')];
  const before = grants.innerHTML;
  const timers = [];
  let asked = null;
  const say = () => {
    const n = grants.querySelectorAll('.ch-share-person').length;
    const admins = grants.querySelector('[data-g-share-admins]');
    const members = n - (admins ? 1 : 0);
    const text = n === 0 ? '分享：仅自己可见' : admins ? (members ? `分享：已分享给 ${members} 名成员、全体管理员（当前 3 人）` : '分享：已分享给全体管理员（当前 3 人）') : `分享：已分享给 ${members} 名成员`;
    fact.innerHTML = '';
    const s = document.createElement('span');
    s.className = 'ch-m-fade';
    s.textContent = text;
    fact.append(s);
  };
  const block = () => { grant.setAttribute('aria-disabled', 'true'); why.textContent = '先预检，检查都通过后才能分享'; note.textContent = '预检不写入任何内容'; };
  panel.addEventListener('ch-share-mode', () => { for (const t of timers.splice(0)) clearTimeout(t); gShareReset(checks); block(); });
  panel.querySelector('.ch-share-add input').addEventListener('input', () => { gShareReset(checks); block(); });
  panel.querySelector('[data-g-share-precheck]').addEventListener('click', () => {
    block();
    note.textContent = '正在检查';
    CH.announce('正在检查');
    gShareRun(checks, timers, () => {
      grant.setAttribute('aria-disabled', 'false');
      why.textContent = '检查都通过了，可以分享';
      note.textContent = '检查完成，3 项通过';
      CH.announce('检查完成，3 项通过');
    });
  });
  grant.addEventListener('click', () => {
    if (grant.getAttribute('aria-disabled') === 'true') return;
    const admins = panel.querySelector('.ch-share-mode input:checked')?.value === 'admins';
    const name = admins ? '全体管理员' : (panel.querySelector('.ch-share-add input').value.trim() || '赵六');
    const li = document.createElement('li');
    li.className = 'ch-share-person ch-m-rise';
    if (admins) li.dataset.gShareAdmins = '';
    li.innerHTML = `${admins ? `<span class="ch-share-mode-icon" aria-hidden="true">${CH.icon('shield', 14)}</span>` : `<span class="ch-avatar ch-avatar--sm" data-name="${name}" aria-hidden="true"></span>`}<span class="ch-share-name">${name}<small>接口规范（含全部子文件夹）· 只读 · 刚刚</small></span><button type="button" class="ch-btn ch-btn--ghost ch-btn--xs" aria-label="收回 ${name} 的分享…" data-g-share-ask>收回分享…</button>`;
    grants.prepend(li);
    CH.scan(li);
    gShareReset(checks);
    block();
    say();
    CH.announce(`已分享给 ${name}`);
  });
  grants.addEventListener('click', (e) => {
    const ask = e.target.closest('[data-g-share-ask]');
    if (!ask) return;
    asked = ask.closest('.ch-share-person');
    bar.hidden = false;
    bar.querySelector('[data-g-share-keep]').focus();
  });
  bar.querySelector('[data-g-share-keep]').addEventListener('click', () => {
    bar.hidden = true;
    asked?.querySelector('[data-g-share-ask]')?.focus();
    asked = null;
  });
  bar.querySelector('[data-g-share-revoke-ok]').addEventListener('click', () => {
    bar.hidden = true;
    CH.shareRemove(asked);
    asked = null;
  });
  panel.addEventListener('ch-share-remove', say);
  document.addEventListener('ch:replay', (e) => {
    if (!e.target.contains(panel)) return;
    grants.innerHTML = before;
    bar.hidden = true;
    gShareReset(checks);
    block();
    say();
  });
});

/* Demo 2: the checks before sharing to the public space run one after another, then the confirm button wakes up. */
CH.init('[data-g-share-check]', (box) => {
  const items = [...box.querySelectorAll('.ch-share-check')];
  const status = box.querySelector('[data-g-share-status]');
  const confirm = box.querySelector('[data-g-share-confirm]');
  const why = box.querySelector('[data-g-share-why]');
  const done = box.querySelector('[data-g-share-done]');
  const timers = [];
  const run = () => {
    done.hidden = true;
    confirm.hidden = false;
    confirm.setAttribute('aria-disabled', 'true');
    why.textContent = '检查全部通过后才能分享';
    status.textContent = '正在检查';
    gShareRun(items, timers, () => {
      status.textContent = `检查完成，${items.length} 项通过`;
      CH.announce(status.textContent);
      confirm.setAttribute('aria-disabled', 'false');
      why.textContent = '确认时重新执行全部检查';
    });
  };
  confirm.addEventListener('click', () => {
    if (confirm.getAttribute('aria-disabled') === 'true' || confirm.getAttribute('aria-busy') === 'true') return;
    confirm.setAttribute('aria-busy', 'true');
    timers.push(setTimeout(() => {
      confirm.removeAttribute('aria-busy');
      confirm.hidden = true;
      done.hidden = false;
      status.textContent = '';
      CH.announce('已分享到公共空间 · 1 条');
    }, 900));
  });
  document.addEventListener('ch:replay', (e) => { if (e.target.contains(box)) run(); });
  const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { io.disconnect(); run(); } });
  io.observe(box);
});
})();
