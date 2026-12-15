import { describe, expect, it, vi } from 'vitest';
import type { DailyLog } from './daily';

vi.mock('@react-native-async-storage/async-storage', () => ({ default: { setItem: vi.fn() } }));

const { badgesFromMoments } = await import('./badges');

function days(keys: string[]): DailyLog {
  return Object.fromEntries(keys.map(key => [key, { morning: true }]));
}

describe('badgesFromMoments', () => {
  it('counts days in total, not in a row', () => {
    const scattered = days(['2026-11-02', '2026-11-05', '2026-11-11', '2026-11-20', '2026-12-01', '2026-12-08', '2026-12-15']);
    expect(badgesFromMoments(scattered)).toEqual(expect.arrayContaining(['three-days', 'days-7']));
    expect(badgesFromMoments(scattered)).not.toContain('days-30');
    expect(badgesFromMoments(scattered)).not.toContain('full-week');
  });

  it('lights a full week only from Monday to Sunday of the same week', () => {
    const acrossTwoWeeks = days(['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16']);
    const oneWeek = days(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
    expect(badgesFromMoments(acrossTwoWeeks)).not.toContain('full-week');
    expect(badgesFromMoments(oneWeek)).toContain('full-week');
  });

  it('ignores days without a finished moment', () => {
    const log: DailyLog = { ...days(['2026-12-14', '2026-12-15']), '2026-12-16': {} };
    expect(badgesFromMoments(log)).not.toContain('three-days');
  });
});
