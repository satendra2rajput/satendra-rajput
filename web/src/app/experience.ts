import { jobs } from './portfolio-data';
import { Component } from '@angular/core';
import { Icon } from './icon';
@Component({
  selector: 'career-history',
  imports: [Icon],
  template: ` <section id="experience">
    <small>Career timeline</small>
    <div class="careerTitle">
      <h2>Experience<span>.</span></h2>
      <a href="https://www.linkedin.com/in/satendra2rajput/"
        >LinkedIn <ico name="arrow-up-right"
      /></a>
    </div>
    <div class="panel history">
      @for (job of jobs; track job.name) {
        <article class="company">
          <div class="employer">
            <div class="logoBox"><img [src]="job.logo + '-logo.png'" alt="" /></div>
            <div>
              <h3>{{ job.name }}</h3>
              <div class="dates">
                {{ date(job.roles[1].start) }} – {{ date(job.roles[0].end) }} ·
                {{ length(job.roles[1].start, job.roles[0].end) }}
              </div>
            </div>
          </div>
          @for (role of job.roles; track role.title) {
            <div class="position">
              <h4>{{ role.title }}</h4>
              <div class="dates">
                {{ date(role.start) }} – {{ date(role.end) }} · {{ length(role.start, role.end)
                }}{{ role.type }}
              </div>
              <p>{{ role.summary }}</p>
              <details>
                <summary>Role highlights <ico name="chevron-down" /></summary>
                <ul>
                  @for (point of role.details; track point) {
                    <li>{{ point }}</li>
                  }
                </ul>
              </details>
              <div class="chips">
                @for (skill of role.skills; track skill) {
                  <span>{{ skill }}</span>
                }
              </div>
            </div>
          }
        </article>
      }
    </div>
  </section>`,
})
export class Experience {
  private now = new Date();
  private month = this.now.getUTCFullYear() * 12 + this.now.getUTCMonth();
  private index(s: string) {
    if (!s) return this.month;
    const [y, m] = s.split('-').map(Number);
    return y * 12 + m - 1;
  }
  date(s: string) {
    return s
      ? new Date(s + '-01T00:00:00Z').toLocaleString('en-US', {
          month: 'short',
          year: 'numeric',
          timeZone: 'UTC',
        })
      : 'Present';
  }
  length(start: string, end: string) {
    const n = this.index(end) - this.index(start) + 1;
    if (n < 1) return 'Upcoming';
    const y = Math.floor(n / 12),
      m = n % 12;
    return [y ? y + (y === 1 ? ' yr' : ' yrs') : '', m ? m + (m === 1 ? ' mo' : ' mos') : '']
      .filter(Boolean)
      .join(' ');
  }
  readonly jobs = jobs;
}
