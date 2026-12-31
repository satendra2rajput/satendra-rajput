export const groups = [
  {
    name: 'Frontend',
    icon: 'panels-top-left',
    label: 'Angular 14–22',
    context:
      'I build multi-step loan applications, reactive forms and reusable dashboards, with lazy loading for large feature areas.',
    items: [
      ['Angular', 'angular.svg'],
      ['TypeScript', 'typescript.svg'],
      ['JavaScript', 'braces'],
      ['RxJS', 'workflow'],
      ['Signals', 'zap'],
      ['Angular Material', 'component'],
      ['SCSS', 'palette'],
      ['Tailwind CSS', 'layers'],
      ['SSR', 'server'],
      ['Reactive Forms', 'file-text'],
      ['PWA', 'smartphone'],
      ['HTML & CSS', 'code-xml'],
    ],
  },
  {
    name: 'Backend & APIs',
    icon: 'server',
    label: 'Java services',
    context:
      'I connect web applications to business services and build Spring Boot endpoints for reports, validation and data export.',
    items: [
      ['Java', 'java.svg'],
      ['Spring Boot', 'spring.svg'],
      ['REST APIs', 'network'],
      ['Microservices', 'boxes'],
      ['API contracts', 'file-text'],
      ['Validation', 'circle-check'],
    ],
  },
  {
    name: 'Data & security',
    icon: 'database',
    label: 'Persistence and access',
    context:
      'I use relational data models and role-based permissions for admin, agent and retailer workflows.',
    items: [
      ['MySQL', 'mysql.svg'],
      ['JPA', 'layers'],
      ['Hibernate', 'database'],
      ['JWT', 'lock-keyhole'],
      ['Spring Security', 'shield-check'],
      ['RBAC', 'users'],
      ['Vulnerability remediation', 'shield-check'],
    ],
  },
  {
    name: 'Architecture',
    icon: 'workflow',
    label: 'System design',
    context:
      'I plan migrations around user journeys and keep UI state, API contracts and authorization checks separate.',
    items: [
      ['System design', 'workflow'],
      ['Angular upgrades', 'zap'],
      ['Component design', 'component'],
      ['Lazy loading', 'timer'],
      ['Interceptors', 'network'],
      ['Zoneless Angular', 'zap'],
      ['Module splitting', 'boxes'],
    ],
  },
  {
    name: 'Tools & delivery',
    icon: 'terminal',
    label: 'Development workflow',
    context:
      'I use source control, API checks and repeatable builds to move features from development through review and release.',
    items: [
      ['Git', 'git-branch'],
      ['GitHub', 'github.svg'],
      ['GitHub Actions', 'workflow'],
      ['Docker', 'docker.svg'],
      ['Linux', 'terminal'],
      ['Nginx', 'server'],
      ['Jenkins', 'layers'],
      ['Postman', 'send'],
      ['Jira', 'circle-check'],
      ['npm', 'boxes'],
      ['IntelliJ IDEA', 'code-xml'],
      ['VS Code', 'braces'],
    ],
  },
  {
    name: 'Fintech',
    icon: 'landmark',
    label: 'Domain experience',
    context:
      'My work spans loan origination, dealer onboarding, Aadhaar authentication and retail payment integrations.',
    items: [
      ['Loan origination', 'landmark'],
      ['AePS', 'shield-check'],
      ['Aadhaar Pay', 'landmark'],
      ['Fintech Recharge', 'smartphone'],
      ['Micro-ATM', 'cpu'],
      ['Mantra SDK', 'smartphone'],
      ['Morpho SDK', 'smartphone'],
      ['Bill payments', 'file-text'],
    ],
  },
  {
    name: 'Applied AI',
    icon: 'brain-circuit',
    label: 'Learning focus',
    context:
      'I’m working toward becoming an Applied AI Engineer. I’m studying how to retrieve documents, ground responses in evidence and evaluate model output.',
    items: [
      ['Spring AI', 'spring.svg'],
      ['LLMs', 'brain-circuit'],
      ['Generative AI', 'sparkles'],
      ['LangChain4j', 'workflow'],
      ['MCP Server', 'server'],
      ['RAG', 'book-open'],
      ['Vector databases', 'database'],
      ['OpenAI', 'cpu'],
      ['Gemini', 'sparkles'],
    ],
  },
];
export const jobs = [
  {
    name: 'Vastika Technologies',
    logo: 'vastika',
    roles: [
      {
        title: 'Senior Software Engineer',
        start: '2026-10',
        end: '',
        type: '',
        summary:
          'I develop dealer dashboards and configurable lending workflows using Angular, Java and Spring Boot.',
        details: [
          'Integrate and optimize REST services for dealer-facing features.',
          'Work with QA and backend teams to diagnose production issues and improve application performance.',
        ],
        skills: ['Angular', 'Java', 'Spring Boot', 'REST APIs'],
      },
      {
        title: 'Software Engineer',
        start: '2025-12',
        end: '2026-09',
        type: ' · Contract',
        summary: 'Built dealer onboarding for Axis Bank and multi-step loan applications for ADCB.',
        details: [
          'Led the Angular 19 to 21 migration, replacing deprecated APIs without downtime.',
          'Used backend flags to control interest rates, processing fees and credit limits.',
          'Implemented document upload, eligibility checks and application tracking.',
        ],
        skills: ['Angular 19 → 21', 'TypeScript', 'Reactive Forms', 'Angular Material', 'RxJS'],
      },
    ],
  },
  {
    name: 'Redmil Business Mall',
    logo: 'redmil',
    roles: [
      {
        title: 'Software Engineer',
        start: '2024-09',
        end: '2025-11',
        type: '',
        summary:
          'Developed banking and payment workflows for Aadhaar Pay, Micro-ATM, recharge and bill payment.',
        details: [
          'Integrated Mantra, Morpho and Micro-ATM devices, reducing transaction errors by 40%.',
          'Built data export APIs in Spring Boot and implemented JWT-based access for three user roles.',
        ],
        skills: ['Recharge', 'Aadhaar Pay', 'Java', 'Spring Boot', 'JWT', 'Device SDKs'],
      },
      {
        title: 'Angular Developer',
        start: '2022-04',
        end: '2024-08',
        type: '',
        summary:
          'Built reusable dashboard components and resolved interface and API synchronization issues in the HDFC loan CRM.',
        details: [
          'Reduced UI latency by 35% with zoneless patterns and manual change detection.',
          'Reduced development effort for new dashboard modules by 40% through reusable Angular components.',
        ],
        skills: ['Angular', 'RxJS', 'SCSS', 'REST APIs'],
      },
    ],
  },
];
export const cases = [
  {
    name: 'Axis Bank',
    icon: 'landmark',
    category: 'Banking · Vastika Technologies',
    hue: 223,
    preview: 'Dealer onboarding',
    steps: ['Dealer verification', 'Group & entity mapping', 'Application review'],
    title: 'Dealer onboarding for Axis Bank',
    summary:
      'Dealers need to register, verify their details and link companies to the right business group. I built the Angular screens for each step.',
    tags: ['Angular', 'Spring Boot', 'MySQL'],
    notes: [
      [
        'Mapping business relationships',
        'I worked on the group founder and entity modules, connecting dealer registration and verification to the group structure.',
      ],
      [
        'Validation and recovery',
        'I improved field validation and API error handling in the stepper so dealers can identify which details need correction before moving on.',
      ],
      [
        'Tracking applications',
        'I extended dashboards that show progress through the loan origination process.',
      ],
    ],
  },
  {
    name: 'ADCB',
    icon: 'workflow',
    category: 'Lending · Borrower experience',
    hue: 264,
    preview: 'Loan application',
    steps: ['Applicant information', 'Upload documents', 'Eligibility review'],
    title: 'A configurable loan application',
    summary:
      'I built a multi-step Angular journey that guides borrowers through data entry, document upload and submission.',
    tags: ['Reactive Forms', 'Angular Material', 'REST'],
    notes: [
      [
        'Configuration',
        'I integrated backend configuration into the Angular journey so the form can respond to changing lending requirements.',
      ],
      [
        'Submission',
        'I connected the steps to Spring Boot APIs, handled validation failures and surfaced application status after submission.',
      ],
    ],
  },
  {
    name: 'Redmil',
    icon: 'shield-check',
    category: 'Fintech · Redmil Business Mall',
    hue: 169,
    preview: 'Payment services',
    steps: ['Aadhaar Pay', 'Micro-ATM', 'Recharge & bill payments'],
    title: 'Payments at the retail counter',
    summary:
      'I integrated banking devices and payment APIs into a platform used by retailers, agents and administrators.',
    tags: ['Java', 'JWT', 'RxJS', 'Device SDKs'],
    notes: [
      [
        'Recharge and bill payment',
        'I connected Angular payment screens to REST APIs for recharge and bill payment services.',
      ],
      [
        'Role-specific access',
        'I used JWT-based access control to tailor the available actions to admins, agents and retailers.',
      ],
      [
        'Aadhaar Pay and device integration',
        'I connected Mantra, Morpho and Micro-ATM SDKs to Aadhaar authentication flows. ',
      ],
      [
        'Backend services',
        'I built Spring Boot endpoints for data extraction and export and collaborated on REST API error handling.',
      ],
    ],
  },
  {
    name: 'Serotask',
    icon: 'boxes',
    category: 'Independent product · Creator',
    hue: 202,
    preview: 'Serotask tools',
    steps: ['PDF tools', 'Image editor', 'QR generator'],
    title: '200+ tools in one workspace',
    summary:
      'I created Serotask for everyday file and developer tasks, from editing an image to generating a styled QR code.',
    tags: ['Angular', 'Browser tools', 'npm'],
    notes: [
      [
        'Product design',
        'I grouped PDF, image and developer utilities into a single interface, with a separate canvas and QR code generator.',
      ],
      [
        'Reusable code',
        'The QR toolkit supports camera and image scanning. The background removal package runs directly in the browser without an API key.',
      ],
    ],
  },
  {
    name: 'Background remover',
    icon: 'image',
    category: 'AI · Open source',
    hue: 278,
    preview: 'Photo editor',
    steps: ['Select an image', 'Remove background', 'Export image'],
    title: 'On-device background removal',
    summary:
      'Image editing often requires uploading a photo. I published a JavaScript package for running AI background removal directly in the browser.',
    tags: ['JavaScript', 'Angular', 'React', 'Next.js'],
    notes: [
      [
        'My role and solution',
        'I packaged the browser workflow as a headless engine so developers can build their own controls without running an image server or providing an API key.',
      ],
    ],
  },
];
export const more = [
  [
    'HDFC Bank · Jan Samarth',
    'I worked on referred loan applications and resolved UI and API synchronization issues in the loan CRM.',
  ],
  [
    'Eazycool · Singapore',
    'I built Angular pages for vehicle protection film, car listings and blogs, along with product management and an admin dashboard.',
  ],
  ['Redmil · Admin portal', 'I developed administration screens with Angular Material.'],
  ['Poker9Club', 'I worked on the front end using TypeScript and Angular Material.'],
];
export const libs = [
  ['angular-loader', '20 loading animations with manual controls and an HTTP interceptor.'],
  ['angular-toaster', 'Queue notifications with Signals, actions and hover-to-pause.'],
  ['ngx-qr', 'Generate custom QR codes and scan images or camera input.'],
  ['ngx-bg-remover', 'Remove image backgrounds in the browser without a server or API key.'],
];
export const phone = { label: '+91 99530 96599', href: 'tel:+919953096599' };

export const highlights = [
  {
    title: 'Fintech Recharge',
    icon: 'smartphone',
    area: 'Redmil · Payments',
    text: 'I built Angular recharge and bill payment screens and connected each workflow to its REST API.',
  },
  {
    title: 'Aadhaar Pay',
    icon: 'landmark',
    area: 'Redmil · Banking',
    text: 'I developed Aadhaar Pay workflows and integrated Mantra and Morpho biometric devices for Aadhaar authentication.',
  },
  {
    title: 'Angular Upgrade',
    icon: 'angular',
    area: 'Vastika · Modernization',
    text: 'I led the Angular 19 to 21 upgrade, updated dependencies, resolved breaking changes and replaced deprecated APIs without downtime.',
  },
  {
    title: 'Vulnerability Remediation',
    icon: 'shield-check',
    area: 'Application security',
    text: 'I help resolve vulnerabilities in application access controls. At Redmil, I implemented JWT-based permissions for admins, agents and retailers and worked with the backend team to strengthen API security.',
  },
];

export const whatsapp = 'https://wa.me/' + phone.href.replace(/[^0-9]/g, '');
export const lastWorkingDay = '31 March (negotiable)';
export const profile = {
  openSourcePackages: libs.length,
  lastWorkingDay,
  name: 'Satendra Rajput',
  email: 'satendracaria@gmail.com',
  experience: '4.5+',
  github: 'https://github.com/satendra2rajput',
  linkedin: 'https://www.linkedin.com/in/satendra2rajput/',
};
