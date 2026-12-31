import { groups } from './portfolio-data';
import { Component, signal } from '@angular/core';
import { Icon } from './icon';
@Component({
  selector: 'engineering-toolkit',
  imports: [Icon],
  template: ` <section id="skills">
    <small>Technical profile</small>
    <h2>Engineering toolkit<span>.</span></h2>
    <div class="toolkit panel">
      <div class="toolnav">
        @for (g of groups; track g.name; let i = $index) {
          <button [attr.aria-pressed]="i === active()" (click)="active.set(i)">
            <ico [name]="g.icon" />{{ g.name }}<ico name="chevron-right" />
          </button>
        }
      </div>
      @let group = groups[active()];
      <div class="toolset" aria-live="polite">
        <small>{{ group.label }}</small>
        <h3>{{ group.name }}</h3>
        <p>{{ group.context }}</p>
        <div class="tiles">
          @for (t of group.items; track t[0]) {
            <div>
              @if (t[1].endsWith('.svg')) {
                <img width="25" height="25" [src]="t[1]" alt="" />
              } @else {
                <ico [name]="t[1]" />
              }
              {{ t[0] }}
            </div>
          }
        </div>
      </div>
    </div>
  </section>`,
})
export class Toolkit {
  active = signal(0);
  readonly groups = groups;
}
