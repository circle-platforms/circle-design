/* icons: chevron-right copy check link-2 */
/* CH.renderJson(el, data): a structure as nested disclosures. Secrets show as "已隐藏" and are never copied. */
(() => {
  const SECRET = /^(token|client_token|access_token|refresh_token|password|secret|api_key|authorization)$/i;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const pathOf = (parent, key, isIndex) => (isIndex ? `${parent}[${key}]` : /^[A-Za-z_$][\w$]*$/.test(key) ? `${parent}.${key}` : `${parent}[${JSON.stringify(key)}]`);
  const keyHtml = (key, isIndex) => (isIndex ? `<span class="ch-json-index">${key}</span>` : `<span class="ch-json-key">${esc(key)}</span>`);
  const isSecret = (key, v) => SECRET.test(String(key)) || v === '<redacted>';
  const leafValue = (v) => {
    if (v === null) return '<span class="ch-json-null">null</span>';
    if (typeof v === 'string') return `<span class="ch-json-str">"${esc(v)}"</span>`;
    if (typeof v === 'number') return `<span class="ch-json-num">${v}</span>`;
    return `<span class="ch-json-bool">${v}</span>`;
  };

  function node(key, v, path, depth, isIndex, ids) {
    if (v && typeof v === 'object' && !isSecret(key, v)) {
      const arr = Array.isArray(v);
      const entries = arr ? v.map((x, i) => [i, x]) : Object.entries(v);
      return `<details class="ch-json-node"${depth < 1 ? ' open' : ''}><summary>${CH.icon('chevron-right', 12, 'ch-json-chev')}${keyHtml(key, isIndex)}<span class="ch-json-meta">${arr ? '[' : '{'} ${entries.length} 项 ${arr ? ']' : '}'}</span></summary><div class="ch-json-children">${entries.map(([k, x]) => node(k, x, pathOf(path, k, arr), depth + 1, arr, ids)).join('')}</div></details>`;
    }
    const hidden = isSecret(key, v);
    const copyValue = hidden ? '' : `<button type="button" class="ch-json-copy" data-copy-value="${esc(typeof v === 'string' ? v : JSON.stringify(v))}" data-path="${esc(path)}" aria-label="复制值 ${esc(path)}" interestfor="${ids.value}">${CH.icon('copy', 13)}</button>`;
    return `<div class="ch-json-row">${keyHtml(key, isIndex)}${hidden ? '<span class="ch-json-hidden">已隐藏</span>' : leafValue(v)}<span class="ch-json-actions">${copyValue}<button type="button" class="ch-json-copy" data-copy-path="${esc(path)}" aria-label="复制路径 ${esc(path)}" interestfor="${ids.path}">${CH.icon('link-2', 13)}</button></span></div>`;
  }

  CH.renderJson = (el, data) => {
    const ids = { value: CH.uid('jv'), path: CH.uid('jp') };
    const arr = Array.isArray(data);
    const entries = arr ? data.map((x, i) => [i, x]) : Object.entries(data);
    el.innerHTML = `<div class="ch-json-tools"><button type="button" class="ch-json-all">全部展开</button></div><div class="ch-json-tree">${entries.map(([k, v]) => node(k, v, pathOf('$', k, arr), 0, arr, ids)).join('')}</div><span popover="hint" id="${ids.value}" class="ch-tooltip">复制值</span><span popover="hint" id="${ids.path}" class="ch-tooltip">复制路径</span>`;
    CH.wireHints(el);
  };

  CH.init('.ch-json[data-json]', (el) => {
    try { CH.renderJson(el, JSON.parse(el.dataset.json)); } catch { el.textContent = '这段数据不是合法的 JSON，无法展开。'; }
  });

  const write = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      ta.setAttribute('readonly', '');
      ta.style.setProperty('position', 'fixed');
      ta.style.setProperty('opacity', '0');
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  };
  document.addEventListener('click', async (e) => {
    const all = e.target.closest?.('.ch-json-all');
    if (all) {
      const nodes = all.closest('.ch-json').querySelectorAll('.ch-json-node');
      const open = all.textContent === '全部展开';
      for (const n of nodes) n.open = open;
      all.textContent = open ? '全部收起' : '全部展开';
      return;
    }
    const btn = e.target.closest?.('.ch-json-copy');
    if (!btn) return;
    const isPath = btn.hasAttribute('data-copy-path');
    const text = isPath ? btn.dataset.copyPath : btn.dataset.copyValue;
    if (!(await write(text))) { CH.announce('没能复制，请手动选中后复制'); return; }
    clearTimeout(btn._chTimer);
    const original = btn._chOriginal ??= btn.innerHTML;
    btn.classList.add('is-done');
    btn.innerHTML = CH.icon('check', 13, 'ch-m-draw');
    CH.announce(isPath ? `已复制 ${text}` : `已复制 ${btn.dataset.path} 的值`);
    btn._chTimer = setTimeout(() => { btn.classList.remove('is-done'); btn.innerHTML = original; }, 1500);
  });
})();
