import { PROFILE } from '../data/portfolio.data';
import { SAMPLE_JD, analyze, JdReport } from './jd-match';

/**
 * The "Match a job" dialog: a recruiter pastes a job description and gets a skill-match report built by jd-match.ts.
 * Plain DOM (no framework) so it can be opened from the dock, from the Ask assistant or from anywhere else.
 */
export class JdPanel {
  private root: HTMLElement | null = null;
  private opener: HTMLElement | null = null;

  constructor(private readonly doc: Document) {}

  get isOpen(): boolean {
    return !!this.root;
  }

  open(): void {
    if (this.root) return;
    this.opener = this.doc.activeElement as HTMLElement | null;
    const root = this.doc.createElement('div');
    root.className = 'jd';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'jd-t');
    root.innerHTML =
      '<div class="jd__card">' +
      '<header class="jd__head"><div><p class="jd__tag">For recruiters</p><h2 id="jd-t">Match this portfolio with your job</h2></div>' +
      '<button type="button" class="jd__x" aria-label="Close"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>' +
      '<p class="jd__sub">Paste a job description. The match is computed in your browser from what this portfolio says — nothing is sent anywhere. It is a keyword match, not an AI model and not a hiring decision.</p>' +
      '<div class="jd__in"><label class="sr-only" for="jd-ta">Job description</label>' +
      '<textarea id="jd-ta" rows="8" maxlength="6000" placeholder="Paste the job description or the requirements here…"></textarea>' +
      '<div class="jd__row"><button type="button" class="jd__go">Analyse match <span aria-hidden="true">→</span></button><button type="button" class="jd__sample">Try a sample</button></div></div>' +
      '<div class="jd__out" aria-live="polite" hidden></div></div>';
    this.doc.body.append(root);
    this.root = root;
    this.doc.documentElement.classList.add('jd-lock');

    const q = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
    const ta = q<HTMLTextAreaElement>('textarea');
    root.addEventListener('mousedown', (e) => e.target === root && this.close());
    q('.jd__x').addEventListener('click', () => this.close());
    q('.jd__sample').addEventListener('click', () => {
      ta.value = SAMPLE_JD;
      ta.focus();
    });
    q('.jd__go').addEventListener('click', () => this.run(ta.value));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') this.run(ta.value);
    });
    window.setTimeout(() => ta.focus({ preventScroll: true }), 80);
  }

  close(): void {
    const r = this.root;
    if (!r) return;
    this.root = null;
    this.doc.documentElement.classList.remove('jd-lock');
    r.classList.add('jd--out');
    window.setTimeout(() => r.remove(), 250);
    this.opener?.focus?.({ preventScroll: true });
  }

  private chips(title: string, items: string[], kind: string): string {
    if (!items.length) return '';
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return `<div class="jd__grp"><h3>${title}</h3><p>${items.map((i, k) => `<span class="jd__chip jd__chip--${kind}" style="--i:${k}">${esc(i)}</span>`).join('')}</p></div>`;
  }

  private run(jd: string): void {
    const root = this.root as HTMLElement;
    const out = root.querySelector('.jd__out') as HTMLElement;
    if (jd.trim().length < 12) {
      out.hidden = false;
      out.innerHTML = '<p class="jd__note">Paste a few lines of the job description first.</p>';
      return;
    }
    const r: JdReport = analyze(jd);
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    if (!r.found) {
      out.hidden = false;
      out.innerHTML =
        '<p class="jd__note">I could not recognise any technologies in that text. Paste the requirements / skills section of the job description.</p>';
      return;
    }
    const below = !!r.years && r.years.has < r.years.asked;
    const years = r.years
      ? `<p class="jd__yrs">Experience asked: <b>${r.years.asked}+ years</b> · ${esc(PROFILE.name)} has <b>${esc(PROFILE.years)} years</b>${below ? ' — slightly below the ask.' : '.'}</p>`
      : '';
    const projects = r.projects.length
      ? `<div class="jd__grp"><h3>Most relevant work</h3><ul class="jd__proj">${r.projects
          .map((p) => `<li><b>${esc(p.client ?? p.title)}</b><span>${esc(p.hits.join(' · '))}</span></li>`)
          .join('')}</ul></div>`
      : '';
    out.hidden = false;
    out.innerHTML =
      `<div class="jd__score"><div class="jd__ring" style="--p:0"><b>0%</b></div><div><h3>${esc(r.verdict)}</h3>` +
      `<p>${r.matched.length} matched · ${r.learning.length} learning · ${r.missing.length} not listed — out of ${r.found} technologies found.</p></div></div>` +
      this.chips('Matched', r.matched, 'ok') +
      this.chips('Currently learning', r.learning, 'learn') +
      this.chips('Not listed in the portfolio', r.missing, 'gap') +
      years +
      projects +
      `<div class="jd__row"><button type="button" class="jd__copy">Copy summary</button>` +
      `<a class="jd__link" href="${PROFILE.links.linkedin}" target="_blank" rel="noopener">Contact on LinkedIn ↗</a></div>`;
    out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

    // the ring counts up to the score
    const ring = out.querySelector('.jd__ring') as HTMLElement;
    const num = ring.querySelector('b') as HTMLElement;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = calm ? 1 : Math.min(1, (now - t0) / 900);
      const v = Math.round(r.score * (1 - Math.pow(1 - k, 3)));
      ring.style.setProperty('--p', String(v));
      num.textContent = `${v}%`;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);

    const copy = out.querySelector('.jd__copy') as HTMLButtonElement;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(r.text);
        copy.textContent = 'Copied ✓';
      } catch {
        copy.textContent = 'Copy not allowed here';
      }
      window.setTimeout(() => (copy.textContent = 'Copy summary'), 1800);
    });
  }
}
