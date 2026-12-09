/* Demo: new content pushes the meter past the warning line and over the limit; the words change with the colour. */
CH.init('[data-g-meter-live]', (box) => {
  const meter = box.querySelector('.ch-meter');
  const track = box.querySelector('.ch-meter-track');
  const fill = box.querySelector('.ch-meter-fill');
  const used = box.querySelector('[data-g-meter-used]');
  const note = box.querySelector('[data-g-meter-note]');
  const btn = box.querySelector('[data-g-meter-add]');
  let gb = 6.8;
  const show = () => {
    const pct = Math.min(100, gb * 10);
    fill.style.setProperty('--v', `${pct}%`);
    used.textContent = `${gb.toFixed(1)} GB`;
    track.setAttribute('aria-valuenow', gb.toFixed(1));
    if (gb > 10) {
      meter.dataset.state = 'over';
      note.textContent = `已超出 ${(gb - 10).toFixed(1)} GB · 新增内容暂停，已有内容保留。请联系管理员调整容量后重试。`;
    } else if (gb >= 8) {
      meter.dataset.state = 'near';
      note.textContent = `即将超额：剩余 ${(10 - gb).toFixed(1)} GB`;
    } else {
      delete meter.dataset.state;
      note.textContent = `剩余 ${(10 - gb).toFixed(1)} GB`;
    }
    track.setAttribute('aria-valuetext', `已用 ${gb.toFixed(1)} GB，上限 10.0 GB`);
    btn.textContent = gb > 10 ? '调整容量' : '新增 0.6 GB';
  };
  btn.addEventListener('click', () => { gb = gb > 10 ? 6.8 : Math.round((gb + 0.6) * 10) / 10; show(); CH.announce(note.textContent); });
  box.addEventListener('ch:replay', () => { gb = 6.8; show(); });
});
