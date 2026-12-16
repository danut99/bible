import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, Line, LinearGradient as SvgGradient, RadialGradient, Rect, Stop, Path } from 'react-native-svg';
import { useEffect, useEffectEvent, useId, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, AppState, Easing, Image, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { getShepherdSize, getStoryFigureSize, preloadSources, ShepherdScene, sceneInk, storyFigureLeft, type Scene } from './ShepherdScene';
import { WinterHomeDecor, winterGarlandHeight } from './WinterHomeDecor';
import { useFonts } from 'expo-font';
import { Baloo2_400Regular } from '@expo-google-fonts/baloo-2/400Regular';
import { Baloo2_500Medium } from '@expo-google-fonts/baloo-2/500Medium';
import { Baloo2_600SemiBold } from '@expo-google-fonts/baloo-2/600SemiBold';
import { fonts, PlushButton } from './Plush';
import { androidOnlyBadges, badgeIds, badgesKey, useBadges } from './badges';
import { AvatarButton, BadgeCollection, ProfileMenu } from './BadgeViews';
import { bibleEditions } from './bible';
import { BibleReader } from './BibleReader';
import { getCurrentPeriod, getDailyDevotional, getDailyVerseRotation, getDateKey, getTovaDay, getTovaDayKey, momentKinds, type DailyLog, type MomentKind } from './daily';
import { DailyMomentFlow, MomentTabs, SavedVersesView, WeekLights, type JournalEntry } from './DailyMoment';
import { MoodEntry, MoodSupport } from './MoodSupport';
import { detectDeviceLang, strings, type Lang } from './i18n';
import { defaultSettings, listenToMomentReminders, syncReminders, type ReminderSettings } from './notifications';
import { defaultPreferences, preferencesKey, readPreferences, type Preferences } from './preferences';
import { clearWeekProgress, emptyReadingProgress, readReadingProgress, type DiscoverPosition, type MomentProgress, type MomentStage, type ReadingProgress } from './readingProgress';
import { SettingsView, type SettingsSection } from './SettingsView';
import { ParentsBackdrop, ParentsSettings, previewParentsOnWeb, type ParentsSection } from './ParentsSettings';
import { parentsLabels } from './ParentsLabels';
import { ParentsChildCards, ParentsReading } from './ParentsChild';
import { DailyLessonCard, DailyLessonView } from './DailyLessonView';
import { feedActivity, getChildFeed, getLessonToday, isAllowed, momentActivity, taskMoment, type ParentsChildState } from './parents';
import { useParents } from './useParents';
import { QuietShieldIntro } from './QuietShieldSettings';
import { VerseScroll } from './VerseScroll';
import { getChapters, storyOrder, type Chapter, type Step, type StoryStep } from './story';
import { listenToAndroidLinks, parentsAndroid, tovaAndroid, type TovaDestination } from './tovaAndroid';

const onboardingKey = 'un-ragaz.opening-complete.v1';
const quietShieldIntroKey = 'tova.quiet-shield-intro.v1';
const dailyLogKey = 'tova.daily-log.v1';
const savedVersesKey = 'tova.saved-verses.v1';
const savedPrayersKey = 'tova.saved-prayers.v1';
const goodThingsKey = 'tova.good-things.v1';
const settingsKey = 'tova.settings.v1';
const langKey = 'tova.lang.v1';
const readingProgressKey = 'tova.reading-progress.v1';
const useNativeDriver = Platform.OS !== 'web';
const showParents = !!parentsAndroid || previewParentsOnWeb;
const visibleBadgeIds = tovaAndroid ? badgeIds : badgeIds.filter(id => !androidOnlyBadges.includes(id));
const chapterPadding = 25;
const cream = '#fcf2d9';
const gold = '#e8c994';

function Opening() {
  const [requestedStep, setStep] = useState<Step>('meeting');
  const [lang, setLang] = useState<Lang>(detectDeviceLang);
  const [dailyLog, setDailyLog] = useState<DailyLog>({});
  const storedDailyLog = useRef<DailyLog>({});
  const [savedVerses, setSavedVerses] = useState<string[]>([]);
  const storedSavedVerses = useRef<string[]>([]);
  const savedVersesWrite = useRef<Promise<void>>(Promise.resolve());
  const [savedPrayers, setSavedPrayers] = useState<string[]>([]);
  const storedSavedPrayers = useRef<string[]>([]);
  const savedPrayersWrite = useRef<Promise<void>>(Promise.resolve());
  const badges = useBadges();
  const [profileOpen, setProfileOpen] = useState(false);
  const parents = useParents(previewParentsOnWeb);
  const parentsState = parents.state;
  const config = parentsState.config;
  const childMode = parentsState.protected;
  const tovaLimited = parentsState.tovaStatus !== 'allowed';
  const childCanReadBible = childMode && !tovaLimited && config.bibleReading === true;
  const childItems = useMemo(() => childMode
    ? getChildFeed(lang).filter(item => isAllowed(config, feedActivity(item.id))) : undefined, [childMode, config, lang]);
  const childHasFeed = childItems === undefined || childItems.length > 0;
  const step = canOpenStep(requestedStep, parentsState, childHasFeed) ? requestedStep : 'home';
  const setChildUsage = parents.setChildUsage;

  useEffect(() => {
    setChildUsage(childMode && step !== 'parents');
  }, [childMode, setChildUsage, step]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [bibleRequest, setBibleRequest] = useState<{ reference: string; editionLang: Lang; openInContext?: boolean; readOnly?: boolean } | null>(null);
  const storedJournal = useRef<JournalEntry[]>([]);
  const journalWrite = useRef<Promise<void>>(Promise.resolve());
  const savingEveningNote = useRef(false);
  const [settings, setSettings] = useState<ReminderSettings>(defaultSettings);
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('reminders');
  const [hasFinishedStory, setHasFinishedStory] = useState(false);
  const [hasSeenShieldIntro, setHasSeenShieldIntro] = useState(false);
  const [showShieldIntro, setShowShieldIntro] = useState(false);
  const [reminderStatus, setReminderStatus] = useState<string | null>(null);
  const [readingProgress, setReadingProgress] = useState(emptyReadingProgress);
  const storedReadingProgress = useRef(emptyReadingProgress);
  const readingProgressWrite = useRef<Promise<void>>(Promise.resolve());
  const [momentDate, setMomentDate] = useState(() => getTovaDay());
  const [requestedDestination, setRequestedDestination] = useState<TovaDestination | null>(null);
  const [periodOverride, setPeriodOverride] = useState<MomentKind | null>(null);
  const [clock, setClock] = useState(() => new Date());
  const [ready, setReady] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [dockHeight, setDockHeight] = useState(0);
  const opacity = useRef(new Animated.Value(1)).current;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const transitioning = useRef(false);
  const transitionId = useRef(0);
  const { height, width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const compactWidth = width < 360;
  const compactHeight = height < 700;
  const compact = compactWidth || compactHeight;
  const isDetailScreen = isDetailStep(step);
  const artworkHeight = Math.max(height, step === 'home' || isDetailScreen ? 600 : step === 'morning' || step === 'midday' || step === 'evening' ? 620 : 580);
  const figureBottom = step === 'meeting' ? Math.max(104 + bottom, dockHeight)
    : step === 'home' ? (compactHeight ? 186 : 192) + bottom
    : step === 'morning' || step === 'midday' || step === 'evening' ? 370 + bottom
    : 104 + bottom;
  const dialogueTop = Math.max(top + 58, artworkHeight - figureBottom - getShepherdSize(width, artworkHeight) - 60);
  const todayKey = getTovaDayKey(clock);
  const todayEntry = dailyLog[todayKey];
  const completedMomentsKey = momentKinds.filter(kind => todayEntry?.[kind]).join(',');
  const currentMomentCompleted = !!todayEntry?.[getCurrentPeriod(clock)];
  const favoritesCount = savedVerses.length + savedPrayers.length;
  const showWinterHomeDecor = step === 'home' && preferences.winterDecor;
  const headerTop = Math.max(12, top + 6);
  const garlandTop = headerTop + 44;

  useEffect(() => {
    const refreshClock = () => setClock(new Date());
    const timer = setInterval(refreshClock, 60_000);
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refreshClock();
    });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => listenToMomentReminders(setRequestedDestination), []);
  useEffect(() => listenToAndroidLinks(setRequestedDestination), []);

  const openRequestedDestination = useEffectEvent((destination: TovaDestination) => {
    if (destination === 'shield') {
      setSettingsSection('shield');
      goTo('settings', true);
    } else if (destination === 'parents-task') {
      openParentsTask();
    } else {
      openMoment(destination === 'current' ? getCurrentPeriod() : destination, true);
    }
  });
  useEffect(() => {
    if (!ready || !parents.ready || !requestedDestination) return;
    openRequestedDestination(requestedDestination);
    setRequestedDestination(null);
  }, [ready, parents.ready, requestedDestination]);

  useEffect(() => {
    if (requestedStep !== step) {
      transitionId.current++;
      transitioning.current = false;
      opacity.stopAnimation();
      opacity.setValue(1);
      setStep(step);
    }
    if (tovaLimited || (childMode && !childCanReadBible)) setBibleRequest(null);
  }, [childCanReadBible, childMode, opacity, requestedStep, step, tovaLimited]);

  useEffect(() => {
    if (!ready || !tovaAndroid) return;
    const rotation = getDailyVerseRotation(lang);
    tovaAndroid.syncWidget(rotation.start, JSON.stringify(rotation.verses), lang).catch(() => undefined);
  }, [ready, lang]);

  useEffect(() => {
    if (!ready || !tovaAndroid) return;
    const moments = completedMomentsKey ? completedMomentsKey.split(',') as MomentKind[] : [];
    tovaAndroid.setShieldCompletedMoments(todayKey, moments).catch(() => undefined);
  }, [ready, todayKey, completedMomentsKey]);

  const recordStillness = useEffectEvent((count: number) => badges.recordStillness(count));
  useEffect(() => {
    if (!ready || !tovaAndroid) return;
    const android = tovaAndroid;
    const resume = () => {
      android.resumeShield().catch(error => console.error('Could not resume Quiet Shield', error));
      android.getShieldState()
        .then(shield => recordStillness(shield.stillnessChoices ?? 0))
        .catch(error => console.error('Could not read Quiet Shield state', error));
    };
    if (AppState.currentState === 'active') resume();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') resume();
    });
    return () => subscription.remove();
  }, [ready]);

  useEffect(() => {
    if (!tovaAndroid || !ready || !parents.ready || childMode || !hasFinishedStory || hasSeenShieldIntro || step !== 'home') return;
    let active = true;
    function showIntro(alreadyConfigured: boolean) {
      if (!active) return;
      setHasSeenShieldIntro(true);
      AsyncStorage.setItem(quietShieldIntroKey, 'yes').catch(() => undefined);
      if (!alreadyConfigured) setShowShieldIntro(true);
    }
    tovaAndroid.getShieldState().then(
      shield => showIntro(shield.usageAccess && shield.overlayAccess),
      () => showIntro(false),
    );
    return () => { active = false; };
  }, [ready, parents.ready, childMode, hasFinishedStory, hasSeenShieldIntro, step]);

  // Preload scene and character artwork in the background so transitions feel instant on mobile.
  useEffect(() => {
    preloadSources.forEach((src) => {
      const uri = typeof Image.resolveAssetSource === 'function'
        ? Image.resolveAssetSource(src)?.uri
        : typeof src === 'string'
          ? src
          : typeof src === 'object' && src !== null && 'uri' in src && typeof src.uri === 'string'
            ? src.uri
            : undefined;
      if (uri && typeof Image.prefetch === 'function') {
        Image.prefetch(uri).catch(() => undefined);
      }
    });
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      AsyncStorage.getItem(onboardingKey),
      AsyncStorage.getItem(dailyLogKey),
      AsyncStorage.getItem(savedVersesKey),
      AsyncStorage.getItem(settingsKey),
      AsyncStorage.getItem(langKey),
      AsyncStorage.getItem(goodThingsKey),
      AsyncStorage.getItem(readingProgressKey).catch(() => null),
      AsyncStorage.getItem(quietShieldIntroKey).catch(() => null),
      AsyncStorage.getItem(badgesKey).catch(() => null),
      AsyncStorage.getItem(savedPrayersKey).catch(() => null),
      AsyncStorage.getItem(preferencesKey).catch(() => null),
    ]).then(([onboarded, rawLog, rawSaved, rawSettings, rawLang, rawGood, rawReading, shieldIntro, rawBadges, rawPrayers, rawPreferences]) => {
      if (!active) return;
      setPreferences(readPreferences(rawPreferences));
      storedReadingProgress.current = readReadingProgress(rawReading);
      setReadingProgress(storedReadingProgress.current);
      if (onboarded === 'yes') {
        setHasFinishedStory(true);
        setStep('home');
      }
      setHasSeenShieldIntro(shieldIntro === 'yes');
      const restoredLang = rawLang === 'ro' || rawLang === 'en' ? rawLang : lang;
      setLang(restoredLang);
      if (rawLog) {
        try {
          const parsed = JSON.parse(rawLog);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            storedDailyLog.current = parsed as DailyLog;
            setDailyLog(storedDailyLog.current);
          }
        } catch {
          // ignore malformed local log
        }
      }
      if (rawSaved) {
        try {
          const parsed = JSON.parse(rawSaved);
          if (Array.isArray(parsed)) {
            storedSavedVerses.current = parsed.filter((id: unknown) => typeof id === 'string');
            setSavedVerses(storedSavedVerses.current);
          }
        } catch {
          // ignore malformed saved list
        }
      }
      if (rawPrayers) {
        try {
          const parsed = JSON.parse(rawPrayers);
          if (Array.isArray(parsed)) {
            storedSavedPrayers.current = Array.from(new Set<string>(parsed.filter((id: unknown) => typeof id === 'string')));
            setSavedPrayers(storedSavedPrayers.current);
          }
        } catch {
          // Ignore a malformed saved list.
        }
      }
      if (rawSettings) {
        try {
          setSettings({ ...defaultSettings, ...(JSON.parse(rawSettings) as Partial<ReminderSettings>) });
        } catch {
          // ignore malformed settings
        }
      }
      if (rawGood) {
        try {
          const parsed = JSON.parse(rawGood);
          if (Array.isArray(parsed)) {
            storedJournal.current = parsed as JournalEntry[];
            setJournalEntries(storedJournal.current);
          }
        } catch {
          // ignore malformed good things list
        }
      }
      badges.restore(rawBadges, storedDailyLog.current, storedSavedVerses.current, storedReadingProgress.current.discover, restoredLang);
    }).catch(() => undefined).finally(() => {
      if (active) setReady(true);
    });
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    }).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  function goTo(destination: Step, instant = false) {
    if (transitioning.current && !instant) return;
    const next = canOpenStep(destination, parentsState, childHasFeed) ? destination : 'home';
    setProfileOpen(false);
    const id = ++transitionId.current;
    const sameHomeBackdrop = (step === 'home' && isDetailStep(next)) || (isDetailScreen && next === 'home');
    if (instant || sameHomeBackdrop) {
      opacity.stopAnimation();
      opacity.setValue(1);
      transitioning.current = false;
      scroll.current?.scrollTo({ y: 0, animated: false });
      setStep(next);
      return;
    }
    if (reduceMotion || (isStoryFlow(step) && isStoryFlow(next))) {
      scroll.current?.scrollTo({ y: 0, animated: false });
      setStep(next);
      // A short lock keeps a quick double tap from skipping a scene.
      transitioning.current = true;
      setTimeout(() => {
        if (transitionId.current === id) transitioning.current = false;
      }, reduceMotion ? 150 : 600);
      return;
    }
    transitioning.current = true;
    Animated.timing(opacity, { toValue: 0, duration: 250, easing: Easing.in(Easing.quad), useNativeDriver }).start(({ finished }) => {
      if (transitionId.current !== id) return;
      if (!finished) { transitioning.current = false; return; }
      scroll.current?.scrollTo({ y: 0, animated: false });
      setStep(next);
      requestAnimationFrame(() => {
        if (transitionId.current !== id) return;
        Animated.timing(opacity, { toValue: 1, duration: 550, easing: Easing.out(Easing.cubic), useNativeDriver }).start(() => {
          if (transitionId.current === id) transitioning.current = false;
        });
      });
    });
  }

  function finishStory(instant = false) {
    setHasFinishedStory(true);
    AsyncStorage.setItem(onboardingKey, 'yes').catch(() => undefined);
    goTo('home', instant);
  }

  async function completeStory() {
    if (childMode && config.external?.task.activityId === 'creation') await parents.complete('creation');
    finishStory();
  }

  const t = strings[lang];

  function changeLang(next: Lang) {
    setLang(next);
    AsyncStorage.setItem(langKey, next).catch(() => undefined);
    void syncReminders(settings, next);
  }

  function updateSettings(next: ReminderSettings) {
    setSettings(next);
    AsyncStorage.setItem(settingsKey, JSON.stringify(next)).catch(() => undefined);
    syncReminders(next, lang).then((result) => {
      if (result === 'superseded') return;
      if (result === 'denied') {
        setReminderStatus(t.settingsDeniedNote);
      } else if (result === 'error') {
        setReminderStatus(t.settingsErrorNote);
      } else if (result === 'ok') {
        setReminderStatus(next.morningEnabled || next.middayEnabled || next.eveningEnabled ? t.settingsScheduledNote : t.settingsStoppedNote);
      } else {
        setReminderStatus(null);
      }
    });
  }

  function updatePreferences(update: Partial<Preferences>) {
    setPreferences(current => {
      const next = { ...current, ...update };
      AsyncStorage.setItem(preferencesKey, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  }

  function toggleWinterDecor() {
    updatePreferences({ winterDecor: !preferences.winterDecor });
  }

  function resetProgress() {
    const { log, progress } = clearWeekProgress(storedDailyLog.current, storedReadingProgress.current, getTovaDay());
    storedDailyLog.current = log;
    setDailyLog(log);
    AsyncStorage.setItem(dailyLogKey, JSON.stringify(log)).catch(() => undefined);
    saveReadingProgress(progress);
  }

  function openMoment(kind: MomentKind, instant = false) {
    if (transitioning.current && !instant) return;
    const now = new Date();
    setClock(now);
    setMomentDate(getTovaDay(now));
    goTo(kind, instant);
  }

  function openParentsTask() {
    const task = config.external?.task;
    if (parentsState.externalTaskDone || !task || task.kind === 'manual') {
      goTo('home', true);
    } else if (task.kind === 'moment') {
      const kind = taskMoment(config, getCurrentPeriod());
      if (kind) openMoment(kind, true);
    } else if (task.kind === 'family') {
      goTo('family', true);
    } else if (task.activityId === 'creation') {
      goTo('creation', true);
    } else if (task.activityId?.startsWith('feed:')) {
      const lesson = getLessonToday(config);
      goTo(lesson?.answer === null && feedActivity(lesson.storyId) === task.activityId ? 'daily-lesson' : 'task-reading', true);
    } else {
      const kind = momentKinds.find(value => momentActivity(value) === task.activityId);
      if (kind) openMoment(kind, true);
    }
  }

  function saveReadingProgress(next: ReadingProgress) {
    storedReadingProgress.current = next;
    setReadingProgress(next);
    readingProgressWrite.current = readingProgressWrite.current
      .then(() => AsyncStorage.setItem(readingProgressKey, JSON.stringify(next)))
      .catch(() => undefined);
  }

  function updateMomentProgress(update: Partial<Pick<MomentProgress, 'stage' | 'goodThing'>>) {
    if (!momentKind) return;
    const current = storedReadingProgress.current;
    const saved = current.moments[momentKind];
    const previous = saved?.dateKey === momentDateKey ? saved : undefined;
    const next: MomentProgress = { dateKey: momentDateKey, stage: 0, ...previous, ...update };
    if (previous?.stage === next.stage && previous.goodThing === next.goodThing) return;
    saveReadingProgress({ ...current, moments: { ...current.moments, [momentKind]: next } });
  }

  function changeMomentStage(stage: MomentStage) {
    updateMomentProgress({ stage });
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  function selectDiscoverCategory(category: DiscoverPosition['category']) {
    const current = storedReadingProgress.current;
    if (current.discover.category !== category) {
      saveReadingProgress({ ...current, discover: { ...current.discover, category } });
    }
  }

  function rememberDiscoverCard(category: DiscoverPosition['category'], id: string) {
    const current = storedReadingProgress.current;
    if (current.discover.cards[category] !== id) {
      saveReadingProgress({ ...current, discover: { ...current.discover, cards: { ...current.discover.cards, [category]: id } } });
    }
  }

  function toggleSavedVerse(id: string) {
    const previous = storedSavedVerses.current;
    const removing = previous.includes(id);
    const next = removing ? previous.filter(item => item !== id) : [...previous, id];
    storedSavedVerses.current = next;
    setSavedVerses(next);
    savedVersesWrite.current = savedVersesWrite.current
      .then(() => AsyncStorage.setItem(savedVersesKey, JSON.stringify(next)))
      .catch(() => undefined);
    if (!removing) badges.recordFavorites(next, lang);
  }

  function setPrayerSaved(id: string, saved: boolean) {
    const write = savedPrayersWrite.current.then(async () => {
      const previous = storedSavedPrayers.current;
      if (previous.includes(id) === saved) return;
      const next = saved ? [...previous, id] : previous.filter(item => item !== id);
      await AsyncStorage.setItem(savedPrayersKey, JSON.stringify(next));
      storedSavedPrayers.current = next;
      setSavedPrayers(next);
    });
    savedPrayersWrite.current = write.catch(() => undefined);
    return write;
  }

  function openBibleReference(reference: string) {
    if (tovaLimited || (childMode && !childCanReadBible)) return;
    setBibleRequest({ reference, editionLang: lang, readOnly: childMode });
  }

  function openBibleContext(reference: string, edition: string) {
    if (tovaLimited) return;
    const editionLang = edition === bibleEditions.ro.name ? 'ro' : edition === bibleEditions.en.name ? 'en' : lang;
    setBibleRequest({ reference, editionLang, openInContext: true });
  }

  function updateJournal(update: (entries: JournalEntry[]) => JournalEntry[]) {
    const write = journalWrite.current.then(async () => {
      const next = update(storedJournal.current);
      await AsyncStorage.setItem(goodThingsKey, JSON.stringify(next));
      storedJournal.current = next;
      setJournalEntries(next);
    });
    journalWrite.current = write.catch(() => undefined);
    return write;
  }

  async function addJournalEntry(text: string, source?: JournalEntry['source'], reflectionDateKey?: string) {
    const trimmed = text.trim();
    if (!trimmed && source?.type !== 'bible') return;
    const now = new Date();
    const dateKey = reflectionDateKey ?? getTovaDayKey(now);
    const id = `${now.getTime()}-${Math.random().toString(36).slice(2)}`;
    const entry: JournalEntry = { id, dateKey, text: trimmed, source };
    if (source?.type === 'mood') setClock(now);
    await updateJournal(entries => {
      const savedNote = entries.find(item => {
        if (item.dateKey !== dateKey) return false;
        if (source?.type === 'mood') return item.source?.type === 'mood' && item.source.mood === source.mood;
        return source?.type === 'reflection' && item.source?.type === 'reflection' && item.source.devotionalId === source.devotionalId;
      });
      return savedNote
        ? entries.map(item => item.id === savedNote.id ? { ...item, text: trimmed } : item)
        : [entry, ...entries];
    });
  }

  function deleteJournalEntry(id: string) {
    updateJournal(entries => entries.filter(item => item.id !== id)).catch(() => undefined);
  }

  async function completeMoment(kind: MomentKind, goodThing?: string) {
    if (transitioning.current || (kind === 'evening' && savingEveningNote.current)) return;
    const today = momentDateKey;
    const navigation = transitionId.current;
    const draft = storedReadingProgress.current.moments[kind];
    if (goodThing) {
      savingEveningNote.current = true;
      try {
        await addJournalEntry(goodThing);
      } finally {
        savingEveningNote.current = false;
      }
    }
    if (childMode && config.external) await parents.complete(momentActivity(kind));
    const log = storedDailyLog.current;
    const updated: DailyLog = {
      ...log,
      [today]: { ...log[today], [kind]: true },
    };
    storedDailyLog.current = updated;
    setDailyLog(updated);
    AsyncStorage.setItem(dailyLogKey, JSON.stringify(updated)).catch(() => undefined);
    badges.recordMoments(updated);
    const progress = storedReadingProgress.current;
    const currentDraft = progress.moments[kind];
    if (currentDraft?.dateKey === today && currentDraft.goodThing === draft?.goodThing) {
      const moments = { ...progress.moments };
      delete moments[kind];
      saveReadingProgress({ ...progress, moments });
    }
    if (transitionId.current === navigation) goTo('home');
  }

  const currentPeriod = periodOverride ?? getCurrentPeriod(clock);
  const greetingText = currentPeriod === 'morning' ? t.goodMorning : currentPeriod === 'midday' ? t.goodAfternoon : t.goodEvening;
  const periodShortLabel = t.periodShort[currentPeriod];
  function cyclePeriod() {
    const next = momentKinds[(momentKinds.indexOf(currentPeriod) + 1) % momentKinds.length];
    setPeriodOverride(next);
  }
  const momentKind: MomentKind | null = step === 'morning' || step === 'midday' || step === 'evening' ? step : null;
  const momentDateKey = getDateKey(momentDate);
  const savedMoment = momentKind ? readingProgress.moments[momentKind] : undefined;
  const activeMomentProgress = savedMoment?.dateKey === momentDateKey ? savedMoment : undefined;
  const momentStage = activeMomentProgress?.stage ?? 0;
  const activeDevotional = momentKind ? getDailyDevotional(momentKind, lang, momentDate) : null;
  const reflectionNote = activeDevotional && journalEntries.find(entry =>
    entry.dateKey === momentDateKey && entry.source?.type === 'reflection' && entry.source.devotionalId === activeDevotional.id
  );
  const resumeCurrent = readingProgress.moments[currentPeriod]?.dateKey === todayKey;
  const resumeOther = [...momentKinds].reverse().find(kind => kind !== currentPeriod && readingProgress.moments[kind]?.dateKey === todayKey);
  const storyIndex = storyOrder.indexOf(step as StoryStep);
  const activeChapters = getChapters(lang);
  const chapter = storyIndex >= 0 ? activeChapters[step as StoryStep] : null;
  const previousStep: Step = storyIndex > 0 ? storyOrder[storyIndex - 1] : 'meeting';
  const nextStep: Step | undefined = storyOrder[storyIndex + 1];
  const frameWidth = Math.min(width, 512);
  const isParentsScreen = step === 'parents';
  const isFamilyHome = step === 'home' && childMode;
  const taskFeedId = config.external?.task.activityId?.replace(/^feed:/, '');
  const lesson = getLessonToday(config);
  const homePeriod = canOpenStep(currentPeriod, parentsState, childHasFeed)
    ? currentPeriod : momentKinds.find(kind => canOpenStep(kind, parentsState, childHasFeed));
  const hasChildCards = childMode && (!!lesson || !!config.family || !!config.external || tovaLimited || parentsState.tovaRemaining !== null);
  const homeIntroTop = Math.max(top + (compactHeight ? 54 : 68), compactHeight ? 56 : 76,
    showWinterHomeDecor ? garlandTop + winterGarlandHeight + 3 : 0);
  const dockBottom = Math.max(16, bottom + 10);
  const storySize = getStoryFigureSize(frameWidth, artworkHeight, step === 'rest' || Boolean(momentKind));
  // During the Genesis story, keep the shepherd anchored on the sandbank right above the bottom button
  // while the story card floats cleanly in the open upper sky so they never overlap on any screen size.
  const groundedStoryBottom = chapter
    ? (step === 'rest' ? 86 + bottom : 80 + bottom)
    : Math.max(0, dockHeight - 10 - storySize * 0.06);
  const storyTailLeft = step === 'rest'
    ? (frameWidth - chapterPadding * 2) / 2
    : Math.max(28, storyFigureLeft + storySize * 0.84 - chapterPadding);
  const scene: Scene = chapter?.scene ?? (
    step === 'meeting' ? 'greet'
      : step === 'home' ? 'home'
      : isDetailScreen ? 'detail'
      : step === 'morning' ? 'moment'
      : step === 'midday' ? 'middayMoment'
      : step === 'evening' ? 'eveningMoment'
      : 'listen'
  );
  const periodButtonLabel = homePeriod === 'morning'
    ? t.morningBtn
    : homePeriod === 'midday'
      ? t.middayBtn
      : t.eveningBtn;
  function renderHomeIntro(includeMood: boolean) {
    return (
      <View style={[styles.homeIntro, compact && styles.homeIntroCompact, { top: homeIntroTop }]}>
        <Text accessibilityRole="header" style={[styles.homeTitle, compact && styles.homeTitleCompact]}>{greetingText}</Text>
        {includeMood && (
          <Text style={[styles.homeDescription, compact && styles.homeDescriptionCompact]}>
            {todayEntry?.[currentPeriod] ? t.homeDoneSub : t.homeIdleSub}
          </Text>
        )}
        <WeekLights log={dailyLog} lang={lang} today={getTovaDay(clock)} calendarOnly={isFamilyHome} />
        {includeMood && canOpenStep('mood', parentsState, childHasFeed) && <MoodEntry lang={lang} onPress={() => goTo('mood')} />}
      </View>
    );
  }
  const spoken = step === 'meeting' ? t.greetingSpoken : null;

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar style="light" />
      {bibleRequest && !tovaLimited && (
        <BibleReader key={`${lang}-${bibleRequest.editionLang}-${bibleRequest.reference}-${bibleRequest.openInContext}`}
          lang={lang} {...bibleRequest} reduceMotion={reduceMotion} onClose={() => setBibleRequest(null)}
          textSize={preferences.readerTextSize} onTextSizeChange={readerTextSize => updatePreferences({ readerTextSize })}
          onFullChapterRead={bibleRequest.readOnly ? undefined : badges.recordChapter}
          onSave={bibleRequest.readOnly ? undefined : (fragment, note) => addJournalEntry(note, {
            type: 'bible', ...fragment, edition: bibleEditions[bibleRequest.editionLang].name,
          })} />
      )}
      {profileOpen && !showShieldIntro && (
        <ProfileMenu lang={lang} top={headerTop} compact={compactWidth} hasNewBadges={badges.unseen.length > 0}
          onClose={() => setProfileOpen(false)}
          onBadges={childMode || isParentsScreen ? undefined : () => goTo('badges', true)}
          onSettings={childMode || isParentsScreen ? undefined : () => goTo('settings', true)}
          parentsActionLabel={isParentsScreen ? t.parentsCloseSettings : t.parentsLabel}
          onParents={showParents ? () => goTo(isParentsScreen ? 'home' : 'parents', true) : undefined} />
      )}
      {showShieldIntro && (
        <QuietShieldIntro
          lang={lang}
          onClose={() => setShowShieldIntro(false)}
          onContinue={() => {
            setShowShieldIntro(false);
            setSettingsSection('shield');
            goTo('settings', true);
          }}
        />
      )}
      {ready && parents.ready && step === 'scroll' && (
        <Animated.View style={[styles.scrollWrap, { opacity }]}>
          <VerseScroll
            savedIds={savedVerses}
            lang={lang}
            position={readingProgress.discover}
            childItems={childItems}
            childBibleLinkLabel={childCanReadBible ? parentsLabels[lang].readBibleStory : undefined}
            onCategoryChange={selectDiscoverCategory}
            onCardChange={rememberDiscoverCard}
            onViewParable={badges.recordParable}
            onToggleSave={toggleSavedVerse}
            onReadVerse={openBibleReference}
            readerOpen={bibleRequest !== null}
            onClose={() => goTo('home', true)}
          />
        </Animated.View>
      )}
      {ready && parents.ready && step !== 'scroll' && (
        <ScrollView ref={scroll} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Animated.View style={[styles.frame, isDetailScreen && styles.frameTop, { minHeight: artworkHeight, opacity }]}>
            <View style={[styles.sceneBackground, ((isDetailScreen && !isParentsScreen) || isFamilyHome) && { bottom: undefined, height: artworkHeight }]}>
              {isParentsScreen || isFamilyHome ? (
                <ParentsBackdrop period={currentPeriod} winter={preferences.winterDecor} />
              ) : (
                <ShepherdScene scene={scene} period={currentPeriod} winter={preferences.winterDecor}
                  height={artworkHeight} figureBottom={figureBottom} storyFigureBottom={groundedStoryBottom} reduceMotion={reduceMotion} />
              )}
              {showWinterHomeDecor && <WinterHomeDecor width={frameWidth} height={artworkHeight} garlandTop={garlandTop} reduceMotion={reduceMotion} />}
            </View>
            <View style={[styles.header, compactWidth && styles.headerCompact, { top: headerTop }]} pointerEvents="box-none">
              <View style={styles.headerRow} pointerEvents="box-none">
                <TovaBrand compact={compactWidth} subtitle={isParentsScreen || isFamilyHome ? t.parentsWordmark : undefined} />
                {step === 'meeting' && (
                  <LangSwitcher lang={lang} onChange={changeLang} both />
                )}
                {(step === 'home' || isParentsScreen) && (
                  <View style={[styles.headerActions, compactWidth && styles.headerActionsCompact]}>
                    {__DEV__ && isParentsScreen && width >= 380 && (
                      <Pressable onPress={cyclePeriod} accessibilityRole="button" accessibilityLabel={t.changePeriodA11y} hitSlop={8} style={({ pressed }) => [styles.headerBack, styles.parentsPeriodButton, pressed && styles.pressed]}>
                        <Text style={styles.headerBackText}>{periodShortLabel}</Text>
                      </Pressable>
                    )}
                    <Pressable accessibilityRole="switch" accessibilityLabel={t.winterDecor}
                      accessibilityState={{ checked: preferences.winterDecor }}
                      aria-checked={preferences.winterDecor} hitSlop={8}
                      onPress={toggleWinterDecor}
                      style={({ pressed }) => [
                        styles.langSingle, styles.headerToggle, styles.winterButton, preferences.winterDecor && styles.winterButtonActive,
                        pressed && styles.pressed,
                      ]}>
                      <Svg width={12} height={12} viewBox="0 0 24 24" fill="none"
                        stroke={preferences.winterDecor ? '#263b50' : '#f3e5c5'} strokeWidth={1.8} strokeLinecap="round">
                        <Path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 5l3 2 3-2M9 19l3-2 3 2" />
                      </Svg>
                      <Text style={[styles.headerBackText, styles.winterButtonText, preferences.winterDecor && styles.winterButtonTextActive]}>
                        {t.winter}
                      </Text>
                    </Pressable>
                    <LangSwitcher lang={lang} onChange={changeLang} style={styles.headerToggle} />
                    {step === 'home' && !childMode && <Pressable onPress={() => goTo('saved')} accessibilityRole="button" accessibilityLabel={t.favoritesLabel} hitSlop={8} style={({ pressed }) => [styles.headerHeart, pressed && styles.pressed]}>
                      <Svg width={15} height={15} viewBox="0 0 24 24">
                        <Path
                          d="M 12 20.4 C 12 20.4 4 14.9 4 9.2 C 4 6.4 6.2 4.3 8.8 4.3 C 10.4 4.3 11.4 5.1 12 6.2 C 12.6 5.1 13.6 4.3 15.2 4.3 C 17.8 4.3 20 6.4 20 9.2 C 20 14.9 12 20.4 12 20.4 Z"
                          fill={favoritesCount > 0 ? '#ebc278' : 'none'}
                          stroke="#f3e5c5"
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                      </Svg>
                      {favoritesCount > 0 && <Text style={styles.headerBackText}>{favoritesCount}</Text>}
                    </Pressable>}
                    <AvatarButton lang={lang} expanded={profileOpen} hasNew={!childMode && badges.unseen.length > 0} onPress={() => setProfileOpen(true)} />
                  </View>
                )}
                {chapter && (
                  <View style={styles.headerActions}>
                    <LangSwitcher lang={lang} onChange={changeLang} both />
                    <Pressable onPress={() => goTo(previousStep)} accessibilityRole="button" accessibilityLabel={t.previousStep} hitSlop={10} style={({ pressed }) => [styles.headerBack, pressed && styles.pressed]}>
                      <Text style={styles.headerBackText}>{t.back}</Text>
                    </Pressable>
                  </View>
                )}
                {(momentKind || (isDetailScreen && !isParentsScreen)) && (
                  <Pressable onPress={() => goTo('home')} accessibilityRole="button" accessibilityLabel={t.backHome} hitSlop={10} style={({ pressed }) => [styles.headerBack, pressed && styles.pressed]}>
                    <Text style={styles.headerBackText}>{t.close}</Text>
                  </Pressable>
                )}
              </View>
              {storyIndex >= 0 && (
                <View style={styles.storyDots} pointerEvents="none">
                  {storyOrder.map((id, idx) => (
                    <View key={id} style={[styles.storyDot, idx === storyIndex && styles.storyDotActive, idx < storyIndex && styles.storyDotDone]} />
                  ))}
                </View>
              )}
              {momentKind && (
                <MomentTabs stage={momentStage} labels={t.stageTabs} onStageChange={changeMomentStage} />
              )}
            </View>

            {step === 'home' && renderHomeIntro(!childMode)}

            {chapter && step === 'rest' && (
              <View style={[styles.storyCardTop, compactWidth && styles.storyCardTopCompact, { top: Math.max(top + 68, 72) }]}>
                <StoryPanel chapter={chapter} step={step} compact={compact} reduceMotion={reduceMotion} />
              </View>
            )}

            {chapter && step !== 'rest' && (
              <View style={[styles.storyCardSide, { left: Math.round(storySize - 6), right: compactWidth ? 12 : 16, bottom: 86 + bottom }]}>
                <StoryPanel chapter={chapter} step={step} compact side reduceMotion={reduceMotion} />
              </View>
            )}

            {spoken && (
              <View pointerEvents="none" style={[styles.dialogue, { top: dialogueTop }]}>
                <Reveal key={step} reduceMotion={reduceMotion} delay={350}>
                  <FeltCard tail="bottom" tailX={10000} compact>
                    <Text accessibilityRole="header" style={styles.dialogueText}>{spoken}</Text>
                  </FeltCard>
                </Reveal>
              </View>
            )}

            {isParentsScreen ? (
              <ParentsSettings lang={lang} state={parentsState} save={parents.save} setMode={parents.setMode} refresh={parents.refresh}
                updateProgress={parents.updateProgress}
                onDisable={() => goTo('home', true)}
                style={[styles.parentsDock, styles.chapter, compactWidth && styles.chapterCompact, { bottom: dockBottom, maxHeight: '79%' }]}
                renderHome={actions => (
                  <>
                    {renderHomeIntro(false)}
                    <ParentsHomeActions lang={lang} compact={compact} compactWidth={compactWidth} bottom={dockBottom}
                      enabled={childMode} state={parentsState} {...actions} />
                  </>
                )} />
            ) : <View style={[styles.chapter, compactWidth && styles.chapterCompact,
              isDetailScreen && { paddingTop: Math.max(76, top + 70) },
              step === 'home' && hasChildCards && { paddingTop: Math.max(top + (tovaLimited ? 190 : 320), artworkHeight - 360) },
              { paddingBottom: dockBottom },
            ]} onLayout={(event) => setDockHeight(event.nativeEvent.layout.height)}>
              {chapter && (
                <Reveal key="story" reduceMotion={reduceMotion} style={styles.content}>
                  <Action label={chapter.action} onPress={() => nextStep ? goTo(nextStep) : void completeStory().catch(() => undefined)} />
                </Reveal>
              )}

              {step === 'meeting' && (
                <Reveal key="meeting" reduceMotion={reduceMotion} style={styles.meetingActions}>
                  <View style={styles.meetingStoryAction}>
                    <Action label={t.tellMe} onPress={() => goTo('creation')} />
                  </View>
                  <Pressable onPress={() => finishStory(true)} accessibilityRole="button"
                    style={({ pressed }) => [styles.skipStory, pressed && styles.pressed]}>
                    <Text style={[styles.homeLink, styles.skipStoryLabel]}>{t.skipStory}</Text>
                  </Pressable>
                </Reveal>
              )}

              {step === 'home' && (
                <View style={[styles.homeActions, isFamilyHome && styles.familyHomeActions]}>
                  {childMode && lesson && <DailyLessonCard lang={lang} lesson={lesson} onOpen={() => goTo('daily-lesson', true)} />}
                  {hasChildCards && <ParentsChildCards lang={lang} state={parentsState}
                    onTask={openParentsTask} onFamily={() => goTo('family', true)} />}
                  {!childMode && homePeriod && <HomeAction
                    label={resumeCurrent && homePeriod === currentPeriod ? t.resumeMoment : periodButtonLabel}
                    onPress={() => openMoment(homePeriod)}
                    evening={homePeriod === 'evening'}
                    done={!resumeCurrent && Boolean(todayEntry?.[homePeriod])}
                    compact={compact}
                  />}
                  {canOpenStep('scroll', parentsState, childHasFeed) && <HomeTile
                    label={childMode ? t.parentsCatalog : t.discoverTitle}
                    description={childMode ? undefined : t.discoverSub}
                    onPress={() => goTo('scroll')}
                    a11yLabel={childMode ? t.parentsCatalog : t.discoverA11y}
                    compact={compact}
                    icon={childMode ? (
                      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#ebc278" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <Path d="M5 5.5h11.5a2 2 0 0 1 2 2V20H6a2.5 2.5 0 0 1 0-5h12.5M5 5.5a2 2 0 0 0-2 2v10m5-8h6" />
                      </Svg>
                    ) : (
                      <Svg width={18} height={18} viewBox="0 0 24 24">
                        <Circle cx="12" cy="12" r="9" fill="none" stroke="#ebc278" strokeWidth="1.9" />
                        <Path d="M 15.6 8.4 L 13.4 13.4 L 8.4 15.6 L 10.6 10.6 Z" fill="#ebc278" />
                      </Svg>
                    )}
                  />}
                  {(!childMode || __DEV__) && (
                    <View style={styles.homeLinks}>
                      {!childMode && resumeOther && (
                        <Pressable onPress={() => openMoment(resumeOther)} accessibilityRole="button" hitSlop={8}>
                          <Text style={styles.homeLink}>{t.resumeMoment} · {t.periodShort[resumeOther]}</Text>
                        </Pressable>
                      )}
                      {!childMode && <Pressable onPress={() => goTo('meeting')} accessibilityRole="button" hitSlop={8}>
                        <Text style={styles.homeLink}>{t.replayStory}</Text>
                      </Pressable>}
                      {__DEV__ && <Pressable onPress={cyclePeriod} accessibilityRole="button" accessibilityLabel={t.changePeriodA11y} hitSlop={8}>
                        <Text style={styles.homeLink}>Test: {periodShortLabel}</Text>
                      </Pressable>}
                    </View>
                  )}
                </View>
              )}

              {momentKind && activeDevotional && (
                <DailyMomentFlow
                  key={momentDateKey + '-' + momentKind}
                  kind={momentKind}
                  lang={lang}
                  devotional={activeDevotional}
                  stage={momentStage}
                  saved={savedVerses.includes(activeDevotional.id)}
                  prayerSaved={savedPrayers.includes(activeDevotional.id)}
                  reflectionText={reflectionNote?.text}
                  goodThing={activeMomentProgress?.goodThing ?? ''}
                  onGoodThingChange={(goodThing) => updateMomentProgress({ goodThing })}
                  onToggleSave={() => toggleSavedVerse(activeDevotional.id)}
                  onPrayerSavedChange={(saved) => setPrayerSaved(activeDevotional.id, saved)}
                  onSaveReflection={(text) => addJournalEntry(text, { type: 'reflection', devotionalId: activeDevotional.id }, momentDateKey)}
                  onReadVerse={childMode ? undefined : openBibleReference}
                  onStageChange={changeMomentStage}
                  onComplete={(goodThing) => completeMoment(momentKind, goodThing)}
                  bellEnabled={preferences.bell}
                />
              )}

              {step === 'saved' && (
                <SavedVersesView
                  savedIds={savedVerses}
                  savedPrayerIds={savedPrayers}
                  journalEntries={journalEntries}
                  lang={lang}
                  onToggleSave={toggleSavedVerse}
                  onPrayerSavedChange={setPrayerSaved}
                  onReadVerse={openBibleReference}
                  onReadContext={openBibleContext}
                  onAddGoodThing={addJournalEntry}
                  onDeleteEntry={deleteJournalEntry}
                  onBack={() => goTo('home')}
                />
              )}

              {step === 'mood' && (
                <MoodSupport lang={lang} dateKey={todayKey} journalEntries={journalEntries}
                  onReadVerse={openBibleReference}
                  onSaveNote={(text, mood) => addJournalEntry(text, { type: 'mood', mood })} />
              )}

              {step === 'family' && config.family && (
                <ParentsReading lang={lang} storyId={config.family.storyId} question={config.family.question}
                  onReadBible={childCanReadBible ? openBibleReference : undefined} />
              )}
              {step === 'daily-lesson' && lesson && (
                <DailyLessonView key={lesson.day + lesson.storyId} lang={lang} lesson={lesson}
                  onReadBible={childCanReadBible ? openBibleReference : undefined}
                  onAdvance={() => scroll.current?.scrollTo({ y: 0, animated: false })}
                  onSubmit={answer => parents.finishLesson(lesson, answer)} />
              )}
              {step === 'task-reading' && taskFeedId && (
                <ParentsReading lang={lang} storyId={taskFeedId} onReadBible={childCanReadBible ? openBibleReference : undefined} onFinish={async () => {
                  await parents.complete(feedActivity(taskFeedId));
                  goTo('home', true);
                }} />
              )}

              {step === 'badges' && <BadgeCollection lang={lang} ids={visibleBadgeIds} earned={badges.earned} unseen={badges.unseen} onSeen={badges.markSeen} />}

              {step === 'settings' && (
                <SettingsView
                  lang={lang}
                  settings={settings}
                  statusNote={reminderStatus}
                  currentMomentCompleted={currentMomentCompleted}
                  section={settingsSection}
                  onSectionChange={setSettingsSection}
                  onChange={updateSettings}
                  onReplayStory={() => goTo('meeting')}
                  onResetProgress={resetProgress}
                  bellEnabled={preferences.bell}
                  onBellChange={bell => updatePreferences({ bell })}
                  onBack={() => goTo('home')}
                />
              )}
            </View>}
          </Animated.View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function isDetailStep(step: Step) {
  return step === 'saved' || step === 'settings' || step === 'parents' || step === 'mood' || step === 'badges' ||
    step === 'family' || step === 'task-reading' || step === 'daily-lesson';
}

function canOpenStep(step: Step, state: ParentsChildState, hasFeed: boolean) {
  if (!state.protected) return step !== 'family' && step !== 'task-reading' && step !== 'daily-lesson';
  const { config } = state;
  const task = config.external?.task;
  if (step === 'home' || step === 'parents') return true;
  if (step === 'family') return !!config.family && isAllowed(config, feedActivity(config.family.storyId));
  if (step === 'daily-lesson') return !!getLessonToday(config);
  if (step === 'task-reading') return task?.kind === 'activity' && !!task.activityId?.startsWith('feed:') && isAllowed(config, task.activityId);
  const moment = momentKinds.find(kind => step === kind);
  const activity = moment ? momentActivity(moment) : isStoryFlow(step) ? 'creation' : step;
  if (!isAllowed(config, activity) && (moment || activity === 'creation' || step === 'mood')) return false;
  if (step === 'scroll') return hasFeed && state.tovaStatus === 'allowed';
  return !state.externalTaskDone && ((!!moment && task?.kind === 'moment') ||
    (task?.kind === 'activity' && task.activityId === activity));
}

function isStoryFlow(step: Step) {
  return step === 'meeting' || (storyOrder as readonly Step[]).includes(step);
}

function Reveal({ children, reduceMotion, delay = 0, style }: { children: ReactNode; reduceMotion: boolean; delay?: number; style?: StyleProp<ViewStyle> }) {
  const shown = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (reduceMotion) { shown.setValue(1); return; }
    const entrance = Animated.timing(shown, { toValue: 1, duration: 520, delay, easing: Easing.out(Easing.cubic), useNativeDriver });
    entrance.start();
    return () => entrance.stop();
  }, [delay, reduceMotion, shown]);
  return (
    <Animated.View style={[style, { opacity: shown, transform: [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

// Clean, warm ivory mobile card with optional pointer tail.
function FeltCard({ children, tail, tailX = 10000, compact = false }: { children: ReactNode; tail?: 'top' | 'bottom' | 'left'; tailX?: number; compact?: boolean }) {
  return (
    <View style={[styles.felt, compact && styles.feltCompact]}>
      {tail && (
        <View
          pointerEvents="none"
          style={[
            styles.cardTail,
            tail === 'top'
              ? [styles.cardTailTop, { left: Math.min(Math.max(tailX - 7, 28), 260) }]
              : tail === 'left'
                ? styles.cardTailLeft
                : styles.cardTailBottom,
          ]}
        />
      )}
      {children}
    </View>
  );
}

function StoryPanel({ chapter, step, compact = false, side = false, reduceMotion }: { chapter: Chapter; step: Step; compact?: boolean; side?: boolean; reduceMotion: boolean }) {
  return (
    <View style={styles.panel}>
      <FeltCard tail={side ? 'left' : undefined} compact={compact}>
        <Reveal key={step} reduceMotion={reduceMotion} delay={140} style={[styles.panelBody, side && styles.panelBodySide]}>
          <Text style={[styles.panelReference, side && styles.panelSideAlign]}>{chapter.reference}</Text>
          <Text accessibilityRole="header" style={[styles.panelText, compact && styles.panelTextCompact, side && styles.panelTextSide]}>{chapter.text}</Text>
          {chapter.quote && <Text style={[styles.panelQuote, compact && styles.panelQuoteCompact, side && styles.panelSideAlign]}>{chapter.quote}</Text>}
          {chapter.note && <Text style={[styles.panelNote, compact && styles.panelNoteCompact, side && styles.panelSideAlign]}>{chapter.note}</Text>}
        </Reveal>
      </FeltCard>
    </View>
  );
}

function FlagIcon({ lang }: { lang: Lang }) {
  if (lang === 'ro') {
    return (
      <Svg width={18} height={13} viewBox="0 0 18 13">
        <Rect x="0" y="0" width="6" height="13" rx="1.5" fill="#1d4d9f" />
        <Rect x="5.5" y="0" width="7" height="13" fill="#f3c63b" />
        <Rect x="12" y="0" width="6" height="13" rx="1.5" fill="#c93636" />
      </Svg>
    );
  }
  return (
    <Svg width={18} height={13} viewBox="0 0 18 13">
      <Rect x="0" y="0" width="18" height="13" rx="2" fill="#1e3c7a" />
      <Path d="M 0 0 L 18 13 M 18 0 L 0 13" stroke="#ffffff" strokeWidth="2.4" />
      <Path d="M 0 0 L 18 13 M 18 0 L 0 13" stroke="#cf2e39" strokeWidth="1.1" />
      <Path d="M 9 0 V 13 M 0 6.5 H 18" stroke="#ffffff" strokeWidth="3.6" />
      <Path d="M 9 0 V 13 M 0 6.5 H 18" stroke="#cf2e39" strokeWidth="2" />
    </Svg>
  );
}

function LangSwitcher({ lang, onChange, both = false, style }: {
  lang: Lang; onChange: (next: Lang) => void; both?: boolean; style?: StyleProp<ViewStyle>;
}) {
  if (!both) {
    return (
      <Pressable
        onPress={() => onChange(lang === 'en' ? 'ro' : 'en')}
        accessibilityRole="button"
        accessibilityLabel={strings[lang].switchLanguageA11y}
        hitSlop={8}
        style={({ pressed }) => [styles.langSingle, style, pressed && styles.pressed]}
      >
        <FlagIcon lang={lang} />
        <Text style={styles.headerBackText}>{lang.toUpperCase()}</Text>
      </Pressable>
    );
  }
  return (
    <View style={styles.langDual}>
      {(['en', 'ro'] as const).map((code) => {
        const active = lang === code;
        return (
          <Pressable
            key={code}
            onPress={() => onChange(code)}
            accessibilityRole="button"
            accessibilityLabel={code === 'en' ? 'English' : 'Română'}
            style={[styles.langDualItem, active && styles.langDualItemActive]}
          >
            <FlagIcon lang={code} />
            <Text style={[styles.langDualText, active && styles.langDualTextActive]}>{code.toUpperCase()}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function TovaBrand({ compact = false, subtitle }: { compact?: boolean; subtitle?: string }) {
  return (
    <View style={styles.brandRow}>
      <LanternMark size={compact ? 24 : 28} />
      {subtitle ? (
        <View accessible accessibilityLabel={`Tova ${subtitle}`}>
          <Text style={[styles.brand, compact && styles.brandCompact, styles.brandWithSubtitle]}>Tova</Text>
          <Text style={styles.brandSubtitle}>{subtitle}</Text>
        </View>
      ) : <Text style={[styles.brand, compact && styles.brandCompact]}>Tova</Text>}
    </View>
  );
}

function HomeTile({ label, description, a11yLabel, icon, compact, onPress }: {
  label: string;
  description?: string;
  a11yLabel?: string;
  icon: ReactNode;
  compact: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel ?? label}
      style={({ pressed }) => [styles.discoverButton, compact && styles.discoverButtonCompact, pressed && styles.pressed]}
    >
      <View style={styles.discoverLeft}>
        {icon}
        <View>
          <Text style={styles.discoverTitle}>{label}</Text>
          {description && <Text style={styles.discoverSub}>{description}</Text>}
        </View>
      </View>
      <Text style={styles.discoverArrow}>›</Text>
    </Pressable>
  );
}

function ParentsHomeActions({ lang, compact, compactWidth, bottom, enabled, state, openSection, toggleMode, busy, message }: {
  lang: Lang;
  compact: boolean;
  compactWidth: boolean;
  bottom: number;
  enabled: boolean;
  state: ParentsChildState;
  openSection: (section: ParentsSection) => void;
  toggleMode: () => void;
  busy: boolean;
  message: string;
}) {
  const t = parentsLabels[lang];
  const weekPlanned = state.config.lessonPlan?.length === 7;
  return (
    <View style={[styles.parentsDock, styles.chapter, compactWidth && styles.chapterCompact, styles.homeActions, { bottom }]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={strings[lang].parentsMode}
        accessibilityState={{ checked: enabled, disabled: busy }}
        aria-checked={enabled}
        disabled={busy}
        onPress={toggleMode}
        style={({ pressed }) => [styles.discoverButton, compact && styles.discoverButtonCompact, pressed && styles.pressed]}
      >
        <View style={styles.parentsModeCopy}>
          <Text style={styles.discoverTitle}>{strings[lang].parentsMode}</Text>
          <Text style={styles.discoverSub}>{enabled ? t.modeDescriptionOn : t.modeDescriptionOff}</Text>
        </View>
        <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke="#ebc278" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Rect x="3" y="3" width="18" height="18" rx="4" />
          {enabled && <Path d="m7.5 12 3 3 6-6" />}
        </Svg>
      </Pressable>
      {!!message && <Text accessibilityLiveRegion="polite" style={styles.homeDescription}>{message}</Text>}
      <HomeTile label={t.time} description={t.timeHomeDescription} compact={compact} onPress={() => openSection('time')} icon={(
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#ebc278" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Circle cx="12" cy="12" r="9" />
          <Path d="M12 7.5v5H16" />
        </Svg>
      )} />
      <HomeTile label={t.lesson} description={weekPlanned
        ? t.lessonHomeDescription
        : t.lessonAuto} compact={compact} onPress={() => openSection('explore')} icon={(
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#ebc278" strokeWidth="1.8" strokeLinejoin="round">
          <Path d="M3 5.5c4-1 6.5 0 9 2.5 2.5-2.5 5-3.5 9-2.5v13c-4-1-6.5 0-9 2.5-2.5-2.5-5-3.5-9-2.5zm9 2.5v13" />
        </Svg>
      )} />
      <HomeTile label={t.together} description={t.togetherHomeDescription} compact={compact} onPress={() => openSection('together')} icon={(
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#ebc278" strokeWidth="1.8" strokeLinecap="round">
          <Circle cx="8" cy="8" r="3" />
          <Circle cx="17" cy="10" r="2.5" />
          <Path d="M2.5 19v-1a4 4 0 0 1 4-4H10a4 4 0 0 1 4 4v1m2-4h1.5a4 4 0 0 1 4 4" />
        </Svg>
      )} />
      {parentsAndroid && (
        <Pressable accessibilityRole="button" onPress={() => openSection('access')} hitSlop={6}>
          <Text style={styles.homeLink}>{t.access}</Text>
        </Pressable>
      )}
    </View>
  );
}

function LanternMark({ size }: { size: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Defs>
          <RadialGradient id={`${id}glow`} cx="50%" cy="56%" r="48%">
            <Stop offset="0" stopColor="#ffe7a3" stopOpacity="0.85" />
            <Stop offset="0.55" stopColor="#f0ad4e" stopOpacity="0.28" />
            <Stop offset="1" stopColor="#f0ad4e" stopOpacity="0" />
          </RadialGradient>
          <SvgGradient id={`${id}glass`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#fff4cf" />
            <Stop offset="0.55" stopColor="#f5c062" />
            <Stop offset="1" stopColor="#d98b34" />
          </SvgGradient>
        </Defs>
        <Circle cx="16" cy="17.5" r="14" fill={`url(#${id}glow)`} />
        <Path d="M 13.5 7.5 A 2.5 2.5 0 0 1 18.5 7.5" fill="none" stroke="#d8b680" strokeWidth="1.7" strokeLinecap="round" />
        <Path d="M 10.2 10.6 C 11.4 8.6 20.6 8.6 21.8 10.6 Z" fill="#8b6239" stroke="#d8b680" strokeWidth="0.9" />
        <Rect x="11" y="10.8" width="10" height="12.4" rx="3.4" fill={`url(#${id}glass)`} stroke="#a3723d" strokeWidth="1.2" />
        <Path d="M 16 13.2 C 17.6 15.2 18.1 16.9 18.1 18.1 A 2.1 2.1 0 1 1 13.9 18.1 C 13.9 16.9 14.4 15.2 16 13.2 Z" fill="#fffbe8" />
        <Rect x="9.6" y="22.8" width="12.8" height="2.7" rx="1.35" fill="#8b6239" stroke="#d8b680" strokeWidth="0.8" />
      </Svg>
  );
}

function HomeAction({ label, onPress, evening = false, done = false, compact = false }: { label: string; onPress: () => void; evening?: boolean; done?: boolean; compact?: boolean }) {
  const sunRays = [0, 45, 90, 135, 180, 225, 270, 315];
  const badgeSize = compact ? 30 : 36;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[styles.homeButton, compact && styles.homeButtonCompact]}>
      {({ pressed }) => (
        <View style={[
          styles.homeButtonBody,
          compact && styles.homeButtonBodyCompact,
          evening ? styles.homeButtonEvening : styles.homeButtonMorning,
          pressed && styles.homeButtonPressed,
        ]}>
          <View pointerEvents="none" style={styles.homeBadge}>
            <Svg width={badgeSize} height={badgeSize} viewBox="0 0 40 40">
              <Circle cx="20" cy="20" r="17" fill={evening ? '#425640' : '#d6a45c'} />
              {evening ? (
                <Path
                  d="M 22.8 11.8 A 7.6 7.6 0 1 0 26.8 25.1 A 6.2 6.2 0 1 1 22.8 11.8 Z"
                  fill="#fff5dc"
                />
              ) : (
                <>
                  <Circle cx="20" cy="20" r="4.6" fill="#fff8e3" />
                  {sunRays.map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    return (
                      <Line
                        key={deg}
                        x1={20 + Math.cos(rad) * 6.8}
                        y1={20 + Math.sin(rad) * 6.8}
                        x2={20 + Math.cos(rad) * 9.3}
                        y2={20 + Math.sin(rad) * 9.3}
                        stroke="#fff8e3"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    );
                  })}
                </>
              )}
            </Svg>
          </View>
          <Text style={[styles.homeButtonText, compact && styles.homeButtonTextCompact, evening && styles.homeButtonTextEvening]}>{label}</Text>
          {done && (
            <View pointerEvents="none" style={[styles.doneBadge, evening && styles.doneBadgeEvening]}>
              <Svg width={14} height={14} viewBox="0 0 16 16">
                <Path d="M 3.2 8.4 L 6.5 11.6 L 13 4.8" fill="none" stroke={evening ? '#fff8e7' : '#3b2610'} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
          )}
        </View>
      )}
    </Pressable>
  );
}

function Action({ label, onPress, secondary = false }: { label: string; onPress: () => void; secondary?: boolean }) {
  return <PlushButton label={label} onPress={onPress} tone={secondary ? 'moss' : 'honey'} />;
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ Baloo2_400Regular, Baloo2_500Medium, Baloo2_600SemiBold });
  if (!fontsLoaded && !fontError) return <View style={styles.safe} />;
  return <SafeAreaProvider><Opening /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: sceneInk },
  scrollWrap: { flex: 1 },
  scroll: { flexGrow: 1 },
  frame: { flex: 1, width: '100%', maxWidth: 512, alignSelf: 'center', justifyContent: 'flex-end' },
  frameTop: { justifyContent: 'flex-start' },
  sceneBackground: { ...StyleSheet.absoluteFill },
  header: { position: 'absolute', left: 23, right: 23, zIndex: 2, gap: 9 },
  headerCompact: { left: 14, right: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brand: { color: cream, fontFamily: fonts.semibold, fontSize: 25, letterSpacing: 0.3,
    textShadowColor: '#0e1713b8', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 5 },
  brandCompact: { fontSize: 21 },
  brandWithSubtitle: { lineHeight: 25 },
  brandSubtitle: { color: '#fcf2d9', fontFamily: fonts.medium, fontSize: 11, lineHeight: 12 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  headerActionsCompact: { gap: 5 },
  langSingle: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 14, backgroundColor: '#10191466' },
  headerToggle: { minWidth: 58, paddingHorizontal: 4, justifyContent: 'center' },
  winterButton: { minWidth: 0, gap: 3, paddingHorizontal: 7, paddingVertical: 4 },
  langDual: { flexDirection: 'row', alignItems: 'center', gap: 2, padding: 3, borderRadius: 16, backgroundColor: '#10191478' },
  langDualItem: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 13 },
  langDualItemActive: { backgroundColor: '#fcf6ea' },
  langDualText: { color: '#f3e5c5cc', fontFamily: fonts.medium, fontSize: 12 },
  langDualTextActive: { color: '#2b221a', fontFamily: fonts.semibold },
  headerHeart: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, backgroundColor: '#10191466' },
  headerBack: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, backgroundColor: '#10191466' },
  headerBackText: { color: '#f3e5c5', fontFamily: fonts.medium, fontSize: 14 },
  parentsPeriodButton: { paddingHorizontal: 6 },
  winterButtonActive: { backgroundColor: '#e5edf7' },
  winterButtonText: { fontSize: 12 },
  winterButtonTextActive: { color: '#263b50' },
  storyDots: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 4 },
  storyDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fcf2d945' },
  storyDotDone: { backgroundColor: '#e8c994a6' },
  storyDotActive: { width: 16, backgroundColor: '#fcf2d9' },
  link: { color: gold, fontFamily: fonts.medium, fontSize: 15, paddingVertical: 8, textAlign: 'center' },
  dialogue: { position: 'absolute', left: 24, maxWidth: '78%', zIndex: 1 },
  dialogueText: { color: '#2b221a', fontFamily: fonts.medium, fontSize: 18, lineHeight: 24 },
  felt: {
    backgroundColor: '#fcf6ea',
    borderRadius: 24,
    paddingTop: 18,
    paddingBottom: 20,
    paddingHorizontal: 22,
    borderWidth: 1,
    borderColor: '#ffffffc4',
    boxShadow: '0px 12px 28px #0a141052',
  },
  feltCompact: {
    borderRadius: 20,
    paddingTop: 13,
    paddingBottom: 14,
    paddingHorizontal: 18,
  },
  cardTail: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 3,
    backgroundColor: '#fcf6ea',
    transform: [{ rotate: '45deg' }],
  },
  cardTailTop: { top: -6 },
  cardTailLeft: { left: -6, bottom: 26 },
  cardTailBottom: { bottom: -6, right: 26 },
  storyCardTop: { position: 'absolute', left: 22, right: 22, zIndex: 2 },
  storyCardTopCompact: { left: 16, right: 16 },
  storyCardSide: { position: 'absolute', zIndex: 2 },
  panel: { width: '100%' },
  homeButton: { width: '100%', marginBottom: 8 },
  homeButtonCompact: { marginBottom: 6 },
  homeButtonBody: {
    minHeight: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 4,
    boxShadow: '0px 8px 20px #0a120e45',
  },
  homeButtonBodyCompact: { minHeight: 48, borderRadius: 24, borderBottomWidth: 3 },
  homeButtonMorning: { backgroundColor: '#ebc278', borderBottomColor: '#be8e47' },
  homeButtonEvening: { backgroundColor: '#566b51', borderBottomColor: '#364633' },
  homeButtonPressed: { transform: [{ translateY: 2 }], borderBottomWidth: 2 },
  homeBadge: { position: 'absolute', left: 12, top: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  doneBadge: {
    position: 'absolute',
    right: 14,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#d6a45c66',
    justifyContent: 'center',
    alignItems: 'center',
  },
  doneBadgeEvening: { backgroundColor: '#ffffff24' },
  panelBody: { alignItems: 'center', gap: 6 },
  panelBodySide: { alignItems: 'flex-start', gap: 4 },
  panelSideAlign: { textAlign: 'left' },
  panelReference: {
    color: '#80602f',
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
  },
  panelText: { color: '#2b221a', fontFamily: fonts.medium, fontSize: 18, lineHeight: 24, textAlign: 'center' },
  panelTextCompact: { fontSize: 16, lineHeight: 22 },
  panelTextSide: { fontSize: 14.5, lineHeight: 20, textAlign: 'left' },
  panelQuote: { color: '#a8621c', fontFamily: fonts.semibold, fontSize: 22, lineHeight: 28, textAlign: 'center' },
  panelQuoteCompact: { fontSize: 19, lineHeight: 25 },
  panelNote: { color: '#6b5e50', fontFamily: fonts.regular, fontSize: 15, lineHeight: 21, textAlign: 'center', marginTop: 2 },
  panelNoteCompact: { fontSize: 13.5, lineHeight: 19 },
  homeIntro: { position: 'absolute', top: 82, left: 28, right: 28, alignItems: 'center', gap: 12, zIndex: 2 },
  homeIntroCompact: { left: 18, right: 18, gap: 6 },
  homeTitle: { color: '#fff8e6', fontFamily: fonts.semibold, fontSize: 38, lineHeight: 44, textAlign: 'center',
    textShadowColor: '#18231fb0', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 },
  homeTitleCompact: { fontSize: 28, lineHeight: 33 },
  homeDescription: { color: '#fff9e9', fontFamily: fonts.regular, fontSize: 17, lineHeight: 24, textAlign: 'center', maxWidth: 330,
    textShadowColor: '#1b2926ed', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 7 },
  homeDescriptionCompact: { fontSize: 14.5, lineHeight: 20 },
  homeActions: { alignItems: 'center', gap: 3, paddingVertical: 5 },
  familyHomeActions: { gap: 9 },
  parentsDock: { position: 'absolute', left: 0, right: 0 },
  homeLinks: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 16 },
  homeButtonText: { color: '#4b3215', fontFamily: fonts.semibold, fontSize: 17, textAlign: 'center',
    paddingLeft: 56, paddingRight: 20, paddingVertical: 17 },
  homeButtonTextCompact: { fontSize: 15.5, paddingLeft: 46, paddingRight: 16, paddingVertical: 12 },
  homeButtonTextEvening: { color: '#fff8e7' },
  discoverButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#101914a6',
    borderWidth: 1,
    borderColor: '#fcf2d930',
    marginBottom: 2,
  },
  discoverButtonCompact: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 17, marginBottom: 1 },
  discoverLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  parentsModeCopy: { flex: 1, gap: 0 },
  discoverTitle: { color: '#fff8e7', fontFamily: fonts.semibold, fontSize: 15, lineHeight: 18 },
  discoverSub: { color: '#e8d7b7c8', fontFamily: fonts.regular, fontSize: 11, lineHeight: 14 },
  discoverArrow: { color: '#ebc278', fontFamily: fonts.semibold, fontSize: 22, lineHeight: 24 },
  homeLink: { color: '#fff0d2', fontFamily: fonts.medium, fontSize: 14.5, paddingVertical: 6, textAlign: 'center',
    textShadowColor: '#17221dd9', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 5 },
  chapter: { paddingHorizontal: 25 },
  chapterCompact: { paddingHorizontal: 16 },
  content: { alignItems: 'center', gap: 12, paddingVertical: 10 },
  meetingActions: { alignItems: 'center', gap: 2, paddingTop: 6 },
  meetingStoryAction: { width: '100%', maxWidth: 252 },
  skipStory: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14 },
  skipStoryLabel: { textDecorationLine: 'underline', textDecorationColor: '#fff0d280' },
  eyebrow: { color: gold, fontFamily: fonts.medium, fontSize: 12.5, letterSpacing: 1.6, textTransform: 'uppercase', textAlign: 'center',
    textShadowColor: '#0c1410d9', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  verseTitle: { color: cream, fontFamily: fonts.semibold, fontSize: 31, lineHeight: 38, textAlign: 'center',
    textShadowColor: '#0c1410c8', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 6 },
  quote: { color: cream, fontFamily: fonts.medium, fontSize: 21, lineHeight: 30, textAlign: 'center',
    textShadowColor: '#0c1410c8', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 5 },
  description: { color: '#e3e4d8', fontFamily: fonts.regular, fontSize: 16.5, lineHeight: 24, textAlign: 'center', maxWidth: 345,
    textShadowColor: '#0c1410bf', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  pressed: { opacity: 0.76 },
});

