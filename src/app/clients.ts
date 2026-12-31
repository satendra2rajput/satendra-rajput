import { Cards } from './cards';
import { Component, signal } from '@angular/core';
import { Icon } from './icon';
import { RouterLink } from '@angular/router';
@Component({
  imports: [Cards, Icon, RouterLink],
  template: ` <section id="services">
      <small>Freelance & consulting</small>
      <h2>How I can help this weekend<span>.</span></h2>
      <p class="lead">
        I’ve built 2 SaaS products, including Serotask with 200+ browser tools. I can help you fix a bug, review code or test a small AI feature.
      </p>
      <service-cards [count]="7" /><a class="text" routerLink="/services"
        >Compare all services and engagement options <ico name="arrow-right"
      /></a>
    </section>
    <section id="ai">
      <small>Applied AI engineering</small>
      <h2>Put your documents to work<span>.</span></h2>
      <p class="lead">
        I can prototype a private search assistant, a document reader or a support tool. Pick a task
        to see how a first version could work.
      </p>
      <div class="lab panel">
        <div class="choices">
          @for (d of demos; track d.title; let i = $index) {
            <button [attr.aria-pressed]="selected() === i" (click)="selected.set(i)">
              <ico [name]="d.icon" />
              <div>
                {{ d.title }}
                <p>{{ d.desc }}</p>
              </div>
            </button>
          }
          <a class="btn primary" routerLink="/contact"
            >Plan a prototype <ico name="arrow-up-right"
          /></a>
        </div>
        <div class="demo">
          <div class="demohead">
            <ico name="terminal" /> Interactive example <span>Sample data</span>
          </div>
          @for (d of [demos[selected()]]; track d.title) {
            <div class="sample">
              <div class="source"><ico name="file-text" />{{ d.file }}</div>
              <p>{{ d.source }}</p>
            </div>
            <div class="ask">{{ d.ask }}</div>
            <div class="answer">
              <ico name="zap" />
              <div>
                {{ d.answer }}
                <p>{{ d.review }}</p>
              </div>
            </div>
          }
        </div>
      </div>
      <p class="fine">
        The demo uses prewritten examples. A pilot would start with approved data, access rules and
        a small set of questions to test accuracy.
      </p>
    </section>
    <section id="process" class="split">
      <div>
        <small>Working together</small>
        <h2>From brief to release<span>.</span></h2>
        <p>
          Share one issue and the result you need. I’ll confirm the scope, price and weekend availability before we start.
        </p>
        <a class="text" routerLink="/contact"
          >Request a consultation <ico name="arrow-up-right"
        /></a>
      </div>
      <div>
        @for (step of steps; track step[0]) {
          <details [open]="$first">
            <summary>0{{ $index + 1 }} · {{ step[0] }}<ico name="chevron-down" /></summary>
            <p>{{ step[1] }}</p>
          </details>
        }
      </div>
    </section>
    <section id="faq" class="split">
      <div>
        <small>Client FAQ</small>
        <h2>Before we start<span>.</span></h2>
      </div>
      <div>
        @for (f of faqs; track f[0]) {
          <details>
            <summary>{{ f[0] }}<ico name="chevron-down" /></summary>
            <p>{{ f[1] }}</p>
          </details>
        }
      </div>
    </section>`,
})
export class Clients {
  selected = signal(0);
  demos = [
    {
      title: 'Knowledge assistant',
      icon: 'book-open',
      desc: 'Answer policy questions with a source.',
      file: 'Travel policy · Section 4',
      source:
        'Submit receipts within 14 days of returning. A manager must approve claims over ₹5,000.',
      ask: 'I spent ₹6,200. What do I need?',
      answer: 'Attach your receipts within 14 days of returning and get your manager’s approval.',
      review: 'Source · Travel policy, section 4',
    },
    {
      title: 'Document extraction',
      icon: 'file-text',
      desc: 'Turn invoices into structured records.',
      file: 'Invoice 1048 · North Studio',
      source: 'Design services ₹20,000 · GST ₹3,600 · Payment due 15 May.',
      ask: 'Prepare a payment record.',
      answer: 'North Studio · INV 1048 · ₹23,600 including tax · Due 15 May',
      review: 'Confirm the payment year before saving.',
    },
    {
      title: 'Support copilot',
      icon: 'mail',
      desc: 'Draft a reply for a teammate to review.',
      file: 'Ticket 291 · Order tracking',
      source:
        'Customer reports a missing parcel. Carrier update shows a delayed delivery, now expected on Friday.',
      ask: 'Draft a short customer reply.',
      answer:
        'I’m sorry your parcel is late. The carrier now expects delivery on Friday. Please reply here if it hasn’t arrived by then.',
      review: 'Draft only · Awaiting agent approval',
    },
  ];
  steps = [
    [
      'Discovery',
      'We walk through the current workflow, identify who uses it and define what a successful release should change.',
    ],
    [
      'Scope and architecture',
      'I map screens, API contracts and dependencies, then share milestones, estimates and technical risks.',
    ],
    [
      'Build and review',
      'You review working features in a preview. We check loading, empty and error states together.',
    ],
    [
      'Release and handover',
      'I verify the agreed scenarios and share setup, deployment and maintenance instructions.',
    ],
  ];
  faqs = [
    [
      'Can you work with our team full time?',
      'No. I only take on small weekend tasks, such as reviewing a pull request or fixing one issue.',
    ],
    [
      'How do you estimate cost and time?',
      'Send your goals, target date and any existing designs. I’ll outline the milestones and what each includes before quoting.',
    ],
    [
      'Can we start with a small AI pilot?',
      'Yes. We can pick one task and compare prototype answers with examples your team has checked. We’ll review errors, latency and usage costs before scaling.',
    ],
    [
      'What will I receive at handover?',
      'We can include the source code, build instructions, API documentation and a walkthrough for your team in the agreed scope.',
    ],
  ];
}
