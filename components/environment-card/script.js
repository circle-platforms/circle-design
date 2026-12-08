/* The 24-hour strip is written as one letter per hour (i idle, b busy, d down, - no record), oldest first. */
CH.init('[data-ch-env-hours]', (strip) => {
  const NAME = { i: 'idle', b: 'busy', d: 'down' };
  const WORD = { i: '空闲', b: '使用中', d: '离线', '-': '没有记录' };
  const hours = strip.dataset.chEnvHours.split('');
  strip.replaceChildren(...hours.map((h, i) => {
    const cell = document.createElement('span');
    cell.className = 'ch-env-hour';
    if (NAME[h]) cell.dataset.h = NAME[h];
    cell.title = `${i === hours.length - 1 ? '这一小时' : `${hours.length - 1 - i} 小时前`} · ${WORD[h] || WORD['-']}`;
    cell.style.setProperty('--i', String(i));
    return cell;
  }));
  if (!CH.motionOK()) return;
  strip.classList.add('is-armed');
  CH.inView(strip, () => strip.classList.add('is-seen'));
});
