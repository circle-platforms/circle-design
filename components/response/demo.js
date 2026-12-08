/* Demo: "重新回答" alternates between two answers. */
CH.init('[data-g-response-live]', (reply) => {
  const body = reply.querySelector('.ch-reply-body');
  const first = body.innerHTML;
  const second = `<p><strong>换个说法：</strong>500 来自 <code>refreshSession()</code> 抛出的普通异常。刷新令牌过期本该是意料之中的情况，应该直接返回 401。</p>
<ul><li>过期与吊销都返回 401，错误码 <code>AUTH_REFRESH_EXPIRED</code>；</li><li>响应体带“请重新登录”，和登录接口一致；</li><li>格式错误保持 400，不受影响。</li></ul>
<p>只改 <code>src/auth/refresh.ts</code>，另补三条测试。</p>`;
  let alt = false;
  reply.addEventListener('ch-retry', () => { alt = !alt; CH.replySwap(reply, alt ? second : first); CH.announce('已重新回答'); });
  reply.addEventListener('ch:replay', () => { if (alt) { alt = false; body.innerHTML = first; } });
});
