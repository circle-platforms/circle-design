/* icons: circle-check loader-circle */
/* Demo: the buttons call CH.toast the way product code does. */
CH.init('[data-g-toast]', (btn) => {
  btn.addEventListener('click', () => {
    switch (btn.dataset.gToast) {
      case 'pass':
        CH.toast({ tone: 'pass', text: '已分享给 李四、王五' });
        break;
      case 'undo':
        CH.toast({
          text: '已删除 接口规范 › 认证',
          action: { label: '撤销', onClick: (t) => { t.update({ tone: 'pass', text: '已恢复 接口规范 › 认证', action: null }); return false; } },
        });
        break;
      case 'progress': {
        const t = CH.toast({ tone: 'info', text: '正在导出 42 条记录' });
        setTimeout(() => t.update({ tone: 'pass', text: '已导出 42 条记录', hint: '保存在 下载 › 运行记录-12-08.xlsx', action: { label: '打开', onClick: () => {} } }), 2200);
        break;
      }
      case 'fail':
        CH.toast({ tone: 'fail', text: '分享到公共空间没有完成', hint: '服务器拒绝了：2 条来源在公共空间里读不到。把这两条来源分享到公共空间后再试。' });
        break;
      case 'many':
        CH.toast({ tone: 'pass', text: '已验证 接口规范 › 认证' });
        setTimeout(() => CH.toast({ tone: 'pass', text: '已验证 错误码对照表.xlsx' }), 320);
        setTimeout(() => CH.toast({ text: '已复制链接' }), 640);
        break;
    }
  });
});

/* Demo: a toast in progress turns into its result in place. */
CH.init('[data-g-toast-morph]', (box) => {
  const toast = box.querySelector('.ch-toast');
  let timer;
  const swap = (node) => { node.classList.remove('ch-m-swap'); void node.offsetWidth; node.classList.add('ch-m-swap'); };
  const set = (tone, icon, text, spinning) => {
    toast.dataset.tone = tone;
    const old = toast.querySelector('.ch-toast-icon');
    const tpl = document.createElement('template');
    tpl.innerHTML = CH.icon(icon, 16, `ch-toast-icon${spinning ? ' ch-spinning' : ''}`);
    const next = tpl.content.firstElementChild;
    old.replaceWith(next);
    toast.querySelector('.ch-toast-text').textContent = text;
    swap(next);
    swap(toast.querySelector('.ch-toast-body'));
  };
  const run = () => {
    clearTimeout(timer);
    set('info', 'loader-circle', '正在导出 42 条记录', true);
    timer = setTimeout(() => set('pass', 'circle-check', '已导出 42 条记录', false), 1800);
  };
  box.closest('.g-stage-inner')?.addEventListener('ch:replay', run);
  CH.inView(box, run);
});
