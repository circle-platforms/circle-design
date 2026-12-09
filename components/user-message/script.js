/* User messages: "复制消息" copies the words as they were sent. */
CH.init('.ch-msg', (msg) => {
  msg.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-ch-msg="copy"]');
    const text = msg.querySelector('.ch-msg-text');
    if (!btn || !text) return;
    try {
      await navigator.clipboard.writeText(text.innerText);
      btn.dataset.state = 'copied';
      setTimeout(() => { delete btn.dataset.state; }, 1500);
      CH.announce('已复制');
    } catch { CH.announce('剪贴板不可用，可以选中文字后手动复制'); }
  });
});
