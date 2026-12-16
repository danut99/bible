import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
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

export function ParentInput({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={parentsStyles.field}>
      <Text style={parentsStyles.body}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor="#7f674e" {...props} style={parentsStyles.input} />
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
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }} accessibilityLabel={label}
      onPress={onPress} style={parentsStyles.disclosure}>
      <Text style={parentsStyles.choiceLabel}>{label}</Text>
      <Text importantForAccessibility="no" style={parentsStyles.choiceMarker}>{expanded ? '−' : '+'}</Text>
    </Pressable>
  );
}

export function ExploreSettings(props: EditorProps) {
  const [catalog, setCatalog] = useState(false);
  const [editingLesson, setEditingLesson] = useState(false);
  const t = parentsLabels[props.lang];
  const bibleReading = props.state.config.bibleReading === true;
  const readingOption = useOperation(t.error);
  return (
    <>
      <LessonSettings {...props} onEditingChange={setEditingLesson} />
      {!editingLesson && <View style={detailStyles.divider} />}
      {!editingLesson && <Disclosure label={t.explore} expanded={catalog} onPress={() => setCatalog(value => !value)} />}
      {!editingLesson && catalog && (
        <>
          <Choice label={t.allowBibleReading} checked={bibleReading} disabled={readingOption.busy}
            onPress={() => void readingOption.perform(() => props.save({ bibleReading: !bibleReading }))} />
          <Feedback message={readingOption.message} />
          <ContentSettings {...props} />
        </>
      )}
    </>
  );
}

function LessonSettings({ lang, state, save, onEditingChange }: EditorProps & { onEditingChange: (editing: boolean) => void }) {
  const t = parentsLabels[lang];
  const lesson = getLessonToday(state.config);
  const options = getLessonOptions(state.config, lang).map(story => ({ id: story.id, title: story.title || story.reference }));
  const customSaved = state.config.lessonPlan?.length === 7;
  const [custom, setCustom] = useState(customSaved);
  const [editing, setEditing] = useState(false);
  const [activeDay, setActiveDay] = useState(new Date().getDay());
  const [plan, setPlan] = useState<(string | null)[]>(() => {
    if (state.config.lessonPlan?.length === 7) return state.config.lessonPlan;
    return [0, 1, 2, 3, 4, 5, 6].map(day => {
      const date = dateForWeekday(day);
      return getDefaultLessonId(state.config, date);
    });
  });
  const op = useOperation(t.error);

  useEffect(() => onEditingChange(editing), [editing, onEditingChange]);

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
          <Text style={parentsStyles.body}>{customSaved ? t.lessonPrompt : t.lessonAuto}</Text>
          {lesson && (
            <View style={parentsStyles.highlightCard}>
              <Text style={parentsStyles.eyebrow}>{t.lessonAutoToday}</Text>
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
          <Text style={parentsStyles.body}>{t.lessonPlanHelp}</Text>
          {!!options.length && <PlushButton label={customSaved ? t.replaceLesson : t.setLesson} tone="moss" onPress={() => setEditing(true)} />}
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
                  <StoryCarousel label={t.chooseStory} items={options} value={plan[activeDay] ?? ''}
                    onChange={storyId => setPlan(current => current.map((id, index) => index === activeDay ? storyId : id))} />
                </>
              ) : <Text style={parentsStyles.body}>{t.lessonPlanHelp}</Text>}
              <PlushButton label={t.save} disabled={op.busy} onPress={submit} />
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
      <PlushButton tone="moss" label={items.find(item => item.id === value)?.title ?? label}
        onPress={() => setExpanded(current => !current)} />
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

function StoryCarousel({ label, items, value, onChange }: {
  label: string; value: string; items: { id: string; title: string }[]; onChange: (id: string) => void;
}) {
  if (!items.length) return null;
  const selected = Math.max(0, items.findIndex(item => item.id === value));
  const item = items[selected];

  function move(direction: -1 | 1) {
    const next = (selected + direction + items.length) % items.length;
    onChange(items[next].id);
  }

  return (
    <View style={parentsStyles.storyPicker}>
      <Pressable accessibilityRole="button" accessibilityLabel={label + ': previous'} onPress={() => move(-1)}
        style={parentsStyles.storyArrow}>
        <Text style={parentsStyles.storyArrowText}>‹</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => onChange(item.id)}
        style={parentsStyles.storyPickerCopy}>
        <Text style={parentsStyles.storyPickerTitle}>{item.title}</Text>
        <Text style={parentsStyles.storyPickerCount}>{selected + 1} / {items.length}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={label + ': next'} onPress={() => move(1)}
        style={parentsStyles.storyArrow}>
        <Text style={parentsStyles.storyArrowText}>›</Text>
      </Pressable>
    </View>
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
      op.setMessage(lang === 'ro' ? 'Schimbă mai întâi sarcina de deblocare în „Când și cât”.' : 'First change the unlock task under “When and for how long”.');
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
          <StoryCarousel label={t.chooseStory} value={storyId} items={stories} onChange={id => {
            setStory(id);
            if (!question.trim()) setQuestion(t.questionHint);
          }} />
          {storyId && <ParentInput label={t.question} value={question} onChangeText={setQuestion} multiline maxLength={500} />}
          <PlushButton label={t.familyAction} disabled={!valid || op.busy || samePlan} onPress={() => submit()} />
          {savedPlan && <Disclosure label={t.removeReading} expanded={false} onPress={remove} />}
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
      <View style={parentsStyles.choices}>
        <Choice label={t.tovaTime} checked={page === 'tova'} radio onPress={() => onPage('tova')} />
        <Choice label={t.external} checked={page === 'external'} radio onPress={() => onPage('external')} />
      </View>
      <View style={detailStyles.divider} />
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
  const [details, setDetails] = useState(!!config.tova.schedule);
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
      <View style={parentsStyles.choices}>
        <Choice radio label={t.noDailyLimit} checked={!useLimit} onPress={() => setUseLimit(false)} />
        <Choice radio label={t.useBudget} checked={useLimit} onPress={() => setUseLimit(true)} />
      </View>
      {useLimit && <ParentInput label={t.minutes} keyboardType="number-pad" value={limit} onChangeText={setLimit} maxLength={4} />}
      <Disclosure label={useSchedule ? `${t.schedule} · ${t.useSchedule}` : t.schedule}
        expanded={details} onPress={() => setDetails(value => !value)} />
      {details && (
        <>
          <Choice label={t.useSchedule} checked={useSchedule} onPress={() => setUseSchedule(value => !value)} />
          {useSchedule && <ScheduleFields lang={lang} draft={schedule} onChange={setSchedule} />}
        </>
      )}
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
      <Choice label={t.enableRule} checked={enabled} onPress={() => {
        setEnabled(!enabled);
        onSetup(!enabled);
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
  title: { color: '#fff7e3', fontFamily: fonts.semibold, fontSize: 24 },
  subtitle: { color: '#fff7e3', fontFamily: fonts.semibold, fontSize: 17 },
  body: { color: '#e8deca', fontFamily: fonts.medium, fontSize: 14.5, lineHeight: 19 },
  eyebrow: { color: '#e3b967', fontFamily: fonts.semibold, fontSize: 11.5, letterSpacing: 0.8, textTransform: 'uppercase' },
  reading: { color: '#fff7e3', fontFamily: fonts.regular, fontSize: 19, lineHeight: 28 },
  field: { gap: 4 },
  input: {
    minHeight: 44, paddingVertical: 7, paddingHorizontal: 12, borderRadius: 14,
    borderWidth: 1, borderColor: '#e3b96742', backgroundColor: '#fffaf0', color: '#36291c', fontSize: 16,
  },
  timeField: { flexGrow: 1, flexBasis: 110 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  segmented: { flexDirection: 'row', gap: 6, flexWrap: 'nowrap' },
  disclosure: { minHeight: 44, paddingHorizontal: 10, paddingVertical: 8, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'space-between' },
  choice: { minHeight: 42, flex: 1, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 9, paddingVertical: 7, backgroundColor: '#ffffff0e', borderRadius: 14, borderWidth: 1, borderColor: '#ffffff12' },
  checked: { backgroundColor: '#6f86643d', borderColor: '#b8c8a85c' },
  disabled: { opacity: 0.6 },
  choiceMarker: { color: '#e3b967', fontFamily: fonts.semibold, fontSize: 17 },
  choiceLabel: { color: '#fff7e3', fontFamily: fonts.medium, fontSize: 15, flexShrink: 1 },
  report: { gap: 4, padding: 10, backgroundColor: '#ffffff0c', borderRadius: 14 },
  highlightCard: { gap: 5, padding: 13, borderRadius: 18, backgroundColor: '#ffffff0b', borderWidth: 1, borderColor: '#e3b96726' },
  dayTabs: { flexDirection: 'row', justifyContent: 'space-between', gap: 5 },
  dayTab: { flex: 1, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff0d', borderWidth: 1, borderColor: '#ffffff10' },
  dayTabActive: { backgroundColor: '#718463', borderColor: '#e7d69c55' },
  dayTabText: { color: '#e8deca', fontFamily: fonts.semibold, fontSize: 14 },
  dayTabTextActive: { color: '#fffaf0' },
  storyPicker: {
    minHeight: 88, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10,
    borderRadius: 19, backgroundColor: '#ffffff0b', borderWidth: 1, borderColor: '#e3b96724', overflow: 'hidden',
  },
  storyPickerCopy: { flex: 1, alignItems: 'center', gap: 2 },
  storyPickerTitle: { color: '#fff7e3', fontFamily: fonts.semibold, fontSize: 17, lineHeight: 21, textAlign: 'center' },
  storyPickerCount: { color: '#d8c8a9', fontFamily: fonts.medium, fontSize: 12 },
  storyArrow: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e3b967' },
  storyArrowText: { color: '#263421', fontFamily: fonts.semibold, fontSize: 25, lineHeight: 29 },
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
