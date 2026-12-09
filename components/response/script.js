/* Replies: CH.replySwap(reply, html) replaces the body as a whole — the old answer blurs out, the new one comes
   in, and the block glides to its new height (a branch chosen in the session tree, for example). */
CH.replySwap = (reply, html) => {
  const body = reply.querySelector('.ch-reply-body');
  if (!body) return Promise.resolve();
  if (CH.swap) return CH.swap(body, html);
  body.innerHTML = html;
  return Promise.resolve();
};
/* "复制消息" copies the reply's words. */
CH.init('.ch-reply', (reply) => {
  reply.addEventListener('click', async (e) => {
    const btn = e.target.closest('.ch-reply-foot .ch-copy');
    const body = reply.querySelector('.ch-reply-body');
    if (!btn || !body) return;
    try {
      await navigator.clipboard.writeText(body.innerText);
      btn.dataset.state = 'copied';
      setTimeout(() => { delete btn.dataset.state; }, 1500);
      CH.announce('已复制');
    } catch { CH.announce('剪贴板不可用，可以选中文字后手动复制'); }
  });
});
