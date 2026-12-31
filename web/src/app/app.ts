import { ContactLinks } from './contact';
import { RecruiterCli } from './recruiter-cli';
import { profile } from './portfolio-data';
import { ViewportScroller } from '@angular/common';
import { Icon } from './icon';
import { Component, inject, afterNextRender, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
@Component({
  selector: 'app-root',
  imports: [ContactLinks, RecruiterCli, Icon, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  readonly p = profile;
  readonly role = 'Full-Stack Software Engineer';
  readonly stack = 'Angular + Java · AI-Enabled Development';
  readonly waves = Array.from({ length: 9 }, (_, i) =>
    `M-20 ${340 + i * 12} C420 ${100 + i * 34} 570 ${770 - i * 42} 920 ${300 + i * 10} S1310 ${30 + i * 26} 1460 ${165 + i * 14}`
  );
  readonly generalLinks = [
    ['/', 'Home'],
    ['/about', 'About'],
    ['/projects', 'Projects'],
    ['/open-source', 'Open Source'],
  ];
  readonly hiringLinks = [
    ['/hiring', 'Experience', 'experience'],
    ['/hiring', 'Toolkit', 'skills'],
    ['/hiring', 'Projects', 'work'],
    ['/hiring', 'Open Source', 'lab'],
    ['/hiring', 'Education', 'education'],
  ];
  readonly clientLinks = [
    ['/clients', 'Services', 'services'],
    ['/clients', 'Applied AI', 'ai'],
    ['/clients', 'Process', 'process'],
    ['/clients', 'FAQ', 'faq'],
  ];
  get audience() {
    if (this.hr) return 'hiring';
    if (
      this.client ||
      this.path.startsWith('/services') ||
      ['/consultation', '/contact'].includes(this.path)
    )
      return 'clients';
    return 'home';
  }
  get links() {
    return this.audience === 'hiring'
      ? this.hiringLinks
      : this.audience === 'clients'
        ? this.clientLinks
        : this.generalLinks;
  }
  get path() {
    return this.router.url.split(/[?#]/)[0].replace(/\/$/, '') || '/';
  }
  get home() {
    return this.path === '/';
  }
  get client() {
    return this.path === '/clients';
  }
  top() {
    window.scrollTo(0, 0);
  }
  router = inject(Router);
  get hr() {
    return this.home || this.path === '/hiring';
  }
  menu = signal(false);
  dark = signal(false);
  constructor() {
    inject(ViewportScroller).setOffset(() => [
      0,
      typeof document === 'undefined' ? 0 : (document.querySelector('header')?.offsetHeight ?? 0),
    ]);

    afterNextRender(() => {
      try {
        this.dark.set(localStorage.getItem('theme') === 'dark');
      } catch {}
    });
  }
  toggleMenu() {
    this.menu.update((value) => !value);
    if (this.menu())
      requestAnimationFrame(() =>
        document.querySelector<HTMLAnchorElement>('#navigation a')?.focus(),
      );
  }
  toggle() {
    this.dark.update((v) => !v);
    try {
      localStorage.setItem('theme', this.dark() ? 'dark' : 'light');
    } catch {}
  }
}
