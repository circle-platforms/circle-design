// 智能体树. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of the subagents' list; detail when one subagent's transcript is open beside or under it. The background
 *  jobs' mode takes it with detail while a subagent of a workflow's run is open beside their list. */
export function agentsClass({ detail }: { detail?: boolean } = {}): string {
  return cx('ch-agents', detail && 'ch-agents--detail');
}

export const AGENTS_PARTS = { acts: 'ch-agents-acts', asking: 'ch-agents-asking', detail: 'ch-agents-detail', dot: 'ch-agents-dot', empty: 'ch-agents-empty', group: 'ch-agents-group', head: 'ch-agents-head', label: 'ch-agents-label', list: 'ch-agents-list', name: 'ch-agents-name', row: 'ch-agents-row', text: 'ch-agents-text', time: 'ch-agents-time', title: 'ch-agents-title', transcript: 'ch-agents-transcript' } as const;
