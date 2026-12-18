import { describe, expect, it } from 'vitest';
import { familyActionKey, familyDate, familyDayOn, familyMessageOn, familyPlanDays, familyThemeContent, familyThemes, recordFamilyProgress, type FamilyPlan } from './familyPlan';
import { lessonQuizzes } from './lessonQuizzes';
import {
  allDaySchedule, configConflict, defaultParentsConfig, feedActivity, findCatalogMatches, getChildFeed,
  getLessonOptions, getLessonToday, getParentsCatalog, inSchedule, momentActivity, overviewActivity, parseScheduleTime, type ExternalRule,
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

  it('keeps the Bible in Brief reward and the story-first unlock reachable', () => {
    const external: ExternalRule = {
      packages: ['example.app'], schedule: allDaySchedule, minutes: 20,
      task: { kind: 'overview', minutes: 15, max: 2 }, unlockLesson: true,
    };
    const config = { ...defaultParentsConfig, external };
    expect(configConflict(config)).toBeNull();
    expect(configConflict({ ...config, allowed: [feedActivity('p1')] })).toBe('task');
    expect(configConflict({ ...config, allowed: [overviewActivity] })).toBe('lesson');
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

describe('the dated family plan', () => {
  const plan: FamilyPlan = {
    theme: 'gratitude', start: '2026-12-29', stories: familyThemeContent.gratitude.stories,
    messages: ['Azi îți mulțumesc!', '', '', '', '', '', 'Te iubesc!'], togetherDay: 6,
  };

  it('uses the seven local calendar dates across New Year and then returns to the ordinary planner', () => {
    const config = { ...defaultParentsConfig, familyPlan: plan, lessonPlan: Array<string>(7).fill('p3') };
    const dates = familyPlanDays(plan);
    expect(dates.map(day => day.day)).toEqual([
      '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04',
    ]);
    expect(getLessonToday(config, familyDate(plan.start, -1))?.storyId).toBe('p3');
    expect(getLessonToday(config, dates[0].date)?.storyId).toBe(plan.stories[0]);
    expect(getLessonToday(config, familyDate(plan.start, 7))?.storyId).toBe('p3');
    expect(familyDayOn(plan, dates[6].date)).toMatchObject({ together: true, message: 'Te iubesc!' });
    expect(familyDayOn(plan, familyDate(plan.start, 7))).toBeUndefined();
    const restricted = { ...config, allowed: [feedActivity('p3')] };
    expect(configConflict(restricted, dates[0].date)).toBe('lesson');
    expect(configConflict(restricted, familyDate(plan.start, 7))).toBeNull();
  });

  it('keeps lesson completions and distinguishes a newly edited message from one that was opened', () => {
    const day = familyPlanDays(plan)[0];
    const opened = familyActionKey(day, 'message');
    const report = recordFamilyProgress({}, day.day, 'message', opened);
    const complete = recordFamilyProgress(report, day.day, 'lessons', day.storyId);
    const repeated = recordFamilyProgress(complete, day.day, 'lessons', day.storyId);
    expect(repeated[day.day]).toEqual({ message: opened, lessons: [day.storyId] });
    expect(recordFamilyProgress(repeated, day.day, 'lessons', 'p3')[day.day].lessons).toEqual([day.storyId, 'p3']);
    expect(familyActionKey({ ...day, message: 'Un mesaj nou' }, 'message')).not.toBe(opened);
  });

  it('uses the parent’s message when set and falls back on other days', () => {
    const [personal, empty] = familyPlanDays(plan);
    expect(familyMessageOn(personal.date, 'ro', personal)).toEqual({ text: personal.message, parentDay: personal });
    const fallback = familyMessageOn(empty.date, 'ro');
    expect(familyMessageOn(empty.date, 'ro', empty)).toEqual(fallback);
    expect(familyMessageOn(empty.date, 'ro', { ...empty, message: '  ' })).toEqual(fallback);
    const afterPlan = familyDate(plan.start, 7);
    expect(familyMessageOn(afterPlan, 'ro', familyDayOn(plan, afterPlan)).parentDay).toBeNull();
    expect(familyMessageOn(empty.date, 'en').text).not.toBe(fallback.text);
  });

  it.each(['2026-12-29', '2027-03-22'])('rotates 14 daily messages in both languages starting on %s', start => {
    for (const lang of ['ro', 'en'] as const) {
      const messages = Array.from({ length: 28 }, (_, index) => familyMessageOn(familyDate(start, index), lang).text);
      expect(messages.every(Boolean)).toBe(true);
      const firstCycle = messages.slice(0, 14);
      expect(new Set(firstCycle).size).toBe(14);
      expect(messages.slice(14)).toEqual(firstCycle);
    }
  });

  it('uses available quiz stories and seven activities in both languages for each theme', () => {
    for (const id of familyThemes) {
      const theme = familyThemeContent[id];
      expect(theme.stories).toHaveLength(7);
      expect(theme.stories.every(story => Object.hasOwn(lessonQuizzes, story))).toBe(true);
      for (const lang of ['ro', 'en'] as const) {
        expect(theme[lang].actions).toHaveLength(7);
        expect(theme[lang].questions).toHaveLength(2);
      }
    }
  });
});
