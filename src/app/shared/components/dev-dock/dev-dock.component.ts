import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { INTRO_REVEAL_EVENT, replayWelcome } from '../../../core/services/goal-intro';
import { JdPanel } from '../../../core/services/jd-panel';
import { PortfolioTour, TOUR_EVENT } from '../../../core/services/tour';
import { XRay } from '../../../core/services/xray';

/** custom events the Ask assistant fires ("show me the x-ray", "match a job") */
export const XRAY_EVENT = 'sr:xray';
export const JD_EVENT = 'sr:jd';

/**
 * A tiny dock (bottom-right) with two tools you will not find on a normal portfolio:
 *  - X-ray: shows the Angular components, data sources and live stats behind this page (core/services/xray.ts)
 *  - Match a job: a recruiter pastes a job description and gets a skill-match report (jd-match.ts / jd-panel.ts)
 * Like the Ask button it only appears once the opening splash has gone.
 */
@Component({
  selector: 'app-dev-dock',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (ready()) {
      <div class="dd" role="toolbar" aria-label="Developer and recruiter tools">
        @if (nudge()) {
          <button type="button" class="dd__nudge" (click)="startTour()">New here? Take the 60-second tour <span aria-hidden="true">▸</span></button>
        }
        <button type="button" class="dd__b dd__b--tour" (click)="startTour()" aria-label="Take the 60-second tour">
          <span class="dd__l">60-second tour</span>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
        </button>
        <button type="button" class="dd__b" (click)="toggleXray()" [attr.aria-pressed]="xrayOn()" [attr.aria-label]="xrayOn() ? 'Exit X-ray' : 'X-ray this site'">
          <span class="dd__l">{{ xrayOn() ? 'Exit X-ray' : 'X-ray this site' }}</span>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></svg>
        </button>
        <button type="button" class="dd__b" (click)="openJd()" aria-label="Match a job">
          <span class="dd__l">Match a job</span>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" /></svg>
        </button>
        <button type="button" class="dd__b" (click)="replay()" aria-label="Replay the welcome">
          <span class="dd__l">Replay welcome</span>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
        </button>
      </div>
    }
  `,
})
export class DevDockComponent {
  protected readonly ready = signal(false);
  protected readonly xrayOn = signal(false);
  /** a one-time hint next to the tour button (once per tab) */
  protected readonly nudge = signal(false);
  private xray?: XRay;
  private jd?: JdPanel;
  private tour?: PortfolioTour;

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    document.addEventListener(XRAY_EVENT, () => this.toggleXray());
    document.addEventListener(JD_EVENT, () => this.openJd());
    document.addEventListener(TOUR_EVENT, () => this.startTour());
    if (!document.documentElement.classList.contains('ib-gate')) {
      this.show();
      return;
    }
    document.addEventListener(INTRO_REVEAL_EVENT, () => this.show(), { once: true });
    window.setTimeout(() => this.show(), 60000); // fail-safe
  }

  private show(): void {
    if (this.ready()) return;
    this.ready.set(true);
    // after a few seconds, point visitors to the tour once per tab (it is hidden again after a while or on any click)
    let seen = false;
    try {
      seen = sessionStorage.getItem('sr-tour-nudge') === '1';
      sessionStorage.setItem('sr-tour-nudge', '1');
    } catch {
      /* no storage: the hint just shows once per page load */
    }
    if (seen) return;
    window.setTimeout(() => {
      this.nudge.set(true);
      window.setTimeout(() => this.nudge.set(false), 9000);
    }, 5000);
  }

  protected toggleXray(): void {
    this.xray ??= new XRay(document, () => this.xrayOn.set(false));
    this.xray.toggle();
    this.xrayOn.set(this.xray.isOn);
  }

  protected startTour(): void {
    this.nudge.set(false);
    this.tour ??= new PortfolioTour(document);
    void this.tour.start();
  }

  protected replay(): void {
    replayWelcome();
  }

  protected openJd(): void {
    this.jd ??= new JdPanel(document);
    this.jd.open();
  }
}
