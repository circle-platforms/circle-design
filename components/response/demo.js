/* Demo: switching to another branch of the conversation replaces the reply as a whole. */
CH.init('[data-g-response-live]', (reply) => {
  const body = reply.querySelector('.ch-reply-body');
  const first = body.innerHTML;
  const second = `<p><strong>换个说法：</strong>500 来自 <code>refreshSession()</code> 抛出的普通异常。刷新令牌过期本该是意料之中的情况，应该直接返回 401。</p>
<ul><li>过期与吊销都返回 401，错误码 <code>AUTH_REFRESH_EXPIRED</code>；</li><li>响应体带“请重新登录”，和登录接口一致；</li><li>格式错误保持 400，不受影响。</li></ul>
<p>只改 <a href="#">src/auth/refresh.ts</a>，另补三条测试。</p>`;
  let alt = false;
  const btn = reply.closest('.g-response-swap')?.querySelector('[data-g-response-swap]');
  btn?.addEventListener('click', () => { alt = !alt; CH.replySwap(reply, alt ? second : first); CH.announce('已换到另一条分支'); });
  reply.addEventListener('ch:replay', () => { if (alt) { alt = false; body.innerHTML = first; } });
});
