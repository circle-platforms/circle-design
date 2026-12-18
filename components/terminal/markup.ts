// 终端输出. Words come from the caller; this file holds no wording.

/** The parts of the workbench's terminal mode under its tabs: a service's line (its command and where it is ready), the
 *  line saying how a terminal ended, what went wrong with its retry, a shell of one's own that has exited (how to
 *  start it again), and the screen a terminal emulator (xterm) draws in, a shell's or a device console's: its tab's panel
 *  (hidden when another tab is chosen), the emulator opened straight in it, which keeps the emulator's keyboard on the
 *  screen, its ground the page's and its rows inset from the screen's edges. The tabs are the drawer's (DRAWER_PARTS), the frame
 *  round the screen the drawer's frame. */
export const TERM_PARTS = { details: 'ch-term-details', exit: 'ch-term-exit', error: 'ch-term-error', dead: 'ch-term-dead', screen: 'ch-term-screen' } as const;
