/* Replies: "重新回答" asks for another answer (ch-retry); the page swaps the body in with CH.replySwap, which
   blurs the old answer out and the new one in while the block glides to its new height. */
CH.init('.ch-reply', (reply) => {
  reply.addEventListener('click', (e) => {
    if (e.target.closest('[data-ch-reply="retry"]')) reply.dispatchEvent(new CustomEvent('ch-retry', { bubbles: true }));
  });
});
CH.replySwap = (reply, html) => {
  const body = reply.querySelector('.ch-reply-body');
  if (!body) return Promise.resolve();
  if (CH.swap) return CH.swap(body, html);
  body.innerHTML = html;
  return Promise.resolve();
};
