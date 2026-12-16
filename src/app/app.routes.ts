import { Routes } from '@angular/router';

/** Page titles, meta tags and canonical URLs are set per page by SeoService (see core/services/seo.service.ts). */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  { path: '**', redirectTo: '' },
];
