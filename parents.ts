import { overviewLabels } from './bibleOverview';
import { getDateKey, momentKinds, type MomentKind } from './daily';
import { familyDayOn, familyPlanDays, type FamilyPlan, type FamilyProgress } from './familyPlan';
import { strings, type Lang } from './i18n';
import { lessonQuizzes } from './lessonQuizzes';
import { getFeedItems, type FeedItem } from './verses';

export type Schedule = { days: number[]; start: number; end: number };
export type FamilyReading = { storyId: string; question: string; completed: boolean };
export type DailyLesson = { day: string; storyId: string; answer: string | null };
// An overview task earns `minutes` per Bible in Brief episode after the daily time runs out, up to `max` episodes a day.
export type ParentsTask = { kind: 'moment' | 'activity' | 'manual' | 'family' | 'overview'; activityId?: string; title?: string; minutes?: number; max?: number };
export type ExternalRule = { packages: string[]; schedule: Schedule; minutes: number; task: ParentsTask; unlockLesson?: boolean };
export const overviewRewardMinutes = 15;
export const overviewRewardMax = 2;
export type ParentsConfig = {
  allowed: string[] | null;
  bibleReading?: boolean;
  family: FamilyReading | null;
  lesson: DailyLesson | null;
  lessonPlan?: (string | null)[] | null;
  familyPlan?: FamilyPlan | null;
  external: ExternalRule | null;
};
export type ExternalStatus = 'off' | 'permissions' | 'outside' | 'lesson' | 'task' | 'allowed' | 'exhausted' | 'suspended';
export type ParentsChildState = {
  config: ParentsConfig;
  protected: boolean;
  externalStatus: ExternalStatus;
  externalRemaining: number;
  nextReset: number;
  familyProgress?: FamilyProgress;
  // Bible in Brief episodes counted today toward an unlock task.
  externalProgress?: number;
};
export type ParentsApp = { id: string; label: string };
export type ParentsUsage = { status: 'ok' | 'permission' | 'unavailable'; days: string[]; apps: { id: string; label: string; totals: (number | null)[] }[] };

export const defaultParentsConfig: ParentsConfig = {
  allowed: null, family: null, lesson: null, lessonPlan: null, familyPlan: null,
  external: null,
};
export const defaultParentsState: ParentsChildState = {
  config: defaultParentsConfig, protected: false, externalStatus: 'off', externalRemaining: 0, nextReset: 0,
};
export const allDaySchedule: Schedule = { days: [1, 2, 3, 4, 5, 6, 0], start: 0, end: 0 };
export const initialDailyMinutes = 5;

export const isAllowed = (config: ParentsConfig, id: string) => config.allowed === null || config.allowed.includes(id);
export const momentActivity = (kind: MomentKind) => 'moment:' + kind;
export const feedActivity = (id: string) => 'feed:' + id;
export const overviewActivity = 'bible-overview';

export function getChildFeed(lang: Lang): FeedItem[] {
  return getFeedItems(lang).flatMap(item => {
    if (item.category === 'verse') return [];
    return [{ ...item, category: item.category === 'parable' ? 'parable' : 'character' }];
  });
}

export function getLessonOptions(config: ParentsConfig, lang: Lang) {
  return getChildFeed(lang).filter(story => lessonQuizzes[story.id] && isAllowed(config, feedActivity(story.id)));
}

export function getDefaultLessonId(config: ParentsConfig, date = new Date()) {
  const options = getLessonOptions(config, 'ro');
  if (!options.length) return null;
  const day = getDateKey(date);
  const value = [...day].reduce((total, character) => (total * 31 + character.charCodeAt(0)) >>> 0, 0);
  return options[value % options.length].id;
}

export function getPlannedLessonId(config: ParentsConfig, date = new Date()) {
  const explicit = config.lesson;
  const familyStory = familyDayOn(config.familyPlan, date)?.storyId;
  if (!familyStory && !config.lessonPlan && explicit?.day === getDateKey(date)) return explicit.storyId;
  const planned = familyStory ?? config.lessonPlan?.[date.getDay()];
  const storyId = planned ?? getDefaultLessonId(config, date);
  return storyId && Object.hasOwn(lessonQuizzes, storyId) && isAllowed(config, feedActivity(storyId))
    ? storyId
    : null;
}

export function getLessonToday(config: ParentsConfig, date = new Date()) {
  const day = getDateKey(date);
  const storyId = getPlannedLessonId(config, date);
  if (!storyId) return null;
  const { lesson } = config;
  return lesson?.day === day && lesson.storyId === storyId
    ? lesson
    : { day, storyId, answer: null };
}

export function getParentsCatalog(lang: Lang) {
  const t = strings[lang];
  return [
    { id: 'creation', title: t.replayStory, group: 'activities' },
    ...momentKinds.map(kind => ({ id: momentActivity(kind), title: t.periodShort[kind], group: 'activities' })),
    { id: 'mood', title: t.moodTitle, group: 'activities' },
    { id: overviewActivity, title: overviewLabels[lang].title, group: 'activities' },
    ...getChildFeed(lang).map(item => ({ id: feedActivity(item.id), title: item.title || item.reference, group: item.category })),
  ];
}

export function taskMoment(config: ParentsConfig, preferred: MomentKind) {
  return isAllowed(config, momentActivity(preferred)) ? preferred : momentKinds.find(kind => isAllowed(config, momentActivity(kind)));
}

export function taskLabel(task: ParentsTask, lang: Lang) {
  if (task.kind === 'manual') return task.title;
  if (task.kind === 'activity') return getParentsCatalog(lang).find(item => item.id === task.activityId)?.title;
  if (task.kind === 'family') return lang === 'ro' ? 'Lectură în familie' : 'Family reading';
  if (task.kind === 'overview') {
    const minutes = task.minutes ?? overviewRewardMinutes;
    return lang === 'ro' ? `Biblia pe scurt · +${minutes} min pentru fiecare episod`
      : `Bible in Brief · +${minutes} min for each episode`;
  }
  return lang === 'ro' ? 'Încheie un răgaz' : 'Finish a quiet moment';
}

export function configConflict(config: ParentsConfig, today = new Date()): 'family' | 'lesson' | 'task' | null {
  if (config.family && !isAllowed(config, feedActivity(config.family.storyId))) return 'family';
  const date = getDateKey(today);
  const familyStories = config.familyPlan ? familyPlanDays(config.familyPlan).filter(day => day.day >= date).map(day => day.storyId) : [];
  const selectedLessons = [
    ...(config.lessonPlan ?? []),
    ...familyStories,
    ...(config.lesson?.day === date ? [config.lesson.storyId] : []),
  ].filter(Boolean);
  if (selectedLessons.some(storyId => !isAllowed(config, feedActivity(storyId!)))) return 'lesson';
  const task = config.external?.task;
  if (task?.kind === 'family' && !config.family) return 'family';
  if (task?.kind === 'moment' && !taskMoment(config, 'morning')) return 'task';
  if (task?.kind === 'activity' && (!task.activityId || !isAllowed(config, task.activityId))) return 'task';
  if (task?.kind === 'overview' && !isAllowed(config, overviewActivity)) return 'task';
  if (config.external?.unlockLesson && !getLessonToday(config, today)) return 'lesson';
  return null;
}

export function inSchedule(schedule: Schedule, now: Date) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const { days, start, end } = schedule;
  if (start === end) return days.includes(now.getDay());
  if (start < end) return days.includes(now.getDay()) && minutes >= start && minutes < end;
  return (days.includes(now.getDay()) && minutes >= start) ||
    (days.includes((now.getDay() + 6) % 7) && minutes < end);
}

export function formatScheduleTime(minutes: number) {
  return [Math.floor(minutes / 60), minutes % 60].map(value => String(value).padStart(2, '0')).join(':');
}

export function parseScheduleTime(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour < 24 && minute < 60 ? hour * 60 + minute : null;
}

export function findCatalogMatches<T extends { title: string }>(items: T[], query: string) {
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
  return items.filter(item => words.every(word => normalize(item.title).includes(word)));
}
