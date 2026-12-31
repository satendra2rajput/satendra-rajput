import { Routes } from '@angular/router';
import { pages } from './catalog';
export const routes: Routes = pages.map(([path, title, description]) => ({
  path,
  title: title + ' | Satendra Rajput',
  data: { description },
  loadComponent:
    path === 'hiring'
      ? () => import('./hiring').then((m) => m.Hiring)
      : path === 'clients'
        ? () => import('./clients').then((m) => m.Clients)
        : () => import('./pages').then((m) => m.Pages),
}));
routes.push({ path: '**', redirectTo: '' });
