import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  PLATFORM_ID,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ASK_LLM } from '../../../core/config/ask.config';
import { AskLink, STARTERS, answer } from '../../../core/services/ask-engine';
import { LlmTurn, buildContext, streamLlm } from '../../../core/services/ask-llm';
import { ThemeService } from '../../../core/services/theme.service';
import { INTRO_REVEAL_EVENT, replayWelcome } from '../../../core/services/goal-intro';
import { TOUR_EVENT } from '../../../core/services/tour';
import { JD_EVENT, XRAY_EVENT } from '../dev-dock/dev-dock.component';

interface Msg {
  role: 'user' | 'bot';
  text: string;
  links?: AskLink[];
  /** in-page "Go to …" buttons */
  jumps?: AskLink[];
  /** the text came from the optional AI endpoint (not the offline engine) */
  ai?: boolean;
  /** still thinking / streaming */
  typing?: boolean;
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * "Ask Satendra" — a floating assistant. Questions are answered by ask-engine.ts from the portfolio's own data
 * (no server, nothing leaves the browser) and streamed in like a chat reply.
 * Opens with the button, "/" or Ctrl/⌘+K; Esc closes. Appears once the opening splash has gone.
 */
@Component({
  selector: 'app-ask',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (ready()) {
      <button
        type="button"
        class="ask-fab"
        aria-label="Ask Satendra"
        (click)="toggle()"
        [attr.aria-expanded]="open()"
        aria-controls="ask-panel"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
          <path d="M19 15l.7 1.8L21.5 17.5l-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z" />
        </svg>
        <span>Ask Satendra</span>
        <kbd aria-hidden="true">/</kbd>
      </button>
    }
    @if (open()) {
      <section id="ask-panel" class="ask" role="dialog" aria-label="Ask Satendra">
        <header class="ask__head">
          <img src="assets/images/satendra.webp" alt="" width="40" height="40" />
          <div>
            <strong>Ask Satendra</strong>
            <small>{{ llmOn ? 'AI answers · your question is sent to a server' : 'Answers come from this portfolio — no server' }}</small>
          </div>
          <button type="button" class="ask__x" (click)="close()" aria-label="Close">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>

        <div class="ask__log" #log aria-live="polite">
          <div class="ask__m ask__m--bot">
            Hi! Ask me anything about Satendra's experience, skills, projects or npm packages.
          </div>
          @for (m of msgs(); track $index) {
            <div class="ask__m" [class.ask__m--user]="m.role === 'user'" [class.ask__m--bot]="m.role === 'bot'" (click)="skip()">
              @if (m.typing && !m.text) {
                <span class="ask__dots" aria-label="Thinking"><i></i><i></i><i></i></span>
              } @else {
                {{ m.text }}@if (m.typing) {<span class="tcaret" aria-hidden="true"></span>}
              }
              @if (m.ai && !m.typing) {
                <span class="ask__ai">AI answer · from the portfolio data</span>
              }
              @if ((m.links?.length || m.jumps?.length) && !m.typing) {
                <span class="ask__links">
                  @for (j of m.jumps; track j.href) {
                    <button type="button" class="ask__jump" (click)="jump(j.href)">{{ j.label }} ↓</button>
                  }
                  @for (l of m.links; track l.href) {
                    <a [href]="l.href" target="_blank" rel="noopener">{{ l.label }} ↗</a>
                  }
                </span>
              }
            </div>
          }
        </div>

        <div class="ask__chips">
          @for (c of chips(); track c) {
            <button type="button" (click)="ask(c)" [disabled]="busy()">{{ c }}</button>
          }
        </div>

        <form class="ask__form" (submit)="submit($event)">
          <input
            #inp
            type="text"
            name="q"
            maxlength="160"
            autocomplete="off"
            placeholder="Ask about experience, skills, npm…"
            aria-label="Your question"
            [value]="draft()"
            (input)="draft.set(inp.value)"
            (keydown.arrowup)="recall($event)"
          />
          @if (busy()) {
            <button type="button" class="ask__send ask__send--stop" aria-label="Stop typing, show the full answer" (click)="skip()">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2.5" /></svg>
            </button>
          } @else {
            <button type="submit" class="ask__send" aria-label="Send" [disabled]="!draft().trim()">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          }
        </form>
      </section>
    }
  `,
})
export class AskComponent {
  protected readonly ready = signal(false);
  protected readonly open = signal(false);
  protected readonly msgs = signal<Msg[]>([]);
  protected readonly chips = signal<string[]>(STARTERS);
  protected readonly draft = signal('');
  protected readonly busy = signal(false);
  /** true when ask.config.ts points at an AI endpoint */
  protected readonly llmOn = !!ASK_LLM.endpoint;
  private llmHistory: LlmTurn[] = [];
  private ctrl?: AbortController;

  private readonly theme = inject(ThemeService);
  private readonly history: string[] = [];
  private recallAt = -1;
  private readonly log = viewChild<ElementRef<HTMLElement>>('log');
  private readonly inp = viewChild<ElementRef<HTMLInputElement>>('inp');
  private skipping = false;

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const html = document.documentElement;
    // while the opening splash / cursor intro is running the button stays hidden
    if (!html.classList.contains('ib-gate')) {
      this.ready.set(true);
      return;
    }
    document.addEventListener(INTRO_REVEAL_EVENT, () => this.ready.set(true), { once: true });
    window.setTimeout(() => this.ready.set(true), 60000); // fail-safe
  }

  protected toggle(): void {
    this.open() ? this.close() : this.openPanel();
  }

  private openPanel(): void {
    this.open.set(true);
    window.setTimeout(() => this.inp()?.nativeElement.focus({ preventScroll: true }), 60);
  }

  protected close(): void {
    this.open.set(false);
    // hand the focus back to the button that opened the panel
    window.setTimeout(() => document.querySelector<HTMLElement>('.ask-fab')?.focus({ preventScroll: true }), 0);
  }

  /** "Go to …": scrolls to a section; on phones the panel gets out of the way first */
  protected jump(href: string): void {
    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;
    if (window.matchMedia('(max-width: 520px)').matches) this.open.set(false);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }

  /** ArrowUp in an empty (or recalled) input brings back the previous questions */
  protected recall(e: Event): void {
    if (!this.history.length) return;
    if (this.draft() && this.recallAt === -1) return;
    e.preventDefault();
    this.recallAt = Math.min(this.history.length - 1, this.recallAt + 1);
    this.draft.set(this.history[this.history.length - 1 - this.recallAt]);
  }

  @HostListener('document:keydown', ['$event'])
  protected onKey(e: KeyboardEvent): void {
    if (!this.ready()) return;
    if (e.key === 'Escape' && this.open()) {
      this.close();
      return;
    }
    const t = e.target as HTMLElement | null;
    const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if ((e.key === '/' && !typing && !e.ctrlKey && !e.metaKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      this.open() ? this.inp()?.nativeElement.focus() : this.openPanel();
    }
  }

  protected submit(e: Event): void {
    e.preventDefault();
    void this.ask(this.draft());
  }

  /** a click on a message that is still being typed shows it at once */
  protected skip(): void {
    this.skipping = true;
    this.ctrl?.abort(); // an AI answer that is still streaming stops where it is
  }

  protected async ask(question: string): Promise<void> {
    const q = question.trim();
    if (!q || this.busy()) return;
    this.busy.set(true);
    this.skipping = false;
    this.history.push(q);
    this.recallAt = -1;
    this.draft.set('');
    this.chips.set([]);
    this.msgs.update((m) => [...m, { role: 'user', text: q }, { role: 'bot', text: '', typing: true }]);
    this.scrollDown();

    const a = answer(q);
    await sleep(520); // "thinking"
    const idx = this.msgs().length - 1;
    const set = (patch: Partial<Msg>) => this.msgs.update((m) => m.map((x, i) => (i === idx ? { ...x, ...patch } : x)));

    // optional AI mode: real LLM answer, streamed. Commands stay offline; any failure falls back to the offline answer below.
    let text = a.text;
    let ai = false;
    if (this.llmOn && !a.act) {
      this.ctrl = new AbortController();
      try {
        text = await streamLlm({
          endpoint: ASK_LLM.endpoint,
          question: q,
          history: this.llmHistory,
          context: buildContext(),
          timeoutMs: ASK_LLM.timeoutMs,
          signal: this.ctrl.signal,
          onText: (t) => {
            set({ text: t, typing: true });
            this.scrollDown();
          },
        });
        ai = true;
        this.llmHistory = [...this.llmHistory, { role: 'user' as const, text: q }, { role: 'assistant' as const, text }].slice(-6);
      } catch {
        text = a.text;
        set({ text: '', typing: true });
      }
      this.ctrl = undefined;
    }
    if (!ai) {
      for (let i = 0; i < text.length && !this.skipping; ) {
        i = Math.min(text.length, i + 2);
        set({ text: text.slice(0, i), typing: true });
        this.scrollDown();
        await sleep(text[i - 1] === '\n' ? 90 : 14);
      }
    }
    set({ text, typing: false, ai, links: a.links, jumps: a.jumps });
    if (a.act === 'theme-dark') this.theme.set('dark');
    else if (a.act === 'theme-light') this.theme.set('light');
    else if (a.act === 'theme-toggle') this.theme.toggle();
    else if (a.act === 'tour') {
      this.close();
      window.setTimeout(() => document.dispatchEvent(new Event(TOUR_EVENT)), 350);
    } else if (a.act === 'replay') window.setTimeout(() => replayWelcome(), 900);
    else if (a.act === 'xray' || a.act === 'jd') {
      this.close();
      window.setTimeout(() => document.dispatchEvent(new Event(a.act === 'xray' ? XRAY_EVENT : JD_EVENT)), 350);
    }
    if (a.go) window.setTimeout(() => this.jump(a.go as string), 350);
    this.chips.set(a.follow);
    this.busy.set(false);
    this.scrollDown();
    this.inp()?.nativeElement.focus({ preventScroll: true });
  }

  private scrollDown(): void {
    requestAnimationFrame(() => {
      const el = this.log()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}
