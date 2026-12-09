/* icons: file-spreadsheet file-text file-braces file-code file-image file-archive folder file */
/* CH.fileType(name): the glyph and type word for a file name or extension. Renders [data-filetype] elements. */
(() => {
  const KIND = {
    sheet: ['file-spreadsheet', '表格'], doc: ['file-text', '文档'], data: ['file-braces', '数据'], code: ['file-code', '代码'],
    image: ['file-image', '图片'], archive: ['file-archive', '压缩包'], folder: ['folder', '文件夹'], other: ['file', '文件'],
  };
  const EXT = {
    xlsx: 'sheet', xls: 'sheet', csv: 'sheet', numbers: 'sheet',
    pdf: 'doc', docx: 'doc', doc: 'doc', md: 'doc', mdx: 'doc', rst: 'doc', txt: 'doc', pptx: 'doc', rtf: 'doc',
    json: 'data', jsonc: 'data', yaml: 'data', yml: 'data', xml: 'data', toml: 'data', lock: 'data', ini: 'data', env: 'data',
    ts: 'code', tsx: 'code', js: 'code', mjs: 'code', py: 'code', go: 'code', java: 'code', rs: 'code', sh: 'code', sql: 'code', c: 'code', cpp: 'code',
    png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', svg: 'image', webp: 'image',
    zip: 'archive', gz: 'archive', tar: 'archive', '7z': 'archive', rar: 'archive',
  };
  CH.fileKind = (nameOrExt) => {
    const s = String(nameOrExt || '').trim().toLowerCase();
    if (s === 'folder' || s.endsWith('/')) return { kind: 'folder', ext: '', icon: KIND.folder[0], word: KIND.folder[1] };
    const ext = s.includes('.') ? s.split('.').pop() : s;
    const kind = EXT[ext] || 'other';
    return { kind, ext: EXT[ext] ? ext : '', icon: KIND[kind][0], word: KIND[kind][1] };
  };
  CH.fileType = (nameOrExt, { label = false, size = 16 } = {}) => {
    const k = CH.fileKind(nameOrExt);
    const text = k.kind === 'folder' ? '' : (k.ext || 'file').slice(0, 4).toUpperCase();
    return CH.icon(k.icon, size) + (label && text ? `<span class="ch-filetype-label">${text}</span>` : '');
  };
  CH.init('[data-filetype]', (el) => {
    const k = CH.fileKind(el.dataset.filetype);
    const tile = el.classList.contains('ch-filetype--tile');
    el.classList.toggle('is-folder', k.kind === 'folder');
    el.innerHTML = CH.fileType(el.dataset.filetype, { label: tile || el.hasAttribute('data-label') });
    if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-hidden')) {
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', k.kind === 'folder' ? '文件夹' : `${(k.ext || '').toUpperCase() || ''} ${k.word === '文件' ? '文件' : `${k.word}文件`}`.trim());
    }
  });
})();
