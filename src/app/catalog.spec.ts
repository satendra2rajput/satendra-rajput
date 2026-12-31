import { describe, it, expect } from 'vitest';
import { services, pages } from './catalog';
describe('Portfolio catalog', () => {
  it('uses unique paths, titles and descriptions', () => {
    for (let i = 0; i < 3; i++) expect(new Set(pages.map((p) => p[i])).size).toBe(pages.length);
  });
  it('publishes complete service routes', () => {
    expect(services.length).toBeGreaterThanOrEqual(10);
    for (const s of services) {
      expect(pages.some((p) => '/' + p[0] === s.path)).toBe(true);
      expect(s.options.every(Boolean)).toBe(true);
      expect(s.problems.length).toBeGreaterThan(1);
    }
  });
});
