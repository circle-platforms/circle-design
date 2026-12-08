/* Demo: regenerate the summary, sparkle when it lands. */
CH.init('[data-g-tw]', (card) => {
  const text = card.querySelector('[data-g-tw-text]');
  const versions = [
    '会话过期后刷新令牌也已过期，服务端返回了 500。应改为 401 并提示重新登录；涉及 refresh.ts 里一处过期判断，测试已补上。',
    '刷新令牌过期时登录接口报 500。改成返回 401 并在响应里说明需要重新登录，只动 refresh.ts 的过期分支，补了一条测试。',
  ];
  let i = 0;
  const regen = () => { i = (i + 1) % versions.length; (CH.swap ? CH.swap(text, versions[i]) : Promise.resolve(text.textContent = versions[i])).then(() => CH.twinkle(text)); };
  card.querySelector('[data-g-tw-again]').addEventListener('click', regen);
  card.closest('.g-stage-inner')?.addEventListener('ch:replay', () => CH.twinkle(text));
});
document.addEventListener('ch:replay', (e) => { for (const el of e.target.querySelectorAll?.('.ch-badge[data-twinkle]') || []) CH.twinkle(el, { count: 4 }); });
