/* Demo: uploads push the meter past the warning line and over the limit; the words change with the colour. */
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
      note.textContent = `已超出 ${(gb - 10).toFixed(1)} GB，新附件无法上传。删除不用的附件，或在设置里调高上限。`;
    } else if (gb >= 8) {
      meter.dataset.state = 'near';
      note.textContent = `即将超额：还剩 ${(10 - gb).toFixed(1)} GB`;
    } else {
      delete meter.dataset.state;
      note.textContent = `还可用 ${(10 - gb).toFixed(1)} GB`;
    }
    track.setAttribute('aria-valuetext', `已用 ${gb.toFixed(1)} GB，共 10 GB`);
    btn.textContent = gb > 10 ? '清理附件' : '上传 0.6 GB';
  };
  btn.addEventListener('click', () => { gb = gb > 10 ? 6.8 : Math.round((gb + 0.6) * 10) / 10; show(); CH.announce(note.textContent); });
  box.addEventListener('ch:replay', () => { gb = 6.8; show(); });
});
