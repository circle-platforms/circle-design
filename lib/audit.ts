// Checks that a page is drawn with the library (#12). It runs in the page, so a product's end-to-end checks can judge
// every screen they take a picture of: pass `auditPage` itself to Playwright's page.evaluate with the options. The
// function uses nothing from outside its own body, because evaluate sends its source text alone.
//
// Rules that fail a check (violations):
//   overflow        the page scrolls sideways, or an element reaches past the window with nothing to clip it
//   text-overflow   an element's text runs past the element's own box
//   cut-off         text partly hidden by a box that clips it, without an ellipsis or a way to scroll to it
//   overlap         two controls of the same layer cover each other where a pointer would land
//   anchor          a menu, list or tip outside the window, away from what opened it, or open after it went away
//   ownership       an element whose classes are none of the library's: styled outside the library
//   native-control  a form control with none of the library's classes on it or its parent
// Reported, not failing, until the products are clean of them:
//   token           a colour, corner radius or font that is not one of the tokens

/** dist/conformance.json */
export interface Conformance {
  version: number;
  products: Record<string, { classes: string[] }>;
  classes: string[];
  shared: string[];
  thirdParty: string[];
  thirdPartyPrefixes: string[];
  tokens: { colors: { dark: string[]; light: string[] }; radii: string[]; fonts: string[] };
}

export interface AuditOptions {
  conformance: Conformance;
  /** Whose components the page may use, such as `workbench`; every component's when left out. */
  product?: string;
  /** The element to check, by selector; the body when left out. */
  root?: string;
  /** Areas not checked, by selector: a check's own scaffolding, content the page shows but does not draw. */
  ignore?: string[];
  /** Class names a page may use besides the library's. A name ending in `*` is a prefix. */
  allow?: string[];
  /** Pixels of difference that are rounding, not a fault. */
  tolerance?: number;
  /** How far a menu or tip may be from what opened it, in pixels. */
  anchorGap?: number;
}

export type AuditRule = 'overflow' | 'text-overflow' | 'cut-off' | 'overlap' | 'anchor' | 'ownership' | 'native-control' | 'token';

export interface AuditFinding {
  rule: AuditRule;
  /** What makes this finding the same one in another run: a class name, a selector, a value. */
  key: string;
  /** A short path to the element, from its classes. */
  selector: string;
  /** The start of the element's text. */
  text: string;
  rect: [number, number, number, number];
  detail: string;
  /** How many elements showed it. */
  count: number;
}

export interface AuditResult {
  violations: AuditFinding[];
  reports: AuditFinding[];
  checked: number;
}

/**
 * Ends every animation and transition that ends by itself, as a picture or a check of the settled page needs: a
 * number still rolling or a panel still opening is not the page. Ones that repeat for ever (a spinner) keep running.
 * Like auditPage, it uses nothing from outside its body. Answers how many it ended.
 */
export function finishAnimations(): number {
  let ended = 0;
  for (const animation of document.getAnimations()) {
    const end = animation.effect?.getComputedTiming().endTime;
    if (typeof end === 'number' && Number.isFinite(end) && animation.playState !== 'finished') {
      animation.finish();
      ended++;
    }
  }
  return ended;
}

export function auditPage(options: AuditOptions): AuditResult {
  const tolerance = options.tolerance ?? 1;
  const anchorGap = options.anchorGap ?? 32;
  const data = options.conformance;
  const blocks = new Set(options.product ? (data.products[options.product]?.classes ?? []) : data.classes);
  const shared = new Set(data.shared);
  const thirdParty = new Set(data.thirdParty);
  const allowExact = new Set((options.allow ?? []).filter((name) => !name.endsWith('*')));
  const allowPrefix = (options.allow ?? []).filter((name) => name.endsWith('*')).map((name) => name.slice(0, -1));
  const root = (options.root ? document.querySelector(options.root) : document.body) as HTMLElement | null;
  if (!root) throw Error(`no element matches ${options.root}`);
  const ignored = (options.ignore ?? []).join(', ');

  const findings = new Map<string, AuditFinding>();
  const describe = (element: Element): string => {
    const parts: string[] = [];
    for (let node: Element | null = element; node && node !== document.body && parts.length < 3; node = node.parentElement) {
      let part = node.tagName.toLowerCase();
      if (node.id && /^[a-zA-Z][a-zA-Z-]*$/.test(node.id)) {
        parts.unshift(`${part}#${node.id}`);
        break;
      }
      const classes = [...node.classList].filter((name) => !/^(is|has)-/.test(name)).slice(0, 2);
      if (classes.length) part += '.' + classes.join('.');
      parts.unshift(part);
    }
    return parts.join(' > ');
  };
  const add = (rule: AuditRule, element: Element, detail: string, key = describe(element)) => {
    const id = `${rule}\u0000${key}`;
    const known = findings.get(id);
    if (known) {
      known.count++;
      return;
    }
    const box = element.getBoundingClientRect();
    const text = ((element as HTMLElement).innerText ?? element.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
    findings.set(id, { rule, key, selector: describe(element), text, rect: [Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height)], detail, count: 1 });
  };

  const isLibraryClass = (name: string): boolean => {
    if (shared.has(name) || thirdParty.has(name)) return true;
    if (blocks.has(name)) return true;
    for (let cut = name.lastIndexOf('-'); cut > 0; cut = name.lastIndexOf('-', cut - 1)) {
      const block = name.slice(0, name[cut - 1] === '-' ? cut - 1 : cut);
      if (blocks.has(block)) return true;
    }
    return false;
  };
  const isAllowed = (name: string) => allowExact.has(name) || allowPrefix.some((prefix) => name.startsWith(prefix));
  const isThirdParty = (element: Element) => {
    for (let node: Element | null = element; node; node = node.parentElement)
      for (const name of node.classList) if (data.thirdPartyPrefixes.some((prefix) => name.startsWith(prefix))) return true;
    return false;
  };
  const visible = (element: Element) => {
    const box = element.getBoundingClientRect();
    if (box.width <= 1 || box.height <= 1) return false;
    if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    // Text only a screen reader reads, hidden by a clip on purpose
    const style = getComputedStyle(element);
    return !(style.clip === 'rect(0px, 0px, 0px, 0px)' || /inset\(50%/.test(style.clipPath));
  };
  const clips = (value: string) => value !== 'visible';
  const scrolls = (value: string) => value === 'auto' || value === 'scroll';

  // The elements to check: visible, in the root, not in an ignored area, not drawn by a third-party widget.
  const elements: Element[] = [];
  for (const element of root.querySelectorAll('*')) {
    if (ignored && element.closest(ignored)) continue;
    if (element.closest('svg') && element.tagName.toLowerCase() !== 'svg') continue;
    if (!visible(element)) continue;
    if (isThirdParty(element)) continue;
    elements.push(element);
  }
  const shownSet = new Set(elements);
  const width = innerWidth;
  const height = innerHeight;

  // overflow
  if (document.documentElement.scrollWidth > width + tolerance)
    add('overflow', document.documentElement, `the page is ${document.documentElement.scrollWidth - width}px wider than the window`, 'page');
  const past = new Set<Element>();
  for (const element of elements) {
    const box = element.getBoundingClientRect();
    if (box.right <= width + tolerance && box.left >= -tolerance) continue;
    if (element.parentElement && [...past].some((other) => other.contains(element))) continue;
    let clipped = false;
    for (let node = element.parentElement; node && node !== document.documentElement; node = node.parentElement)
      if (clips(getComputedStyle(node).overflowX)) {
        clipped = true;
        break;
      }
    if (clipped || getComputedStyle(element).position === 'fixed') continue;
    past.add(element);
    add('overflow', element, `reaches ${Math.round(Math.max(box.right - width, -box.left))}px past the window`);
  }

  // text-overflow and cut-off: where each text node's lines are, against its box and what clips it
  const blockOf = (element: Element): Element => {
    for (let node: Element | null = element; node; node = node.parentElement) if (!/^(inline|contents)$/.test(getComputedStyle(node).display)) return node;
    return element;
  };
  const textWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = textWalker.nextNode(); node; node = textWalker.nextNode()) {
    if (!node.textContent?.trim()) continue;
    const parent = node.parentElement;
    if (!parent || !shownSet.has(parent)) continue;
    range.selectNodeContents(node);
    const lines = [...range.getClientRects()].filter((line) => line.width > 0 && line.height > 0);
    if (!lines.length) continue;
    const text = {
      left: Math.min(...lines.map((line) => line.left)),
      right: Math.max(...lines.map((line) => line.right)),
      top: Math.min(...lines.map((line) => line.top)),
      bottom: Math.max(...lines.map((line) => line.bottom)),
    };
    // The first box that hides part of the text, if any
    let clipper: Element | null = null;
    // Glyph boxes reach past a tight line by up to about a third of the font: that hides nothing.
    const glyph = Math.max(tolerance, parseFloat(getComputedStyle(parent).fontSize) * 0.34);
    for (let box: Element | null = parent; box && box !== document.documentElement; box = box.parentElement) {
      const style = getComputedStyle(box);
      const rect = box.getBoundingClientRect();
      const outX = text.right > rect.right + tolerance || text.left < rect.left - tolerance;
      const outY = text.bottom > rect.bottom + glyph || text.top < rect.top - glyph;
      if ((outX && clips(style.overflowX)) || (outY && clips(style.overflowY))) {
        clipper = box;
        // Text the box shows a real part of: a glyph box reaching a pixel or two into it is text it hides whole
        const inside = Math.min(text.right, rect.right) - Math.max(text.left, rect.left) > tolerance && Math.min(text.bottom, rect.bottom) - Math.max(text.top, rect.top) > glyph;
        const reachable = (outX && scrolls(style.overflowX)) || (outY && scrolls(style.overflowY));
        const marked = (outX && style.textOverflow === 'ellipsis') || (outY && style.webkitLineClamp !== 'none' && style.webkitLineClamp !== '');
        if (inside && !reachable && !marked && rect.width > 1 && rect.height > 1)
          add('cut-off', box, `text "${node.textContent.trim().slice(0, 30)}" is cut off by ${Math.round(Math.max(text.right - rect.right, rect.left - text.left, text.bottom - rect.bottom, rect.top - text.top))}px`);
        break;
      }
    }
    if (clipper) continue;
    const own = blockOf(parent);
    const rect = own.getBoundingClientRect();
    const across = Math.max(text.right - rect.right, rect.left - text.left);
    const below = text.bottom - rect.bottom;
    if (across > tolerance) add('text-overflow', own, `text runs ${Math.round(across)}px past the side of its box`);
    else if (below > glyph) add('text-overflow', own, `text runs ${Math.round(below)}px below its box`);
  }

  // overlap: controls of the same layer, where the one on top is one of the two
  const controlSelector = 'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [role="link"], [role="menuitem"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"], [role="option"]';
  // A layer: floating content, a dialog, or anything fixed or sticky, which content scrolls under on purpose
  const layerOf = (element: Element): Element => {
    for (let node: Element | null = element; node && node !== document.body; node = node.parentElement) {
      if (node.matches('[data-radix-popper-content-wrapper], [role="dialog"], [role="alertdialog"], dialog, [popover]')) return node;
      if (/^(fixed|sticky)$/.test(getComputedStyle(node).position)) return node;
    }
    return document.body;
  };
  const controls = elements.filter((element) => element.matches(controlSelector) && !element.closest('[aria-hidden="true"], [inert]'));
  const layers = controls.map(layerOf);
  // Content scrolling under a sticky header is not two controls on top of each other: compare controls of the same
  // scroller, by the part of each that the scroller shows.
  const scrollerOf = (element: Element): Element => {
    for (let node = element.parentElement; node && node !== document.documentElement; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (scrolls(style.overflowX) || scrolls(style.overflowY)) return node;
    }
    return document.documentElement;
  };
  const scrollers = controls.map(scrollerOf);
  // A link that wraps covers two lines' width with its bounding box: an inline control is the boxes of its lines
  const shownParts = (element: Element, scroller: Element) => {
    const view = scroller === document.documentElement ? { left: 0, top: 0, right: width, bottom: height } : scroller.getBoundingClientRect();
    const boxes = getComputedStyle(element).display === 'inline' ? [...element.getClientRects()] : [element.getBoundingClientRect()];
    return boxes.map((box) => ({ left: Math.max(box.left, view.left), top: Math.max(box.top, view.top), right: Math.min(box.right, view.right), bottom: Math.min(box.bottom, view.bottom) }));
  };
  for (let i = 0; i < controls.length; i++)
    for (let j = i + 1; j < controls.length; j++) {
      const a = controls[i]!;
      const b = controls[j]!;
      if (layers[i] !== layers[j] || scrollers[i] !== scrollers[j] || a.contains(b) || b.contains(a)) continue;
      // Items a component stacks on purpose (avatars) are siblings pulled over each other by a negative margin
      const pulled = (element: Element) => {
        const style = getComputedStyle(element);
        return [style.marginLeft, style.marginRight, style.marginTop, style.marginBottom].some((margin) => parseFloat(margin) < 0);
      };
      if (a.parentElement === b.parentElement && (pulled(a) || pulled(b))) continue;
      let hit: { across: number; down: number } | undefined;
      for (const ra of shownParts(a, scrollers[i]!))
        for (const rb of shownParts(b, scrollers[j]!)) {
          const across = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
          const down = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
          if (across <= tolerance + 1 || down <= tolerance + 1) continue;
          const top = document.elementFromPoint(Math.max(ra.left, rb.left) + across / 2, Math.max(ra.top, rb.top) + down / 2);
          if (top && (a.contains(top) || b.contains(top))) hit = { across, down };
        }
      if (!hit) continue;
      const pair = [describe(a), describe(b)].sort();
      add('overlap', a, `covers ${describe(b)} by ${Math.round(hit.across)}×${Math.round(hit.down)}px`, pair.join(' | '));
    }

  // anchor: floating content inside the window, near what opened it
  const floating = elements.filter(
    (element) =>
      (element.matches('[data-radix-popper-content-wrapper] > *, [popover]') ||
        (element.matches('[role="menu"], [role="listbox"], [role="tooltip"]') && /^(absolute|fixed)$/.test(getComputedStyle(element).position))) &&
      !element.parentElement?.closest('[role="menu"], [role="listbox"], [role="tooltip"], [popover]'),
  );
  for (const element of floating) {
    const box = element.getBoundingClientRect();
    if (box.left < -tolerance || box.top < -tolerance || box.right > width + tolerance || box.bottom > height + tolerance) {
      add('anchor', element, 'is not wholly inside the window');
      continue;
    }
    // What opened it: named by aria-labelledby outside it, or naming it by aria-controls or aria-describedby.
    // A name that leads nowhere means what opened it is gone.
    const content = element.matches('[id]') ? element : (element.querySelector('[id][role]') ?? element);
    const openers: Element[] = [];
    let referenced = false;
    for (const id of (content.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean)) {
      const opener = document.getElementById(id);
      if (opener && element.contains(opener)) continue;
      referenced = true;
      if (opener) openers.push(opener);
    }
    if (content.id)
      for (const opener of document.querySelectorAll(`[aria-controls~="${CSS.escape(content.id)}"], [aria-describedby~="${CSS.escape(content.id)}"]`))
        if (!element.contains(opener)) {
          referenced = true;
          openers.push(opener);
        }
    if (!referenced) continue;
    const shown = openers.filter(visible);
    if (!shown.length) {
      add('anchor', element, 'is open while what opened it is gone');
      continue;
    }
    const gap = Math.min(
      ...shown.map((opener) => {
        const at = opener.getBoundingClientRect();
        return Math.max(at.left - box.right, box.left - at.right, 0) + Math.max(at.top - box.bottom, box.top - at.bottom, 0);
      }),
    );
    if (gap > anchorGap) add('anchor', element, `is drawn ${Math.round(gap)}px from what opened it`);
  }

  // ownership and native-control
  for (const element of elements) {
    if (element === root) continue;
    const classes = [...element.classList];
    if (!classes.length || element.tagName.toLowerCase() === 'svg') continue;
    if (classes.some(isLibraryClass)) continue;
    const foreign = classes.filter((name) => !isAllowed(name) && !/^(is|has)-/.test(name));
    if (foreign.length) add('ownership', element, `class ${foreign[0]} is not the library's`, foreign[0]);
  }
  for (const element of elements) {
    // A control with classes of its own is judged by ownership. One without is styled by the component around it,
    // if the nearest element with classes is the library's.
    if (!element.matches('input:not([type="hidden"]), select, textarea, button, progress, meter') || element.classList.length) continue;
    let holder = element.parentElement;
    while (holder && !holder.classList.length && holder !== document.body) holder = holder.parentElement;
    const around = [...(holder?.classList ?? [])];
    if (around.some(isLibraryClass) || around.some(isAllowed)) continue;
    const type = element.getAttribute('type');
    add('native-control', element, 'a form control without the library\'s classes', `${element.tagName.toLowerCase()}${type ? `[type=${type}]` : ''}`);
  }

  // token (reported): colours, corner radii and fonts that are none of the tokens
  const reports = new Map<string, AuditFinding>();
  const dark = getComputedStyle(document.documentElement).colorScheme.includes('dark');
  const probe = document.createElement('i');
  document.body.append(probe);
  const normal = (value: string) => {
    probe.style.color = '';
    probe.style.color = value;
    return getComputedStyle(probe).color;
  };
  const palette = new Set((dark ? data.tokens.colors.dark : data.tokens.colors.light).map(normal));
  probe.remove();
  const radii = new Set(['0px', ...data.tokens.radii, '9999px', '50%']);
  const fonts = new Set(data.tokens.fonts.map((name) => name.toLowerCase()));
  const report = (element: Element, property: string, value: string) => {
    const key = `${property}: ${value}`;
    const known = reports.get(key);
    if (known) known.count++;
    else {
      const box = element.getBoundingClientRect();
      reports.set(key, { rule: 'token', key, selector: describe(element), text: '', rect: [Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height)], detail: `${property} ${value} is not a token`, count: 1 });
    }
  };
  for (const element of elements) {
    const style = getComputedStyle(element);
    const transparent = (value: string) => value === 'rgba(0, 0, 0, 0)' || value === 'transparent';
    if (!palette.has(style.color)) report(element, 'color', style.color);
    if (!transparent(style.backgroundColor) && !palette.has(style.backgroundColor)) report(element, 'background-color', style.backgroundColor);
    for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
      const colour = style.getPropertyValue(`border-${side.toLowerCase()}-color`);
      if (parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0 && !transparent(colour) && colour !== style.color && !palette.has(colour)) report(element, 'border-color', colour);
    }
    if (!radii.has(style.borderTopLeftRadius)) report(element, 'border-radius', style.borderTopLeftRadius);
    const family = style.fontFamily.split(',')[0]!.trim().replace(/^['"]|['"]$/g, '').toLowerCase();
    if (!fonts.has(family) && family !== 'monospace') report(element, 'font-family', family);
  }

  const order = (a: AuditFinding, b: AuditFinding) => a.rule.localeCompare(b.rule) || a.key.localeCompare(b.key);
  return { violations: [...findings.values()].sort(order), reports: [...reports.values()].sort(order), checked: elements.length };
}
