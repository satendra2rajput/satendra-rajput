import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from './icon';
import { services } from './catalog';
@Component({
  selector: 'service-cards',
  imports: [Icon, RouterLink],
  template: `<div class="grid">
    @for (s of services.slice(0, count()); track s.slug) {
      <article class="panel service">
        <ico [name]="s.icon" />
        <h3>{{ s.name }}</h3>
        <p>{{ s.overview }}</p>
        @for (line of s.problems; track line) {
          <div class="bullet"><ico name="check" />{{ line }}</div>
        }
        <a class="text" [routerLink]="s.path" [attr.aria-label]="'Explore ' + s.name"
          >Explore service <ico name="arrow-right"
        /></a>
      </article>
    }
  </div>`,
})
export class Cards {
  services = services;
  count = input(services.length);
}
