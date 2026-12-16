/**
 * X-ray: shows how this very page is built, on the page itself. Every Angular component on the screen gets an outline and a
 * label; hovering one explains it (selector, class by naming convention, which portfolio.data.ts constants feed it, change
 * detection, size, DOM nodes) and a bar shows live page facts read from the browser (Angular version, DOM nodes, requests,
 * transferred size, LCP). Click pins the card; Esc or "Exit" leaves. Nothing here is guessed: sizes and counts are measured,
 * and the data map below mirrors what each component imports (all components are OnPush).
 */

/** which constants of portfolio.data.ts each component reads — keep in sync when a component starts using another one */
const DATA: Record<string, string> = {
  'app-nav': 'NAV_LINKS, PROFILE',
  'app-hero': 'none — its copy lives in the component template',
  'app-marquee': 'MARQUEE_ITEMS',
  'app-experience': 'TIMELINE, EXPERIENCE_CHIPS, SERO_SINCE, SERO_TILES',
  'app-skills': 'SKILL_GROUPS, LEARNING',
  'app-work': 'PROFILE, SEROTASK_PROJECT',
  'app-projects': 'PROJECTS',
  'app-libraries': 'LIBRARIES, NPM_SCOPE, PROFILE',
  'app-about': 'ABOUT_STATS',
  'app-contact': 'PROFILE',
  'app-ask': 'all of the above, through ask-engine.ts',
  'app-dev-dock': 'none',
  'app-home': 'none — it only composes the sections',
};

const pascal = (tag: string) =>
  tag
    .replace(/^app-/, '')
    .split('-')
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join('') + 'Component';

interface Host {
  el: HTMLElement;
  box: HTMLElement;
  depth: number;
}

export class XRay {
  private layer: HTMLElement | null = null;
  private hosts: Host[] = [];
  private raf = 0;
  private frame = 0;
  private hud: HTMLElement | null = null;
  private card: HTMLElement | null = null;
  private hot: Host | null = null;
  private pinned = false;
  private lcp = 0;
  private timer = 0;
  private readonly onKey = (e: KeyboardEvent) => e.key === 'Escape' && this.exit();

  constructor(
    private readonly doc: Document,
    private readonly onExit: () => void = () => undefined,
  ) {
    try {
      new PerformanceObserver((list) => {
        const e = list.getEntries();
        this.lcp = e[e.length - 1]?.startTime ?? this.lcp;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {
      /* LCP is optional */
    }
  }

  get isOn(): boolean {
    return !!this.layer;
  }

  toggle(): void {
    this.isOn ? this.exit() : this.enter();
  }

  private el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
    const e = this.doc.createElement(tag);
    e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  private enter(): void {
    const layer = this.el('div', 'xr');
    layer.setAttribute('aria-hidden', 'false');
    this.layer = layer;
    this.hud = this.el('div', 'xr-hud');
    this.card = this.el('div', 'xr-card');
    this.card.hidden = true;
    const exit = this.el('button', 'xr-exit', 'Exit X-ray');
    exit.type = 'button';
    exit.addEventListener('click', () => this.exit());
    this.hud.append(exit);
    layer.append(this.hud, this.card);
    this.doc.body.append(layer);
    this.doc.documentElement.classList.add('xr-on');

    this.scan();
    this.stats();
    this.timer = window.setInterval(() => this.stats(), 1000);
    this.doc.addEventListener('mousemove', this.onMove, true);
    this.doc.addEventListener('click', this.onClick, true);
    window.addEventListener('keydown', this.onKey);
    this.raf = requestAnimationFrame(this.tick);
  }

  exit(): void {
    if (!this.layer) return;
    cancelAnimationFrame(this.raf);
    window.clearInterval(this.timer);
    this.doc.removeEventListener('mousemove', this.onMove, true);
    this.doc.removeEventListener('click', this.onClick, true);
    window.removeEventListener('keydown', this.onKey);
    this.doc.documentElement.classList.remove('xr-on');
    this.layer.remove();
    this.layer = this.hud = this.card = this.hot = null;
    this.hosts = [];
    this.pinned = false;
    this.onExit();
  }

  /** finds every Angular component host on the page and gives it an outline box */
  private scan(): void {
    const layer = this.layer as HTMLElement;
    const found = [...this.doc.body.querySelectorAll<HTMLElement>('*')].filter(
      (e) => e.tagName.startsWith('APP-') && e.tagName !== 'APP-ROOT',
    );
    for (const h of this.hosts) if (!found.includes(h.el)) h.box.remove();
    this.hosts = found.map((el) => {
      const old = this.hosts.find((h) => h.el === el);
      if (old) return old;
      const depth = (() => {
        let d = 0;
        for (let p = el.parentElement; p; p = p.parentElement) if (p.tagName.startsWith('APP-') && p.tagName !== 'APP-ROOT') d++;
        return d;
      })();
      const box = this.el('div', `xr-box xr-d${Math.min(depth, 3)}`);
      box.append(this.el('span', 'xr-tag', `<${el.tagName.toLowerCase()}>`));
      layer.insertBefore(box, this.hud);
      return { el, box, depth };
    });
  }

  /** inline hosts report a tiny rect, so use the union of their children instead */
  private rectOf(el: HTMLElement): DOMRect {
    const r = el.getBoundingClientRect();
    if (getComputedStyle(el).display !== 'inline' || !el.children.length) return r;
    let l = r.left;
    let t = r.top;
    let rt = r.right;
    let b = r.bottom;
    for (const c of Array.from(el.children)) {
      const cr = c.getBoundingClientRect();
      if (!cr.width && !cr.height) continue;
      l = Math.min(l, cr.left);
      t = Math.min(t, cr.top);
      rt = Math.max(rt, cr.right);
      b = Math.max(b, cr.bottom);
    }
    return new DOMRect(l, t, rt - l, b - t);
  }

  private readonly tick = (): void => {
    if (!this.layer) return;
    if (++this.frame % 90 === 0) this.scan();
    const vh = window.innerHeight;
    for (const h of this.hosts) {
      const r = this.rectOf(h.el);
      const show = r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < vh;
      h.box.style.display = show ? '' : 'none';
      if (show) {
        h.box.style.transform = `translate(${r.left}px,${r.top}px)`;
        h.box.style.width = `${r.width}px`;
        h.box.style.height = `${r.height}px`;
      }
    }
    this.raf = requestAnimationFrame(this.tick);
  };

  /** the smallest component box under a point */
  private hit(x: number, y: number): Host | null {
    let best: Host | null = null;
    let bestArea = Infinity;
    for (const h of this.hosts) {
      const r = this.rectOf(h.el);
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && r.width * r.height < bestArea) {
        best = h;
        bestArea = r.width * r.height;
      }
    }
    return best;
  }

  private readonly onMove = (e: MouseEvent): void => {
    if (this.pinned || (e.target as HTMLElement).closest?.('.xr-hud,.xr-card,.dd')) return;
    this.setHot(this.hit(e.clientX, e.clientY), e.clientX, e.clientY);
  };

  private readonly onClick = (e: MouseEvent): void => {
    const t = e.target as HTMLElement;
    if (t.closest?.('.xr-hud,.xr-card,.dd,.ask,.ask-fab,.vf')) return;
    e.preventDefault();
    e.stopPropagation();
    // works for a mouse and for a finger: whatever is under the pointer gets inspected and pinned;
    // tapping the pinned component again (or empty space) lets go
    const h = this.hit(e.clientX, e.clientY);
    if (this.pinned && h === this.hot) {
      this.pinned = false;
    } else {
      this.pinned = false;
      this.setHot(h, e.clientX, e.clientY);
      this.pinned = !!h;
    }
    this.card?.classList.toggle('xr-card--pinned', this.pinned);
  };

  private setHot(h: Host | null, x: number, y: number): void {
    if (this.hot !== h) {
      this.hot?.box.classList.remove('xr-hot');
      h?.box.classList.add('xr-hot');
      this.hot = h;
      if (h) this.fillCard(h);
    }
    const card = this.card as HTMLElement;
    card.hidden = !h;
    if (h) {
      const w = card.offsetWidth || 300;
      const ch = card.offsetHeight || 160;
      card.style.transform = `translate(${Math.min(x + 18, window.innerWidth - w - 10)}px,${Math.min(y + 18, window.innerHeight - ch - 10)}px)`;
    }
  }

  private fillCard(h: Host): void {
    const card = this.card as HTMLElement;
    const tag = h.el.tagName.toLowerCase();
    const r = this.rectOf(h.el);
    const rows: [string, string][] = [
      ['class', `${pascal(tag)}  (by naming convention)`],
      ['data', DATA[tag] ?? '—'],
      ['change detection', tag in DATA ? 'OnPush' : '—'],
      ['size', `${Math.round(r.width)} × ${Math.round(r.height)} px`],
      ['DOM nodes inside', String(h.el.getElementsByTagName('*').length)],
    ];
    card.replaceChildren(this.el('strong', 'xr-card__t', `<${tag}>`));
    for (const [k, v] of rows) {
      const row = this.el('div', 'xr-row');
      row.append(this.el('span', 'xr-k', k), this.el('span', 'xr-v', v));
      card.append(row);
    }
    card.append(this.el('em', 'xr-card__h', 'click to pin · Esc to exit'));
  }

  private stats(): void {
    const hud = this.hud;
    if (!hud) return;
    const res = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const bytes = res.reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), 0);
    const ng = this.doc.querySelector('[ng-version]')?.getAttribute('ng-version');
    const items = [
      ng ? `Angular ${ng}` : '',
      `${this.hosts.length} components`,
      `${this.doc.getElementsByTagName('*').length.toLocaleString('en')} DOM nodes`,
      res.length ? `${res.length} requests` : '',
      bytes ? `${Math.round(bytes / 1024).toLocaleString('en')} KB` : '',
      this.lcp ? `LCP ${(this.lcp / 1000).toFixed(2)} s` : '',
    ].filter(Boolean);
    const exit = hud.querySelector('.xr-exit');
    hud.replaceChildren(...items.map((t) => this.el('span', 'xr-chip', t)), ...(exit ? [exit] : []));
  }
}
