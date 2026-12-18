import { useId, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { getDateKey } from './daily';
import {
  familyActionKey, familyDate, familyLabels, familyMessageLimit, familyMessageOn, familyPlanDays, familyPlanLength,
  familyThemeContent, familyThemes, type FamilyPlan, type FamilyTheme,
} from './familyPlan';
import type { Lang } from './i18n';
import { lessonQuizzes } from './lessonQuizzes';
import { Choice, Feedback, LessonStoryPicker, ParentInput, parentsStyles, UsageReport, useOperation } from './ParentsControls';
import { parentsLabels } from './ParentsLabels';
import { getChildFeed, getLessonOptions, type ParentsChildState, type ParentsConfig, type ParentsUsage } from './parents';
import { fonts, PlushButton } from './Plush';

type Props = { lang: Lang; state: ParentsChildState; now: Date };

function dayLabel(date: Date, lang: Lang) {
  return date.toLocaleDateString(lang, { weekday: 'long', month: 'short', day: 'numeric' });
}

export function FamilyPlanSettings({ lang, state, now, save }: Props & {
  save: (changes: Partial<ParentsConfig>) => Promise<void>;
}) {
  const t = familyLabels[lang];
  const labels = parentsLabels[lang];
  const saved = state.config.familyPlan;
  const recurring = state.config.lessonPlan;
  const today = getDateKey(now);
  const tomorrow = getDateKey(familyDate(today, 1));
  const options = getLessonOptions(state.config, lang).map(story => ({ id: story.id, title: story.title || story.reference }));
  const allowed = new Set(options.map(story => story.id));
  const suggestedStories = (theme: FamilyTheme) => {
    const themeStories = familyThemeContent[theme].stories;
    const available = [...themeStories.filter(id => allowed.has(id)), ...options.map(story => story.id).filter(id => !themeStories.includes(id))];
    return Array.from({ length: familyPlanLength }, (_, index) => available[index % available.length] ?? '');
  };
  function newPlan(repeat?: (string | null)[] | null): FamilyPlan {
    return {
      theme: 'kindness', start: tomorrow,
      stories: suggestedStories('kindness').map((id, index) => {
        const previous = repeat?.[familyDate(tomorrow, index).getDay()];
        return previous && allowed.has(previous) ? previous : id;
      }),
      messages: Array.from({ length: familyPlanLength }, () => ''), togetherDay: 5,
    };
  }
  const [draft, setDraft] = useState<FamilyPlan>(() => saved ?? newPlan(recurring));
  const [selected, setSelected] = useState(0);
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const op = useOperation(labels.error);
  const days = familyPlanDays(draft);
  const selectedDay = days[selected];
  const valid = days.every(day => day.day < today || allowed.has(day.storyId));
  const theme = familyThemeContent[draft.theme][lang];
  const startOptions: { id: string; title: string }[] = [{ id: today, title: t.today }, { id: tomorrow, title: t.tomorrow }];
  if (saved && !startOptions.some(option => option.id === saved.start)) {
    startOptions.unshift({ id: saved.start, title: dayLabel(familyDate(saved.start), lang) });
  }

  function submit() {
    if (!valid) { op.setMessage(t.missingStory); return; }
    const familyPlan = { ...draft, messages: draft.messages.map(message => message.trim()) };
    void op.perform(() => save({ familyPlan, ...(recurring ? { lessonPlan: null } : {}) }), labels.saved);
  }

  return (
    <>
      <Text style={parentsStyles.body}>{t.planIntro}</Text>
      {recurring && <Text style={parentsStyles.body}>{labels.recurringStoriesHelp}</Text>}
      {!state.protected && <Text style={parentsStyles.body}>{t.turnOn}</Text>}
      <Text accessibilityRole="header" style={parentsStyles.subtitle}>{t.theme}</Text>
      <View accessibilityRole="radiogroup" style={parentsStyles.choices}>
        {familyThemes.map(id => (
          <Choice key={id} radio disabled={op.busy} label={familyThemeContent[id][lang].title} checked={draft.theme === id}
            onPress={() => setDraft(current => current.theme === id ? current : { ...current, theme: id, stories: suggestedStories(id) })} />
        ))}
      </View>
      <Text accessibilityRole="header" style={parentsStyles.subtitle}>{t.start}</Text>
      <View accessibilityRole="radiogroup" style={parentsStyles.choices}>
        {startOptions.map(option => (
          <Choice key={option.id} radio disabled={op.busy} label={option.title} checked={draft.start === option.id}
            onPress={() => setDraft(current => ({ ...current, start: option.id }))} />
        ))}
      </View>
      <Text accessibilityRole="header" style={parentsStyles.subtitle}>{t.days}</Text>
      <View accessibilityRole="tablist" accessibilityLabel={t.days} style={styles.dayTabs}>
        {days.map((day, index) => (
          <Pressable key={day.day} accessibilityRole="tab" accessibilityState={{ selected: selected === index }}
            accessibilityLabel={dayLabel(day.date, lang)} onPress={() => setSelected(index)}
            style={[styles.dayTab, selected === index && styles.daySelected]}>
            <Text style={styles.dayLabel}>{day.date.toLocaleDateString(lang, { weekday: 'narrow' })}</Text>
            <Text style={styles.dateNumber}>{day.date.getDate()}</Text>
          </Pressable>
        ))}
      </View>
      <View style={parentsStyles.highlightCard}>
        <Text accessibilityRole="header" style={parentsStyles.subtitle}>{dayLabel(selectedDay.date, lang)}</Text>
        <LessonStoryPicker key={selectedDay.day} lang={lang} dayLabel={dayLabel(selectedDay.date, lang)} value={selectedDay.storyId} items={options}
          onChange={storyId => setDraft(current => ({ ...current, stories: current.stories.map((id, index) => index === selected ? storyId : id) }))} />
        <Text style={parentsStyles.body}>{theme.actions[selected]}</Text>
        <ParentInput label={t.message} value={selectedDay.message} multiline maxLength={familyMessageLimit} editable={!op.busy}
          placeholder={familyMessageOn(selectedDay.date, lang).text} accessibilityHint={t.messageHint}
          onChangeText={value => setDraft(current => ({ ...current, messages: current.messages.map((message, index) => index === selected ? value : message) }))} />
        <Text style={parentsStyles.body}>{t.messageHint}</Text>
        <Choice radio label={t.togetherDay} checked={selectedDay.together} disabled={op.busy}
          onPress={() => setDraft(current => ({ ...current, togetherDay: selected }))} />
      </View>
      {!valid && <Text style={parentsStyles.body}>{options.length ? t.missingStory : labels.allowStoryFirst}</Text>}
      <Feedback message={op.message} />
      <PlushButton label={labels.savePlan} onPress={submit} disabled={op.busy || !valid} />
      {(saved || recurring) && !confirmRemoval && <PlushButton label={t.pause} tone="moss" disabled={op.busy} onPress={() => setConfirmRemoval(true)} />}
      {(saved || recurring) && confirmRemoval && (
        <View style={parentsStyles.report}>
          <Text style={parentsStyles.body}>{recurring ? labels.removeRecurringStories : t.removeConfirm}</Text>
          <PlushButton label={t.pause} disabled={op.busy} onPress={() => void op.perform(async () => {
            await save({ familyPlan: null, ...(recurring ? { lessonPlan: null } : {}) });
            setDraft(newPlan());
            setSelected(0);
            setConfirmRemoval(false);
          }, labels.saved)} />
          <PlushButton label={labels.cancel} tone="moss" disabled={op.busy} onPress={() => setConfirmRemoval(false)} />
        </View>
      )}
    </>
  );
}

export function getFamilyReport(state: ParentsChildState, now: Date) {
  const plan = state.config.familyPlan;
  const progress = state.familyProgress ?? {};
  const today = getDateKey(now);
  const recent = Array.from({ length: familyPlanLength }, (_, index) => familyDate(today, index - familyPlanLength + 1));
  const planned: { date: Date; planDay: ReturnType<typeof familyPlanDays>[number] | null }[] = plan
    ? familyPlanDays(plan).map(entry => ({ date: entry.date, planDay: entry }))
    : recent.map(date => ({ date, planDay: null }));
  const latest = state.config.lesson;
  // A lesson finished before a future plan starts would otherwise be missing from the report.
  const workedToday = !!progress[today]?.lessons?.length || (latest?.day === today && latest.answer != null);
  const beforePlan = plan && workedToday && today < getDateKey(planned[0].date) ? [{ date: familyDate(today), planDay: null }] : [];
  const calendar = [...beforePlan, ...planned].map(({ date, planDay }) => {
    const day = getDateKey(date);
    const entry = progress[day];
    const lessons = entry?.lessons ?? [];
    const latestLesson = state.config.lesson;
    const reflection = latestLesson?.day === day && (!planDay || latestLesson.storyId === planDay.storyId) ? latestLesson : null;
    const finished = planDay ? lessons.includes(planDay.storyId) || reflection?.answer != null : lessons.length > 0;
    const opened = !!planDay?.message && entry?.message === familyActionKey(planDay, 'message');
    const togetherDone = !!planDay?.together && entry?.together === familyActionKey(planDay, 'together');
    return { day, date, planDay, lessons, reflection, finished, opened, togetherDone };
  });
  const completed = calendar.reduce((count, date) => count + (plan ? Number(!!date.planDay && date.finished) : date.lessons.length), 0);
  return { calendar, completed, today, planLength: planned.length };
}

export function FamilyPlanReport({ lang, state, now, loadUsage }: Props & { loadUsage?: () => Promise<ParentsUsage> }) {
  const t = familyLabels[lang];
  const plan = state.config.familyPlan;
  const titles = new Map(getChildFeed(lang).map(story => [story.id, story.title || story.reference]));
  const { calendar, completed, today, planLength } = getFamilyReport(state, now);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [usage, setUsage] = useState<ParentsUsage | null>(null);
  const op = useOperation(parentsLabels[lang].error);
  const firstDay = calendar[0];
  const lastDay = calendar[calendar.length - 1];
  const selected = calendar.find(day => day.day === selectedDate) ?? calendar.find(day => day.day === today) ??
    (today < firstDay.day ? firstDay : lastDay);
  const shortDate = (date: Date) => date.toLocaleDateString(lang, { month: 'short', day: 'numeric' });
  const storyStatus = selected.finished ? t.storyDone : selected.day < today ? t.missed : selected.day === today ? t.storyPending : t.upcoming;
  const count = completed.toLocaleString(lang);
  const total = plan ? `${count} / ${planLength} ${t.reportLessons}` : `${count} ${completed === 1 ? t.reportLesson : t.reportLessons}`;
  const reflection = selected.reflection;
  const prompt = reflection && lessonQuizzes[reflection.storyId]?.[lang].reflection;

  return (
    <>
      <View style={styles.reportHero}>
        <ReportHeroBackdrop />
        <Image source={require('./assets/onboarding/parents-home-reading.webp')} accessible={false}
          fadeDuration={0} resizeMode="contain" style={styles.reportArtwork} />
        <View style={styles.reportHeroCopy}>
          <Text style={styles.reportRange}>{shortDate(firstDay.date)} – {shortDate(lastDay.date)}</Text>
          <Text accessibilityRole="header" style={styles.reportTheme}>{plan ? familyThemeContent[plan.theme][lang].title : t.recent}</Text>
          <View style={styles.reportTotalBadge}>
            <Svg width={15} height={15} viewBox="0 0 24 24" aria-hidden>
              <Path d="M12 1.8 15 3.7l3.5.4 1.4 3.3 2.4 2.6-.9 3.5.2 3.5-2.9 2-1.9 3-3.5-.3-3.3.8-2.7-2.3-3.3-1.2-.5-3.5L1.7 12l1.8-3.1L4 5.4l3.3-1.2L10 2Z" fill="#edc57d" />
              <Path d="m7.5 12 3 3 5.5-6" fill="none" stroke="#345146" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
            <Text style={styles.reportTotal}>{total}</Text>
          </View>
        </View>
      </View>
      <View accessibilityRole="tablist" accessibilityLabel={t.reportDays} style={styles.reportDates}>
        {calendar.map(date => {
          const active = selected.day === date.day;
          const hasActivity = date.finished || date.opened || date.togetherDone;
          return (
            <Pressable key={date.day} accessibilityRole="tab" aria-selected={active}
              accessibilityLabel={dayLabel(date.date, lang)} accessibilityHint={date.finished ? t.storyDone : undefined}
              onPress={() => setSelectedDate(date.day)} style={({ pressed }) => [
                styles.reportDate, date.day === today && styles.reportToday, active && styles.reportDateSelected,
                pressed && styles.reportDatePressed,
              ]}>
              <Text style={[styles.reportWeekday, active && styles.reportDateLight]}>{date.date.toLocaleDateString(lang, { weekday: 'short' })}</Text>
              <Text style={[styles.reportNumber, active && styles.reportDateLight]}>{date.date.getDate()}</Text>
              <View style={[styles.reportDot, active && styles.reportDotOnGreen, hasActivity && styles.reportDotFilled,
                active && hasActivity && styles.reportDotSelected]} />
            </Pressable>
          );
        })}
      </View>
      <View key={selected.day} style={styles.reportDay}>
        <Text accessibilityRole="header" style={styles.reportDayTitle}>{selected.day === today ? `${t.today} · ` : ''}{dayLabel(selected.date, lang)}</Text>
        {selected.planDay ? (
          <>
            <ReportItem lang={lang} title={titles.get(selected.planDay.storyId) ?? selected.planDay.storyId} status={storyStatus} done={selected.finished} />
            {!!selected.planDay.message && <ReportItem lang={lang} title={t.message} status={selected.opened ? t.messageRead : t.messagePending} done={selected.opened} />}
            {selected.planDay.together && <ReportItem lang={lang} title={t.together} status={selected.togetherDone ? t.togetherDone : t.togetherPending} done={selected.togetherDone} />}
          </>
        ) : selected.lessons.length ? selected.lessons.map(id => (
          <ReportItem key={id} lang={lang} title={titles.get(id) ?? id} status={t.storyDone} done />
        )) : (
          <Text style={parentsStyles.body}>{t.empty}</Text>
        )}
        {!!reflection?.answer && (
          <View style={styles.reportReflection}>
            <View style={styles.reportReflectionHeading}>
              <Svg width={16} height={16} viewBox="0 0 24 24" aria-hidden>
                <Path d="M12 2C6 2 2 6 2 11.1c0 2.4.9 4.1 2.2 5.6L3 22l5-2.7c1.2.4 2.6.7 4 .7 6 0 10-4 10-8.9S18 2 12 2Z" fill="#d8943b" />
                <Path d="M12 15.6l-3.4-3.4a2.1 2.1 0 0 1 3-3l.4.4.4-.4a2.1 2.1 0 0 1 3 3Z" fill="#fff7ed" />
              </Svg>
              <Text accessibilityRole="header" style={styles.reportReflectionLabel}>{parentsLabels[lang].childAnswer}</Text>
            </View>
            {!!prompt && <Text style={styles.reportPrompt}>{prompt}</Text>}
            <View style={styles.reportAnswer}>
              <Svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke="#9b6b32"
                strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <Path d="m3 21 1.5-5.5L16.8 3.2a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8L8.5 19.5 3 21Zm11.5-15.5 4 4m-14 6 4 4" />
              </Svg>
              <Text selectable style={styles.reportAnswerText}>{reflection.answer}</Text>
            </View>
          </View>
        )}
      </View>
      {loadUsage && (
        <>
          <Feedback message={op.message} />
          <PlushButton label={parentsLabels[lang].showReport} tone="moss" disabled={op.busy}
            onPress={() => void op.perform(async () => setUsage(await loadUsage()))} />
          {usage && <UsageReport report={usage} lang={lang} />}
        </>
      )}
    </>
  );
}

function ReportHeroBackdrop() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 560 148" preserveAspectRatio="none" aria-hidden>
        <Defs>
          <LinearGradient id={`${id}forest`} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0" stopColor="#13392f" />
            <Stop offset="1" stopColor="#0e3028" />
          </LinearGradient>
          <RadialGradient id={`${id}glow`} cx="79%" cy="43%" rx="33%" ry="78%">
            <Stop offset="0" stopColor="#d6a64b" stopOpacity={0.38} />
            <Stop offset="1" stopColor="#d6a64b" stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id={`${id}hill`} x1="0%" y1="0%" x2="100%" y2="75%">
            <Stop offset="0" stopColor="#d4ddc9" />
            <Stop offset="1" stopColor="#8cabb0" />
          </LinearGradient>
        </Defs>
        <Rect width="560" height="148" fill={`url(#${id}forest)`} />
        <Rect width="560" height="148" fill={`url(#${id}glow)`} />
        <Path d="M290 148C360 86 478 134 560 59V148Z" fill={`url(#${id}hill)`} />
        <Path d="M506 20q1.5 9 10 11-8.5 2-10 11-1.5-9-10-11 8.5-2 10-11ZM334 88q1 7 8 9-7 1-8 9-1-8-8-9 7-2 8-9ZM321 63q1 4.5 5.5 5.5-4.5 1-5.5 5.5-1-4.5-5.5-5.5 4.5-1 5.5-5.5ZM525 51q1 5 5.5 6-4.5 1-5.5 6-1-5-5.5-6 4.5-1 5.5-6Z" fill="#edc57d" />
      </Svg>
    </View>
  );
}

function ReportItem({ lang, title, status, done }: { lang: Lang; title: string; status: string; done: boolean }) {
  return (
    <View style={[styles.reportItem, done && styles.reportItemDone]}>
      <View style={[styles.reportMark, done && styles.reportMarkDone]} accessible={false}>
        <Svg width={23} height={23} viewBox="0 0 24 24" fill="none" stroke={done ? '#fffdf5' : '#80602e'}
          strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <Path d={done ? 'm5 12 4 4L19 6' : 'M12 5v7l4 2'} />
        </Svg>
      </View>
      <View style={styles.reportItemCopy}>
        <Text style={styles.reportItemTitle}>{title}</Text>
        <View style={styles.reportStatusRow}>
          {done && (
            <Svg width={14} height={14} viewBox="0 0 24 24" aria-hidden>
              <Path d="m12 1.8 3.2 6.5 7.2 1-5.2 5.1 1.2 7.2-6.4-3.4-6.4 3.4 1.2-7.2-5.2-5.1 7.2-1Z" fill="#dc9a3c" />
            </Svg>
          )}
          <Text style={styles.reportItemStatus}>{status}</Text>
        </View>
      </View>
      {done && <Text style={styles.reportCompleted}>{familyLabels[lang].reportCompleted}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  dayTabs: { flexDirection: 'row', gap: 4 },
  dayTab: { flex: 1, minWidth: 0, minHeight: 48, paddingVertical: 5, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: '#deded1' },
  daySelected: { backgroundColor: '#e5eee2', borderColor: '#789078' },
  dayLabel: { color: '#475a48', fontFamily: fonts.medium, fontSize: 13 },
  dateNumber: { color: '#253c30', fontFamily: fonts.semibold, fontSize: 17 },
  reportHero: {
    position: 'relative', overflow: 'hidden', minHeight: 148, justifyContent: 'center', padding: 17,
    borderRadius: 20, backgroundColor: '#13392f', boxShadow: '0px 4px 12px #203b3226',
  },
  reportArtwork: { position: 'absolute', width: '44%', aspectRatio: 4 / 3, maxHeight: 134, right: '3.5%', bottom: 3 },
  reportHeroCopy: { width: '61%', alignItems: 'flex-start', gap: 7 },
  reportRange: {
    color: '#f9d99d', fontFamily: fonts.semibold, fontSize: 14, lineHeight: 18,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7, borderWidth: 1,
    borderColor: '#eec4773d', backgroundColor: '#eec4772e',
  },
  reportTheme: { color: '#fffdf5', fontFamily: fonts.semibold, fontSize: 29, lineHeight: 33 },
  reportTotalBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: '100%', paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 7, borderWidth: 1, borderColor: '#e3f1e32b', backgroundColor: '#e3f1e319',
  },
  reportTotal: { flexShrink: 1, color: '#f5f6ed', fontFamily: fonts.medium, fontSize: 14, lineHeight: 18 },
  reportDates: {
    flexDirection: 'row', gap: 3, padding: 8, borderRadius: 17, borderWidth: 1,
    borderColor: '#e4dfd4', backgroundColor: '#fffefa', boxShadow: '0px 2px 6px #302c2014',
  },
  reportDate: {
    flex: 1, minWidth: 0, minHeight: 65, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 5, borderRadius: 12, borderWidth: 2, borderColor: 'transparent',
  },
  reportToday: { backgroundColor: '#edf2e8', borderColor: '#edf2e8' },
  reportDateSelected: { backgroundColor: '#123c32', borderColor: '#436e61', boxShadow: '0px 2px 5px #163a3540' },
  reportDatePressed: { opacity: 0.8 },
  reportWeekday: { color: '#575a53', fontFamily: fonts.medium, fontSize: 13, lineHeight: 17, textAlign: 'center' },
  reportNumber: { color: '#2c302b', fontFamily: fonts.semibold, fontSize: 20, lineHeight: 24, textAlign: 'center' },
  reportDateLight: { color: '#fffdf4' },
  reportDot: { width: 6, height: 6, borderRadius: 3, marginTop: 2, backgroundColor: '#e0cfad' },
  reportDotOnGreen: { backgroundColor: '#78988b' },
  reportDotFilled: { backgroundColor: '#a77526' },
  reportDotSelected: { backgroundColor: '#f2c56a' },
  reportDay: { gap: 13, paddingTop: 3 },
  reportDayTitle: { color: '#292b27', fontFamily: fonts.semibold, fontSize: 23, lineHeight: 28 },
  reportItem: {
    flexDirection: 'row', alignItems: 'center', gap: 11, minHeight: 76, padding: 14,
    borderRadius: 16, borderWidth: 1, borderColor: '#e9dfcb', backgroundColor: '#f9f4e8', boxShadow: '0px 2px 5px #302c2010',
  },
  reportItemDone: { borderColor: '#cfdac7', backgroundColor: '#f0f4e9' },
  reportMark: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#eee1c6' },
  reportMarkDone: { backgroundColor: '#4d9870' },
  reportItemCopy: { flex: 1, minWidth: 0, gap: 2 },
  reportItemTitle: { color: '#163a30', fontFamily: fonts.semibold, fontSize: 19, lineHeight: 23 },
  reportStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  reportItemStatus: { flexShrink: 1, color: '#755736', fontFamily: fonts.medium, fontSize: 14, lineHeight: 18 },
  reportCompleted: {
    maxWidth: '32%', color: '#495e46', fontFamily: fonts.medium, fontSize: 13, lineHeight: 17, textAlign: 'center',
    paddingHorizontal: 9, paddingVertical: 3, borderRadius: 20, backgroundColor: '#e0e8d8',
  },
  reportReflection: {
    gap: 8, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#e8c99a',
    backgroundColor: '#fceedb', boxShadow: '0px 2px 5px #66492116',
  },
  reportReflectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  reportReflectionLabel: {
    flexShrink: 1, color: '#865925', fontFamily: fonts.semibold, fontSize: 14, lineHeight: 19, textTransform: 'uppercase',
  },
  reportPrompt: { color: '#302923', fontFamily: fonts.regular, fontSize: 17, lineHeight: 21 },
  reportAnswer: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 9, minHeight: 45, paddingHorizontal: 12, paddingVertical: 10,
    marginTop: 4, borderRadius: 10, borderWidth: 1, borderColor: '#e3d6c1', backgroundColor: '#fffefa',
  },
  reportAnswerText: { flex: 1, color: '#302923', fontFamily: fonts.medium, fontSize: 21, lineHeight: 24 },
});
