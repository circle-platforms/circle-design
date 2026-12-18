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
// Reported, not failing, unless the check asks for them to fail (tokens: 'fail') once its product is clean of them:
//   token           a colour, corner radius or font that is not one of the tokens, nor a colour the library's own sheet
//                   mixes from them (a color-mix() resolved where the element is)

/** dist/conformance.json */
export interface Conformance {
  version: number;
  /** Every class each product's components own, written out: a name made up from a block is not one of them. Its colour
   *  expressions: the color-mix() values its style sheet writes. */
  products: Record<string, { classes: string[]; colorExpressions?: string[] }>;
  /** Every class every component owns. */
  classes: string[];
  /** The color-mix() values every component's style sheet writes. */
  colorExpressions?: string[];
  shared: string[];
  thirdParty: string[];
  thirdPartyPrefixes: string[];
  /** Boxes a component clips on purpose, by selector: the text they hide is not cut off. */
  intendedClips: string[];
  /** Each colour token as its light and dark value, either of which the page may use in the scheme it is drawn in. */
  tokens: { colors: { light: string; dark: string }[]; radii: string[]; fonts: string[] };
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
  /** What a colour, radius or font that is not the library's is: 'report' (the default) lists it in reports and fails
   *  nothing; 'fail' makes it a violation, for a product whose pages are clean of them. */
  tokens?: 'report' | 'fail';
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
 * A details opening or closing (the folds' ::details-content) is ended too, though Chromium does not list it.
 * Like auditPage, it uses nothing from outside its body. Answers how many it ended of those it can list.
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
  // A transition on ::details-content is not among document.getAnimations() in Chromium. A sheet that takes it away,
  // read once and removed, ends it at its end value and starts no other
  const settle = document.createElement('style');
  settle.textContent = '::details-content { transition: none !important; }';
  (document.head ?? document.documentElement).append(settle);
  void document.documentElement.offsetHeight;
  settle.remove();
  return ended;
}

export function auditPage(options: AuditOptions): AuditResult {
  // The settled page, in the same task as every read below: a transition that ends by itself, such as a colour still
  // fading in after the theme changed, is judged at its end. finishAnimations() does the same; this function cannot call
  // it, as evaluate sends this body alone.
  for (const animation of document.getAnimations()) {
    const end = animation.effect?.getComputedTiming().endTime;
    if (typeof end === 'number' && Number.isFinite(end) && animation.playState !== 'finished') animation.finish();
  }
  // A details still opening (::details-content, which Chromium does not list among the animations) is shorter than what
  // it holds, and a box that clips around it would seem to cut its text off: it is ended the way finishAnimations() does
  const settle = document.createElement('style');
  settle.textContent = '::details-content { transition: none !important; }';
  (document.head ?? document.documentElement).append(settle);
  void document.documentElement.offsetHeight;
  settle.remove();
  const tolerance = options.tolerance ?? 1;
  const anchorGap = options.anchorGap ?? 32;
  const data = options.conformance;
  const owned = new Set(options.product ? (data.products[options.product]?.classes ?? []) : data.classes);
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

  const isLibraryClass = (name: string): boolean => owned.has(name) || shared.has(name) || thirdParty.has(name);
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
  const intendedClips = (data.intendedClips ?? []).join(', ');
  // A box that is the containing block of the fixed boxes inside it, as of the absolutely placed ones
  const holdsFixed = (style: CSSStyleDeclaration) =>
    style.transform !== 'none' || style.translate !== 'none' || style.rotate !== 'none' || style.scale !== 'none' ||
    style.perspective !== 'none' || style.filter !== 'none' || style.backdropFilter !== 'none' ||
    /paint|layout|strict|content/.test(style.contain) || style.contentVisibility === 'auto' ||
    /transform|translate|rotate|scale|perspective|filter/.test(style.willChange);
  const topLayer = (element: Element) => {
    try {
      return element.matches(':modal, :popover-open');
    } catch {
      return false;
    }
  };
  // Calls visit with `from` and each box above it that can clip what `from` draws, nearest first, until visit answers
  // true. Only the boxes a thing is drawn inside clip it: above an absolutely placed box, its containing block (the
  // nearest placed box, or one that holds fixed boxes) and the boxes around that; above a fixed box, a box that holds
  // fixed boxes; above a box in the top layer (a modal dialog, an open popover), nothing.
  const eachClipper = (from: Element, visit: (box: Element, style: CSSStyleDeclaration) => boolean | void) => {
    let escaping = '';
    for (let box: Element | null = from; box && box !== document.documentElement; box = box.parentElement) {
      const style = getComputedStyle(box);
      if (escaping) {
        if (!holdsFixed(style) && !(escaping === 'absolute' && style.position !== 'static')) {
          if (topLayer(box)) return;
          continue;
        }
        escaping = '';
      }
      if (visit(box, style)) return;
      if (topLayer(box)) return;
      if (style.position === 'absolute' || style.position === 'fixed') escaping = style.position;
    }
  };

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
    // Where white-space keeps the spaces, one at a soft wrap hangs past the line's end (pre-wrap) and draws nothing:
    // there only what is not a space is measured, so a code line wrapped at a space is not text past its box
    const content = node.textContent;
    const pieces = /^(pre|pre-wrap|break-spaces)$/.test(getComputedStyle(parent).whiteSpace)
      ? Array.from(content.matchAll(/\S+/g), (m) => [m.index ?? 0, (m.index ?? 0) + m[0].length])
      : [[0, content.length]];
    // A loop, not Math.min(...lines): a long text node has more lines than a call takes arguments
    const text = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
    for (const [start, end] of pieces) {
      range.setStart(node, start);
      range.setEnd(node, end);
      for (const line of range.getClientRects()) {
        if (line.width <= 0 || line.height <= 0) continue;
        text.left = Math.min(text.left, line.left);
        text.right = Math.max(text.right, line.right);
        text.top = Math.min(text.top, line.top);
        text.bottom = Math.max(text.bottom, line.bottom);
      }
    }
    if (text.left === Infinity) continue;
    // Glyph boxes reach past a tight line by up to about a third of the font: that hides nothing.
    const glyph = Math.max(tolerance, parseFloat(getComputedStyle(parent).fontSize) * 0.34);
    const words = node.textContent.trim();
    // Whether a box hides part of the text: the first one that does is judged, and the text's own box is not
    let clipped = false;
    eachClipper(parent, (box, style) => {
      const rect = box.getBoundingClientRect();
      const outX = text.right > rect.right + tolerance || text.left < rect.left - tolerance;
      const outY = text.bottom > rect.bottom + glyph || text.top < rect.top - glyph;
      if (!((outX && clips(style.overflowX)) || (outY && clips(style.overflowY)))) return false;
      clipped = true;
      // Text the box shows a real part of: a glyph box reaching a pixel or two into it is text it hides whole
      const inside = Math.min(text.right, rect.right) - Math.max(text.left, rect.left) > tolerance && Math.min(text.bottom, rect.bottom) - Math.max(text.top, rect.top) > glyph;
      const reachable = (outX && scrolls(style.overflowX)) || (outY && scrolls(style.overflowY));
      const marked = (outX && style.textOverflow === 'ellipsis') || (outY && style.webkitLineClamp !== 'none' && style.webkitLineClamp !== '') || (intendedClips !== '' && box.matches(intendedClips));
      if (inside && !reachable && !marked && rect.width > 1 && rect.height > 1)
        add('cut-off', box, `text "${words.slice(0, 30)}" is cut off by ${Math.round(Math.max(text.right - rect.right, rect.left - text.left, text.bottom - rect.bottom, rect.top - text.top))}px`);
      return true;
    });
    if (clipped) continue;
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
  // Content scrolling under a sticky header is not two controls on top of each other: compare controls of the same
  // scroller, by the part of each that is drawn.
  const scrollerOf = (element: Element): Element => {
    for (let node = element.parentElement; node && node !== document.documentElement; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (scrolls(style.overflowX) || scrolls(style.overflowY)) return node;
    }
    return document.documentElement;
  };
  // The part of a control that is drawn: inside the window and every box above it that clips it, as text is clipped.
  // A row a window frame crops at its edge covers nothing past that edge. A link that wraps covers two lines' width
  // with its bounding box: an inline control is the boxes of its lines.
  const shownParts = (element: Element) => {
    const view = { left: 0, top: 0, right: width, bottom: height };
    eachClipper(element, (box, style) => {
      if (box === element) return;
      const clipX = clips(style.overflowX);
      const clipY = clips(style.overflowY);
      if (!clipX && !clipY) return;
      const rect = box.getBoundingClientRect();
      if (clipX) {
        view.left = Math.max(view.left, rect.left);
        view.right = Math.min(view.right, rect.right);
      }
      if (clipY) {
        view.top = Math.max(view.top, rect.top);
        view.bottom = Math.min(view.bottom, rect.bottom);
      }
    });
    const boxes = getComputedStyle(element).display === 'inline' ? [...element.getClientRects()] : [element.getBoundingClientRect()];
    return boxes.map((box) => ({ left: Math.max(box.left, view.left), top: Math.max(box.top, view.top), right: Math.min(box.right, view.right), bottom: Math.min(box.bottom, view.bottom) }));
  };
  // Items a component stacks on purpose (avatars) are siblings pulled over each other by a negative margin
  const pulled = (element: Element) => {
    const style = getComputedStyle(element);
    return [style.marginLeft, style.marginRight, style.marginTop, style.marginBottom].some((margin) => parseFloat(margin) < 0);
  };
  // Each control is measured once, and compared only with the controls of its layer and scroller whose span down the
  // page meets its own: sorted by their tops, the ones after a control that start below its bottom cannot cover it. A
  // page of thousands of controls then costs about one pass, not a layout read for every pair.
  const reach = tolerance + 1;
  const groups = new Map<Element, Map<Element, { index: number; element: Element; parts: ReturnType<typeof shownParts>; top: number; bottom: number; pulled: boolean }[]>>();
  controls.forEach((element, index) => {
    const layer = layerOf(element);
    const scroller = scrollerOf(element);
    const parts = shownParts(element);
    let top = Infinity;
    let bottom = -Infinity;
    for (const part of parts) {
      top = Math.min(top, part.top);
      bottom = Math.max(bottom, part.bottom);
    }
    if (!groups.has(layer)) groups.set(layer, new Map());
    const byScroller = groups.get(layer)!;
    if (!byScroller.has(scroller)) byScroller.set(scroller, []);
    byScroller.get(scroller)!.push({ index, element, parts, top, bottom, pulled: pulled(element) });
  });
  const hits: { first: number; second: number; across: number; down: number }[] = [];
  for (const byScroller of groups.values())
    for (const group of byScroller.values()) {
      group.sort((x, y) => x.top - y.top || x.index - y.index);
      for (let i = 0; i < group.length; i++)
        for (let j = i + 1; j < group.length; j++) {
          if (group[j]!.top >= group[i]!.bottom - reach) break;
          // The two in page order, as the finding names them
          const [one, two] = group[i]!.index < group[j]!.index ? [group[i]!, group[j]!] : [group[j]!, group[i]!];
          const meets: { ra: (typeof one.parts)[number]; rb: (typeof one.parts)[number]; across: number; down: number }[] = [];
          for (const ra of one.parts)
            for (const rb of two.parts) {
              const across = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
              const down = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
              if (across > reach && down > reach) meets.push({ ra, rb, across, down });
            }
          if (!meets.length) continue;
          const a = one.element;
          const b = two.element;
          if (a.contains(b) || b.contains(a)) continue;
          if (a.parentElement === b.parentElement && (one.pulled || two.pulled)) continue;
          // Covering where the one on top is one of the two: the last place the pointer would land on either
          let hit: { across: number; down: number } | undefined;
          for (const { ra, rb, across, down } of meets) {
            const top = document.elementFromPoint(Math.max(ra.left, rb.left) + across / 2, Math.max(ra.top, rb.top) + down / 2);
            if (top && (a.contains(top) || b.contains(top))) hit = { across, down };
          }
          if (hit) hits.push({ first: one.index, second: two.index, ...hit });
        }
    }
  hits.sort((x, y) => x.first - y.first || x.second - y.second);
  for (const hit of hits) {
    const a = controls[hit.first]!;
    const b = controls[hit.second]!;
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
  // Classes that say who draws an element: a state (is-open, has-focus) says nothing
  const named = (element: Element) => [...element.classList].some((name) => !/^(is|has)-/.test(name));
  for (const element of elements) {
    // A control with classes of its own is judged by ownership. One without is styled by the component around it,
    // if the nearest element with classes other than states is the library's.
    if (!element.matches('input:not([type="hidden"]), select, textarea, button, progress, meter') || named(element)) continue;
    let holder = element.parentElement;
    while (holder && !named(holder) && holder !== document.body) holder = holder.parentElement;
    const around = [...(holder?.classList ?? [])];
    if (around.some(isLibraryClass) || around.some(isAllowed)) continue;
    const type = element.getAttribute('type');
    add('native-control', element, 'a form control without the library\'s classes', `${element.tagName.toLowerCase()}${type ? `[type=${type}]` : ''}`);
  }

  // token: colours, corner radii and fonts that are none of the tokens, nor a colour the library's sheet mixes from them
  const reports = new Map<string, AuditFinding>();
  const probe = document.createElement('i');
  document.body.append(probe);
  // A value the browser does not take is no colour: the probe would answer the colour it inherits
  const normal = (value: string) => {
    probe.style.color = '';
    probe.style.color = value;
    return probe.style.color === '' ? '' : getComputedStyle(probe).color;
  };
  // Each token in the scheme the page is drawn in: light-dark() picks the value for the probe's own colour scheme
  const pairs = data.tokens.colors.map(({ light, dark }) => `light-dark(${light}, ${dark})`);
  const palette = new Set(pairs.map(normal).filter(Boolean));
  probe.remove();
  // The library's own colours: its sheet's color-mix() of tokens. Each is resolved where the element is, so the custom
  // properties it mixes (a radio card's accent, an area's colour) and the colour scheme are that element's; one that
  // names a custom property its context leaves undefined is left out. Each is resolved as a ground, which is not
  // inherited: one that is no colour there (a property it mixes holds something else) comes to no ground at all, whereas
  // a colour it would answer the colour it inherits, the element's own. The tokens are resolved there too, for a part of
  // the page drawn in the other scheme. One context's colours serve every element whose context reads the same.
  const expressions = (options.product ? data.products[options.product]?.colorExpressions : data.colorExpressions) ?? [];
  const varsOf = (expression: string) => [...expression.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]!);
  const contextVars = [...new Set(expressions.flatMap(varsOf))];
  const contexts = new Map<string, Set<string>>();
  const coloursAt = (element: Element): Set<string> => {
    // A probe cannot stand inside an element that holds no children
    const host = element.matches('img, input, textarea, select, br, hr, wbr, area, col, embed, source, track, video, audio, canvas, iframe, object, meter, progress, svg, svg *') ? (element.parentElement ?? element) : element;
    const style = getComputedStyle(host);
    const values = contextVars.map((name) => style.getPropertyValue(name).trim());
    const key = `${style.colorScheme}|${style.color}|${values.join('|')}`;
    let colours = contexts.get(key);
    if (colours) return colours;
    const defined = new Set(contextVars.filter((_, i) => values[i] !== ''));
    // The probes read the context the key names, whatever a rule for the host's children would set on them
    const box = document.createElement('i');
    box.style.display = 'none';
    box.style.color = 'inherit';
    box.style.colorScheme = 'inherit';
    for (const name of contextVars) box.style.setProperty(name, 'inherit');
    for (const value of [...pairs, ...expressions.filter((expression) => varsOf(expression).every((name) => defined.has(name)))]) {
      const one = document.createElement('i');
      one.style.backgroundColor = value;
      if (one.style.backgroundColor !== '') box.append(one);
    }
    host.append(box);
    colours = new Set([...box.children].map((one) => getComputedStyle(one).backgroundColor));
    box.remove();
    contexts.set(key, colours);
    return colours;
  };
  const libraryColour = (element: Element, value: string) => palette.has(value) || coloursAt(element).has(value);
  const radii = new Set(['0px', ...data.tokens.radii, '9999px', '50%']);
  const fonts = new Set(data.tokens.fonts.map((name) => name.toLowerCase()));
  // A property still moving to its value (a transition that started after the page settled) is judged once it is there
  const moving = (element: Element, property: string) =>
    element.getAnimations().some((animation) => animation instanceof CSSTransition && animation.playState === 'running' && animation.transitionProperty === property);
  const report = (element: Element, property: string, value: string, longhand = property) => {
    if (moving(element, longhand)) return;
    const key = `${property}: ${value}`;
    const known = reports.get(key);
    if (known) known.count++;
    else {
      const box = element.getBoundingClientRect();
      reports.set(key, { rule: 'token', key, selector: describe(element), text: '', rect: [Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height)], detail: `${property} ${value} is not a token`, count: 1 });
    }
  };
  // No colour at all: text drawn by something else (a sheen through background-clip, an address drawn over its field),
  // or no ground, no border
  const transparent = (value: string) => value === 'transparent' || /^rgba\(.*,\s*0\)$/.test(value) || /\/\s*0\)$/.test(value);
  for (const element of elements) {
    const style = getComputedStyle(element);
    if (!transparent(style.color) && !libraryColour(element, style.color)) report(element, 'color', style.color);
    if (!transparent(style.backgroundColor) && !libraryColour(element, style.backgroundColor)) report(element, 'background-color', style.backgroundColor);
    for (const side of ['top', 'right', 'bottom', 'left'] as const) {
      const colour = style.getPropertyValue(`border-${side}-color`);
      if (parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 && !transparent(colour) && colour !== style.color && !libraryColour(element, colour)) report(element, 'border-color', colour, `border-${side}-color`);
    }
    if (!radii.has(style.borderTopLeftRadius)) report(element, 'border-radius', style.borderTopLeftRadius, 'border-top-left-radius');
    const family = style.fontFamily.split(',')[0]!.trim().replace(/^['"]|['"]$/g, '').toLowerCase();
    if (!fonts.has(family) && family !== 'monospace') report(element, 'font-family', family);
  }

  const order = (a: AuditFinding, b: AuditFinding) => a.rule.localeCompare(b.rule) || a.key.localeCompare(b.key);
  const failTokens = options.tokens === 'fail';
  return {
    violations: [...findings.values(), ...(failTokens ? reports.values() : [])].sort(order),
    reports: failTokens ? [] : [...reports.values()].sort(order),
    checked: elements.length,
  };
}
