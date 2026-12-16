import { useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { detailStyles } from './detailStyles';
import { strings, type Lang } from './i18n';
import { lessonQuizzes } from './lessonQuizzes';
import {
  allDaySchedule, configConflict, feedActivity, findCatalogMatches, formatScheduleTime, getChildFeed,
  getDefaultLessonId, getLessonOptions, getLessonToday, getParentsCatalog, initialDailyMinutes, isAllowed, parseScheduleTime, type ExternalRule, type ParentsChildState,
  type ParentsConfig, type ParentsTask, type ParentsUsage, type Schedule,
} from './parents';
import { parentsLabels } from './ParentsLabels';
import { fonts, PlushButton } from './Plush';
import { parentsAndroid, type ParentsProgressAction } from './tovaAndroid';

type EditorProps = {
  lang: Lang;
  state: ParentsChildState;
  save: (changes: Partial<ParentsConfig>) => Promise<void>;
};

function Feedback({ message }: { message: string }) {
  return message ? <Text accessibilityLiveRegion="polite" style={parentsStyles.body}>{message}</Text> : null;
}

function useOperation(error: string) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);

  async function perform(action: () => Promise<void>, success = '') {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setMessage('');
    try {
      await action();
      setMessage(success);
    } catch {
      setMessage(error);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return { busy, message, setMessage, perform };
}

export function ParentInput({ label, multiline, style, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={parentsStyles.field}>
      <Text style={parentsStyles.fieldLabel}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor="#68695e" multiline={multiline} {...props}
        style={[parentsStyles.input, multiline && parentsStyles.multiline, style]} />
    </View>
  );
}

export function Choice({ label, checked, onPress, radio = false, disabled = false }: {
  label: string;
  checked: boolean | 'mixed';
  onPress: () => void;
  radio?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole={radio ? 'radio' : 'checkbox'}
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      aria-checked={checked}
      disabled={disabled}
      onPress={onPress}
      style={[parentsStyles.choice, checked && parentsStyles.checked, disabled && parentsStyles.disabled]}
    >
      <Text style={parentsStyles.choiceMarker} importantForAccessibility="no">{checked === 'mixed' ? '−' : checked ? '✓' : '○'}</Text>
      <Text style={parentsStyles.choiceLabel}>{label}</Text>
    </Pressable>
  );
}

function Disclosure({ label, expanded, onPress }: { label: string; expanded: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }} aria-expanded={expanded} accessibilityLabel={label}
      onPress={onPress} style={({ pressed }) => [parentsStyles.disclosure, pressed && parentsStyles.checked]}>
      <Text style={parentsStyles.choiceLabel}>{label}</Text>
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#45604c" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" accessible={false}>
        <Path d={expanded ? 'm6 15 6-6 6 6' : 'm6 9 6 6 6-6'} />
      </Svg>
    </Pressable>
  );
}

function ParentTabs<T extends string>({ tabs, value, onChange }: {
  tabs: { value: T; label: string }[]; value: T; onChange: (value: T) => void;
}) {
  return (
    <View accessibilityRole="tablist" style={parentsStyles.tabBar}>
      {tabs.map(tab => (
        <Pressable key={tab.value} accessibilityRole="tab" accessibilityState={{ selected: tab.value === value }}
          onPress={() => onChange(tab.value)} style={[parentsStyles.tab, tab.value === value && parentsStyles.tabActive]}>
          <Text style={parentsStyles.tabLabel}>{tab.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function ParentToggle({ label, checked, onChange, disabled }: {
  label: string; checked: boolean; onChange: (value: boolean) => void; disabled?: boolean;
}) {
  return (
    <View style={parentsStyles.toggle}>
      <Text style={parentsStyles.choiceLabel}>{label}</Text>
      <Switch accessibilityLabel={label} value={checked} onValueChange={onChange} disabled={disabled}
        trackColor={{ false: '#b7bfb4', true: '#3e6e53' }} thumbColor="#fffdf7" ios_backgroundColor="#b7bfb4" />
    </View>
  );
}

export function ExploreSettings(props: EditorProps) {
  const [page, setPage] = useState<'lesson' | 'catalog'>('lesson');
  const t = parentsLabels[props.lang];
  const bibleReading = props.state.config.bibleReading === true;
  const readingOption = useOperation(t.error);
  return (
    <>
      <ParentTabs value={page} onChange={setPage}
        tabs={[{ value: 'lesson', label: t.dailyStory }, { value: 'catalog', label: t.allowedContent }]} />
      {page === 'lesson' ? <LessonSettings {...props} /> : (
        <>
          <ParentToggle label={t.allowBibleReading} checked={bibleReading} disabled={readingOption.busy}
            onChange={value => void readingOption.perform(() => props.save({ bibleReading: value }))} />
          <Feedback message={readingOption.message} />
          <ContentSettings {...props} />
        </>
      )}
    </>
  );
}

function LessonSettings({ lang, state, save }: EditorProps) {
  const t = parentsLabels[lang];
  const lesson = getLessonToday(state.config);
  const options = getLessonOptions(state.config, lang).map(story => ({ id: story.id, title: story.title || story.reference }));
  const savedPlan = state.config.lessonPlan;
  const customSaved = savedPlan?.length === 7;
  const [custom, setCustom] = useState(false);
  const [editing, setEditing] = useState(false);
  const [activeDay, setActiveDay] = useState(new Date().getDay());
  const [plan, setPlan] = useState<(string | null)[]>([]);
  const op = useOperation(t.error);

  function editPlan() {
    setCustom(customSaved);
    setPlan(customSaved ? savedPlan :
      [0, 1, 2, 3, 4, 5, 6].map(day => getDefaultLessonId(state.config, dateForWeekday(day))));
    setEditing(true);
  }

  function submit() {
    if (custom && plan.some(storyId => !storyId || !options.some(option => option.id === storyId))) return;
    void op.perform(async () => {
      await save({ lessonPlan: custom ? plan : null, lesson: null });
      setEditing(false);
    }, t.saved);
  }

  return (
    <>
      {!editing ? (
        <>
          <Text style={parentsStyles.body}>{customSaved ? t.lessonCustomSaved : t.lessonAuto}</Text>
          {lesson && (
            <View style={parentsStyles.highlightCard}>
              <Text style={parentsStyles.eyebrow}>{t.today}</Text>
              <Text style={parentsStyles.subtitle}>{options.find(option => option.id === lesson.storyId)?.title}</Text>
              <Text style={parentsStyles.body}>{lesson.answer === null ? t.lessonReady : t.lessonDone}</Text>
            </View>
          )}
          {lesson && lesson.answer !== null && (
            <View style={parentsStyles.report}>
              <Text style={parentsStyles.subtitle}>{t.childAnswer}</Text>
              <Text style={parentsStyles.body}>{lessonQuizzes[lesson.storyId]?.[lang].reflection}</Text>
              <Text style={parentsStyles.body}>{lesson.answer}</Text>
            </View>
          )}
          {!!options.length && <PlushButton label={customSaved ? t.replaceLesson : t.setLesson} tone="moss" onPress={editPlan} />}
        </>
      ) : (
        <>
          {options.length ? (
            <>
              <View style={parentsStyles.segmented}>
                <Choice radio label={t.lessonUseAuto} checked={!custom} onPress={() => setCustom(false)} />
                <Choice radio label={t.lessonCustom} checked={custom} onPress={() => setCustom(true)} />
              </View>
              {custom ? (
                <>
                  <Text style={parentsStyles.body}>{t.lessonPrompt}</Text>
                  <View style={parentsStyles.dayTabs}>
                    {[1, 2, 3, 4, 5, 6, 0].map(day => (
                      <Pressable key={day} accessibilityRole="tab" accessibilityState={{ selected: activeDay === day }}
                        accessibilityLabel={t.days[day]} onPress={() => setActiveDay(day)}
                        style={[parentsStyles.dayTab, activeDay === day && parentsStyles.dayTabActive]}>
                        <Text style={[parentsStyles.dayTabText, activeDay === day && parentsStyles.dayTabTextActive]}>
                          {t.dayShort[day]}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  <Text style={parentsStyles.eyebrow}>{t.days[activeDay]}</Text>
                  <LessonStoryPicker key={activeDay} lang={lang} day={activeDay} items={options} value={plan[activeDay] ?? ''}
                    onChange={storyId => setPlan(current => current.map((id, index) => index === activeDay ? storyId : id))} />
                </>
              ) : <Text style={parentsStyles.body}>{t.lessonPlanHelp}</Text>}
              <PlushButton label={t.save} disabled={op.busy} onPress={submit} />
              <PlushButton label={t.cancel} tone="moss" disabled={op.busy} onPress={() => setEditing(false)} />
            </>
          ) : <Text style={parentsStyles.body}>{t.noLessonOptions}</Text>}
        </>
      )}
      <Feedback message={op.message} />
    </>
  );
}

function dateForWeekday(day: number) {
  const date = new Date();
  date.setDate(date.getDate() - date.getDay() + day);
  date.setHours(12, 0, 0, 0);
  return date;
}

const storiesPerPage = 4;

function LessonStoryPicker({ lang, day, value, items, onChange }: {
  lang: Lang; day: number; value: string; items: { id: string; title: string }[]; onChange: (id: string) => void;
}) {
  const t = parentsLabels[lang];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const matches = findCatalogMatches(items, query);
  const pageCount = Math.max(1, Math.ceil(matches.length / storiesPerPage));
  const currentPage = Math.min(page, pageCount - 1);
  const firstStory = currentPage * storiesPerPage;
  const selectedIndex = items.findIndex(item => item.id === value);

  function close() {
    Keyboard.dismiss();
    setOpen(false);
  }

  return (
    <>
      <Disclosure label={items[selectedIndex]?.title ?? t.chooseStory} expanded={open} onPress={() => {
        setQuery('');
        setPage(Math.floor(Math.max(0, selectedIndex) / storiesPerPage));
        setOpen(true);
      }} />
      {open && (
        <Modal transparent animationType="slide" onRequestClose={close}>
          <KeyboardAvoidingView style={storyPickerStyles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <Pressable accessible={false} importantForAccessibility="no" style={StyleSheet.absoluteFill} onPress={close} />
            <SafeAreaView edges={['bottom', 'left', 'right']} accessibilityViewIsModal aria-modal style={storyPickerStyles.sheet}>
              <View style={storyPickerStyles.header}>
                <View style={storyPickerStyles.heading}>
                  <Text style={parentsStyles.eyebrow}>{t.days[day]}</Text>
                  <Text accessibilityRole="header" style={parentsStyles.title}>{t.chooseStory}</Text>
                </View>
                <StoryPickerButton icon="close" label={t.closeStoryPicker} onPress={close} />
              </View>
              <ParentInput label={t.searchStories} autoCorrect={false} returnKeyType="search" value={query} onChangeText={text => {
                setQuery(text);
                setPage(0);
              }} />
              <ScrollView key={currentPage} style={storyPickerStyles.results} contentContainerStyle={storyPickerStyles.resultList}
                keyboardShouldPersistTaps="handled" bounces={false}>
                {matches.slice(firstStory, firstStory + storiesPerPage).map(item => (
                  <Choice key={item.id} label={item.title} checked={value === item.id} radio
                    onPress={() => { onChange(item.id); close(); }} />
                ))}
                {!matches.length && <Text accessibilityLiveRegion="polite" style={parentsStyles.body}>{t.noneFound}</Text>}
              </ScrollView>
              {pageCount > 1 && (
                <View style={storyPickerStyles.pagination}>
                  <StoryPickerButton icon="previous" label={t.previousStoryPage} disabled={currentPage === 0}
                    onPress={() => setPage(currentPage - 1)} />
                  <Text accessibilityLiveRegion="polite" style={parentsStyles.fieldLabel}>
                    {t.storyPage.replace('{page}', String(currentPage + 1)).replace('{total}', String(pageCount))}
                  </Text>
                  <StoryPickerButton icon="next" label={t.nextStoryPage} disabled={currentPage === pageCount - 1}
                    onPress={() => setPage(currentPage + 1)} />
                </View>
              )}
            </SafeAreaView>
          </KeyboardAvoidingView>
        </Modal>
      )}
    </>
  );
}

const storyPickerIcons = {
  close: 'm6 6 12 12M6 18 18 6',
  previous: 'm15 6-6 6 6 6',
  next: 'm9 6 6 6-6 6',
};

function StoryPickerButton({ icon, label, onPress, disabled }: {
  icon: keyof typeof storyPickerIcons; label: string; onPress: () => void; disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [storyPickerStyles.button, pressed && parentsStyles.checked, disabled && parentsStyles.disabled]}>
      <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke="#315444" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" accessible={false}>
        <Path d={storyPickerIcons[icon]} />
      </Svg>
    </Pressable>
  );
}

const storyPickerStyles = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', backgroundColor: '#14291fb3' },
  sheet: {
    width: '100%', maxWidth: 540, maxHeight: '90%', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 16,
    gap: 12, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#fffdf7',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heading: { flex: 1, gap: 2 },
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: '#eef2e8' },
  results: { flexGrow: 0 },
  resultList: { gap: 7 },
  pagination: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
});

function ContentSettings({ lang, state, save }: EditorProps) {
  const t = parentsLabels[lang];
  const catalog = getParentsCatalog(lang);
  const [allowed, setAllowed] = useState(state.config.allowed ?? catalog.map(item => item.id));
  const [detail, setDetail] = useState(false);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('parable');
  const op = useOperation(t.error);
  const visible = findCatalogMatches(catalog.filter(item => query.trim() || item.group === group), query);
  const storyGroups = [
    { id: 'parable', title: strings[lang].categories.parable },
    { id: 'character', title: lang === 'ro' ? 'Învățături' : 'Teachings' },
  ];

  function groupChoice(groupId: string) {
    const ids = catalog.filter(item => item.group === groupId).map(item => item.id);
    const count = ids.filter(id => allowed.includes(id)).length;
    return {
      checked: count === ids.length ? true : count > 0 ? 'mixed' as const : false,
      toggle: () => setAllowed(current => count === ids.length
        ? current.filter(id => !ids.includes(id)) : [...new Set([...current, ...ids])]),
    };
  }

  function submit() {
    const config = { ...state.config, allowed: catalog.every(item => allowed.includes(item.id)) ? null : allowed };
    const conflict = configConflict(config);
    if (conflict) {
      op.setMessage(conflict === 'family' ? t.familyConflict : conflict === 'lesson' ? t.lessonConflict : t.taskConflict);
      return;
    }
    void op.perform(() => save({ allowed: config.allowed }), t.saved);
  }

  return (
    <>
      {storyGroups.map(({ id, title }) => {
        const { checked, toggle } = groupChoice(id);
        return <Choice key={id} label={title} checked={checked} onPress={toggle} />;
      })}
      <Disclosure label={t.specificContent} expanded={detail} onPress={() => setDetail(value => !value)} />
      {detail && (
        <>
          <ParentInput label={t.search} value={query} onChangeText={setQuery} />
          {!query.trim() && (
            <View style={parentsStyles.choices}>
              {[...storyGroups, { id: 'activities', title: t.activities }].map(({ id, title }) => (
                <Choice key={id} label={title} checked={group === id} radio onPress={() => setGroup(id)} />
              ))}
            </View>
          )}
          {visible.map(item => (
            <Choice key={item.id} label={item.title} checked={allowed.includes(item.id)} disabled={op.busy}
              onPress={() => setAllowed(current => current.includes(item.id)
                ? current.filter(id => id !== item.id) : [...current, item.id])} />
          ))}
          {!visible.length && <Text style={parentsStyles.body}>{t.noneFound}</Text>}
        </>
      )}
      <Feedback message={op.message} />
      <PlushButton label={t.save} disabled={op.busy} onPress={submit} />
    </>
  );
}

function CatalogPicker({ lang, label, value, items, onChange }: {
  lang: Lang; label: string; value: string; items: { id: string; title: string }[]; onChange: (id: string) => void;
}) {
  const t = parentsLabels[lang];
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const visible = findCatalogMatches(items, query);
  return (
    <>
      <Disclosure label={items.find(item => item.id === value)?.title ?? label}
        expanded={expanded} onPress={() => setExpanded(current => !current)} />
      {expanded && (
        <>
          <ParentInput label={t.search} value={query} onChangeText={setQuery} />
          {visible.map(item => (
            <Choice key={item.id} label={item.title} checked={item.id === value} radio
              onPress={() => { onChange(item.id); setExpanded(false); setQuery(''); }} />
          ))}
          {!visible.length && <Text style={parentsStyles.body}>{t.noneFound}</Text>}
        </>
      )}
    </>
  );
}

export function FamilySettings({ lang, state, save }: EditorProps) {
  const t = parentsLabels[lang];
  const { config } = state;
  const [storyId, setStory] = useState(config.family?.storyId ?? '');
  const [question, setQuestion] = useState(config.family?.question ?? '');
  const [editing, setEditing] = useState(!config.family);
  const op = useOperation(t.error);
  const stories = getChildFeed(lang)
    .filter(item => isAllowed(config, feedActivity(item.id)))
    .map(item => ({ id: item.id, title: item.title || item.reference }));
  const savedPlan = config.family;
  const samePlan = savedPlan?.storyId === storyId && savedPlan.question === question.trim();
  const valid = stories.some(story => story.id === storyId) && !!question.trim();

  function submit(completed = false) {
    if (!valid) return;
    void op.perform(async () => {
      await save({ family: { storyId, question: question.trim(), completed } });
      setEditing(false);
    }, t.saved);
  }

  function remove() {
    if (config.external?.task.kind === 'family') {
      op.setMessage(lang === 'ro' ? 'Schimbă mai întâi sarcina de deblocare la „Timp și program”.' : 'First change the unlock task under “Time & schedule”.');
      return;
    }
    void op.perform(async () => {
      await save({ family: null });
      setStory('');
      setQuestion('');
      setEditing(true);
    }, t.saved);
  }

  return (
    <>
      {editing || !savedPlan ? (
        <>
          <View style={parentsStyles.highlightCard}>
            <Text style={parentsStyles.eyebrow}>{t.familyTitle}</Text>
            <Text style={parentsStyles.body}>{t.familyIntro}</Text>
          </View>
          <CatalogPicker lang={lang} label={t.chooseStory} value={storyId} items={stories} onChange={id => {
            setStory(id);
            if (!question.trim()) setQuestion(t.questionHint);
          }} />
          {storyId && <ParentInput label={t.question} value={question} onChangeText={setQuestion} multiline maxLength={500} />}
          <PlushButton label={t.familyAction} disabled={!valid || op.busy || samePlan} onPress={() => submit()} />
          {savedPlan && <PlushButton label={t.removeReading} tone="moss" disabled={op.busy} onPress={remove} />}
        </>
      ) : (
        <>
          <View style={parentsStyles.highlightCard}>
            <Text style={parentsStyles.eyebrow}>{t.familyReady}</Text>
            <Text style={parentsStyles.subtitle}>{stories.find(story => story.id === savedPlan.storyId)?.title}</Text>
            <Text style={parentsStyles.body}>{savedPlan.question}</Text>
          </View>
          {savedPlan.completed ? <Text style={parentsStyles.body}>{t.familyDone}</Text>
            : <PlushButton label={t.confirmFamily} disabled={op.busy} onPress={() => submit(true)} />}
          <PlushButton label={t.editReading} tone="moss" disabled={op.busy} onPress={() => {
            setStory(savedPlan.storyId);
            setQuestion(savedPlan.question);
            setEditing(true);
          }} />
        </>
      )}
      <Feedback message={op.message} />
    </>
  );
}

type ScheduleDraft = { days: number[]; start: string; end: string };

function scheduleDraft(schedule: Schedule): ScheduleDraft {
  return { days: schedule.days, start: formatScheduleTime(schedule.start), end: formatScheduleTime(schedule.end) };
}

function readSchedule(draft: ScheduleDraft) {
  const start = parseScheduleTime(draft.start);
  const end = parseScheduleTime(draft.end);
  return draft.days.length && start !== null && end !== null ? { days: draft.days, start, end } : null;
}

function readLimit(value: string) {
  const minutes = Number(value);
  return /^\d+$/.test(value) && minutes > 0 && minutes <= 1440 ? minutes : null;
}

function ScheduleFields({ lang, draft, onChange }: { lang: Lang; draft: ScheduleDraft; onChange: (draft: ScheduleDraft) => void }) {
  const t = parentsLabels[lang];
  return (
    <>
      <View style={parentsStyles.dayTabs}>
        {allDaySchedule.days.map(day => (
          <Pressable key={day} accessibilityRole="checkbox" accessibilityLabel={t.days[day]}
            accessibilityState={{ checked: draft.days.includes(day) }}
            onPress={() => onChange({ ...draft, days: draft.days.includes(day) ? draft.days.filter(id => id !== day) : [...draft.days, day] })}
            style={[parentsStyles.dayTab, draft.days.includes(day) && parentsStyles.dayTabActive]}>
            <Text style={[parentsStyles.dayTabText, draft.days.includes(day) && parentsStyles.dayTabTextActive]}>{t.dayShort[day]}</Text>
          </Pressable>
        ))}
      </View>
      <View style={parentsStyles.choices}>
        <View style={parentsStyles.timeField}><ParentInput label={t.from} value={draft.start} onChangeText={start => onChange({ ...draft, start })} maxLength={5} /></View>
        <View style={parentsStyles.timeField}><ParentInput label={t.until} value={draft.end} onChangeText={end => onChange({ ...draft, end })} maxLength={5} /></View>
      </View>
      <Text style={parentsStyles.body}>{t.scheduleHelp}</Text>
    </>
  );
}

export function TimeSettings({ lang, state, save, token, page, onPage, externalSetup, onExternalSetup, updateProgress }: EditorProps & {
  token: string | null;
  page: 'tova' | 'external';
  onPage: (page: 'tova' | 'external') => void;
  externalSetup: boolean;
  onExternalSetup: (setup: boolean) => void;
  updateProgress: (action: ParentsProgressAction) => Promise<void>;
}) {
  const t = parentsLabels[lang];
  return (
    <>
      <ParentTabs value={page} onChange={onPage}
        tabs={[{ value: 'tova', label: t.tovaTime }, { value: 'external', label: t.external }]} />
      {page === 'tova'
        ? <TovaTime lang={lang} state={state} save={save} />
        : token && parentsAndroid
          ? <ExternalTime lang={lang} state={state} save={save} token={token} updateProgress={updateProgress}
            setup={externalSetup} onSetup={onExternalSetup} />
          : <Text style={parentsStyles.body}>{t.androidOnly}</Text>}
    </>
  );
}

function TovaTime({ lang, state, save }: EditorProps) {
  const t = parentsLabels[lang];
  const { config } = state;
  const [useSchedule, setUseSchedule] = useState(!!config.tova.schedule);
  const [useLimit, setUseLimit] = useState(config.tova.minutes !== null);
  const [schedule, setSchedule] = useState(() => scheduleDraft(config.tova.schedule ?? allDaySchedule));
  const [limit, setLimit] = useState(String(config.tova.minutes ?? initialDailyMinutes));
  const op = useOperation(t.error);

  function submit() {
    const nextSchedule = useSchedule ? readSchedule(schedule) : null;
    const minutes = useLimit ? readLimit(limit) : null;
    if ((useSchedule && !nextSchedule) || (useLimit && minutes === null)) {
      op.setMessage(t.ruleInvalid);
      return;
    }
    void op.perform(() => save({ tova: { schedule: nextSchedule, minutes } }), t.saved);
  }

  return (
    <>
      <View style={parentsStyles.highlightCard}>
        <Text style={parentsStyles.eyebrow}>{t.timeTitle}</Text>
        <Text style={parentsStyles.body}>{t.timeIntro}</Text>
      </View>
      <ParentToggle label={t.useBudget} checked={useLimit} onChange={setUseLimit} />
      {useLimit && <ParentInput label={t.minutes} keyboardType="number-pad" value={limit} onChangeText={setLimit} maxLength={4} />}
      <ParentToggle label={t.schedule} checked={useSchedule} onChange={setUseSchedule} />
      {useSchedule && <ScheduleFields lang={lang} draft={schedule} onChange={setSchedule} />}
      <Text style={parentsStyles.body}>{t.tovaHelp}</Text>
      <Feedback message={op.message} />
      <PlushButton label={t.save} disabled={op.busy} onPress={submit} />
    </>
  );
}

function ExternalTime({ lang, state, save, token, setup, onSetup, updateProgress }: EditorProps & {
  token: string; updateProgress: (action: ParentsProgressAction) => Promise<void>;
  setup: boolean; onSetup: (setup: boolean) => void;
}) {
  const t = parentsLabels[lang];
  const { config } = state;
  const android = parentsAndroid!;
  const [enabled, setEnabled] = useState(!!config.external || setup);
  const [selected, setSelected] = useState(config.external?.packages ?? []);
  const [schedule, setSchedule] = useState(() => scheduleDraft(config.external?.schedule ?? allDaySchedule));
  const [limit, setLimit] = useState(String(config.external?.minutes ?? initialDailyMinutes));
  const [task, setTask] = useState<ParentsTask>(config.external?.task ?? { kind: 'moment' });
  const [apps, setApps] = useState<{ id: string; label: string }[]>([]);
  const [permissions, setPermissions] = useState<{ usageAccess: boolean; overlayAccess: boolean } | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [report, setReport] = useState<ParentsUsage | null>(null);
  const [chooseApps, setChooseApps] = useState(false);
  const [query, setQuery] = useState('');
  const [advanced, setAdvanced] = useState(false);
  const [manage, setManage] = useState(false);
  const op = useOperation(t.error);
  const activities = getParentsCatalog(lang).filter(item => item.id !== 'mood' && isAllowed(config, item.id));

  useEffect(() => {
    let active = true;
    setLoadError(false);
    Promise.all([android.getParentsApps(token), android.getShieldState()]).then(([list, shield]) => {
      if (!active) return;
      setApps(list);
      setPermissions(shield);
    }, () => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, [android, token, retry]);

  function submit() {
    let external: ExternalRule | null = null;
    if (enabled) {
      const window = readSchedule(schedule);
      const minutes = readLimit(limit);
      if (!window || minutes === null) {
        op.setMessage(t.ruleInvalid);
        return;
      }
      if (!selected.length || (task.kind === 'manual' && !task.title?.trim()) ||
        (task.kind === 'activity' && !activities.some(item => item.id === task.activityId))) {
        op.setMessage(t.externalInvalid);
        return;
      }
      if (task.kind === 'family' && !config.family) {
        op.setMessage(t.chooseFamilyFirst);
        return;
      }
      external = { packages: selected, schedule: window, minutes, task: { ...task, title: task.title?.trim() } };
    }
    const next = { ...config, external };
    if (configConflict(next)) {
      op.setMessage(t.taskConflict);
      return;
    }
    void op.perform(async () => { await save({ external }); setReport(null); }, t.saved);
  }

  const appChoices = [...apps, ...selected.filter(id => !apps.some(app => app.id === id)).map(id => ({ id, label: id }))];
  const visibleApps = findCatalogMatches(appChoices.map(({ id, label }) => ({ id, title: label })), query);
  const needsPermissions = enabled && !(permissions?.usageAccess && permissions.overlayAccess);
  const permissionAction = permissions?.usageAccess === false
    ? { title: t.usage, label: t.manageUsage, open: () => android.openUsageAccess() }
    : permissions?.overlayAccess === false
      ? { title: t.overlay, label: t.manageOverlay, open: () => android.openOverlayAccess() }
      : null;

  return (
    <>
      {loadError && <PlushButton label={t.retry} tone="moss" onPress={() => setRetry(value => value + 1)} />}
      <ParentToggle label={t.enableRule} checked={enabled} onChange={value => {
        setEnabled(value);
        onSetup(value);
      }} />
      {enabled && needsPermissions && (
        <>
          {permissionAction ? (
            <>
              <Text style={parentsStyles.body}>{t.permissionsHelp}</Text>
              <Text style={parentsStyles.subtitle}>{permissionAction.title}</Text>
              <PlushButton label={permissionAction.label} disabled={op.busy}
                onPress={() => void op.perform(permissionAction.open)} />
            </>
          ) : !loadError && <Text style={parentsStyles.body}>{t.loading}</Text>}
        </>
      )}
      {enabled && !needsPermissions && (
        <>
          <Disclosure label={selected.length ? t.pickApps + ' (' + selected.length + ')' : t.pickApps}
            expanded={chooseApps} onPress={() => setChooseApps(value => !value)} />
          {chooseApps && (
            <>
              {appChoices.length > 6 && <ParentInput label={t.searchApps} value={query} onChangeText={setQuery} />}
              {visibleApps.map(app => (
                <Choice key={app.id} label={app.title} checked={selected.includes(app.id)}
                  onPress={() => setSelected(current => current.includes(app.id)
                    ? current.filter(id => id !== app.id) : [...current, app.id])} />
              ))}
              {!visibleApps.length && <Text style={parentsStyles.body}>{appChoices.length ? t.noneFound : t.appsNone}</Text>}
            </>
          )}
          <ParentInput label={t.minutes} keyboardType="number-pad" value={limit} onChangeText={setLimit} maxLength={4} />
          {!advanced && <Text style={parentsStyles.body}>{task.kind === 'moment' &&
            schedule.days.length === 7 && schedule.start === schedule.end ? t.defaultRule : t[task.kind]}</Text>}
          <Disclosure label={t.moreOptions} expanded={advanced} onPress={() => setAdvanced(value => !value)} />
          {advanced && (
            <>
              <Text accessibilityRole="header" style={parentsStyles.subtitle}>{t.schedule}</Text>
              <ScheduleFields lang={lang} draft={schedule} onChange={setSchedule} />
              <Text accessibilityRole="header" style={parentsStyles.subtitle}>{t.task}</Text>
              {(['moment', 'activity', 'manual', 'family'] as const).map(kind => (
                <Choice key={kind} label={t[kind]} checked={task.kind === kind} radio onPress={() => setTask({ kind })} />
              ))}
              {task.kind === 'activity' && <CatalogPicker lang={lang} label={t.chooseActivity} value={task.activityId ?? ''}
                items={activities} onChange={activityId => setTask({ kind: 'activity', activityId })} />}
              {task.kind === 'manual' && <ParentInput label={t.taskTitle} value={task.title ?? ''} maxLength={120}
                onChangeText={title => setTask({ kind: 'manual', title })} />}
              {task.kind === 'family' && !config.family && <Text style={parentsStyles.body}>{t.chooseFamilyFirst}</Text>}
            </>
          )}
        </>
      )}
      <Feedback message={op.message} />
      {(config.external || enabled) && !needsPermissions &&
        <PlushButton label={t.save} onPress={submit} disabled={op.busy || (enabled && !selected.length)} />}
      {config.external && (
        <>
          <View style={detailStyles.divider} />
          <Text style={parentsStyles.body}>{externalStatusLabel(state.externalStatus, lang)}</Text>
          {state.externalStatus === 'allowed' &&
            <Text style={parentsStyles.body}>{t.externalRemaining} · {Math.ceil(state.externalRemaining / 60_000)}</Text>}
          {!state.externalTaskDone && (config.external.task.kind === 'manual' || config.external.task.kind === 'family') && (
            <PlushButton label={config.external.task.kind === 'family' ? t.confirmFamily : t.confirm}
              disabled={op.busy} onPress={() => void op.perform(() => updateProgress('confirm'), t.saved)} />
          )}
          <Disclosure label={t.ruleControls} expanded={manage} onPress={() => setManage(value => !value)} />
          {manage && (
            <>
              <PlushButton label={t.bonus} tone="moss" disabled={op.busy}
                onPress={() => void op.perform(() => updateProgress('bonus'), t.saved)} />
              <PlushButton label={state.externalStatus === 'suspended' ? t.resume : t.suspend} tone="moss" disabled={op.busy}
                onPress={() => void op.perform(() => updateProgress(state.externalStatus === 'suspended' ? 'resume' : 'suspend'), t.saved)} />
              <PlushButton label={t.showReport} tone="moss" disabled={op.busy}
                onPress={() => void op.perform(async () => setReport(JSON.parse(await android.getParentsUsage(token)) as ParentsUsage))} />
              {report && <UsageReport report={report} lang={lang} />}
            </>
          )}
        </>
      )}
    </>
  );
}

export function externalStatusLabel(status: ParentsChildState['externalStatus'], lang: Lang) {
  return status === 'off' ? '' : parentsLabels[lang][status === 'task' ? 'waiting' : status];
}

function UsageReport({ report, lang }: { report: ParentsUsage; lang: Lang }) {
  const t = parentsLabels[lang];
  if (report.status !== 'ok') return <Text style={parentsStyles.body}>{report.status === 'permission' ? t.usageDenied : t.usageUnavailable}</Text>;
  return (
    <>
      {report.apps.map(app => (
        <View key={app.id} style={parentsStyles.report}>
          <Text style={parentsStyles.subtitle}>{app.label}</Text>
          {report.days.map((date, index) => {
            const total = app.totals[index];
            const day = index === 0 ? t.today : new Date(date + 'T12:00:00').toLocaleDateString(lang, { weekday: 'short', day: 'numeric', month: 'short' });
            const duration = total == null ? t.noData : total > 0 && total < 60_000 ? t.lessThanMinute : Math.floor(total / 60_000) + ' min';
            return (
              <View key={date} style={parentsStyles.reportRow}>
                <Text style={parentsStyles.body}>{day}</Text>
                <View style={parentsStyles.reportValue}>
                  {!!total && <View style={[parentsStyles.bar, { width: Math.max(2, Math.min(100, 100 * total / Math.max(...app.totals.map(value => value ?? 0), 1))) + '%' }]} />}
                  <Text style={parentsStyles.body}>{duration}</Text>
                </View>
              </View>
            );
          })}
        </View>
      ))}
    </>
  );
}

export const parentsStyles = StyleSheet.create({
  title: { color: '#253c30', fontFamily: fonts.semibold, fontSize: 24, lineHeight: 28 },
  subtitle: { color: '#293f32', fontFamily: fonts.semibold, fontSize: 18, lineHeight: 23 },
  body: { color: '#46564a', fontFamily: fonts.medium, fontSize: 15, lineHeight: 20 },
  eyebrow: { color: '#4c664d', fontFamily: fonts.semibold, fontSize: 13, lineHeight: 17 },
  reading: { color: '#293f32', fontFamily: fonts.regular, fontSize: 19, lineHeight: 28 },
  field: { gap: 5 },
  fieldLabel: { color: '#293f32', fontFamily: fonts.semibold, fontSize: 15, lineHeight: 19 },
  input: {
    minHeight: 48, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 13,
    borderWidth: 1, borderColor: '#cdd5c8', backgroundColor: '#fffdf7', color: '#293f32', fontSize: 16,
  },
  multiline: { minHeight: 86, textAlignVertical: 'top' },
  timeField: { flexGrow: 1, flexBasis: 110 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  segmented: { gap: 8 },
  disclosure: {
    minHeight: 48, paddingHorizontal: 12, paddingVertical: 9, flexDirection: 'row', gap: 10,
    alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f3f4ed', borderColor: '#dde3d8', borderWidth: 1, borderRadius: 13,
  },
  choice: {
    minHeight: 46, flexGrow: 1, flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11,
    paddingVertical: 8, backgroundColor: '#f3f4ed', borderRadius: 13, borderWidth: 1, borderColor: '#dde3d8',
  },
  checked: { backgroundColor: '#e5efe1', borderColor: '#a5bba0' },
  disabled: { opacity: 0.6 },
  choiceMarker: { color: '#3e6e53', fontFamily: fonts.semibold, fontSize: 18 },
  choiceLabel: { color: '#293f32', fontFamily: fonts.medium, fontSize: 16, lineHeight: 20, flexShrink: 1 },
  toggle: {
    minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#f3f4ed', borderRadius: 13,
  },
  tabBar: { flexDirection: 'row', gap: 4, backgroundColor: '#eaeee5', padding: 4, borderRadius: 15 },
  tab: {
    flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 6, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'transparent',
  },
  tabActive: { backgroundColor: '#fffdf7', borderColor: '#cdd9c8' },
  tabLabel: { color: '#293f32', fontFamily: fonts.semibold, fontSize: 15, lineHeight: 19, textAlign: 'center' },
  report: { gap: 4, padding: 12, backgroundColor: '#f2f4ec', borderRadius: 14 },
  highlightCard: { gap: 5, padding: 13, borderRadius: 16, backgroundColor: '#eef3e9', borderWidth: 1, borderColor: '#e1e9db' },
  dayTabs: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  dayTab: { flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4ed' },
  dayTabActive: { backgroundColor: '#3e6e53' },
  dayTabText: { color: '#3f5447', fontFamily: fonts.semibold, fontSize: 14 },
  dayTabTextActive: { color: '#fffaf0' },
  quizTrail: { flexDirection: 'row', gap: 7, alignItems: 'center', marginBottom: 4 },
  quizTrailStep: { flex: 1, height: 7, borderRadius: 4, backgroundColor: '#dfcfb5' },
  quizTrailStepActive: { backgroundColor: '#8ba078' },
  quizTrailStepCurrent: { backgroundColor: '#e3ad43' },
  quizFeedback: { padding: 12, borderRadius: 14, fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  quizFeedbackRight: { color: '#405b3b', backgroundColor: '#e4edd9' },
  quizFeedbackHint: { color: '#75542b', backgroundColor: '#f5e6c7' },
  reportRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  reportValue: { minWidth: 90, alignItems: 'flex-end' },
  bar: { height: 4, backgroundColor: '#617657', borderRadius: 2 },
});
