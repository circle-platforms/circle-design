// 终端输出. Words come from the caller; this file holds no wording.

/** The parts of the workbench's terminal mode under its tabs: a service's line (its command and where it is ready), the
 *  line saying how a terminal ended, what went wrong with its retry, and a shell of one's own that has exited (how to
 *  start it again). The tabs are the drawer's (DRAWER_PARTS), the frame round the screen the drawer's frame. */
export const TERM_PARTS = { details: 'ch-term-details', exit: 'ch-term-exit', error: 'ch-term-error', dead: 'ch-term-dead' } as const;
