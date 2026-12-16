/**
 * The 60-second guided tour — for people who have no time to scroll (recruiters, HR).
 * One button walks the visitor through the whole portfolio: the page scrolls to each section by itself, a spotlight marks it,
 * and a short caption is typed out. Every caption is built from portfolio.data.ts, so it can never say something the page doesn't.
 * The tour ends with a "shortlist summary" they can copy and forward. Controls: Prev / Pause / Next / Close, ← → Space Esc,
 * and it pauses by itself when the visitor scrolls, hovers the card or has reduced-motion turned on.
 */
import {
  ABOUT_STATS,
  EXPERIENCE_CHIPS,
  LEARNING,
  LIBRARIES,
  NPM_SCOPE,
  PROFILE,
  PROJECTS,
  SEROTASK_PROJECT,
  SITE_URL,
  SKILL_GROUPS,
  TIMELINE,
} from '../data/portfolio.data';
import { SKIP_NOW_EVENT } from './goal-intro';

/** fire this on `document` to start the tour (the hero button, the dock and the Ask assistant do) */
export const TOUR_EVENT = 'sr:tour';
/** the "Match a job" dialog listens for this one (see dev-dock.component.ts) */
const JD_EVENT = 'sr:jd';

export interface TourStep {
  id: string;
  /** CSS selector of the element that gets the spotlight */
  target: string;
  title: string;
  text: string;
  /** how long it stays before moving on (reading time) */
  ms: number;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmt = (ym: string) => `${MONTHS[Number(ym.split('-')[1]) - 1] ?? ''} ${ym.split('-')[0]}`.trim();
/** links in the copied summary must work outside the site, so relative ones (assets/resume.pdf) become absolute */
const abs = (u: string) => (/^https?:/.test(u) ? u : `${SITE_URL.replace(/\/$/, '')}/${u.replace(/^\//, '')}`);
const goal = () => ABOUT_STATS.find((s) => s.label === 'Next Goal')?.value ?? 'Applied AI Engineer';

/** "Senior Software Engineer at Vastika Technologies (since Oct 2026)" … for every role that is still running */
function currentRoles(): string[] {
  const out: string[] = [];
  for (const e of TIMELINE) {
    if ('roles' in e) {
      const r = e.roles.find((x) => !x.to);
      if (r) out.push(`${r.title} at ${e.org} (since ${fmt(r.from)})`);
    } else if (!e.to) {
      out.push(`${e.role.split('·')[0].trim()} of ${e.org} (since ${fmt(e.from)})`);
    }
  }
  return out;
}

export function buildSteps(): TourStep[] {
  const earlier = TIMELINE.filter((e) => 'roles' in e && e.roles.every((r) => r.to)).map((e) => e.org);
  const stack = SKILL_GROUPS.map((g) => `${g.title}: ${g.items.slice(0, 4).join(', ')}`).join(' · ');
  const raw: Omit<TourStep, 'ms'>[] = [
    {
      id: 'hero',
      target: 'app-hero',
      title: `Meet ${PROFILE.name.split(' ')[0]}`,
      text: `${PROFILE.name} is a software engineer with ${PROFILE.years} years of experience building ${(EXPERIENCE_CHIPS[0] ?? 'banking & fintech').toLowerCase()} web applications.`,
    },
    {
      id: 'experience',
      target: '#experience',
      title: 'Where he has worked',
      text: `Right now: ${currentRoles().join('; ')}.${earlier.length ? ` Earlier: ${earlier.join(', ')}.` : ''}`,
    },
    { id: 'skills', target: '#skills', title: 'His toolbox', text: `${stack}. Currently learning: ${LEARNING.slice(0, 5).join(', ')}.` },
    {
      id: 'work',
      target: '#work',
      title: 'What he ships',
      text: `Serotask — ${SEROTASK_PROJECT.kind}. ${SEROTASK_PROJECT.text} Plus ${PROJECTS.length} client projects below.`,
    },
    {
      id: 'libraries',
      target: '#libraries',
      title: 'Open source',
      text: `${LIBRARIES.length} npm packages under ${NPM_SCOPE.replace(/\/$/, '')}: ${LIBRARIES.map((l) => l.name).join(', ')}.`,
    },
    { id: 'about', target: '#about', title: 'Where he is heading', text: `Next goal: ${goal()}.` },
    {
      id: 'contact',
      target: '#contact',
      title: "Let's talk",
      text: 'The quickest way to reach him is LinkedIn or GitHub — the shortlist summary on the next card is ready to copy and forward.',
    },
  ];
  return raw.map((s) => ({ ...s, ms: 2400 + s.text.length * 42 }));
}

/** plain-text summary a recruiter can paste into a message to the hiring manager */
export function buildSummary(): string {
  const roles = currentRoles();
  return [
    `${PROFILE.name} — Software Engineer`,
    `• ${PROFILE.years} years in banking & fintech web applications (${SKILL_GROUPS.flatMap((g) => g.items).slice(0, 4).join(', ')})`,
    roles.length ? `• Now: ${roles.join('; ')}` : '',
    `• Built: Serotask (${SEROTASK_PROJECT.kind}) · ${LIBRARIES.length} npm packages under ${NPM_SCOPE.replace(/\/$/, '')}`,
    `• Next goal: ${goal()}`,
    `• LinkedIn: ${PROFILE.links.linkedin}`,
    `• GitHub: ${PROFILE.links.github}`,
    `• Resume: ${abs(PROFILE.links.resume)}`,
  ]
    .filter(Boolean)
    .join('\n');
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export class PortfolioTour {
  private root: HTMLElement | null = null;
  private steps: TourStep[] = [];
  private i = -1;
  /** paused on purpose (button, Space, the visitor scrolling, reduced motion) */
  private userPaused = false;
  /** paused only while the mouse rests on the card, so the text can be read */
  private hoverPaused = false;
  private elapsed = 0;
  private last = 0;
  private raf = 0;
  private typing = 0;
  private spot!: HTMLElement;
  private card!: HTMLElement;
  private bar!: HTMLElement;
  private readonly calm: boolean;

  private readonly onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') this.stop();
    else if (e.key === 'ArrowRight') this.go(this.i + 1);
    else if (e.key === 'ArrowLeft') this.go(this.i - 1);
    else if (e.key === ' ' && !(e.target as HTMLElement).closest?.('button,a,input,textarea')) {
      e.preventDefault();
      this.setPaused(!this.userPaused);
    }
  };
  /** the visitor takes over the scrolling: stop auto-advancing so we never fight them */
  private readonly onUserScroll = () => this.setPaused(true);

  constructor(private readonly doc: Document) {
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  get isOn(): boolean {
    return !!this.root;
  }

  async start(): Promise<void> {
    if (this.root) return;
    // the cursor intro may still be building the page: finish it so every section is there to be shown
    if (this.doc.querySelector('.ib-layer')) {
      this.doc.dispatchEvent(new Event(SKIP_NOW_EVENT));
      await sleep(350);
    }
    this.steps = buildSteps();
    this.build();
    this.doc.documentElement.classList.add('tour-on');
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('wheel', this.onUserScroll, { passive: true });
    window.addEventListener('touchmove', this.onUserScroll, { passive: true });
    this.userPaused = this.calm; // with reduced motion nothing moves on its own
    this.go(0);
    this.raf = requestAnimationFrame(this.frame);
  }

  stop(): void {
    const r = this.root;
    if (!r) return;
    this.root = null;
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.typing);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('wheel', this.onUserScroll);
    window.removeEventListener('touchmove', this.onUserScroll);
    this.doc.documentElement.classList.remove('tour-on');
    r.classList.add('tour--out');
    window.setTimeout(() => r.remove(), 300);
  }

  private el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
    const e = this.doc.createElement(tag);
    e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  private btn(cls: string, label: string, text: string, on: () => void): HTMLButtonElement {
    const b = this.el('button', cls, text);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.addEventListener('click', on);
    return b;
  }

  private build(): void {
    const root = this.el('div', 'tour');
    this.spot = this.el('div', 'tour__spot');
    this.spot.setAttribute('aria-hidden', 'true');
    this.card = this.el('div', 'tour__card');
    this.card.tabIndex = -1; // focus rests on the card (not on a button), so Space pauses instead of pressing "Next"
    this.card.setAttribute('role', 'group');
    this.card.setAttribute('aria-label', 'Guided tour');
    this.card.setAttribute('aria-live', 'polite');
    this.card.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && (this.hoverPaused = true));
    this.card.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && (this.hoverPaused = false));
    root.append(this.spot, this.card);
    this.doc.body.append(root);
    this.root = root;
  }

  private setPaused(p: boolean): void {
    if (!this.root || this.userPaused === p) return;
    this.userPaused = p;
    const b = this.card.querySelector('.tour__pp');
    if (b) {
      b.textContent = p ? '▶' : '❚❚';
      b.setAttribute('aria-label', p ? 'Resume the tour' : 'Pause the tour');
    }
  }

  private go(n: number): void {
    if (!this.root) return;
    if (n < 0) n = 0;
    if (n >= this.steps.length) n = this.steps.length; // one past the last step = the summary card
    this.i = n;
    this.elapsed = 0;
    this.last = performance.now();
    window.clearTimeout(this.typing);

    if (n === this.steps.length) {
      this.showSummary();
      return;
    }
    const s = this.steps[n];
    const target = this.doc.querySelector<HTMLElement>(s.target);
    target?.scrollIntoView({ behavior: this.calm ? 'auto' : 'smooth', block: 'start' });

    const c = this.card;
    c.replaceChildren();
    this.bar = this.el('i', '');
    const bar = this.el('div', 'tour__bar');
    bar.append(this.bar);
    const head = this.el('p', 'tour__n');
    head.append(this.el('b', '', String(n + 1)), ` / ${this.steps.length}`);
    const title = this.el('h3', 'tour__t', s.title);
    const text = this.el('p', 'tour__p');
    const ctl = this.el('div', 'tour__ctl');
    ctl.append(
      this.btn('tour__b', 'Previous', '‹', () => this.go(this.i - 1)),
      this.btn('tour__b tour__pp', this.userPaused ? 'Resume the tour' : 'Pause the tour', this.userPaused ? '▶' : '❚❚', () => this.setPaused(!this.userPaused)),
      this.btn('tour__b', 'Next', '›', () => this.go(this.i + 1)),
      this.btn('tour__b tour__x', 'Close the tour', '✕', () => this.stop()),
    );
    const dots = this.el('div', 'tour__dots');
    this.steps.forEach((st, k) => {
      const d = this.btn('tour__dot' + (k === n ? ' on' : k < n ? ' done' : ''), `Go to: ${st.title}`, '', () => this.go(k));
      dots.append(d);
    });
    c.append(bar, head, title, text, ctl, dots);
    c.focus({ preventScroll: true });
    this.typeInto(text, s.text);
  }

  private typeInto(el: HTMLElement, full: string): void {
    if (this.calm) {
      el.textContent = full;
      return;
    }
    const caret = this.el('span', 'tcaret');
    caret.setAttribute('aria-hidden', 'true');
    let k = 0;
    const tick = () => {
      k = Math.min(full.length, k + 2);
      el.textContent = full.slice(0, k);
      if (k < full.length) {
        el.append(caret);
        this.typing = window.setTimeout(tick, 16);
      }
    };
    tick();
  }

  private showSummary(): void {
    const c = this.card;
    c.replaceChildren();
    const summary = buildSummary();
    const head = this.el('p', 'tour__n');
    head.append(this.el('b', '', '✓'), ' That is the whole portfolio');
    const title = this.el('h3', 'tour__t', 'Shortlist summary');
    const pre = this.el('pre', 'tour__sum', summary);
    const row = this.el('div', 'tour__row');
    const copy = this.btn('tour__act tour__act--main', 'Copy the summary', 'Copy summary', async () => {
      try {
        await navigator.clipboard.writeText(summary);
        copy.textContent = 'Copied ✓';
      } catch {
        copy.textContent = 'Copy not allowed here';
      }
      window.setTimeout(() => (copy.textContent = 'Copy summary'), 1800);
    });
    const link = (label: string, href: string) => {
      const a = this.el('a', 'tour__act', label);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      return a;
    };
    row.append(
      copy,
      link('LinkedIn ↗', PROFILE.links.linkedin),
      link('Resume ↗', PROFILE.links.resume),
      this.btn('tour__act', 'Match a job description with his skills', 'Match a job', () => {
        this.stop();
        window.setTimeout(() => this.doc.dispatchEvent(new Event(JD_EVENT)), 350);
      }),
    );
    const ctl = this.el('div', 'tour__ctl');
    ctl.append(
      this.btn('tour__b', 'Previous', '‹', () => this.go(this.steps.length - 1)),
      this.btn('tour__b', 'Replay the tour', '↻', () => this.go(0)),
      this.btn('tour__b tour__x', 'Close the tour', '✕', () => this.stop()),
    );
    c.append(head, title, pre, row, ctl);
    (row.firstChild as HTMLElement).focus({ preventScroll: true });
    this.spot.style.opacity = '0';
  }

  /** every frame: move the spotlight to the current section and run the auto-advance timer */
  private readonly frame = (now: number): void => {
    if (!this.root) return;
    const dt = now - this.last;
    this.last = now;
    const s = this.steps[this.i];
    if (s) {
      if (!this.userPaused && !this.hoverPaused) {
        this.elapsed += dt;
        if (this.elapsed >= s.ms) this.go(this.i + 1);
      }
      if (this.bar) this.bar.style.width = `${Math.min(100, (this.elapsed / s.ms) * 100)}%`;
      const t = this.doc.querySelector<HTMLElement>(s.target);
      if (t) {
        const r = t.getBoundingClientRect();
        const vh = window.innerHeight;
        const top = Math.max(r.top, 8);
        const bottom = Math.min(r.bottom, vh - 8);
        const vis = bottom - top > 40 && r.right > 0 && r.left < window.innerWidth;
        this.spot.style.opacity = vis ? '1' : '0';
        this.spot.style.transform = `translate(${Math.max(r.left, 8)}px,${top}px)`;
        this.spot.style.width = `${Math.max(0, Math.min(r.right, window.innerWidth - 8) - Math.max(r.left, 8))}px`;
        this.spot.style.height = `${Math.max(0, bottom - top)}px`;
      }
    }
    this.raf = requestAnimationFrame(this.frame);
  };
}
