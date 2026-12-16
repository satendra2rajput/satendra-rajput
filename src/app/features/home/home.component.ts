import { ChangeDetectionStrategy, Component, afterNextRender, inject } from '@angular/core';
import { PageBuildService } from '../../core/services/page-build.service';
import { SeoService } from '../../core/services/seo.service';
import { SpotlightDirective } from '../../shared/directives/spotlight.directive';
import { AskComponent } from '../../shared/components/ask/ask.component';
import { DevDockComponent } from '../../shared/components/dev-dock/dev-dock.component';
import { MarqueeComponent } from '../../shared/components/marquee/marquee.component';
import { AboutComponent } from '../portfolio/about/about.component';
import { ContactComponent } from '../portfolio/contact/contact.component';
import { ExperienceComponent } from '../portfolio/experience/experience.component';
import { HeroComponent } from '../portfolio/hero/hero.component';
import { SkillsComponent } from '../portfolio/skills/skills.component';
import { WorkComponent } from '../portfolio/work/work.component';

@Component({
  selector: 'app-home',
  imports: [
    SpotlightDirective,
    AskComponent,
    DevDockComponent,
    HeroComponent,
    MarqueeComponent,
    ExperienceComponent,
    SkillsComponent,
    WorkComponent,
    AboutComponent,
    ContactComponent,
  ],
  template: `
    <main id="top" appSpotlight>
      <app-hero />
      <app-marquee />
      <app-experience />
      <app-skills />
      <app-work />
      <app-about />
      <app-contact />
    </main>
    <app-ask />
    <app-dev-dock />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly seo = inject(SeoService);
  private readonly build = inject(PageBuildService);

  constructor() {
    // sets the tab title / canonical / OG tags for the home page
    this.seo.set({
      title: 'Satendra Rajput — Software Engineer (Angular + Java)',
      description:
        'Software Engineer building banking & fintech web apps with Angular, Java and Spring Boot. Currently learning AI engineering. Creator of Serotask.',
      path: '/',
    });
    this.seo.setJsonLd(null);

    // first hard load only: cursors build the page live (no-op on later visits / reduced-motion)
    afterNextRender(() => void this.build.start());
  }
}
