import {
  Library,
  NavLink,
  Project,
  SeroTile,
  SkillGroup,
  StatItem,
  TimelineEntry,
} from '../models/portfolio.models';

/* ==========================================================================
   ✏️  YAHAN APNA CONTENT EDIT KARO — poori site isi file se chalti hai
   ========================================================================== */

/** Used to build canonical URLs, og:url and sitemap.xml entries — keep this in sync with where the site is actually deployed. */
export const SITE_URL = 'https://satendra2rajput.com';

export const PROFILE = {
  name: 'Satendra Rajput',
  years: '4.5+',
  links: {
    // TODO: apne real links daalo
    github: 'https://github.com/satendra2rajput',
    linkedin: 'https://www.linkedin.com/in/satendra2rajput/',
    resume: 'assets/resume.pdf',
    // published packages live under the @serotask scope — see NPM_SCOPE near LIBRARIES below
    npm: 'https://www.npmjs.com/~serotask',
    serotask: 'https://serotask.com',
  },
};

/** Anchor links on the home page (the nav renders these as in-page fragments). */
export const NAV_LINKS: NavLink[] = [
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
];

export const MARQUEE_ITEMS = [
  'Angular',
  'TypeScript',
  'Java',
  'Spring Boot',
  'MySQL',
  'RxJS',
  'System Design',
  'REST APIs',
  'JavaScript',
];

/** Chips shown under the "4.5+ years" count — what those years actually cover. */
export const EXPERIENCE_CHIPS = [
  'Banking & Fintech',
  'AEPS / Aadhaar Pay',
  'Recharge',
  'Bill Payment',
  'Micro-ATM',
  'Axis Bank LOS',
  'npm Packages',
  'SaaS Tools',
  'VS Code Extensions',
  'Open Source',
];

/* -------------------------------- Timeline -------------------------------- */
/* LinkedIn-style: newest company first, and within a company, newest role first.
   A role without `to` means "Present" — its own duration, and the company's total
   duration, then keep counting up to today automatically. */
export const TIMELINE: TimelineEntry[] = [
  {
    org: 'Serotask',
    kind: 'Personal',
    logo: 'assets/images/serotask-logo.png',
    tile: false,
    from: '2026-07',
    role: 'Creator · All-in-one online tools platform',
    text: 'PDF, image and developer tools plus an online canvas and a QR code generator — 130+ tools behind one fast, no-sign-up-needed interface.',
    modules: [
      { label: 'PDF Tools' },
      { label: 'Image Tools' },
      { label: 'Dev Tools' },
      { label: 'Serotask Canvas', href: `${PROFILE.links.serotask}/canvas` },
      { label: 'Serotask QR Code', href: `${PROFILE.links.serotask}/qr-code-generator` },
    ],
  },
  {
    org: 'Vastika Technologies',
    kind: 'Company',
    logo: 'assets/images/vastika-logo.png',
    tile: true,
    roles: [
      {
        title: 'Senior Software Engineer',
        from: '2026-10',
        promoted: true,
        points: [
          'Develop scalable applications using Angular, Java, and Spring Boot.',
          'Build dynamic loan workflows and dealer-focused dashboards.',
          'Integrate and optimize REST APIs and backend services.',
          'Fix bugs and collaborate with teams to improve performance and delivery.',
        ],
      },
      {
        title: 'Software Engineer',
        from: '2025-12',
        to: '2026-09',
        points: [
          'Developed LOS modules for loan applications, document uploads, and eligibility checks.',
          'Built dynamic UI workflows and dealer-focused features.',
          'Integrated REST APIs with backend services.',
          'Resolved bugs and improved UI performance and usability.',
        ],
      },
    ],
  },
  {
    org: 'Redmil Business Mall',
    kind: 'Company',
    logo: 'assets/images/redmil-logo.png',
    tile: true,
    roles: [
      {
        title: 'Software Engineer',
        from: '2024-05',
        to: '2025-11',
        promoted: true,
        points: [
          'Developed full-stack applications using Angular 18 and Java Spring Boot.',
          'Built fintech modules for AEPS, Micro-ATM, Recharge, and Bill Payments.',
          'Implemented JWT-based RBAC and biometric device integration.',
          'Developed REST APIs, improving performance and reducing transaction errors by 40%.',
        ],
      },
      {
        title: 'Angular Developer',
        from: '2022-04',
        to: '2024-04',
        points: [
          'Expanded and optimized Angular applications for financial services.',
          'Improved UI/UX and fixed API sync issues in HDFC Loan CRM, reducing lead processing',
          'Developed reusable Angular components for real-time financial dashboards, reducing development time for new modules by 40%.',
          'Reduced UI latency by 35% using zone-less patterns and manual change detection.',
        ],
      },
    ],
  },
];

/* --------------------------- Serotask panel (tiles) ------------------------
   Serotask is an all-in-one online tools platform — these are its actual
   categories and tool counts; keep this in sync with the real product. */
export const SERO_SINCE = '2026-11';

export const SERO_TILES: SeroTile[] = [
  {
    title: 'PDF Tools',
    count: '40+ tools',
    color: '#ef4444',
    icon: [
      { d: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z' },
      { d: 'M14 3v5h5' },
      { d: 'M9 14h6M9 17h4' },
    ],
  },
  {
    title: 'Image Tools',
    count: '50+ tools',
    color: '#f59e0b',
    icon: [
      { d: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z' },
      { d: 'M7.4 10a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0' },
      { d: 'M21 16l-5-5-8 8' },
    ],
  },
  {
    title: 'Developer Tools',
    count: '40+ tools',
    color: '#2b59ff',
    icon: [{ d: 'M8 9l-5 3 5 3M16 9l5 3-5 3M13 5l-2 14' }],
  },
  {
    title: 'Serotask Canvas',
    color: '#ec4899',
    icon: [
      { d: 'M12 19l7-7 3 3-7 7-3-3z' },
      { d: 'M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z' },
      { d: 'M2 2l7.6 7.6' },
    ],
  },
  {
    title: 'Serotask QR Code',
    color: '#06b6d4',
    icon: [
      { d: 'M3 3h7v7H3z' },
      { d: 'M14 3h7v7h-7z' },
      { d: 'M3 14h7v7H3z' },
      { d: 'M14 14h3v3h-3zM20 14v3M14 20h3M20 20v1' },
    ],
  },
];

/* -------------------------------- Skills ---------------------------------- */
export const SKILL_GROUPS: SkillGroup[] = [
  { title: 'Frontend', items: ['Angular', 'TypeScript', 'JavaScript', 'RxJS', 'SCSS', 'HTML'] },
  {
    title: 'Backend',
    items: ['Java', 'Spring Boot', 'REST API', 'Spring Security', 'JWT', 'System Design', 'DSA'],
  },
  { title: 'Database', items: ['MySQL', 'JPA', 'Hibernate'] },
  { title: 'Tools', items: ['Git', 'GitHub', 'Docker', 'Linux', 'Nginx', 'Jenkins'] },
];

export const LEARNING = [
  'Spring AI',
  'LLM',
  'GenAI',
  'LangChain',
  'RAG',
  'Vector DB',
  'OpenAI',
  'Gemini',
];

/* -------------------------- Serotask (featured project) -------------------- */
export const SEROTASK_PROJECT = {
  period: '01 · Jul 2026 – Present',
  kind: 'All-in-One Online Tools Platform',
  text: 'PDF, image and developer tools plus an online canvas and a QR code generator — 130+ tools in one fast, no-sign-up-needed interface.',
  tags: ['PDF Tools', 'Image Tools', 'Developer Tools', 'Serotask Canvas', 'QR Code Generator'],
};

/* -------------------------- Angular libraries (npm) ------------------------
   Published on npm under the @serotask scope — https://www.npmjs.com/~serotask
   Every "npm i" command and npm link on the page is built from NPM_SCOPE + `name`. */
export const NPM_SCOPE = '@serotask/';

export const LIBRARIES: Library[] = [
  {
    name: 'angular-loader',
    version: '1.0.0',
    color: '#2b59ff',
    description:
      'Modern, lightweight Angular loader: 20 animations, HTTP interceptor, manual control, global config, flicker-free delay/min-duration, accessible and SSR-safe.',
    tags: ['20 animations', 'HTTP interceptor', 'Manual control', 'SSR-safe'],
    icon: [{ d: 'M21 12a9 9 0 1 1-6.2-8.55' }],
  },
  {
    name: 'angular-toaster',
    version: '1.0.0',
    color: '#f59e0b',
    description:
      'Modern toast notifications for Angular: 4 types, 6 positions, queue, hover-to-pause, themes, animations, actions. Standalone, Signals, accessible and SSR-safe.',
    tags: ['4 types', '6 positions', 'Queue', 'Signals'],
    icon: [
      { d: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9' },
      { d: 'M10.3 21a1.94 1.94 0 0 0 3.4 0' },
    ],
  },
  {
    name: 'ngx-qr',
    version: '0.0.2',
    color: '#06b6d4',
    description:
      'QR toolkit for Angular, React and Next.js (and plain JS) with zero dependencies: generate styled QR codes (pattern, eyes, gradient, logo, frame) and scan from camera or images. Encoder and decoder are original code.',
    tags: ['QR generator', 'QR scanner', 'Zero dependencies', 'Angular · React · Next.js'],
    icon: [
      { d: 'M3 3h7v7H3z' },
      { d: 'M14 3h7v7h-7z' },
      { d: 'M3 14h7v7H3z' },
      { d: 'M14 14h3v3h-3zM20 14v3M14 20h3M20 20v1' },
    ],
  },
  {
    name: 'ngx-bg-remover',
    color: '#8b5cf6',
    description:
      'AI background remover that runs 100% in the browser, for Angular, React, Next.js and plain JS. Headless engine: no server, no API key, you build the UI. Full editor: serotask.com/image/photo-editor',
    tags: ['Background remover', 'Runs in the browser', 'No server · no API key', 'Angular · React · Next.js'],
    icon: [
      { d: 'M15 4V2M15 16v-2M8 9h2M20 9h2' },
      { d: 'M17.8 11.8L19 13M17.8 6.2L19 5M12.2 6.2L11 5' },
      { d: 'M15 9h.01M3 21l9-9' },
    ],
  },
];

/* ------------------------- Client & product projects ----------------------- */
/* Newest first. No `to` = still running (green "live" dot). */
export const PROJECTS: Project[] = [
  {
    span: 7,
    from: '2026-02',
    client: 'Vastika Technologies',
    title: 'Axis Bank — Dealer Onboarding & Group Entity Management Platform',
    points: [
      'Dealer Journey module: onboarding flow, Group Founder and Entity management.',
      'Built dealer registration, verification and group/entity mapping journeys.',
      'Improved form validations, error handling and the stepper-based flow; scalable Angular UI on a Java (Spring Boot) backend.',
    ],
    tags: ['Angular', 'Java · Spring Boot', 'Stepper UI', 'Validations'],
  },
  {
    span: 5,
    delay: 100,
    from: '2025-12',
    client: 'ADCB Bank',
    title: 'Loan Origination System — Borrower Journey',
    text: 'Stepper-based flow for loan application, document upload, validation and status tracking — from initiation to submission, with API error handling.',
    tags: ['Angular', 'Spring Boot APIs', 'HTML · CSS'],
  },
  {
    span: 7,
    delay: 100,
    from: '2024-09',
    to: '2025-08',
    client: 'Redmil Business Mall',
    title: 'Fintech Platform — AePS, DMT, Bill & Recharges',
    text: 'A comprehensive fintech platform covering AePS, banking services, digital payments, recharges, loan management, bill payments, insurance and e-commerce integrations — built with a focus on user experience, security and performance.',
    tags: ['Java', 'Angular Material', 'AePS', 'DMT', 'Payments'],
  },
  {
    span: 4,
    from: '2024-05',
    to: '2024-08',
    title: 'Poker9Club',
    text: 'Online poker platform — front-end development.',
    tags: ['TypeScript', 'Angular Material'],
  },
  {
    span: 4,
    delay: 100,
    from: '2022-04',
    to: '2024-04',
    client: 'Redmil Business Mall',
    title: 'Admin Portal',
    text: 'Admin portal for Redmil Business Mall.',
    tags: ['Angular', 'Angular Material'],
  },
  {
    span: 4,
    delay: 200,
    from: '2022-04',
    to: '2024-04',
    client: 'Redmil Business Mall',
    title: 'Loan Applications for HDFC Bank via Jan Samarth Portal',
    text: 'Loan applications referred to HDFC Bank through the Jan Samarth portal.',
    tags: ['TypeScript', 'Angular Material'],
  },
  {
    span: 12,
    wide: true,
    from: '2022-04',
    to: '2024-04',
    client: 'Redmil Business Mall',
    title: 'Paint Protection Film (PPF) — Eazycool',
    text: 'Built for Eazycool, a Singapore-based company offering paint protection film, solar film, window tinting and bike frame protection film for vehicles, homes and offices.',
    tags: ['HTML', 'CSS', 'JavaScript', 'Angular', 'Angular Material'],
  },
];

/* --------------------------------- About ----------------------------------- */
export const ABOUT_STATS: StatItem[] = [
  { label: 'Years Experience', value: '4.5+' },
  { label: 'Primary Expertise', value: 'Angular' },
  { label: 'Backend', value: 'Java' },
  { label: 'Product', value: 'Serotask' },
  { label: 'Builder', value: 'Open Source' },
  { label: 'Next Goal', value: 'AI-Enabled Software Engineer → Applied AI Engineer' },
];
