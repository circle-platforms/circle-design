/* icons: file file-text file-spreadsheet image check rotate-ccw x */
/* File drop: drag state, validation against data-accept / data-max-mb, one row per file.
   The page receives "ch-files" (detail.items: [{ file, row }]) and reports back with
   CH.dropProgress(row, percent), CH.dropDone(row) and CH.dropFail(row, reason). */
(() => {
  const ICON = { xlsx: 'file-spreadsheet', xls: 'file-spreadsheet', csv: 'file-spreadsheet', md: 'file-text', txt: 'file-text', docx: 'file-text', png: 'image', jpg: 'image', jpeg: 'image' };
  const ext = (name) => (name.match(/\.([a-z0-9]+)$/i)?.[1] || '').toLowerCase();

  const makeRow = (file) => {
    const li = document.createElement('li');
    li.className = 'ch-drop-file ch-m-rise';
    li.dataset.state = 'uploading';
    li.innerHTML = `${CH.icon(ICON[ext(file.name)] || 'file', 16)}<span class="ch-drop-name"></span><span class="ch-drop-meta"><span class="ch-drop-size">${CH.fmt.bytes(file.size)}</span><span class="ch-drop-note">正在上传</span></span><span class="ch-drop-end"><span class="ch-drop-pct">0%</span></span><span class="ch-drop-bar" aria-hidden="true"><span></span></span>`;
    li.querySelector('.ch-drop-name').textContent = file.name;
    li.setAttribute('aria-label', file.name);
    li._file = file;
    return li;
  };

  CH.dropProgress = (row, pct) => {
    pct = Math.max(0, Math.min(100, Math.round(pct)));
    row.style.setProperty('--p', String(pct));
    const p = row.querySelector('.ch-drop-pct');
    if (p) p.textContent = `${pct}%`;
  };
  CH.dropDone = (row) => {
    row.dataset.state = 'done';
    row.classList.add('is-done');
    row.querySelector('.ch-drop-bar')?.remove();
    row.querySelector('.ch-drop-note').textContent = '已上传';
    row.querySelector('.ch-drop-end').innerHTML = CH.icon('check', 14, 'ch-drop-ok');
    const list = row.closest('.ch-drop-list');
    if (list && !list.querySelector('[data-state="uploading"]')) {
      const n = list.querySelectorAll('[data-state="done"]').length;
      CH.announce(`${n} 个文件已上传`);
    }
  };
  CH.dropFail = (row, reason) => {
    row.dataset.state = 'failed';
    row.querySelector('.ch-drop-bar')?.remove();
    const note = row.querySelector('.ch-drop-note');
    note.textContent = reason;
    note.id ||= CH.uid('drop');
    const end = row.querySelector('.ch-drop-end');
    end.innerHTML = `${row._retryable === false ? '' : `<button type="button" class="ch-drop-act" data-drop-retry aria-describedby="${note.id}">重试</button>`}<button type="button" class="ch-drop-act ch-drop-act--icon" data-drop-remove aria-label="移除 ${row.getAttribute('aria-label')}">${CH.icon('x', 13)}</button>`;
    CH.announce(`${row.getAttribute('aria-label')} 没有上传：${reason}`);
  };

  CH.dropFiles = (drop, files) => {
    const list = drop.querySelector('.ch-drop-list');
    const accept = (drop.dataset.accept || '').split(',').map((s) => s.trim().replace(/^\./, '').toLowerCase()).filter(Boolean);
    const maxMb = Number(drop.dataset.maxMb || 0);
    const items = [];
    for (const file of files) {
      const row = makeRow(file);
      list.append(row);
      if (accept.length && !accept.includes(ext(file.name))) { row._retryable = false; CH.dropFail(row, `不支持 ${ext(file.name) || '这种'} 文件。换成 ${accept.join('、')} 再上传。`); continue; }
      if (maxMb && file.size > maxMb * 1048576) { row._retryable = false; CH.dropFail(row, `超过 ${maxMb} MB。压缩或拆分后重新上传。`); continue; }
      items.push({ file, row });
    }
    if (items.length) drop.dispatchEvent(new CustomEvent('ch-files', { bubbles: true, detail: { items } }));
  };

  CH.init('.ch-drop', (drop) => {
    const input = drop.querySelector('input[type="file"]');
    let depth = 0;
    drop.addEventListener('dragenter', (e) => { if (![...(e.dataTransfer?.types || [])].includes('Files')) return; e.preventDefault(); depth++; drop.classList.add('is-over'); });
    drop.addEventListener('dragover', (e) => { if (drop.classList.contains('is-over')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
    drop.addEventListener('dragleave', () => { depth = Math.max(0, depth - 1); if (!depth) drop.classList.remove('is-over'); });
    drop.addEventListener('drop', (e) => {
      if (!drop.classList.contains('is-over')) return;
      e.preventDefault();
      depth = 0;
      drop.classList.remove('is-over');
      CH.dropFiles(drop, [...e.dataTransfer.files]);
    });
    input?.addEventListener('change', () => { CH.dropFiles(drop, [...input.files]); input.value = ''; });
    drop.addEventListener('click', (e) => {
      const remove = e.target.closest('[data-drop-remove]');
      if (remove) {
        const row = remove.closest('.ch-drop-file');
        const next = row.nextElementSibling?.querySelector('button') || input;
        row.remove();
        next?.focus();
        return;
      }
      const retry = e.target.closest('[data-drop-retry]');
      if (retry) {
        const row = retry.closest('.ch-drop-file');
        row.dataset.state = 'uploading';
        row.querySelector('.ch-drop-note').textContent = '正在上传';
        row.querySelector('.ch-drop-end').innerHTML = '<span class="ch-drop-pct">0%</span>';
        row.insertAdjacentHTML('beforeend', '<span class="ch-drop-bar" aria-hidden="true"><span></span></span>');
        CH.dropProgress(row, 0);
        drop.dispatchEvent(new CustomEvent('ch-files', { bubbles: true, detail: { items: [{ file: row._file, row, retry: true }] } }));
      }
    });
  });
})();
