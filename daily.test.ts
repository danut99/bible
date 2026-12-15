import { describe, expect, it } from 'vitest';
import { getCurrentPeriod, getDailyDevotional, getTovaDay, getTovaDayKey, type DailyLog } from './daily';
import { clearWeekProgress, emptyReadingProgress } from './readingProgress';

describe('Tova day', () => {
  it('keeps the hours after midnight in the evening before', () => {
    const lateNight = new Date(2026, 11, 16, 1, 30);
    expect(getCurrentPeriod(lateNight)).toBe('evening');
    expect(getTovaDayKey(lateNight)).toBe('2026-12-15');
    expect(getDailyDevotional('evening', 'ro', getTovaDay(lateNight)))
      .toBe(getDailyDevotional('evening', 'ro', new Date(2026, 11, 15, 21)));
  });

  it('starts the next day at 05:00', () => {
    expect(getTovaDayKey(new Date(2026, 11, 16, 4, 59))).toBe('2026-12-15');
    expect(getTovaDayKey(new Date(2026, 11, 16, 5, 0))).toBe('2026-12-16');
  });

  it('moves back across month and year boundaries', () => {
    expect(getTovaDayKey(new Date(2027, 0, 1, 2))).toBe('2026-12-31');
  });
});

describe('clearWeekProgress', () => {
  it('clears only the week that contains today', () => {
    const log: DailyLog = {
      '2026-12-13': { morning: true },
      '2026-12-14': { evening: true },
      '2026-12-15': { morning: true, midday: true },
    };
    const progress = {
      ...emptyReadingProgress,
      moments: {
        morning: { dateKey: '2026-12-15', stage: 1 as const },
        evening: { dateKey: '2026-12-13', stage: 2 as const },
      },
    };

    const cleared = clearWeekProgress(log, progress, new Date(2026, 11, 15, 12));

    expect(cleared.log).toEqual({ '2026-12-13': { morning: true } });
    expect(cleared.progress.moments).toEqual({ evening: { dateKey: '2026-12-13', stage: 2 } });
  });
});
