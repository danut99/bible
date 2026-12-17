import { getWeekDays, momentKinds, type DailyLog, type MomentKind } from './daily';
import { categoryFilters, type FeedCategory } from './verses';
import { emptyOverviewProgress, readOverviewProgress, type OverviewProgress } from './bibleOverview';

export type MomentStage = 0 | 1 | 2;
export type MomentProgress = {
  dateKey: string;
  stage: MomentStage;
  goodThing?: string;
};

export type DiscoverPosition = {
  category: FeedCategory;
  cards: Partial<Record<FeedCategory, string>>;
};

export type ReadingProgress = {
  moments: Partial<Record<MomentKind, MomentProgress>>;
  discover: DiscoverPosition;
  overview: OverviewProgress;
};

export const emptyReadingProgress: ReadingProgress = {
  moments: {},
  discover: { category: 'character', cards: {} },
  overview: emptyOverviewProgress,
};

// Removes the lights and unfinished moments of the week that contains `today`, keeping older history.
export function clearWeekProgress(log: DailyLog, progress: ReadingProgress, today: Date) {
  const week = new Set(getWeekDays('en', today).map(day => day.key));
  const moments = Object.fromEntries(Object.entries(progress.moments)
    .filter(([, moment]) => !week.has(moment.dateKey))) as ReadingProgress['moments'];
  return {
    log: Object.fromEntries(Object.entries(log).filter(([key]) => !week.has(key))) as DailyLog,
    progress: { ...progress, moments },
  };
}

export function readReadingProgress(raw: string | null): ReadingProgress {
  if (!raw) return emptyReadingProgress;
  try {
    const stored = JSON.parse(raw) as Partial<ReadingProgress> | null;
    const moments: ReadingProgress['moments'] = {};
    const discover: DiscoverPosition = { category: 'character', cards: {} };
    for (const kind of momentKinds) {
      const progress = stored?.moments?.[kind];
      if (typeof progress?.dateKey === 'string' && (progress.stage === 0 || progress.stage === 1 || progress.stage === 2)) {
        moments[kind] = {
          dateKey: progress.dateKey,
          stage: progress.stage,
          goodThing: kind === 'evening' && typeof progress.goodThing === 'string' ? progress.goodThing.slice(0, 140) : undefined,
        };
      }
    }
    for (const { id } of categoryFilters) {
      if (id === stored?.discover?.category) discover.category = id;
      const cardId = stored?.discover?.cards?.[id];
      if (typeof cardId === 'string') discover.cards[id] = cardId;
    }
    return { moments, discover, overview: readOverviewProgress(stored?.overview) };
  } catch {
    return emptyReadingProgress;
  }
}
