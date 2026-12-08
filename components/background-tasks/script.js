/* CH.jobTick(row, seconds): a running job's elapsed time, written the way the overview writes it. */
CH.jobTick = (row, s) => {
  if (!row) return;
  const w = row.querySelector('[data-ov-word]');
  if (w) w.textContent = CH.fmt.dur(s * 1000);
};
