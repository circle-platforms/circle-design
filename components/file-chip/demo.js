/* Demo: an upload that runs to the end, one that fails, attachments that come back on replay. */
CH.init('[data-g-file-upload]', (list) => {
  const chip = list.querySelector('[data-g-file-progress]');
  const fail = list.querySelector('[data-g-file-fail]');
  let timer;
  const run = () => {
    clearInterval(timer);
    let p = 0;
    CH.setFileProgress(chip, 0);
    fail.classList.remove('is-failed');
    fail.querySelector('.ch-file-meta').textContent = '86 MB';
    timer = setInterval(() => {
      p = Math.min(100, p + 4 + Math.random() * 9);
      CH.setFileProgress(chip, p);
      if (p > 30 && !fail.classList.contains('is-failed')) CH.setFileFailed(fail, '文件超过 20 MB 的上限。压缩日志或只保留最近一天的部分后重试。');
      if (p >= 100) { clearInterval(timer); CH.announce('接口规范 v3.pdf 已上传'); }
    }, 320);
  };
  fail.querySelector('.ch-file-retry').addEventListener('click', run);
  list.closest('.g-stage-inner')?.addEventListener('ch:replay', run);
  const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { io.disconnect(); run(); } });
  io.observe(list);
});
CH.init('[data-g-file-attach]', (box) => {
  const list = box.querySelector('[data-g-file-list]');
  const original = list.innerHTML;
  box.closest('.g-stage-inner')?.addEventListener('ch:replay', () => { list.innerHTML = original; CH.scan(list); });
});
