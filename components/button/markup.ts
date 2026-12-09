// 按钮. Text comes from the caller; this file holds no wording.
import { h, cx, type Child, type El } from '../../lib/markup.ts';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'xs';

export function btnClass({ variant = 'secondary', size, block }: { variant?: ButtonVariant; size?: ButtonSize; block?: boolean } = {}): string {
  return cx('ch-btn', `ch-btn--${variant}`, size && `ch-btn--${size}`, block && 'ch-btn--block');
}

/** A link that looks like a button: it goes somewhere. `className` replaces the button classes when a caller needs another look. */
export function linkButton(p: {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  title?: string;
  download?: boolean;
  children?: Child;
}): El {
  return h('a', { class: p.className ?? btnClass(p), href: p.href, title: p.title, download: p.download }, p.children);
}

/** A button: it does something on this page or submits its form. */
export function button(p: {
  type?: 'submit' | 'button' | 'reset';
  variant?: ButtonVariant;
  size?: ButtonSize;
  name?: string;
  value?: string;
  title?: string;
  formaction?: string;
  formnovalidate?: boolean;
  disabled?: boolean;
  children?: Child;
}): El {
  return h('button', {
    type: p.type ?? 'button',
    class: btnClass(p),
    name: p.name,
    value: p.value,
    title: p.title,
    formaction: p.formaction,
    formnovalidate: p.formnovalidate,
    disabled: p.disabled,
  }, p.children);
}
