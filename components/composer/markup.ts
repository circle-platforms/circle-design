// 输入区. Words come from the caller; this file holds no wording.

/** The class of the composer: the box with its input, keys, attachments and the bar under it; data-mode and
 *  data-state say how it is used. The queue (COMPOSER_PARTS.queue) is a details element, or a div whose head
 *  (queueHead) is a button with aria-expanded. */
export function composerClass(): string {
  return 'ch-composer';
}

export const COMPOSER_PARTS = { att: 'ch-composer-att', attName: 'ch-composer-att-name', attX: 'ch-composer-att-x', atts: 'ch-composer-atts', bar: 'ch-composer-bar', chip: 'ch-composer-chip', input: 'ch-composer-input', keys: 'ch-composer-keys', mode: 'ch-composer-mode', modes: 'ch-composer-modes', pause: 'ch-composer-pause', pending: 'ch-composer-pending', play: 'ch-composer-play', queue: 'ch-composer-queue', queueFoot: 'ch-composer-queue-foot', queueHead: 'ch-composer-queue-head', queueList: 'ch-composer-queue-list', send: 'ch-composer-send', stop: 'ch-composer-stop' } as const;
