/**
 * Client for the optional AI mode of "Ask Satendra" (see core/config/ask.config.ts and /server).
 * It sends the visitor's question, the last few turns and a compact text version of portfolio.data.ts (the only source the
 * model may use) to the worker, and streams the plain-text answer back.
 */
import {
  ABOUT_STATS,
  EXPERIENCE_CHIPS,
  LEARNING,
  LIBRARIES,
  NPM_SCOPE,
  PROFILE,
  PROJECTS,
  SEROTASK_PROJECT,
  SKILL_GROUPS,
  TIMELINE,
} from '../data/portfolio.data';

export interface LlmTurn {
  role: 'user' | 'assistant';
  text: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmt = (ym: string) => `${MONTHS[Number(ym.split('-')[1]) - 1] ?? ''} ${ym.split('-')[0]}`.trim();
const range = (from: string, to?: string) => `${fmt(from)} – ${to ? fmt(to) : 'Present'}`;

/** everything the model may know about Satendra, as compact text (built from the same data the page shows) */
export function buildContext(): string {
  const goal = ABOUT_STATS.find((s) => s.label === 'Next Goal')?.value ?? '';
  const lines = [
    `Name: ${PROFILE.name}. Experience: ${PROFILE.years} years in banking & fintech web applications.`,
    `Next goal: ${goal}.`,
    'Work history (newest first):',
    ...TIMELINE.map((e) =>
      'roles' in e
        ? `- ${e.org}: ${e.roles.map((r) => `${r.title} (${range(r.from, r.to)})`).join('; ')}`
        : `- ${e.org}: ${e.role} (${range(e.from, e.to)}). ${e.text}`,
    ),
    'Skills:',
    ...SKILL_GROUPS.map((g) => `- ${g.title}: ${g.items.join(', ')}`),
    `Currently learning: ${LEARNING.join(', ')}.`,
    `Domain experience: ${EXPERIENCE_CHIPS.join(', ')}.`,
    'Projects:',
    ...PROJECTS.map((p) => `- ${p.client ? p.client + ' — ' : ''}${p.title} [${p.tags.join(', ')}]`),
    `Serotask: ${SEROTASK_PROJECT.kind}. ${SEROTASK_PROJECT.text}`,
    'Published npm packages:',
    ...LIBRARIES.map((l) => `- ${NPM_SCOPE}${l.name}${l.version ? ` v${l.version}` : ''}: ${l.description}`),
    `Contact: LinkedIn ${PROFILE.links.linkedin} · GitHub ${PROFILE.links.github} · Resume ${PROFILE.links.resume} · npm ${PROFILE.links.npm}`,
  ];
  return lines.join('\n').slice(0, 8500);
}

export interface StreamOptions {
  endpoint: string;
  question: string;
  history: LlmTurn[];
  context: string;
  timeoutMs: number;
  /** called with the whole answer so far, every time more text arrives */
  onText: (answerSoFar: string) => void;
  /** lets the caller stop the stream (the partial answer is still returned) */
  signal?: AbortSignal;
}

/** Streams the answer. Resolves with the full (or, when aborted, the partial) text; throws when nothing usable arrived. */
export async function streamLlm(o: StreamOptions): Promise<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), o.timeoutMs);
  o.signal?.addEventListener('abort', () => ctrl.abort());
  let text = '';
  try {
    const res = await fetch(o.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: o.question, history: o.history.slice(-6), context: o.context }),
      signal: ctrl.signal,
    });
    if (!res.ok || !res.body) throw new Error(`AI endpoint answered ${res.status}`);
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      text += dec.decode(value, { stream: true });
      o.onText(text);
    }
    text += dec.decode();
  } catch (err) {
    if (!text.trim()) throw err; // nothing usable: the caller falls back to the offline answer
    // aborted / cut off after some text: keep what we have
  } finally {
    clearTimeout(timer);
  }
  if (!text.trim()) throw new Error('empty AI answer');
  return text.trim();
}
