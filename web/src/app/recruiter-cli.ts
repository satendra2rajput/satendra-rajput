import {
  Component,
  input,
  signal,
  computed,
  viewChild,
  ElementRef,
  HostListener,
} from '@angular/core';
import { Icon } from './icon';
import { highlights, jobs, groups, cases, more, libs, phone, whatsapp, lastWorkingDay } from './portfolio-data';

type Profile = {
  name: string;
  email: string;
  experience: string;
  github: string;
  linkedin: string;
};
type Entry = { query: string; answer: string; links?: string[][] };
export function lookup(query: string, p: Profile): Entry {
  const key = query.toLowerCase().trim().replace(/^\//, '');
  const rows = (answer: string[], links?: string[][]) => ({
    query,
    answer: answer.join('\n'),
    links,
  });
  const projectRows = [...cases.map((c) => [c.name, c.summary, ...c.tags]), ...more];
  const jobsRows = jobs.flatMap((j) =>
    j.roles.map(
      (r) =>
        j.name +
        ' · ' +
        r.title +
        ' (' +
        r.start +
        ' to ' +
        (r.end || 'present') +
        ')\n' +
        r.summary,
    ),
  );
  const skillRows = groups.map(
    (g) =>
      g.name +
      (g.name === 'Applied AI' ? ' (learning)' : '') +
      ' · ' +
      g.items.map((t) => t[0]).join(', '),
  );
  const portfolio = projectRows.map((r) => r.join(' · '));
  const focus = highlights.map((h) => h.title + ' · ' + h.area + ' — ' + h.text);
  switch (key) {
    case 'highlights':
      return rows(focus);
    case 'help':
    case '?':
      return rows([
        'Commands: about, experience, highlights, skills, projects, serotask, education, ai, resume, contact, clear',
        'Search by keyword, e.g. Spring Boot, Redmil or MCP Server. Use ↑ and ↓ for history.',
      ]);
    case 'about':
    case 'whoami':
      return rows([
        p.name + ' · Senior Software Engineer · India',
        'Last working day · ' + lastWorkingDay,
        p.experience + ' years in engineering · Angular, Java and Spring Boot',
        'Creator of Serotask · Working toward Applied AI Engineering.',
      ]);
    case 'availability':
    case 'notice':
      return rows(['Last working day · ' + lastWorkingDay]);
    case 'experience':
    case 'jobs':
      return rows(jobsRows);
    case 'skills':
    case 'toolkit':
      return rows(skillRows);
    case 'projects':
      return rows(portfolio);
    case 'education':
      return rows([
        'Bachelor of Computer Applications · Avviare Educational Hub, Noida · 2019–2021',
        'Master Java · 2025',
        'Web Designing with MySQL',
      ]);
    case 'ai':
    case 'applied ai':
      return rows([
        skillRows[skillRows.length - 1],
        'Published ngx-bg-remover for browser-based image processing.',
      ]);
    case 'serotask':
    case 'npm':
      return rows(
        [
          'Creator of Serotask · 200+ browser tools',
          ...libs.map((l) => '@serotask/' + l[0] + ' · ' + l[1]),
        ],
        [
          ['Open Serotask', 'https://serotask.com'],
          ...libs.map((l) => [l[0], 'https://www.npmjs.com/package/@serotask/' + l[0]]),
        ],
      );
    case 'contact':
    case 'mobile':
    case 'phone':
    case 'email':
    case 'whatsapp':
      return rows(
        ['Contact ' + p.name],
        [
          [phone.label, phone.href],
          [p.email, 'mailto:' + p.email],
          ['WhatsApp ' + phone.label, whatsapp],
        ],
      );
    case 'resume':
    case 'résumé':
    case 'cv':
      return rows(['Satendra Rajput · PDF'], [['Download résumé', '/resume.pdf']]);
    default: {
      const term = key.replace(/^search\s+/, '');
      const matches = [...focus, ...jobsRows, ...skillRows, ...portfolio].filter((row) =>
        row.toLowerCase().includes(term),
      );
      return rows(
        matches.length
          ? matches
          : ['No match. Type help for commands or search by a technology or company.'],
      );
    }
  }
}
@Component({
  selector: 'recruiter-cli',
  imports: [Icon],
  templateUrl: './recruiter-cli.html',
  styleUrl: './recruiter-cli.scss',
})
export class RecruiterCli {
  profile = input.required<Profile>();
  popup = viewChild.required<ElementRef<HTMLDialogElement>>('popup');
  line = viewChild.required<ElementRef<HTMLInputElement>>('line');
  log = viewChild.required<ElementRef<HTMLDivElement>>('log');
  commands = [
    ['about', 'Overview', 'users'],
    ['experience', 'Experience', 'briefcase-business'],
    ['highlights', 'Highlights', 'award'],
    ['skills', 'Skills', 'layers'],
    ['projects', 'Projects', 'folder-code'],
    ['serotask', 'Serotask', 'boxes'],
    ['ai', 'Applied AI', 'brain-circuit'],
    ['education', 'Education', 'graduation-cap'],
    ['contact', 'Contact', 'mail'],
    ['help', 'Help', 'terminal'],
  ];
  query = signal('about');
  draft = signal('');
  status = signal('');
  result = computed(() => lookup(this.query(), this.profile()));
  matches = computed(() => {
    const q = this.draft().trim().toLowerCase().replace(/^\//, '');
    return q
      ? this.commands
          .map((c) => c[0])
          .concat('resume', 'clear')
          .filter((c) => c.startsWith(q) && c !== q)
      : [];
  });
  history: string[] = [];
  cursor = 0;
  @HostListener('document:keydown', ['$event'])
  shortcut(e: KeyboardEvent) {
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k') return;
    const modal = this.popup().nativeElement;
    if (document.querySelector('dialog[open]') && !modal.open) return;
    e.preventDefault();
    this.open();
  }
  open() {
    const dialog = this.popup().nativeElement;
    if (!dialog.open) dialog.showModal();
    if (!matchMedia('(pointer:coarse)').matches) this.line().nativeElement.focus();
  }
  run(value: string) {
    const cmd = value.trim().replace(/^\//, '');
    if (!cmd) return;
    this.status.set('');
    this.history = [...this.history, cmd].slice(-30);
    this.cursor = this.history.length;
    if (cmd.toLowerCase() === 'clear') {
      this.history = [];
      this.cursor = 0;
      this.query.set('about');
    } else this.query.set(cmd);
    this.draft.set('');
    this.log().nativeElement.scrollTop = 0;
    if (!matchMedia('(pointer:coarse)').matches) this.line().nativeElement.focus();
  }
  recall(delta: number) {
    this.cursor = Math.max(0, Math.min(this.history.length, this.cursor + delta));
    this.draft.set(this.history[this.cursor] || '');
  }
  complete(e: Event) {
    if (e instanceof KeyboardEvent && e.shiftKey) return;
    if (!this.matches().length) return;
    e.preventDefault();
    this.draft.set(this.matches()[0]);
  }
  async copy() {
    const result = this.result();
    try {
      await navigator.clipboard.writeText(
        [
          result.answer,
          ...(result.links || []).map(
            ([name, url]) => name + ' ' + new URL(url, location.href).href,
          ),
        ].join('\n'),
      );
      this.status.set('Copied');
    } catch {
      this.status.set('Select text to copy');
    }
  }
}
