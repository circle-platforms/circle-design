/* CH.jobFmt(seconds): elapsed time the way the workbench writes a job's (src/jobs.ts elapsed): 48s, 12m 4s, 1h 2m.
   CH.jobTick(row, seconds): put a running job's elapsed time on its row. */
CH.jobFmt = (s) => {
  s = Math.max(0, Math.floor(s));
  return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${Math.floor(s / 3600)}h ${Math.floor(s / 60) % 60}m`;
};
CH.jobTick = (row, s) => {
  if (!row) return;
  const w = row.querySelector('[data-ov-word]');
  if (w) w.textContent = CH.jobFmt(s);
};
