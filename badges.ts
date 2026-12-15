import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRef, useState } from 'react';
import { getDateKey, getDevotionalById, momentKinds, type DailyLog } from './daily';
import type { Lang } from './i18n';
import type { DiscoverPosition } from './readingProgress';
import { getFeedItemById, getFeedItems } from './verses';

export const badgesKey = 'tova.badges.v1';

export const badgeIds = [
  'morning', 'midday', 'evening', 'full-day', 'three-days', 'days-7', 'full-week', 'days-30', 'days-100',
  'parable', 'three-parables', 'favorite', 'three-favorites', 'chapter', 'stillness-10',
] as const;
export type BadgeId = (typeof badgeIds)[number];

// Quiet Shield exists only on Android, so other platforms never show its badge.
export const androidOnlyBadges: readonly BadgeId[] = ['stillness-10'];

type BadgeProgress = { earned: BadgeId[]; parables: string[]; unseen: BadgeId[] };
const emptyProgress: BadgeProgress = { earned: [], parables: [], unseen: [] };

function readProgress(raw: string | null): BadgeProgress {
  try {
    const data = raw ? JSON.parse(raw) : null;
    const earned = Array.isArray(data?.earned) ? badgeIds.filter(id => data.earned.includes(id)) : [];
    return {
      earned,
      parables: Array.isArray(data?.parables)
        ? Array.from(new Set<string>(data.parables.filter((id: unknown) => typeof id === 'string'))).slice(0, 3)
        : [],
      unseen: Array.isArray(data?.unseen) ? earned.filter(id => data.unseen.includes(id)) : [],
    };
  } catch {
    return emptyProgress;
  }
}

function mondayKey(dateKey: string) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return getDateKey(new Date(y, m - 1, d - (date.getDay() + 6) % 7));
}

export function badgesFromMoments(log: DailyLog): BadgeId[] {
  const entries = Object.entries(log ?? {});
  const days = entries.map(([, day]) => day);
  const earned: BadgeId[] = momentKinds.filter(kind => days.some(day => day?.[kind] === true));
  if (days.some(day => momentKinds.every(kind => day?.[kind] === true))) earned.push('full-day');

  // Days count in total, not in a row, so a missed day never takes anything away.
  const activeDays = entries
    .filter(([key, day]) => /^\d{4}-\d{2}-\d{2}$/.test(key) && momentKinds.some(kind => day?.[kind] === true))
    .map(([key]) => key);
  for (const [count, id] of [[3, 'three-days'], [7, 'days-7'], [30, 'days-30'], [100, 'days-100']] as const) {
    if (activeDays.length >= count) earned.push(id);
  }
  const weeks = new Map<string, number>();
  for (const key of activeDays) weeks.set(mondayKey(key), (weeks.get(mondayKey(key)) ?? 0) + 1);
  if ([...weeks.values()].some(count => count === 7)) earned.push('full-week');
  return earned;
}

function badgesFromFavorites(ids: string[], lang: Lang): BadgeId[] {
  const count = [...new Set(ids)].filter(id =>
    typeof id === 'string' && (getFeedItemById(id, lang)?.category === 'verse' || getDevotionalById(id, lang)),
  ).length;
  if (count >= 3) return ['favorite', 'three-favorites'];
  return count ? ['favorite'] : [];
}

function badgesFromParables(parables: string[]): BadgeId[] {
  if (parables.length >= 3) return ['parable', 'three-parables'];
  return parables.length ? ['parable'] : [];
}

export function useBadges() {
  const progress = useRef(emptyProgress);
  const write = useRef<Promise<void>>(Promise.resolve());
  const [earned, setEarned] = useState<BadgeId[]>([]);
  const [unseen, setUnseen] = useState<BadgeId[]>([]);

  function save(next: BadgeProgress) {
    progress.current = next;
    setEarned(next.earned);
    setUnseen(next.unseen);
    write.current = write.current
      .then(() => AsyncStorage.setItem(badgesKey, JSON.stringify(next)))
      .catch(() => undefined);
  }

  function unlock(candidates: BadgeId[], parables = progress.current.parables) {
    const previous = progress.current;
    const fresh = [...new Set(candidates)].filter(id => !previous.earned.includes(id));
    if (!fresh.length && parables === previous.parables) return;
    save({ earned: [...previous.earned, ...fresh], parables, unseen: [...previous.unseen, ...fresh] });
  }

  function restore(raw: string | null, log: DailyLog, savedIds: string[], discover: DiscoverPosition, lang: Lang) {
    const stored = readProgress(raw);
    const lastParable = discover.cards.parable ?? (discover.category === 'parable'
      ? getFeedItems(lang).find(item => item.category === 'parable')?.id
      : undefined);
    const parables = lastParable && getFeedItemById(lastParable, lang)?.category === 'parable'
      ? [...new Set([...stored.parables, lastParable])].slice(0, 3)
      : stored.parables;
    const earned = [...new Set([
      ...stored.earned, ...badgesFromMoments(log), ...badgesFromFavorites(savedIds, lang), ...badgesFromParables(parables),
    ])];
    const fresh = earned.filter(id => !stored.earned.includes(id));
    const next = { earned, parables, unseen: [...stored.unseen, ...fresh] };
    if (fresh.length || parables.length !== stored.parables.length) save(next);
    else {
      progress.current = next;
      setEarned(earned);
      setUnseen(next.unseen);
    }
  }

  return {
    earned,
    unseen,
    restore,
    markSeen: () => {
      if (progress.current.unseen.length) save({ ...progress.current, unseen: [] });
    },
    recordMoments: (log: DailyLog) => unlock(badgesFromMoments(log)),
    recordFavorites: (ids: string[], lang: Lang) => unlock(badgesFromFavorites(ids, lang)),
    recordChapter: () => unlock(['chapter']),
    recordStillness: (count: number) => {
      if (count >= 10) unlock(['stillness-10']);
    },
    recordParable: (id: string) => {
      const { parables } = progress.current;
      if (parables.length >= 3 || parables.includes(id)) return;
      const next = [...parables, id];
      unlock(badgesFromParables(next), next);
    },
  };
}
