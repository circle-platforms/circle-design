/* icons: check triangle-alert x circle-dashed */
/* Demo 1: the fact line follows the list; going back to "only me" asks first. */
CH.init('[data-g-share]', (panel) => {
  const fact = panel.querySelector('[data-g-share-fact]');
  const bar = panel.querySelector('[data-g-share-revoke]');
  const names = () => [...panel.querySelectorAll('[data-ch-share-remove]')].map((b) => b.getAttribute('aria-label').replace('移除 ', ''));
  const say = () => {
    const mode = panel.querySelector('.ch-share-mode input:checked')?.value;
    const list = names();
    const text = mode === 'private' ? '仅自己可见' : mode === 'all' ? '全员可见' : list.length ? `已分享给${list.join('、')}` : '还没有添加成员';
    fact.innerHTML = '';
    const s = document.createElement('span');
    s.className = 'ch-m-fade';
    s.textContent = text;
    fact.append(s);
  };
  let pending;
  panel.addEventListener('ch-share-mode', (e) => {
    const list = names();
    if (e.detail.value === 'private' && e.detail.from === 'people' && list.length) {
      e.preventDefault();
      pending = e.detail;
      bar.querySelector('[data-g-share-revoke-text]').textContent = `${list.join('、')}将看不到这一条。`;
      bar.hidden = false;
      bar.querySelector('[data-g-share-keep]').focus();
      return;
    }
    queueMicrotask(say);
  });
  bar.querySelector('[data-g-share-keep]').addEventListener('click', () => {
    bar.hidden = true;
    CH.shareMode(panel, pending.from);
    panel.querySelector(`.ch-share-mode input[value="${pending.from}"]`)?.focus();
  });
  bar.querySelector('[data-g-share-revoke-ok]').addEventListener('click', () => {
    bar.hidden = true;
    panel.dispatchEvent(new CustomEvent('ch-share-commit', { detail: { value: 'private' } }));
    say();
    CH.announce('已收回分享，仅自己可见');
    panel.querySelector('.ch-share-mode input[value="private"]')?.focus();
  });
  panel.addEventListener('ch-share-remove', say);
});

/* Demo 2: the checks run one after another, then the confirm button wakes up. */
CH.init('[data-g-share-check]', (box) => {
  const items = [...box.querySelectorAll('.ch-share-check')];
  const status = box.querySelector('[data-g-share-status]');
  const confirm = box.querySelector('[data-g-share-confirm]');
  const why = box.querySelector('[data-g-share-why]');
  const done = box.querySelector('[data-g-share-done]');
  const ICON = { pass: 'check', warn: 'triangle-alert', fail: 'x' };
  let timers = [];
  const setMark = (li, html, land) => {
    const mark = li.querySelector('.ch-share-check-mark');
    mark.innerHTML = html;
    mark.classList.remove('is-in');
    if (land) { void mark.offsetWidth; mark.classList.add('is-in'); }
  };
  const run = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    done.hidden = true;
    confirm.hidden = false;
    confirm.setAttribute('aria-disabled', 'true');
    why.textContent = '检查做完后才能分享';
    status.textContent = '正在检查';
    for (const li of items) { li.dataset.state = 'pending'; setMark(li, CH.icon('circle-dashed', 14)); li.querySelector('.ch-share-check-text > span').classList.remove('ch-m-sheen'); }
    const step = 520;
    items.forEach((li, i) => {
      timers.push(setTimeout(() => {
        li.dataset.state = 'running';
        setMark(li, '<span class="ch-share-spin" aria-hidden="true"></span>');
        li.querySelector('.ch-share-check-text > span').classList.add('ch-m-sheen');
      }, i * step));
      timers.push(setTimeout(() => {
        const r = li.dataset.gShareResult;
        li.dataset.state = r;
        li.querySelector('.ch-share-check-text > span').classList.remove('ch-m-sheen');
        setMark(li, r === 'warn' ? `<span class="ch-m-pop">${CH.icon(ICON[r], 12)}</span>` : `<span class="ch-m-draw" data-vars="--len:24">${CH.icon(ICON[r], 12)}</span>`, true);
        CH.vars(li);
      }, i * step + step));
    });
    timers.push(setTimeout(() => {
      const warn = items.filter((li) => li.dataset.state === 'warn').length;
      status.textContent = `检查完成，${items.length - warn} 项通过，${warn} 项需要确认`;
      CH.announce(status.textContent);
      confirm.setAttribute('aria-disabled', 'false');
      why.textContent = '确认后立即出现在团队文件夹里';
    }, items.length * step + step));
  };
  confirm.addEventListener('click', () => {
    if (confirm.getAttribute('aria-disabled') === 'true' || confirm.getAttribute('aria-busy') === 'true') return;
    confirm.setAttribute('aria-busy', 'true');
    timers.push(setTimeout(() => {
      confirm.removeAttribute('aria-busy');
      confirm.hidden = true;
      done.hidden = false;
      status.textContent = '';
      CH.announce('已分享到公共空间');
    }, 900));
  });
  document.addEventListener('ch:replay', (e) => { if (e.target.contains(box)) run(); });
  const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { io.disconnect(); run(); } });
  io.observe(box);
});
