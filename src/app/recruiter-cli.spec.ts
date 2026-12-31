import { describe, expect, it } from 'vitest';
import { lookup } from './recruiter-cli';
const p = {
  name: 'Satendra Rajput',
  experience: '4.5+',
  github: '',
  linkedin: '',
  email: 'example@example.com',
};
describe('Recruiter CLI', () => {
  it('returns the contact dial link', () =>
    expect(lookup('contact', p).links?.[0][1]).toBe('tel:+919953096599'));
  it('searches the toolkit and identifies learning topics', () => {
    const result = lookup('search mcp server', p).answer;
    expect(result).toContain('LangChain4j');
    expect(result).toContain('(learning)');
  });
  it('finds additional projects', () =>
    expect(lookup('eazycool', p).answer).toContain('Singapore'));
  it('links to the creator page and tools', () =>
    expect(lookup('Serotask', p).links?.[0][1]).toBe('https://serotask.com'));
  it('shows command help when no data matches', () =>
    expect(lookup('unknown-command', p).answer).toContain('No match'));
});
it.each(['Fintech Recharge', 'Aadhaar Pay', 'Angular Upgrade', 'resolve vulnerabilities'])(
  'finds %s in recruiter highlights',
  (query) => {
    expect(lookup(query, p).answer.toLowerCase()).toContain(query.toLowerCase());
  },
);
