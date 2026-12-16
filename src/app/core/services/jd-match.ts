/**
 * "Match a job": compares a pasted job description with what this portfolio actually says about Satendra.
 * It runs entirely in the browser (nothing is sent anywhere) and is a plain keyword match — not an AI model and not a
 * hiring decision. A technology counts as "matched" only if it appears in the portfolio's own data (skills, project
 * tags/titles/texts), as "learning" if it is in the LEARNING list, otherwise it is shown as "not listed".
 */
import { LEARNING, PROFILE, PROJECTS, SKILL_GROUPS } from '../data/portfolio.data';

interface Tech {
  label: string;
  re: RegExp;
}

/** word-boundary pattern that does not fire inside longer words ("java" must not match "javascript") */
const w = (p: string) => new RegExp(`(?<![a-z0-9])(?:${p})(?![a-z0-9])`, 'i');
const T = (label: string, p: string): Tech => ({ label, re: w(p) });

/** technologies the matcher can recognise in a job description */
const TECH: Tech[] = [
  T('Angular', 'angular(?:js)?'),
  T('React', 'react(?:\\.?js)?'),
  T('Vue', 'vue(?:\\.?js)?'),
  T('Next.js', 'next\\.?js'),
  T('TypeScript', 'typescript'),
  T('JavaScript', 'javascript|ecmascript|es6'),
  T('RxJS', 'rxjs|reactive extensions'),
  T('NgRx', 'ngrx'),
  T('Redux', 'redux'),
  T('HTML', 'html5?'),
  T('CSS', 'css3?'),
  T('SCSS / Sass', 'scss|sass'),
  T('Tailwind', 'tailwind(?:css)?'),
  T('Bootstrap', 'bootstrap'),
  T('Micro-frontends', 'micro ?frontends?'),
  T('Java', 'java'),
  T('Spring Boot', 'spring ?boot|spring framework|spring mvc|spring'),
  T('Spring Security', 'spring security'),
  T('Hibernate', 'hibernate'),
  T('JPA', 'jpa'),
  T('Microservices', 'microservices?'),
  T('REST API', 'restful|rest ?apis?|rest services?|rest'),
  T('GraphQL', 'graphql'),
  T('JWT', 'jwt'),
  T('OAuth', 'oauth2?'),
  T('Node.js', 'node(?:\\.?js)?'),
  T('NestJS', 'nestjs'),
  T('Python', 'python'),
  T('Django / Flask / FastAPI', 'django|flask|fastapi'),
  T('Go', 'golang'),
  T('C# / .NET', 'c#|\\.net|dotnet'),
  T('PHP', 'php'),
  T('Kotlin', 'kotlin'),
  T('SQL', 'sql'),
  T('MySQL', 'mysql'),
  T('PostgreSQL', 'postgres(?:ql)?'),
  T('MongoDB', 'mongo(?:db)?'),
  T('Redis', 'redis'),
  T('Oracle', 'oracle'),
  T('Kafka', 'kafka'),
  T('RabbitMQ', 'rabbitmq'),
  T('AWS', 'aws|amazon web services'),
  T('Azure', 'azure'),
  T('GCP', 'gcp|google cloud'),
  T('Docker', 'docker'),
  T('Kubernetes', 'kubernetes|k8s'),
  T('Jenkins', 'jenkins'),
  T('CI/CD', 'ci ?/ ?cd|cicd|continuous integration'),
  T('Terraform', 'terraform'),
  T('Git', 'git(?:hub)?'),
  T('Linux', 'linux'),
  T('Nginx', 'nginx'),
  T('Unit testing', 'unit test(?:ing|s)?|jest|junit|karma|jasmine'),
  T('System design', 'system design'),
  T('DSA', 'data structures?|algorithms?|dsa'),
  T('Agile / Scrum', 'agile|scrum'),
  T('LLM', 'llms?|large language models?'),
  T('GenAI', 'gen ?ai|generative ai'),
  T('RAG', 'rag|retrieval augmented'),
  T('LangChain', 'langchain'),
  T('OpenAI', 'openai'),
  T('Gemini', 'gemini'),
  T('Vector DB', 'vector (?:db|databases?|stores?)|pinecone|faiss|chroma'),
  T('Spring AI', 'spring ai'),
  T('Machine learning', 'machine learning|ml'),
  T('AI', 'ai|artificial intelligence'),
];

const norm = (s: string): string => ` ${s.toLowerCase().replace(/[^a-z0-9+#./\s]/g, ' ').replace(/\s+/g, ' ').trim()} `;

const projectText = (p: (typeof PROJECTS)[number]) => norm([p.title, p.text ?? '', ...(p.points ?? []), ...p.tags].join(' '));
/** everything the portfolio says Satendra works with */
const PROFILE_TEXT = norm([...SKILL_GROUPS.flatMap((g) => g.items), ...PROJECTS.map((p) => projectText(p))].join(' '));
const LEARNING_TEXT = norm(LEARNING.join(' '));

export interface JdReport {
  found: number;
  matched: string[];
  learning: string[];
  missing: string[];
  /** 0–100 */
  score: number;
  verdict: string;
  years?: { asked: number; has: number };
  projects: { title: string; client?: string; hits: string[] }[];
  /** plain-text version for "Copy summary" */
  text: string;
}

export const SAMPLE_JD = `Senior Full Stack Engineer (Fintech)
We are looking for an engineer with 5+ years of experience building banking products.
Requirements: Angular, TypeScript, RxJS, Java, Spring Boot, REST APIs, microservices, MySQL, Docker, Jenkins and CI/CD.
Nice to have: Kubernetes, AWS, Kafka, and experience with LLMs / RAG pipelines.`;

export function analyze(jd: string): JdReport {
  const text = norm(jd);
  const inJd = TECH.filter((t) => t.re.test(text));
  // "Spring" (generic) and "Spring Boot" are the same entry; "AI" alone shouldn't double count with specific AI terms
  const matched: string[] = [];
  const learning: string[] = [];
  const missing: string[] = [];
  for (const t of inJd) {
    if (t.re.test(PROFILE_TEXT)) matched.push(t.label);
    else if (t.re.test(LEARNING_TEXT)) learning.push(t.label);
    else missing.push(t.label);
  }
  const found = inJd.length;
  const score = found ? Math.round((100 * (matched.length + 0.5 * learning.length)) / found) : 0;
  const verdict = !found
    ? 'No technologies recognised'
    : score >= 80
      ? 'Strong match'
      : score >= 60
        ? 'Good match'
        : score >= 40
          ? 'Partial match'
          : 'Low match';

  // "5+ years", "3-5 years", "minimum 4 yrs": use the largest lower bound that looks like a requirement
  let asked = 0;
  for (const m of jd.matchAll(/(\d{1,2})\s*\+?\s*(?:(?:to|-|–)\s*\d{1,2}\s*\+?\s*)?(?:years?|yrs?)/gi)) {
    const n = Number(m[1]);
    if (n <= 15) asked = Math.max(asked, n);
  }
  const has = parseFloat(PROFILE.years) || 0;

  const projects = PROJECTS.map((p) => {
    const pt = projectText(p);
    return { title: p.title, client: p.client, hits: inJd.filter((t) => t.re.test(pt)).map((t) => t.label) };
  })
    .filter((p) => p.hits.length)
    .sort((a, b) => b.hits.length - a.hits.length)
    .slice(0, 3);

  const lines = [
    `Job match for ${PROFILE.name}: ${found ? `${score}% — ${verdict}` : verdict}`,
    matched.length ? `Matched: ${matched.join(', ')}` : '',
    learning.length ? `Currently learning: ${learning.join(', ')}` : '',
    missing.length ? `Not listed in the portfolio: ${missing.join(', ')}` : '',
    asked ? `Experience asked: ${asked}+ years · ${PROFILE.name} has ${PROFILE.years} years` : '',
    projects.length ? `Relevant work: ${projects.map((p) => p.client ?? p.title).join('; ')}` : '',
    '(Keyword match computed from the portfolio data — not a hiring decision.)',
  ].filter(Boolean);

  return { found, matched, learning, missing, score, verdict, years: asked ? { asked, has } : undefined, projects, text: lines.join('\n') };
}
