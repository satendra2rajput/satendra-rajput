/**
 * Opening sequence of the home page (hard load only, never with reduced-motion — it is started by
 * PageBuildService.start() and shares its `html.ib-gate`):
 *
 *   1. full-screen splash: "Welcome to my portfolio" is typed, then the next goal
 *      "AI-Enabled Software Engineer → Applied AI Engineer"; the portrait rises at the bottom of the screen
 *   2. a popup asks "Are you sure you want to see the details of this portfolio?" — "Yes, show me" continues,
 *      "Not now" closes the popup and leaves a "Show details" button to open it again
 *   3. a second popup asks for the visitor's name (optional) — VisitorFlyer later flies it across the screen
 *   4. the splash slides away; the page is revealed (the cursor build intro takes over the rest)
 *   5. the hero portrait rises from the bottom of its card, the badges pop in, and the bio types itself
 *
 * The hero bio (.lead) and the portrait card (.pcard) carry `data-ib-skip` so the cursor build leaves them alone.
 * Clicking the splash / Esc finishes the typing at once; "Skip intro" (or the end of the build) fires FINISH_EVENT,
 * which completes the bio and the rise immediately.
 */
export const FINISH_EVENT = 'ib:finish';
/** fire on `document` to make the cursor intro finish right now (the guided tour needs every section built) */
export const SKIP_NOW_EVENT = 'ib:skip-now';
/** sessionStorage flag: the welcome has been seen in this tab, so a reload goes straight to the page (index.html reads it too) */
export const WELCOME_KEY = 'sr-welcome';

/** Shows the welcome again: forgets the flag and reloads (drops a ?intro= override from the URL). */
export function replayWelcome(): void {
  try {
    sessionStorage.removeItem(WELCOME_KEY);
  } catch {
    /* ignore */
  }
  const url = new URL(location.href);
  url.searchParams.delete('intro');
  if (url.href === location.href) location.reload();
  else location.assign(url.href);
}
/** fired when the splash starts sliding away (the page is now visible) — other widgets (the Ask button) wait for it */
export const INTRO_REVEAL_EVENT = 'gi:revealed';

const WELCOME = 'Welcome to my portfolio';
const PORTRAIT_SRC = 'assets/images/welcome-portrait.webp';
const GOAL_FROM = 'AI-Enabled Software Engineer';
const GOAL_TO = 'Applied AI Engineer';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** a little human jitter so it reads as typing, not a metronome */
const jitter = (ms: number) => ms * (0.65 + Math.random() * 0.7);

export class GoalIntro {
  private overlay: HTMLElement | null = null;
  private skipped = false;
  private fast = false;
  private anims: Animation[] = [];
  private bio: { el: HTMLElement; nodes: Text[]; texts: string[] } | null = null;
  private bioCaret: HTMLElement | null = null;

  constructor(private readonly doc: Document) {}

  /* ------------------------------------------------------------- splash */

  /**
   * Full-screen opening: "Welcome" → "Next goal" typing → portrait rises at the bottom → the visitor is asked
   * whether they want the details of the portfolio, then what to call them. Resolves with the name ('' when skipped)
   * once they continue (the splash still covers the page; call exit() to slide it away).
   */
  async play(): Promise<string> {
    // from here on this class owns the page gate: the 6 s fail-safe from index.html must not open the page under the splash
    window.clearTimeout((window as unknown as { __ibGate?: number }).__ibGate);
    this.prepareBio();
    const root = this.doc.documentElement;
    root.classList.add('gi-lock');
    this.toTop();

    const o = this.doc.createElement('div');
    o.className = 'gi';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-modal', 'true');
    o.setAttribute('aria-label', 'Welcome');
    o.innerHTML =
      `<p class="sr-only">${WELCOME}. Next goal: ${GOAL_FROM} to ${GOAL_TO}. Are you sure you want to see the details of this portfolio?</p>` +
      '<div class="gi__in">' +
      '<p class="gi__w" aria-hidden="true"></p>' +
      '<div class="gi__goal" aria-hidden="true"><p class="gi__kicker">Next goal</p>' +
      '<p class="gi__a"></p><p class="gi__arrow">→</p><p class="gi__b"></p></div>' +
      '<button type="button" class="gi__again" hidden>Show details <span aria-hidden="true">→</span></button></div>' +
      '<div class="gi__ph" aria-hidden="true">' +
      `<img src="${PORTRAIT_SRC}" alt="" width="900" height="900" decoding="async" />` +
      '<span class="gi__cap"><i></i>Satendra Rajput</span></div>' +
      '<button type="button" class="gi__skip">Skip typing</button>' +
      '<div class="gi__pop" hidden><div class="gi__card" role="alertdialog" aria-modal="true" aria-labelledby="gi-q-t" aria-describedby="gi-q-d">' +
      '<p class="gi__tag">Before you continue</p>' +
      '<h2 id="gi-q-t">Are you sure you want to see the details of this portfolio?</h2>' +
      '<p id="gi-q-d">Experience, skills, projects and npm packages are inside.</p>' +
      '<div class="gi__btns"><button type="button" class="gi__go">Yes, show me <span aria-hidden="true">→</span></button>' +
      '<button type="button" class="gi__no">Not now</button></div></div></div>' +
      '<div class="gi__pop gi__pop--name" hidden><form class="gi__card" aria-labelledby="gi-n-t">' +
      '<p class="gi__tag">One more thing</p><h2 id="gi-n-t">What should I call you?</h2>' +
      '<label class="sr-only" for="gi-n-i">Your name</label>' +
      '<input id="gi-n-i" class="gi__name" type="text" maxlength="24" autocomplete="given-name" placeholder="Your name" />' +
      '<div class="gi__btns"><button type="submit" class="gi__cont">Continue <span aria-hidden="true">→</span></button>' +
      '<button type="button" class="gi__skipname">Skip</button></div></form></div>';
    this.doc.body.appendChild(o);
    this.overlay = o;

    const skip = () => (this.skipped = true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skip();
    };
    o.addEventListener('click', (e) => {
      if (!(e.target as HTMLElement).closest('.gi__go')) skip();
    });
    window.addEventListener('keydown', onKey);

    const q = (sel: string) => o.querySelector(sel) as HTMLElement;
    const goBtn = q('.gi__go') as HTMLButtonElement;

    await sleep(350);
    await this.typeLine(q('.gi__w'), WELCOME, 78, false);
    q('.gi__ph').classList.add('on'); // the portrait starts rising once "Welcome" is on screen
    await this.wait(650);
    q('.gi__goal').classList.add('on');
    await this.wait(450);
    await this.typeLine(q('.gi__a'), GOAL_FROM, 44, false);
    await this.wait(380);
    q('.gi__arrow').classList.add('on');
    await this.wait(300);
    await this.typeLine(q('.gi__b'), GOAL_TO, 60, false);
    await this.wait(700);

    // the question pops open as a dialog: nothing continues until the visitor answers "Yes"
    window.removeEventListener('keydown', onKey);
    q('.gi__skip').remove();
    const pop = q('.gi__pop');
    const again = q('.gi__again');
    const noBtn = q('.gi__no') as HTMLButtonElement;
    const open = () => {
      again.hidden = true;
      pop.hidden = false;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          pop.classList.add('on');
          goBtn.focus({ preventScroll: true });
        }),
      );
    };
    const close = () => {
      pop.classList.remove('on');
      window.setTimeout(() => (pop.hidden = true), 400);
      again.hidden = false;
      again.focus({ preventScroll: true });
    };
    await this.wait(700);
    await new Promise<void>((resolve) => {
      const onPopKey = (e: KeyboardEvent) => {
        if (pop.hidden) return;
        if (e.key === 'Escape') close();
        if (e.key === 'Tab') {
          // keep the focus inside the dialog
          const first = e.shiftKey ? goBtn : noBtn;
          const last = e.shiftKey ? noBtn : goBtn;
          if (this.doc.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        }
      };
      window.addEventListener('keydown', onPopKey);
      goBtn.addEventListener('click', () => {
        try {
          sessionStorage.setItem(WELCOME_KEY, 'seen');
        } catch {
          /* private mode etc. — the welcome simply shows again next time */
        }
        window.removeEventListener('keydown', onPopKey);
        pop.classList.remove('on');
        window.setTimeout(() => (pop.hidden = true), 400);
        resolve();
      });
      noBtn.addEventListener('click', close);
      again.addEventListener('click', open);
      open();
    });
    // second popup: what should we call the visitor? (used only for the flying name — never stored)
    const name = await this.askName(o);
    // the page must open on the hero banner, whatever scroll position the browser restored — and this has to happen
    // before PageBuilder starts, because it builds what is on screen first
    this.toTop();
    return name;
  }

  private askName(o: HTMLElement): Promise<string> {
    const pop = o.querySelector('.gi__pop--name') as HTMLElement;
    const form = pop.querySelector('form') as HTMLFormElement;
    const input = pop.querySelector('input') as HTMLInputElement;
    const skip = pop.querySelector('.gi__skipname') as HTMLButtonElement;
    window.setTimeout(() => {
      pop.hidden = false;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          pop.classList.add('on');
          input.focus({ preventScroll: true });
        }),
      );
    }, 450);
    return new Promise<string>((resolve) => {
      const done = (value: string) => {
        window.removeEventListener('keydown', onKey);
        pop.classList.remove('on');
        resolve(value.trim().replace(/\s+/g, ' ').slice(0, 24));
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') done('');
      };
      window.addEventListener('keydown', onKey);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        done(input.value);
      });
      skip.addEventListener('click', () => done(''));
    });
  }

  /** Instantly (no smooth scrolling) back to the top of the page. */
  private toTop(): void {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const root = this.doc.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
  }

  /** Slides the splash up and away. */
  exit(): void {
    this.doc.documentElement.classList.remove('gi-lock');
    this.doc.dispatchEvent(new Event(INTRO_REVEAL_EVENT));
    const o = this.overlay;
    if (!o) return;
    this.overlay = null;
    o.classList.add('out');
    window.setTimeout(() => o.remove(), 1100);
  }

  private async wait(ms: number): Promise<void> {
    await sleep(this.skipped ? Math.min(ms, 120) : ms);
  }

  /** Types `text` into `el` with a blinking caret; the caret stays only when `keepCaret` is true. */
  private async typeLine(el: HTMLElement, text: string, ms: number, keepCaret: boolean): Promise<void> {
    const node = this.doc.createTextNode('');
    const caret = this.doc.createElement('span');
    caret.className = 'gi__caret';
    el.append(node, caret);
    for (let i = 0; i < text.length; i++) {
      node.data = this.skipped ? text : text.slice(0, i + 1);
      if (this.skipped) break;
      await sleep(jitter(ms));
    }
    node.data = text;
    if (!keepCaret) caret.remove();
  }

/* ------------------------------------------------------------- hero reveal */

  /** Call right after the page was shown: portrait rises from the bottom, badges pop, bio types. */
  reveal(): void {
    this.doc.addEventListener(FINISH_EVENT, () => this.finishAll(), { once: true });

    const portrait = this.doc.querySelector<HTMLElement>('.hero .portrait');
    if (portrait) {
      this.anims.push(
        portrait.animate(
          [
            { opacity: 0, transform: 'translateY(64%)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 1900, delay: 450, easing: 'cubic-bezier(0.22, 0.85, 0.3, 1)', fill: 'backwards' },
        ),
      );
    }
    this.doc.querySelectorAll<HTMLElement>('.hero .badge').forEach((badge, i) => {
      this.anims.push(
        badge.animate(
          [
            { opacity: 0, transform: 'translateY(16px) scale(0.6)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 700, delay: 1250 + i * 140, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'backwards' },
        ),
      );
    });
    void this.typeBio(700);
  }

  /** Empties the bio (keeping its height) so it can be typed after the splash. */
  private prepareBio(): void {
    const el = this.doc.querySelector<HTMLElement>('.hero .lead');
    if (!el) return;
    const nodes: Text[] = [];
    const walker = this.doc.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n as Text);
    el.style.minHeight = `${el.offsetHeight}px`;
    this.bio = { el, nodes, texts: nodes.map((n) => n.data) };
    for (const n of nodes) n.data = '';
  }

  private async typeBio(startDelay: number): Promise<void> {
    const bio = this.bio;
    if (!bio) return;
    await sleep(startDelay);
    const caret = this.doc.createElement('span');
    caret.className = 'tcaret';
    caret.setAttribute('aria-hidden', 'true');
    this.bioCaret = caret;

    for (let k = 0; k < bio.nodes.length && !this.fast; k++) {
      const node = bio.nodes[k];
      const text = bio.texts[k];
      node.after(caret);
      for (let i = 0; i < text.length && !this.fast; i++) {
        node.data = text.slice(0, i + 1);
        const ch = text[i];
        await sleep(jitter(ch === '.' || ch === ',' ? 150 : ch === ' ' ? 34 : 24));
      }
    }
    this.finishBio();
    // let the caret blink a moment, then drop it
    window.setTimeout(() => caret.remove(), 1400);
  }

  private finishBio(): void {
    const bio = this.bio;
    if (!bio) return;
    bio.nodes.forEach((n, i) => (n.data = bio.texts[i]));
    bio.el.style.minHeight = '';
  }

  /** "Skip intro" / end of the build: everything on the hero is final right now. */
  private finishAll(): void {
    this.fast = true;
    this.finishBio();
    this.bioCaret?.remove();
    for (const a of this.anims) {
      try {
        a.finish();
      } catch {
        /* harmless */
      }
    }
  }
}
