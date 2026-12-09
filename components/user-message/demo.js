/* Demo: each press sends the next message into the thread. */
CH.init('[data-g-user-message-thread]', (box) => {
  const list = box.querySelector('[data-g-user-message-list]');
  const words = ['顺便把错误信息也翻成中文。', '改完跑一遍 npm test -- auth。', '日志里不要打印令牌原文。'];
  let i = 0;
  const initial = list.innerHTML;
  box.querySelector('[data-g-user-message-send]').addEventListener('click', () => {
    const msg = document.createElement('article');
    msg.className = 'ch-msg is-new';
    msg.setAttribute('aria-label', `我的消息 · ${new Date().toTimeString().slice(0, 5)}`);
    msg.innerHTML = `<div class="ch-msg-bubble"><p class="ch-msg-text"></p></div><div class="ch-msg-foot"><span class="ch-time">${new Date().toTimeString().slice(0, 5)}</span></div>`;
    msg.querySelector('.ch-msg-text').textContent = words[i++ % words.length];
    list.append(msg);
    while (list.children.length > 3) list.firstElementChild.remove();
    CH.announce('已发送');
  });
  box.addEventListener('ch:replay', () => { list.innerHTML = initial; i = 0; });
});
