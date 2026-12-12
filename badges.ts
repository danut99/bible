import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRef, useState } from 'react';
import { getDevotionalById, momentKinds, type DailyLog } from './daily';
import type { Lang } from './i18n';
import type { DiscoverPosition } from './readingProgress';
import { getFeedItemById, getFeedItems } from './verses';

export const badgesKey = 'tova.badges.v1';

export const badgeIds = [
  'morning', 'midday', 'evening', 'full-day', 'parable', 'favorite', 'chapter',
  'three-days', 'three-parables', 'three-favorites',
] as const;
export type BadgeId = (typeof badgeIds)[number];

type BadgeProgress = { earned: BadgeId[]; parables: string[] };
const emptyProgress: BadgeProgress = { earned: [], parables: [] };

function readProgress(raw: string | null): BadgeProgress {
  try {
    const data = raw ? JSON.parse(raw) : null;
    return {
      earned: Array.isArray(data?.earned) ? badgeIds.filter(id => data.earned.includes(id)) : [],
      parables: Array.isArray(data?.parables)
        ? Array.from(new Set<string>(data.parables.filter((id: unknown) => typeof id === 'string'))).slice(0, 3)
        : [],
    };
  } catch {
    return emptyProgress;
  }
}

function badgesFromMoments(log: DailyLog): BadgeId[] {
  const days = Object.values(log ?? {});
  const earned: BadgeId[] = momentKinds.filter(kind => days.some(day => day?.[kind] === true));
  if (days.some(day => momentKinds.every(kind => day?.[kind] === true))) earned.push('full-day');
  if (days.filter(day => momentKinds.some(kind => day?.[kind] === true)).length >= 3) earned.push('three-days');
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
  const [pending, setPending] = useState<BadgeId[]>([]);

  function save(next: BadgeProgress) {
    progress.current = next;
    setEarned(next.earned);
    write.current = write.current
      .then(() => AsyncStorage.setItem(badgesKey, JSON.stringify(next)))
      .catch(() => undefined);
  }

  function unlock(candidates: BadgeId[], parables = progress.current.parables) {
    const previous = progress.current;
    const fresh = candidates.filter(id => !previous.earned.includes(id));
    if (!fresh.length && parables === previous.parables) return;
    save({ earned: [...previous.earned, ...fresh], parables });
    if (fresh.length) setPending(items => [...items, ...fresh]);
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
    const next = { earned, parables };
    if (earned.length !== stored.earned.length || parables.length !== stored.parables.length) save(next);
    else {
      progress.current = next;
      setEarned(earned);
    }
  }

  return {
    earned,
    pending,
    restore,
    dismiss: () => setPending([]),
    recordMoments: (log: DailyLog) => unlock(badgesFromMoments(log)),
    recordFavorites: (ids: string[], lang: Lang) => unlock(badgesFromFavorites(ids, lang)),
    recordChapter: () => unlock(['chapter']),
    recordParable: (id: string) => {
      const { parables } = progress.current;
      if (parables.length >= 3 || parables.includes(id)) return;
      const next = [...parables, id];
      unlock(badgesFromParables(next), next);
    },
  };
}
