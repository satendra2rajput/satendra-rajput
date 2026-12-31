import { cases, more, libs } from './portfolio-data';
import { Component, signal, input } from '@angular/core';
import { Icon } from './icon';
@Component({
  selector: 'work-showcase',
  imports: [Icon],
  template: ` @if (mode() !== 'packages') {
      <section id="work">
        <small>Selected work</small>
        <h2>Projects in focus<span>.</span></h2>
        <p>I’ve built 2 SaaS products, including Serotask with 200+ browser tools.</p>
        <div class="filters" aria-label="Project categories">
          @for (f of filters; track f) {
            <button [attr.aria-pressed]="filter() === f" (click)="choose(f)">{{ f }}</button>
          }
        </div>
        <div class="cases panel">
          <div class="tabs">
            @for (c of cases; track c.name; let i = $index) {
              <button
                [hidden]="!matches(i)"
                [attr.aria-pressed]="chosen() === i"
                (click)="chosen.set(i); tab.scrollIntoView({ block: 'nearest', inline: 'nearest' })"
                #tab
              >
                <ico [name]="c.icon" />{{ c.name }}
              </button>
            }
          </div>
          @let c = cases[chosen()];
          <div class="feature" aria-live="polite">
            <div class="visual" [style.--hue]="c.hue">
              <div class="mock">
                <div class="mocktop">
                  <b></b><b></b><b></b><strong>{{ c.preview }}</strong>
                </div>
                <div class="mockbody">
                  @if (chosen() === 2) {
                    <svg viewBox="0 0 280 64" width="100%" aria-hidden="true">
                      @for (n of bars; track $index) {
                        <rect
                          [attr.x]="$index * 14"
                          [attr.y]="64 - n"
                          [attr.height]="n"
                          width="8"
                          rx="3"
                          fill="currentColor"
                        />
                      }
                    </svg>
                  } @else {
                    <div class="meter"><i></i><i></i><i></i></div>
                  }
                  @for (step of c.steps; track step; let i = $index) {
                    <div class="step">
                      <ico
                        [name]="
                          chosen() === 3 ? ['file-text', 'image', 'qr-code'][i] : 'circle-check'
                        "
                      />{{ step }}<ico name="chevron-right" />
                    </div>
                  }
                </div>
              </div>
              <div class="caption">Illustrative interface</div>
            </div>
            <div class="copy">
              <small>{{ c.category }}</small>
              <h3>{{ c.title }}</h3>
              <p>{{ c.summary }}</p>
              <div class="chips">
                @for (tag of c.tags; track tag) {
                  <span>{{ tag }}</span>
                }
              </div>
              <button class="text" (click)="detail.showModal()">
                Read case study <ico name="arrow-up-right" />
              </button>
            </div>
          </div>
        </div>
        <dialog #detail aria-label="Case study">
          <button class="circle close" (click)="detail.close()" aria-label="Close case study">
            <ico name="x" /></button
          ><small>{{ c.name }}</small>
          <h3>{{ c.title }}</h3>
          <p>{{ c.summary }}</p>
          <h4>Result</h4>
          <p>{{ results[chosen()] }}</p>
          @if (chosen() === 4) {
            <a class="text" href="https://serotask.com/image/photo-editor">Open editor ↗</a
            ><a class="text" href="https://github.com/serotask/bg-remover">GitHub ↗</a>
          }
          @for (point of c.notes; track point) {
            <h4>{{ point[0] }}</h4>
            <p>{{ point[1] }}</p>
          }
          @if (chosen() === 3) {
            <a class="text" href="https://serotask.com"
              >Visit Serotask <ico name="external-link"
            /></a>
          }
        </dialog>
        @if (filter() === 'All') {
          <div class="moreHead">
            <h3>
              More projects <span>{{ extra() + 1 }} / {{ more.length }}</span>
            </h3>
            <div>
              <button class="circle" aria-label="Previous project" (click)="step(-1, rail)">
                <ico name="arrow-right" /></button
              ><button class="circle" aria-label="Next project" (click)="step(1, rail)">
                <ico name="arrow-right" />
              </button>
            </div>
          </div>
          <div
            class="projectRail"
            #rail
            role="group"
            aria-label="More projects"
            (keydown.arrowleft)="$event.preventDefault(); step(-1, rail, true)"
            (keydown.arrowright)="$event.preventDefault(); step(1, rail, true)"
          >
            @for (item of more; track item[0]; let i = $index) {
              <button [attr.aria-pressed]="extra() === i" (click)="pick(i, rail)">
                <ico [name]="extraIcons[i]" />{{ item[0] }}
              </button>
            }
          </div>
          @let item = more[extra()];
          <div class="projectInfo panel" aria-live="polite">
            <small>{{ extraTypes[extra()] }}</small>
            <h3>{{ item[0] }}</h3>
            <p>{{ item[1] }}</p>
            <div class="chips">
              @for (tag of extraTags[extra()]; track tag) {
                <span>{{ tag }}</span>
              }
            </div>
          </div>
        }
      </section>
    }
    @if (mode() !== 'projects') {
      <section id="lab">
        <small>Independent work</small>
        <h2>Open source & tools<span>.</span></h2>
        <div class="panel product">
          <img loading="lazy" src="serotask-mark.svg" alt="" />
          <div>
            <h3>
              <img
                class="wordmark"
                width="135"
                height="25"
                src="serotask-wordmark.svg"
                alt="Serotask"
              />
            </h3>
            <p>
              I built a collection of 200+ browser tools for documents, images and code. No account
              required.
            </p>
            <div class="row">
              <a href="https://serotask.com">All tools ↗</a
              ><a href="https://serotask.com/canvas">Canvas ↗</a
              ><a href="https://serotask.com/qr-code-generator">QR generator ↗</a>
            </div>
          </div>
        </div>
        <div class="grid two">
          @for (lib of libs; track lib[0]) {
            <article class="panel">
              <a class="pkg" [href]="'https://www.npmjs.com/package/@serotask/' + lib[0]"
                ><ico name="boxes" />{{ lib[0] }} <ico name="arrow-up-right"
              /></a>
              <p>{{ lib[1] }}</p>
              <button class="command" (click)="copy(lib[0])">
                <code>npm i &#64;serotask/{{ lib[0] }}</code
                ><ico [name]="copied() === lib[0] ? 'check' : 'copy'" />
              </button>
              @if (copied() === lib[0]) {
                <span role="status">Copied</span>
              }
            </article>
          }
        </div>
        @if (failed()) {
          Copy manually <code>{{ failed() }}</code>
        }
      </section>
    }`,
})
export class Work {
  extra = signal(0);
  extraIcons = ['landmark', 'panels-top-left', 'layers', 'code-xml'];
  extraTypes = ['Loan applications', 'Automotive services', 'Business operations', 'Online gaming'];
  extraTags = [
    ['TypeScript', 'Angular Material'],
    ['Angular', 'JavaScript', 'CSS'],
    ['Angular', 'Angular Material'],
    ['TypeScript', 'Angular Material'],
  ];
  step(delta: number, rail: HTMLElement, focus = false) {
    this.pick((this.extra() + delta + this.more.length) % this.more.length, rail, focus);
  }
  pick(i: number, rail: HTMLElement, focus = false) {
    this.extra.set(i);
    const btn = rail.children[i] as HTMLElement;
    btn.scrollIntoView({ block: 'nearest', inline: 'start' });
    if (focus) btn.focus({ preventScroll: true });
  }

  mode = input('both');
  filter = signal('All');
  filters = [
    'All',
    'Full-Stack Applications',
    'AI Projects',
    'SaaS Products',
    'Developer Tools',
    'Open Source',
    'Technical Problem Solving',
  ];
  groups = [[1], [1], [1, 6], [3, 4], [2, 4, 5]];
  matches(i: number) {
    return this.filter() === 'All' || this.groups[i].includes(this.filters.indexOf(this.filter()));
  }
  choose(f: string) {
    this.filter.set(f);
    this.chosen.set(this.cases.findIndex((_, i) => this.matches(i)));
  }
  results = [
    'Dealers can verify details and map entities before submitting a loan application.',
    'Borrowers can upload documents and track their application in one flow.',
    'Device integration reduced transaction errors by 40% according to my résumé.',
    'Published 200+ tools with no account required.',
    'Published @serotask/ngx-bg-remover for local browser processing.',
  ];
  chosen = signal(0);
  copied = signal('');
  failed = signal('');
  async copy(name: string) {
    const command = 'npm i @serotask/' + name;
    this.failed.set('');
    try {
      await navigator.clipboard.writeText(command);
      this.copied.set(name);
    } catch {
      this.failed.set(command);
    }
  }
  bars = [18, 27, 13, 33, 27, 41, 24, 29, 38, 54, 30, 44, 42, 60, 39, 25, 43, 60, 44, 57];
  readonly cases = cases;
  readonly more = more;
  readonly libs = libs;
}
