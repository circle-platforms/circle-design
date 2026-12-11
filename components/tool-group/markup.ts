// 工具调用组. Words come from the caller; this file holds no wording.

/** The class of the tool calls between two messages folded into one line: a details element whose summary is the line,
 *  or a div whose head (TOOLGROUP_PARTS.head) is a button with aria-expanded when the product renders the calls only
 *  while open. Its state goes in data-state: running, waiting, failed or done. */
export function toolGroupClass(): string {
  return 'ch-toolgroup';
}

export const TOOLGROUP_PARTS = { chev: 'ch-toolgroup-chev', clock: 'ch-toolgroup-clock', count: 'ch-toolgroup-count', diff: 'ch-toolgroup-diff', doing: 'ch-toolgroup-doing', end: 'ch-toolgroup-end', fail: 'ch-toolgroup-fail', head: 'ch-toolgroup-head', icon: 'ch-toolgroup-icon', item: 'ch-toolgroup-item', list: 'ch-toolgroup-list', note: 'ch-toolgroup-note', run: 'ch-toolgroup-run', sep: 'ch-toolgroup-sep', spin: 'ch-toolgroup-spin', sum: 'ch-toolgroup-sum', time: 'ch-toolgroup-time', wait: 'ch-toolgroup-wait', shots: 'ch-toolgroup-shots', shot: 'ch-toolgroup-shot' } as const;
