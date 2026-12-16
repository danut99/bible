import { describe, expect, it } from 'vitest';
import { lessonQuizzes } from './lessonQuizzes';
import {
  allDaySchedule, configConflict, defaultParentsConfig, feedActivity, findCatalogMatches, getChildFeed,
  getLessonOptions, getLessonToday, getParentsCatalog, inSchedule, momentActivity, parseScheduleTime, type ExternalRule,
} from './parents';

describe('the child catalog', () => {
  it('uses the same story IDs in both languages and keeps only parables and teachings', () => {
    const ro = getChildFeed('ro');
    const en = getChildFeed('en');
    expect(ro.map(item => item.id)).toEqual(en.map(item => item.id));
    expect(new Set(ro.map(item => item.category))).toEqual(new Set(['character', 'parable']));
    expect(findCatalogMatches(getParentsCatalog('ro'), 'oaia pierduta').map(item => item.id)).toEqual([feedActivity('p1')]);
    expect(findCatalogMatches(getParentsCatalog('en'), 'lost sheep').map(item => item.id)).toEqual([feedActivity('p1')]);
  });

  it('requires the current family story and unlock activity to remain accessible', () => {
    const external: ExternalRule = {
      packages: ['example.app'], schedule: allDaySchedule, minutes: 20,
      task: { kind: 'activity', activityId: feedActivity('p2') },
    };
    const family = { storyId: 'p1', question: 'Ce ai învățat?', completed: false };
    const config = { ...defaultParentsConfig, family, external };
    expect(configConflict(config)).toBeNull();
    expect(configConflict({ ...config, allowed: [] })).toBe('family');
    expect(configConflict({ ...config, allowed: [feedActivity('p1')] })).toBe('task');
    expect(configConflict({ ...config, allowed: [feedActivity('p1'), feedActivity('p2')] })).toBeNull();
    expect(configConflict({ ...config, family: null, external: { ...external, task: { kind: 'family' } } })).toBe('family');
    expect(configConflict({ ...config, allowed: [feedActivity('p1'), momentActivity('evening')],
      external: { ...external, task: { kind: 'moment' } } })).toBeNull();
  });
});

describe('the daily lesson', () => {
  it('only offers stories with three to five localized questions and one reflection', () => {
    const ro = getLessonOptions(defaultParentsConfig, 'ro');
    const en = getLessonOptions(defaultParentsConfig, 'en');
    expect(ro.map(story => story.id)).toEqual(en.map(story => story.id));
    const counts = ro.map(story => {
      const { ro, en } = lessonQuizzes[story.id];
      expect(ro.questions.length).toBe(en.questions.length);
      for (const quiz of [ro, en]) {
        expect(quiz.reflection.trim()).not.toBe('');
        for (const [prompt, ...choices] of quiz.questions) {
          expect(prompt.trim()).not.toBe('');
          expect(new Set(choices).size).toBe(3);
          expect(choices.every(choice => !!choice.trim())).toBe(true);
        }
      }
      return ro.questions.length;
    });
    expect(new Set(counts)).toEqual(new Set([3, 4, 5]));
  });

  it('shows only today’s lesson and protects its story from removal', () => {
    const today = new Date(2026, 11, 18, 12);
    const tomorrow = new Date(2026, 11, 19, 12);
    const lesson = { day: '2026-12-18', storyId: 'p3', answer: null };
    const config = { ...defaultParentsConfig, lesson };
    expect(getLessonToday(config, today)).toEqual(lesson);
    expect(getLessonToday(config, tomorrow)).toMatchObject({ day: '2026-12-19', answer: null });
    expect(getLessonToday(config, tomorrow)?.storyId).not.toBe('');
    expect(configConflict({ ...config, allowed: [] }, today)).toBe('lesson');
    expect(configConflict({ ...config, allowed: [] }, tomorrow)).toBeNull();
  });

  it('creates an automatic lesson and honors a weekly parent plan', () => {
    const friday = new Date(2026, 11, 18, 12);
    const saturday = new Date(2026, 11, 19, 12);
    expect(getLessonToday(defaultParentsConfig, friday)).toMatchObject({ day: '2026-12-18', answer: null });

    const lessonPlan = [null, 'p2', 'p3', 'p5', 'p6', 'p9', 'p1'];
    const planned = { ...defaultParentsConfig, lessonPlan };
    expect(getLessonToday(planned, friday)?.storyId).toBe('p9');
    expect(getLessonToday(planned, saturday)?.storyId).toBe('p1');
    expect(configConflict({ ...planned, allowed: [] }, friday)).toBe('lesson');
  });
});

describe('parent schedules', () => {
  it('attributes the after-midnight portion to the selected starting day', () => {
    const friday = new Date(2026, 11, 18, 22);
    const saturday = new Date(2026, 11, 19, 1, 59);
    const schedule = { days: [5], start: 22 * 60, end: 2 * 60 };
    expect(inSchedule(schedule, friday)).toBe(true);
    expect(inSchedule(schedule, saturday)).toBe(true);
    expect(inSchedule(schedule, new Date(2026, 11, 19, 2))).toBe(false);
    expect(inSchedule(schedule, new Date(2026, 11, 18, 1))).toBe(false);
    expect(inSchedule({ days: [5], start: 8 * 60, end: 8 * 60 }, friday)).toBe(true);
  });

  it('accepts 24-hour times with minute precision', () => {
    expect(parseScheduleTime('9:05')).toBe(545);
    expect(parseScheduleTime('23:59')).toBe(1439);
    expect(parseScheduleTime('24:00')).toBeNull();
    expect(parseScheduleTime('09:60')).toBeNull();
  });
});
