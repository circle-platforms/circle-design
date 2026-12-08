/* Demo: pretend uploads. Files dropped or chosen here never leave the browser. The second file loses its
   connection on the first try; 重试 succeeds. "放入示例文件" adds three files, one of them too large. */
CH.init('[data-g-drop-live]', (drop) => {
  let n = 0;
  drop.addEventListener('ch-files', (e) => {
    for (const { row, retry } of e.detail.items) {
      const failing = !retry && ++n === 2;
      let p = 0;
      const tick = () => {
        p += 8 + Math.random() * 18;
        if (failing && p > 55) { CH.dropFail(row, '网络中断。重试即可，已传的部分不会重复计算。'); return; }
        if (p >= 100) { CH.dropProgress(row, 100); setTimeout(() => CH.dropDone(row), 160); return; }
        CH.dropProgress(row, p);
        setTimeout(tick, 220 + Math.random() * 200);
      };
      setTimeout(tick, 200);
    }
  });
  const sample = drop.parentElement.querySelector('[data-g-drop-sample]');
  sample?.addEventListener('click', () => {
    CH.dropFiles(drop, [
      { name: '错误码对照表.xlsx', size: 248_000 },
      { name: '接口规范-认证.md', size: 18_400 },
      { name: '抓包记录-会话过期.pdf', size: 32_500_000 },
    ]);
  });
});
