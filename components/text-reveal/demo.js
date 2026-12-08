/* Demo: a new summary reveals itself and sparkles. */
CH.init('[data-g-reveal]', (card) => {
  const p = card.querySelector('[data-reveal]');
  const versions = ['刷新令牌过期时服务端返回 500，应改为 401 并提示重新登录。只涉及 refresh.ts 的一处判断，补了一条测试。', '登录接口在刷新令牌过期后报 500；改成返回 401 并说明需要重新登录，改动只在 refresh.ts，测试已补。'];
  let i = 0;
  card.querySelector('[data-g-reveal-again]').addEventListener('click', () => { i = (i + 1) % versions.length; CH.reveal(p, versions[i]); setTimeout(() => CH.twinkle?.(p, { count: 4 }), 500); });
});
