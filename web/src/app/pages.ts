import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Cards } from './cards';
import { Work } from './work';
import { Icon } from './icon';
import { ContactLinks } from './contact';
import { pages, services, models } from './catalog';
@Component({ imports: [Cards, Work, RouterLink, Icon, ContactLinks], templateUrl: './pages.html' })
export class Pages {
  path = inject(ActivatedRoute).snapshot.routeConfig?.path || '';
  page = pages.find((p) => p[0] === this.path)!;
  service = services.find((s) => s.path === '/' + this.path);
  models = models;
}
