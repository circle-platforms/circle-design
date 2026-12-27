// 后台任务. Words come from the caller; this file holds no wording.

/** The class of the background jobs' list in the overview: rows of the overview card with their state dots. */
export function jobsClass(): string {
  return 'ch-jobs';
}

/** The class of the drawer's background jobs mode: its list of groups, the running, then the finished. */
export function jobsListClass(): string {
  return 'ch-jobs-list';
}

/** The parts of the drawer's background jobs. A group and its heading, whose toggle folds the finished; a job's card,
 *  open while its toggle is expanded; the card's head with the toggle (a chevron that turns, the state dot, the name,
 *  the time) and its buttons; what the open card shows: the command and the output, each a plain code block, or a line
 *  saying there was no output. A workflow's run shows its progress and its phases instead: the subagents' list
 *  (agentsClass()), a group for each phase, its label a groupToggle on one line: a span with the phase's name, cut short
 *  where there is no room, then a span with its counts, whole. */
export const JOBS_PARTS = { list: 'ch-jobs-list', group: 'ch-jobs-group', groupHead: 'ch-jobs-group-head', groupToggle: 'ch-jobs-group-toggle', chev: 'ch-jobs-chev', card: 'ch-jobs-card', head: 'ch-jobs-head', toggle: 'ch-jobs-toggle', name: 'ch-jobs-name', time: 'ch-jobs-time', actions: 'ch-jobs-actions', detail: 'ch-jobs-detail', command: 'ch-jobs-command', output: 'ch-jobs-output', empty: 'ch-jobs-empty' } as const;
