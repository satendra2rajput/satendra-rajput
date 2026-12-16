/**
 * "Ask Satendra" brain — answers questions about this portfolio from the portfolio's OWN data
 * (portfolio.data.ts), entirely in the browser: no server, no API key, nothing is sent anywhere.
 * Because every answer is built from those constants, it can never drift from what the page shows.
 *
 * How it works (small retrieval, no model): the question is tokenised, each topic ("fact") has keywords,
 * the best-scoring topic wins, and its answer text is generated from the data. Unknown questions get an honest
 * "I don't know that" plus ways to contact Satendra.
 */
import {
  ABOUT_STATS,
  EXPERIENCE_CHIPS,
  LEARNING,
  LIBRARIES,
  NAV_LINKS,
  NPM_SCOPE,
  PROFILE,
  PROJECTS,
  SEROTASK_PROJECT,
  SKILL_GROUPS,
  TIMELINE,
} from '../data/portfolio.data';

export interface AskLink {
  label: string;
  href: string;
}
export interface AskAnswer {
  text: string;
  links: AskLink[];
  /** follow-up questions to offer next */
  follow: string[];
  /** in-page "Go to …" buttons (href is a #section id) */
  jumps?: AskLink[];
  /** set when the visitor asked to be taken somewhere ("take me to his projects"): scroll there on arrival */
  go?: string;
  /** a command the assistant should carry out ("switch to dark mode") */
  act?: 'theme-dark' | 'theme-light' | 'theme-toggle' | 'xray' | 'jd' | 'replay' | 'tour';
}

export const STARTERS = [
  'What does Satendra build?',
  'What is his next goal?',
  'Which npm packages has he published?',
  'What tech stack does he use?',
  'How can I contact him?',
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** '2026-10' → 'Oct 2026' */
const fmt = (ym: string): string => {
  const [y, m] = ym.split('-');
  return `${MONTHS[Number(m) - 1] ?? ''} ${y}`.trim();
};
const range = (from: string, to?: string): string => `${fmt(from)} – ${to ? fmt(to) : 'Present'}`;
const firstSentence = (s: string): string => (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim();

const contactLinks = (): AskLink[] => [
  { label: 'LinkedIn', href: PROFILE.links.linkedin },
  { label: 'GitHub', href: PROFILE.links.github },
  { label: 'Resume', href: PROFILE.links.resume },
];

interface Fact {
  /** keywords / phrases (lower-case); a phrase counts when it appears in the question */
  k: string[];
  /** id of the page section to offer a "Go to …" button for */
  j?: string;
  /** score multiplier — specific topics (one npm package) beat the general one (all packages) */
  w?: number;
  build: (q: string) => AskAnswer;
}

const serotaskEntry = () => TIMELINE.find((e) => e.org === 'Serotask');

const FACTS: Fact[] = [
  {
    k: ['hi', 'hello', 'hey', 'namaste', 'hii', 'good morning', 'good evening'],
    build: () => ({
      text: `Hi! I'm a small assistant built into this portfolio. Ask me about ${PROFILE.name}'s experience, skills, projects, npm packages or what he is aiming for next.`,
      links: [],
      follow: STARTERS.slice(0, 3),
    }),
  },
  {
    k: ['who', 'who is', 'introduce', 'yourself', 'kaun', 'bio', 'summary', 'profile', 'about satendra', 'about him'],
    build: () => ({
      text:
        `${PROFILE.name} is a software engineer with ${PROFILE.years} years of experience building banking & fintech web applications with Angular, Java and Spring Boot. ` +
        `He created Serotask, an all-in-one online tools platform, publishes npm packages, and is now learning AI engineering.`,
      links: [{ label: 'Open Serotask', href: PROFILE.links.serotask }],
      follow: ['What is his next goal?', 'Where does he work now?', 'Which npm packages has he published?'],
    }),
  },
  {
    k: ['years', 'experience years', 'how long', 'how many years', 'kitne saal', 'senior'],
    build: () => ({
      text: `${PROFILE.name} has ${PROFILE.years} years of professional experience, mostly in banking and fintech.`,
      links: [],
      follow: ['What is his work history?', 'What tech stack does he use?'],
    }),
  },
  {
    k: ['now', 'current', 'currently', 'present', 'working', 'work now', 'employer', 'company', 'role', 'job', 'abhi'],
    build: () => {
      const now: string[] = [];
      for (const e of TIMELINE) {
        if ('roles' in e) {
          const r = e.roles.find((x) => !x.to);
          if (r) now.push(`${e.org} — ${r.title} (since ${fmt(r.from)})`);
        } else if (!e.to) {
          now.push(`${e.org} — ${e.role} (since ${fmt(e.from)})`);
        }
      }
      return {
        text: now.length ? `Right now:\n${now.map((x) => `• ${x}`).join('\n')}` : `See the Experience section for his current roles.`,
        links: [],
        follow: ['What is his work history?', 'What does Satendra build?'],
      };
    },
  },
  {
    k: ['experience', 'history', 'career', 'timeline', 'worked', 'companies', 'where has', 'anubhav', 'previous'],
    build: () => {
      const lines = TIMELINE.map((e) =>
        'roles' in e
          ? `• ${e.org}: ${e.roles.map((r) => `${r.title} (${range(r.from, r.to)})`).join(', ')}`
          : `• ${e.org}: ${e.role} (${range(e.from, e.to)})`,
      );
      return {
        text: `Work history, newest first:\n${lines.join('\n')}`,
        links: [],
        follow: ['What projects has he built?', 'What tech stack does he use?'],
      };
    },
  },
  {
    k: ['skill', 'skills', 'stack', 'tech', 'technology', 'technologies', 'tools', 'frontend', 'backend', 'database', 'languages', 'angular', 'java', 'spring', 'know'],
    build: () => ({
      text: SKILL_GROUPS.map((g) => `${g.title}: ${g.items.join(', ')}`).join('\n'),
      links: [],
      follow: ['What is he learning now?', 'What projects has he built?'],
    }),
  },
  {
    k: ['project', 'projects', 'built', 'build', 'builds', 'building', 'made', 'portfolio work', 'client', 'clients', 'bank', 'axis', 'adcb', 'loan', 'los', 'kya banata'],
    build: () => {
      const items = PROJECTS.slice(0, 5).map((p) => `• ${p.client ? p.client + ' — ' : ''}${p.title}`);
      return {
        text:
          `He builds banking & fintech web apps (${EXPERIENCE_CHIPS.slice(0, 5).join(', ')}…), plus his own products. Selected projects:\n` +
          `${items.join('\n')}\nThe full list is in the "Selected work" section.`,
        links: [{ label: 'Open Serotask', href: PROFILE.links.serotask }],
        follow: ['Tell me about Serotask', 'What tech stack does he use?'],
      };
    },
  },
  {
    k: ['domain', 'fintech', 'banking', 'aeps', 'aadhaar', 'micro-atm', 'micro atm', 'recharge', 'bill payment', 'payments'],
    build: () => ({
      text: `Domain experience: ${EXPERIENCE_CHIPS.join(', ')}.`,
      links: [],
      follow: ['What is his work history?', 'What projects has he built?'],
    }),
  },
  {
    k: ['serotask', 'tools platform', 'online tools', 'pdf', 'image tools', 'canvas', 'saas', 'product', 'startup'],
    build: () => {
      const e = serotaskEntry();
      const mods = e && !('roles' in e) && e.modules ? e.modules.map((m) => m.label).join(', ') : '';
      return {
        text: `Serotask — ${SEROTASK_PROJECT.kind}. ${SEROTASK_PROJECT.text}${mods ? `\nModules: ${mods}.` : ''}`,
        links: [{ label: 'Open Serotask', href: PROFILE.links.serotask }],
        follow: ['Which npm packages has he published?', 'What is his next goal?'],
      };
    },
  },
  {
    k: ['npm', 'package', 'packages', 'library', 'libraries', 'published', 'open source', 'opensource', 'publish', 'module'],
    build: () => ({
      text:
        `He has published ${LIBRARIES.length} npm packages under ${NPM_SCOPE.replace(/\/$/, '')}:\n` +
        LIBRARIES.map(
          (l) => `• ${NPM_SCOPE}${l.name}${l.version ? ` (v${l.version})` : ''} — ${firstSentence(l.description)}`,
        ).join('\n'),
      links: [
        ...LIBRARIES.map((l) => ({ label: `${l.name}`, href: `https://www.npmjs.com/package/${NPM_SCOPE}${l.name}` })),
        { label: 'All packages', href: PROFILE.links.npm },
      ],
      follow: ['What does the QR package do?', 'What is his next goal?'],
    }),
  },
  ...LIBRARIES.map<Fact>((l) => ({
    // one fact per package, so "tell me about the loader / toaster / qr" finds it
    w: 1.5,
    k: [
      ...l.name.split('-'),
      ...l.tags.flatMap((t) => t.toLowerCase().split(/[\s·/]+/)),
      l.name === 'angular-toaster' ? 'toast' : '',
      l.name === 'ngx-qr' ? 'qr code' : '',
    ].filter(
      (x) =>
        x.length > 1 &&
        !['angular', 'react', 'next.js', 'types', 'zero', 'ngx', 'js', 'ai', 'in', 'the', 'no', 'api', 'key', 'server', 'browser', 'runs', 'bg'].includes(x),
    ),
    build: () => ({
      text: `${NPM_SCOPE}${l.name}${l.version ? ` (v${l.version})` : ''}: ${l.description}`,
      links: [{ label: `${l.name} on npm`, href: `https://www.npmjs.com/package/${NPM_SCOPE}${l.name}` }],
      follow: ['Which npm packages has he published?', 'How can I contact him?'],
    }),
  })),
  {
    k: ['goal', 'next goal', 'future', 'aim', 'plan', 'plans', 'dream', 'ai engineer', 'applied ai', 'career goal'],
    build: () => {
      const goal = ABOUT_STATS.find((s) => s.label === 'Next Goal')?.value;
      return {
        text: `Next goal: ${goal ?? 'Applied AI Engineer'}. He is already learning ${LEARNING.slice(0, 5).join(', ')} and more.`,
        links: [],
        follow: ['What is he learning now?', 'What tech stack does he use?'],
      };
    },
  },
  {
    k: ['learning', 'learn', 'ai', 'llm', 'genai', 'rag', 'langchain', 'openai', 'gemini', 'vector', 'spring ai', 'machine learning', 'sikh'],
    build: () => ({
      text: `Currently learning AI engineering: ${LEARNING.join(', ')}. The aim is to move from AI-enabled software engineering towards applied AI engineering.`,
      links: [],
      follow: ['What is his next goal?', 'What tech stack does he use?'],
    }),
  },
  {
    k: ['help', 'what can you do', 'commands', 'options', 'how to use', 'what can i ask'],
    build: () => ({
      text:
        `I can answer questions about ${PROFILE.name}'s experience, skills, projects, npm packages and goals. I can also take you around the page ` +
        `("take me to his projects") switch the theme ("dark mode" / "light mode"), open an "x-ray" of this page, compare a job description with his skills ("match a job"), take a 60-second tour of the whole portfolio, or replay the welcome.`,
      links: [],
      follow: STARTERS.slice(0, 3),
    }),
  },
  {
    k: ['x-ray', 'xray', 'x ray', 'inspect', 'how is this built', 'how is this site built', 'behind the scenes', 'under the hood', 'components'],
    build: () => ({
      text: 'Opening the X-ray: every Angular component on this page gets an outline, with the data behind it and live page stats. Press Esc to leave.',
      links: [],
      follow: ['What tech stack does he use?', 'What can you do?'],
      act: 'xray',
    }),
  },
  {
    k: ['tour', 'guided tour', 'take a tour', 'walk me through', 'show me around', '60 second', 'quick overview', 'in a hurry', 'short on time', 'overview'],
    build: () => ({
      text: 'Starting the 60-second tour: the page will scroll through every section for you. Space pauses, ← → move, Esc closes.',
      links: [],
      follow: ['What is his next goal?', 'How can I contact him?'],
      act: 'tour',
    }),
  },
  {
    k: ['replay', 'replay welcome', 'replay intro', 'show intro again', 'welcome again', 'intro again', 'start over'],
    build: () => ({
      text: 'Replaying the welcome from the start…',
      links: [],
      follow: ['What does Satendra build?', 'What is his next goal?'],
      act: 'replay',
    }),
  },
  {
    k: ['match', 'match a job', 'match my job', 'job description', 'jd', 'am i a fit', 'is he a fit', 'recruiter', 'job match', 'suitable', 'compare with my job'],
    build: () => ({
      text: `Opening the job-match tool: paste a job description and it compares it with ${PROFILE.name}'s skills, right in your browser.`,
      links: [],
      follow: ['What tech stack does he use?', 'How can I contact him?'],
      act: 'jd',
    }),
  },
  {
    k: ['dark mode', 'light mode', 'night mode', 'dark theme', 'light theme', 'theme', 'switch theme', 'dark', 'light'],
    build: (q) => {
      const dark = /\b(dark|night)\b/.test(q);
      const light = /\blight\b/.test(q) && !dark;
      return {
        text: dark ? 'Switched to dark mode.' : light ? 'Switched to light mode.' : 'Switched the theme.',
        links: [],
        follow: ['What does Satendra build?', 'What is his next goal?'],
        act: dark ? 'theme-dark' : light ? 'theme-light' : 'theme-toggle',
      };
    },
  },
  {
    k: ['contact', 'reach', 'email', 'mail', 'hire', 'hiring', 'linkedin', 'github', 'resume', 'cv', 'talk', 'message', 'connect', 'sampark', 'available', 'freelance'],
    build: () => ({
      text: `The best way to reach ${PROFILE.name} is on LinkedIn or GitHub. His resume is available to download too.`,
      links: contactLinks(),
      follow: ['What is his work history?', 'What does Satendra build?'],
    }),
  },
];

/** which section each topic points to (matched by one of the topic's keywords) */
const JUMPS: [string, string][] = [
  ['who is', 'about'],
  ['history', 'experience'],
  ['skill', 'skills'],
  ['project', 'work'],
  ['serotask', 'work'],
  ['npm', 'libraries'],
  ['next goal', 'about'],
  ['contact', 'contact'],
];
for (const [kw, id] of JUMPS) {
  const f = FACTS.find((x) => x.k.includes(kw));
  if (f) f.j = id;
}
for (const f of FACTS) if (f.w === 1.5) f.j = 'libraries'; // per-package topics

const jumpTo = (id: string): AskLink[] => {
  const n = NAV_LINKS.find((x) => x.id === id);
  const label = n?.label ?? (id === 'libraries' ? 'npm packages' : id === 'contact' ? 'Contact' : id);
  return [{ label: `Go to ${label}`, href: `#${id}` }];
};

/** typo tolerance: 1 wrong / missing / extra letter for normal words, 2 for long ones (plurals are handled separately) */
const closeTo = (tok: string, kw: string): boolean => {
  if (tok.length < 5 || kw.length < 5 || tok === kw || tok + 's' === kw || kw + 's' === tok) return false;
  const max = kw.length >= 8 ? 2 : 1;
  if (Math.abs(tok.length - kw.length) > max) return false;
  let prev = Array.from({ length: kw.length + 1 }, (_, j) => j);
  for (let i = 1; i <= tok.length; i++) {
    const cur = [i];
    for (let j = 1; j <= kw.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (tok[i - 1] === kw[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[kw.length] <= max;
};

const STOP = new Set(['the', 'is', 'a', 'an', 'of', 'to', 'in', 'and', 'for', 'on', 'does', 'do', 'he', 'his', 'him', 'what', 'tell', 'me', 'about', 'can', 'i', 'you', 'are', 'has', 'have']);

const norm = (s: string): string => ` ${s.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, ' ').replace(/\s+/g, ' ').trim()} `;

/** Picks the best matching topic for a question and builds its answer. */
export function answer(question: string): AskAnswer {
  const q = norm(question);
  // "ngx-bg-remover" / "@serotask/angular-toaster" count both as written and as their parts
  const words = q.trim().split(' ');
  const tokens = new Set([...words, ...words.flatMap((t) => t.split(/[-/]/))].filter((t) => t && !STOP.has(t)));

  let best: Fact | null = null;
  let bestScore = 0;
  for (const f of FACTS) {
    let score = 0;
    const used = new Set<string>(); // a word of the question counts once per topic, whichever keyword it matched
    const phrases = f.k.filter((kw) => kw.includes(' '));
    const words = f.k.filter((kw) => kw && !kw.includes(' '));
    for (const kw of phrases) if (q.includes(` ${kw} `) || q.includes(` ${kw}s `)) score += 3;
    for (const kw of words) {
      const t = tokens.has(kw) ? kw : tokens.has(`${kw}s`) ? `${kw}s` : '';
      if (t && !used.has(t)) {
        used.add(t);
        score += 2;
      }
    }
    for (const kw of words) {
      // typo tolerance, only for words that matched nothing exactly
      for (const t of tokens) {
        if (!used.has(t) && closeTo(t, kw)) {
          used.add(t);
          score += 2;
          break;
        }
      }
    }
    score *= f.w ?? 1;
    if (score > bestScore) {
      best = f;
      bestScore = score;
    }
  }
  if (best) {
    const a = best.build(q);
    if (best.j) {
      a.jumps = jumpTo(best.j);
      if (/\b(go to|take me|jump|scroll|navigate|open|show me|bring me)\b/.test(q)) a.go = `#${best.j}`;
    }
    return a;
  }
  return {
    text:
      `I only know what's on this portfolio, so I can't answer that one. Try asking about his experience, skills, projects, npm packages or next goal — or message ${PROFILE.name} directly.`,
    links: contactLinks().slice(0, 2),
    follow: STARTERS.slice(0, 3),
  };
}
