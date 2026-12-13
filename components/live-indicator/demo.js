/* Demo: an update every three seconds moves the clock on a minute; the buttons drop and fail the connection. */
CH.init('[data-g-live-demo]', (box) => {
  const live = box.querySelector('[data-g-live-target]');
  let minutes = 10 * 60 + 24;
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clock = () => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  const tick = setInterval(() => {
    if (!live.isConnected) return clearInterval(tick);
    if (live.dataset.state !== 'live') return;
    minutes += 1;
    CH.live(live, { time: clock() });
  }, 3000);
  const reconnect = (fails) => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    CH.live(live, { state: 'reconnecting' });
    later(() => {
      if (fails) { CH.live(live, { state: 'offline' }); return; }
      CH.live(live, { state: 'live' });
      minutes += 2;
      CH.live(live, { time: clock() });
    }, fails ? 1800 : 2400);
  };
  box.querySelector('[data-g-live-drop]').addEventListener('click', () => reconnect(false));
  box.querySelector('[data-g-live-fail]').addEventListener('click', () => reconnect(true));
  live.addEventListener('ch-change', (e) => { if (e.detail.state === 'reconnecting') reconnect(false); });
  box.closest('.g-stage-inner')?.addEventListener('ch:replay', () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    minutes = 10 * 60 + 24;
    CH.live(live, { state: 'live', time: clock() });
  });
});

/* The console's form (liveIndicator()) is written hidden; the console's script shows it while the connection is down, as
   reconnecting, with the time of the last update to the minute. Here the demo does what that script does. */
CH.init('[data-g-live-console] .ch-live', (live) => {
  live.hidden = false;
  live.dataset.state = 'reconnecting';
  const stamp = live.querySelector('.ch-live-time');
  stamp.dateTime = '2026-12-08T10:24';
  stamp.textContent = '10:24';
});
