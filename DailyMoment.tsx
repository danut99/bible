import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { BibleFragment } from './bible';
import { BibleReaderLink } from './BibleReader';
import { getDevotionalById, getWeekDays, type DailyDevotional, type DailyLog, type MomentKind } from './daily';
import { detailStyles } from './detailStyles';
import { strings, type Lang } from './i18n';
import type { Mood } from './moodMoments';
import { fonts, PlushButton } from './Plush';
import { formatShareMessage, shareText } from './share';
import { useVerseImageShare } from './ShareCard';

const bellSound = require('./assets/sounds/bell.wav');
import { getFeedItemById } from './verses';

export type JournalEntry = {
  id: string;
  dateKey: string;
  text: string;
  source?: { type: 'mood'; mood: Mood }
    | { type: 'reflection'; devotionalId: string }
    | (BibleFragment & { type: 'bible'; edition: string });
};

function formatShortDate(dateKey: string, lang: Lang) {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const date = new Date(y, m - 1, d);
  try {
    return date.toLocaleDateString(lang === 'ro' ? 'ro-RO' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateKey;
  }
}

const durations = [60, 120, 180] as const;
const speechStartTimeoutMs = 12_000;

function displayVerse(text: string, reference: string, lang: Lang) {
  if (/ · (parafrazare|paraphrase)$/.test(reference)) return text;
  return lang === 'ro' ? `„${text}”` : `“${text}”`;
}

export function MomentTabs({ stage, labels, onStageChange }: {
  stage: 0 | 1 | 2;
  labels: readonly [string, string, string];
  onStageChange: (next: 0 | 1 | 2) => void;
}) {
  return (
    <View style={styles.tabBar} accessibilityRole="tablist">
      {labels.map((label, idx) => {
        const active = stage === idx;
        const done = idx < stage;
        return (
          <Pressable
            key={label}
            accessibilityRole="tab"
            aria-selected={active}
            onPress={() => onStageChange(idx as 0 | 1 | 2)}
            style={[styles.tabPill, active && styles.tabPillActive]}
          >
            <Text style={[styles.tabText, active && styles.tabTextActive, done && styles.tabTextDone]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function WeekLights({ log, lang, today, calendarOnly = false }: { log: DailyLog; lang: Lang; today: Date; calendarOnly?: boolean }) {
  const t = strings[lang];
  const days = getWeekDays(lang, today);
  return (
    <View style={[styles.weekBar, calendarOnly && styles.calendarBar]} accessibilityRole="summary">
      {days.map(({ key, label, date, isToday }) => {
        const entry = calendarOnly ? undefined : log[key];
        const count = [entry?.morning, entry?.midday, entry?.evening].filter(Boolean).length;
        const lit = count > 0;
        const multi = count >= 2;
        const dayName = date.toLocaleDateString(lang === 'ro' ? 'ro-RO' : 'en-US', { weekday: 'long' });
        const dayLabel = isToday ? `${dayName}, ${t.todayA11y}` : dayName;
        const a11yLabel = calendarOnly ? dayLabel : t.weekLightA11y
          .replace('{day}', dayLabel).replace('{count}', String(count));
        return (
          <View key={key} style={styles.weekDay} accessible accessibilityLabel={a11yLabel}>
            <View style={[styles.weekDot, lit && styles.weekDotLit, isToday && styles.weekDotToday, calendarOnly && styles.calendarDot,
              calendarOnly && isToday && styles.calendarDotToday]}>
              {multi && <View style={styles.weekDotCore} />}
            </View>
            <Text style={[styles.weekLabel, isToday && styles.weekLabelToday]}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

function FavoritePill({ saved, label, accessibilityLabel, disabled, onPress }: {
  saved: boolean;
  label: string;
  accessibilityLabel?: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.savePill, saved && styles.savePillActive, pressed && styles.timerButtonPressed]}
    >
      <Svg width={15} height={15} viewBox="0 0 24 24">
        <Path
          d="M 12 20.4 C 12 20.4 4 14.9 4 9.2 C 4 6.2 6.4 4.3 8.8 4.3 C 10.4 4.3 11.4 5.1 12 6.2 C 12.6 5.1 13.6 4.3 15.2 4.3 C 17.8 4.3 20 6.4 20 9.2 C 20 14.9 12 20.4 12 20.4 Z"
          fill={saved ? '#b86820' : 'none'}
          stroke={saved ? '#b86820' : '#8d6c3e'}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </Svg>
      <Text style={[styles.savePillText, saved && styles.savePillTextActive]}>{label}</Text>
    </Pressable>
  );
}

function ListenPill({ lang, speaking, onPress }: { lang: Lang; speaking: boolean; onPress: () => void }) {
  const t = strings[lang];
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: speaking }} onPress={onPress}
      style={({ pressed }) => [styles.savePill, speaking && styles.savePillActive, pressed && styles.timerButtonPressed]}>
      <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={speaking ? '#8f4f15' : '#8d6c3e'}
        strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round">
        {speaking
          ? <Path d="M 7 6 H 17 V 18 H 7 Z" />
          : <Path d="M 4 9 V 15 H 8 L 13 19 V 5 L 8 9 Z M 16.5 8.5 A 5 5 0 0 1 16.5 15.5 M 19 6 A 8.5 8.5 0 0 1 19 18" />}
      </Svg>
      <Text style={[styles.savePillText, speaking && styles.savePillTextActive]}>{speaking ? t.stopListeningBtn : t.listenBtn}</Text>
    </Pressable>
  );
}

function PrayerFavorite({ lang, saved, showRemoveLabel, onChange }: {
  lang: Lang;
  saved: boolean;
  showRemoveLabel?: boolean;
  onChange: (saved: boolean) => Promise<void>;
}) {
  const t = strings[lang];
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle');
  const pending = useRef(false);
  const action = saved ? t.removeSavedPrayer : t.savePrayer;
  const label = saved && !showRemoveLabel ? t.savedPrayer : action;

  async function changeFavorite() {
    if (pending.current) return;
    pending.current = true;
    setStatus('saving');
    try {
      await onChange(!saved);
      setStatus('idle');
    } catch {
      setStatus('error');
    } finally {
      pending.current = false;
    }
  }

  return (
    <View style={styles.prayerFavorite}>
      <FavoritePill saved={saved} label={status === 'saving' ? t.journalSaving : label} accessibilityLabel={action}
        disabled={status === 'saving'} onPress={changeFavorite} />
      {status === 'error' && (
        <Text accessibilityLiveRegion="polite" style={styles.journalSaveError}>{t.prayerFavoriteError}</Text>
      )}
    </View>
  );
}

function ReflectionNote({ lang, savedText, onSave }: {
  lang: Lang;
  savedText?: string;
  onSave: (text: string) => Promise<void>;
}) {
  const t = strings[lang];
  const [draft, setDraft] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle');
  const savePending = useRef(false);
  const expanded = draft !== null;
  const saving = status === 'saving';
  const trimmed = draft?.trim();
  const disabled = saving || !trimmed;
  const replyLabel = savedText ? t.reflectionEdit : t.reflectionReply;

  function closeForm() {
    setDraft(null);
    setStatus('idle');
    Keyboard.dismiss();
  }

  async function saveNote() {
    if (!trimmed || savePending.current) return;
    savePending.current = true;
    setStatus('saving');
    try {
      await onSave(trimmed);
      closeForm();
    } catch {
      setStatus('error');
    } finally {
      savePending.current = false;
    }
  }

  return (
    <View style={styles.reflectionNote}>
      {savedText && !expanded && (
        <Text accessibilityLiveRegion="polite" style={styles.journalSaved}>{t.journalSaved}</Text>
      )}
      <Pressable accessibilityRole="button" aria-expanded={expanded} disabled={saving}
        onPress={() => expanded ? closeForm() : setDraft(savedText ?? '')}
        style={({ pressed }) => [styles.reflectionToggle, pressed && styles.timerButtonPressed]}>
        <Text style={styles.savePillText}>{expanded ? t.settingsCancel : replyLabel}</Text>
        <Svg width={12} height={12} viewBox="0 0 12 12" fill="none" stroke="#7b5f38" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <Path d={expanded ? 'M 2 8 L 6 4 L 10 8' : 'M 2 4 L 6 8 L 10 4'} />
        </Svg>
      </Pressable>
      {expanded && (
        <>
          <TextInput autoFocus multiline accessibilityLabel={replyLabel} value={draft} editable={!saving}
            onChangeText={(text) => {
              if (savePending.current) return;
              setDraft(text);
              setStatus('idle');
            }}
            placeholder={t.moodNotePlaceholder} placeholderTextColor="#73614d"
            style={[styles.goodInput, styles.reflectionInput]} />
          <Pressable accessibilityRole="button" aria-busy={saving} disabled={disabled}
            onPress={saveNote} style={({ pressed }) => [styles.quickAddBtn, styles.reflectionSave,
              disabled && styles.quickAddBtnDisabled, pressed && styles.timerButtonPressed]}>
            <Text style={styles.quickAddBtnText}>{saving ? t.journalSaving : t.moodNoteSave}</Text>
          </Pressable>
          {status === 'error' && (
            <Text accessibilityLiveRegion="polite" style={styles.journalSaveError}>{t.journalSaveError}</Text>
          )}
        </>
      )}
    </View>
  );
}

export function DailyMomentFlow({
  kind,
  lang,
  devotional,
  stage,
  saved,
  prayerSaved,
  reflectionText,
  childFocused = false,
  goodThing,
  onGoodThingChange,
  onToggleSave,
  onPrayerSavedChange,
  onSaveReflection,
  onReadVerse,
  onStageChange,
  onComplete,
  bellEnabled,
}: {
  kind: MomentKind;
  lang: Lang;
  devotional: DailyDevotional;
  stage: 0 | 1 | 2;
  saved: boolean;
  prayerSaved: boolean;
  reflectionText?: string;
  childFocused?: boolean;
  goodThing: string;
  onGoodThingChange: (text: string) => void;
  onToggleSave: () => void;
  onPrayerSavedChange: (saved: boolean) => Promise<void>;
  onSaveReflection: (text: string) => Promise<void>;
  onReadVerse?: (reference: string) => void;
  onStageChange: (next: 0 | 1 | 2) => void;
  onComplete: (goodThing?: string) => Promise<void>;
  bellEnabled: boolean;
}) {
  const t = strings[lang];
  const bell = useAudioPlayer(bellSound);
  const bellArmed = useRef(false);
  const [listening, setListening] = useState<'idle' | 'active' | 'error'>('idle');
  const speechRequest = useRef<{ queued: boolean; startupTimer: ReturnType<typeof setTimeout> } | null>(null);
  const pendingSpeechStop = useRef<Promise<void> | null>(null);
  const verseImage = useVerseImageShare();
  const verse = displayVerse(devotional.verse, devotional.reference, lang);
  const [selectedSeconds, setSelectedSeconds] = useState<number>(60);
  const [remaining, setRemaining] = useState<number>(60);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [finishStatus, setFinishStatus] = useState<'idle' | 'saving' | 'error'>('idle');
  const finishPending = useRef(false);
  const finishing = finishStatus === 'saving';

  async function finishMoment() {
    if (finishPending.current) return;
    finishPending.current = true;
    const note = kind === 'evening' ? goodThing.trim() : undefined;
    if (note) setFinishStatus('saving');
    try {
      await onComplete(note);
      setFinishStatus('idle');
    } catch {
      setFinishStatus('error');
    } finally {
      finishPending.current = false;
    }
  }

  function stageText() {
    if (stage === 0) return `${devotional.title}. ${devotional.verse}`;
    if (stage === 1) return `${devotional.takeaway} ${devotional.question}`;
    return devotional.prayer;
  }

  const cancelSpeech = useCallback(() => {
    const request = speechRequest.current;
    if (!request) return;
    speechRequest.current = null;
    clearTimeout(request.startupTimer);
    if (request.queued) {
      pendingSpeechStop.current = Speech.stop().catch(() => {});
    }
  }, []);

  async function toggleListening() {
    if (speechRequest.current) {
      cancelSpeech();
      setListening('idle');
      return;
    }

    const request = {
      queued: false,
      startupTimer: setTimeout(() => {
        if (speechRequest.current !== request) return;
        cancelSpeech();
        setListening('error');
      }, speechStartTimeoutMs),
    };
    speechRequest.current = request;
    setListening('active');

    function finish(status: 'idle' | 'error') {
      if (speechRequest.current !== request) return;
      clearTimeout(request.startupTimer);
      speechRequest.current = null;
      setListening(status);
    }

    const locale = lang === 'ro' ? 'ro-RO' : 'en-US';
    try {
      if (Platform.OS === 'web') {
        if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') {
          finish('error');
          return;
        }
      } else if (pendingSpeechStop.current) {
        await pendingSpeechStop.current;
      }

      if (Platform.OS === 'android') {
        // Wait for the engine before queuing speech so a canceled request cannot start after initialization.
        const voices = await Speech.getAvailableVoicesAsync();
        if (!voices.some(voice => voice.language.toLowerCase().split('-')[0] === lang)) {
          finish('error');
          return;
        }
      } else if (Platform.OS === 'ios') {
        await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' });
      }

      if (speechRequest.current !== request) return;
      request.queued = true;
      Speech.speak(stageText(), {
        // Expo's Android implementation accepts the language subtag here.
        language: Platform.OS === 'android' ? lang : locale,
        rate: 0.92,
        useApplicationAudioSession: true,
        onStart: () => clearTimeout(request.startupTimer),
        onDone: () => finish('idle'),
        onStopped: () => finish('idle'),
        onError: () => finish('error'),
      });
    } catch {
      finish('error');
    }
  }

  useEffect(() => {
    setListening('idle');
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        cancelSpeech();
        setListening('idle');
      }
    });
    return () => {
      subscription.remove();
      cancelSpeech();
    };
  }, [cancelSpeech, devotional.id, lang, stage]);

  useEffect(() => {
    if (remaining !== 0 || !bellArmed.current) return;
    bellArmed.current = false;
    if (!bellEnabled) return;
    try {
      void bell.seekTo(0);
      bell.play();
    } catch (error) {
      console.error('Could not play the prayer bell', error);
    }
  }, [remaining, bellEnabled, bell]);

  async function handleShare() {
    const result = await shareText(formatShareMessage({ text: verse, reference: devotional.reference }));
    if (result === 'copied') {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  useEffect(() => {
    if (stage !== 2) {
      setRunning(false);
    }
  }, [stage]);

  // Pause automatically when the user leaves the app or locks the screen.
  useEffect(() => {
    if (!running) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') setRunning(false);
    });
    const onVisibility = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        setRunning(false);
      }
    };
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibility);
    }
    return () => {
      sub.remove();
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibility);
      }
    };
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  function pickDuration(sec: number) {
    bellArmed.current = false;
    setSelectedSeconds(sec);
    setRemaining(sec);
    setRunning(false);
  }

  function toggleTimer() {
    bellArmed.current = true;
    if (remaining === 0) {
      setRemaining(selectedSeconds);
      setRunning(true);
      return;
    }
    setRunning((prev) => !prev);
  }

  const periodLabel = t.periodEyebrow[kind];
  const takeawayTitle = t.takeawayTitle[kind];

  return (
    <View style={styles.wrap}>
      {verseImage.element}
      <View style={[styles.card, childFocused && styles.cardChild]}>
        <View pointerEvents="none" style={styles.cardTail} />
        {stage === 0 && (
          <View style={styles.cardBody}>
            <Text style={styles.eyebrow}>{periodLabel} · {devotional.reference}</Text>
            <Text accessibilityRole="header" style={styles.title}>{devotional.title}</Text>
            <Text style={styles.verse}>{verse}</Text>
            {onReadVerse && <BibleReaderLink reference={devotional.reference} lang={lang} onRead={onReadVerse} />}
            <View style={styles.pillRow}>
              <FavoritePill saved={saved} label={saved ? t.savedVerse : t.saveVerse} onPress={onToggleSave} />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.shareImageA11y}
                accessibilityState={{ busy: verseImage.busy }}
                disabled={verseImage.busy}
                onPress={() => void verseImage.share({ title: devotional.title, text: verse,
                  reference: devotional.reference, period: kind })}
                style={({ pressed }) => [styles.savePill, styles.savePillActive,
                  (pressed || verseImage.busy) && styles.timerButtonPressed]}
              >
                <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#8f4f15" strokeWidth={2}
                  strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M 4 5 H 20 V 19 H 4 Z M 4 16 L 9 11 L 13 15 L 16 12 L 20 16 M 15.5 8.5 H 15.6" />
                </Svg>
                <Text style={[styles.savePillText, styles.savePillTextActive]}>{t.shareImageBtn}</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.shareA11y}
                onPress={handleShare}
                style={({ pressed }) => [styles.savePill, copied && styles.savePillActive, pressed && styles.timerButtonPressed]}
              >
                <Svg width={14} height={14} viewBox="0 0 24 24">
                  <Path
                    d="M 12 3 V 15 M 7 8 L 12 3 L 17 8 M 5 14 V 19 A 2 2 0 0 0 7 21 H 17 A 2 2 0 0 0 19 19 V 14"
                    fill="none"
                    stroke={copied ? '#8f4f15' : '#8d6c3e'}
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
                <Text style={[styles.savePillText, copied && styles.savePillTextActive]}>
                  {copied ? t.copiedBtn : t.shareTextBtn}
                </Text>
              </Pressable>

              <ListenPill lang={lang} speaking={listening === 'active'} onPress={toggleListening} />
            </View>
            {verseImage.failed && (
              <Text accessibilityLiveRegion="polite" style={styles.shareImageError}>{t.shareImageError}</Text>
            )}
          </View>
        )}

        {stage === 1 && (
          <View style={styles.cardBody}>
            <Text style={styles.eyebrow}>{t.reflectionEyebrow}</Text>
            <Text accessibilityRole="header" style={styles.title}>
              {takeawayTitle}
            </Text>
            <Text style={styles.bodyText}>{devotional.takeaway}</Text>
            <View style={styles.questionBox}>
              <Text style={styles.questionLabel}>{t.questionLabel}</Text>
              <Text style={styles.questionText}>{devotional.question}</Text>
              {!childFocused && <ReflectionNote key={devotional.id} lang={lang} savedText={reflectionText} onSave={onSaveReflection} />}
            </View>
            <ListenPill lang={lang} speaking={listening === 'active'} onPress={toggleListening} />
          </View>
        )}

        {stage === 2 && (
          <View style={styles.cardBody}>
            <Text style={styles.eyebrow}>{t.prayerEyebrow}</Text>
            <Text accessibilityRole="header" style={styles.prayerText}>{devotional.prayer}</Text>
            <View style={styles.pillRow}>
              <ListenPill lang={lang} speaking={listening === 'active'} onPress={toggleListening} />
            </View>
            <PrayerFavorite lang={lang} saved={prayerSaved} onChange={onPrayerSavedChange} />

            {kind === 'evening' && (
              <View style={styles.goodInputBox}>
                <Text style={styles.goodInputLabel}>{t.goodThingLabel}</Text>
                <TextInput
                  value={goodThing}
                  onChangeText={(text) => {
                    if (finishPending.current) return;
                    onGoodThingChange(text);
                    setFinishStatus('idle');
                  }}
                  editable={!finishing}
                  placeholder={t.goodThingPlaceholder}
                  placeholderTextColor="#9c8d7a"
                  maxLength={140}
                  returnKeyType="done"
                  style={styles.goodInput}
                />
                {finishStatus === 'error' && (
                  <Text accessibilityLiveRegion="polite" style={styles.journalSaveError}>{t.journalSaveError}</Text>
                )}
              </View>
            )}

            <View style={styles.timerBox}>
              <View style={styles.durationRow}>
                {durations.map((sec) => {
                  const active = selectedSeconds === sec;
                  return (
                    <Pressable
                      key={sec}
                      accessibilityRole="button"
                      onPress={() => pickDuration(sec)}
                      style={[styles.durationChip, active && styles.durationChipActive]}
                    >
                      <Text style={[styles.durationChipText, active && styles.durationChipTextActive]}>
                        {sec / 60} min
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={toggleTimer}
                style={({ pressed }) => [styles.timerButton, pressed && styles.timerButtonPressed]}
              >
                <Text style={styles.timerClock}>
                  {remaining === 0 ? t.timerDone : `${running ? t.timerPause : t.timerStillness} · ${formatClock(remaining)}`}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
        {listening === 'error' && (
          <Text accessibilityLiveRegion="polite" style={styles.listeningError}>{t.listeningError}</Text>
        )}
      </View>

      {stage === 0 && <PlushButton label={t.continueBtn} onPress={() => onStageChange(1)} tone={kind === 'evening' ? 'moss' : 'honey'} />}
      {stage === 1 && <PlushButton label={t.nextBtn} onPress={() => onStageChange(2)} tone={kind === 'evening' ? 'moss' : 'honey'} />}
      {stage === 2 && (
        <PlushButton label={finishing ? t.journalSaving : t.finishMomentBtn} onPress={finishMoment}
          disabled={finishing} tone={kind === 'evening' ? 'moss' : 'honey'} />
      )}

      {stage > 0 && (
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => onStageChange((stage - 1) as 0 | 1)}>
          <Text style={styles.backLink}>{t.previousStep}</Text>
        </Pressable>
      )}
    </View>
  );
}

type SavedEntry = { id: string; reference: string; title?: string; verse: string };

// Ignores case and diacritics, so "sanatate" finds "sănătate".
function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function matchesSearch(query: string, ...fields: (string | undefined)[]) {
  return !query || fields.some(field => field && normalizeSearch(field).includes(query));
}

export function SavedVersesView({
  savedIds,
  savedPrayerIds,
  journalEntries,
  lang,
  onToggleSave,
  onPrayerSavedChange,
  onReadVerse,
  onReadContext,
  onAddGoodThing,
  onDeleteEntry,
  onBack,
}: {
  savedIds: string[];
  savedPrayerIds: string[];
  journalEntries: JournalEntry[];
  lang: Lang;
  onToggleSave: (id: string) => void;
  onPrayerSavedChange: (id: string, saved: boolean) => Promise<void>;
  onReadVerse: (reference: string) => void;
  onReadContext: (reference: string, edition: string) => void;
  onAddGoodThing: (text: string) => Promise<void>;
  onDeleteEntry: (id: string) => void;
  onBack: () => void;
}) {
  const t = strings[lang];
  const [tab, setTab] = useState<'verses' | 'prayers' | 'good'>(() =>
    savedIds.length === 0 && savedPrayerIds.length > 0 ? 'prayers' : 'verses'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const query = normalizeSearch(search.trim());
  const verseImage = useVerseImageShare();
  const [newGood, setNewGood] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const savePending = useRef(false);
  const saving = saveStatus === 'saving';
  const saveDisabled = saving || !newGood.trim();
  const items = savedIds
    .slice()
    .reverse()
    .map((id): SavedEntry | null => {
      const dev = getDevotionalById(id, lang);
      if (dev) return { id: dev.id, reference: dev.reference, title: dev.title, verse: dev.verse };
      const sv = getFeedItemById(id, lang);
      if (sv) return { id: sv.id, reference: sv.reference, title: sv.title, verse: sv.body };
      return null;
    })
    .filter((item): item is SavedEntry => Boolean(item));
  const prayers = savedPrayerIds.slice().reverse()
    .map(id => getDevotionalById(id, lang))
    .filter((item): item is DailyDevotional => Boolean(item));
  const visibleItems = items.filter(item => matchesSearch(query, item.title, item.verse, item.reference));
  const visiblePrayers = prayers.filter(item => matchesSearch(query, item.title, item.prayer));
  const visibleEntries = journalEntries.map(({ source, ...entry }) => ({
    ...entry,
    source,
    question: source?.type === 'reflection' ? getDevotionalById(source.devotionalId, lang)?.question : undefined,
  })).filter(({ dateKey, text, source, question }) => matchesSearch(query,
    text, formatShortDate(dateKey, lang), question,
    source?.type === 'bible' ? source.reference : undefined,
    source?.type === 'bible' ? source.text : undefined,
    source?.type === 'mood' ? t.moods[source.mood] : undefined,
    source?.type === 'reflection' ? t.stageTabs[1] : undefined,
  ));
  const tabs = {
    verses: { label: t.savedTabVerses, heading: t.savedLabel, count: items.length },
    prayers: { label: t.savedTabPrayers, heading: t.savedPrayersLabel, count: prayers.length },
    good: { label: t.savedTabGood, heading: t.savedTabGood, count: journalEntries.length },
  };

  async function submitGood() {
    const trimmed = newGood.trim();
    if (!trimmed || savePending.current) return;
    savePending.current = true;
    setSaveStatus('saving');
    try {
      await onAddGoodThing(trimmed);
      setNewGood('');
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
    } finally {
      savePending.current = false;
    }
  }

  return (
    <View style={[detailStyles.wrap, styles.savedWrap]}>
      <Text accessibilityRole="header" style={detailStyles.heading}>{tabs[tab].heading}</Text>

      <View style={styles.savedTabs} accessibilityRole="tablist">
        {(['verses', 'prayers', 'good'] as const).map(key => {
          const { label, count } = tabs[key];
          const active = tab === key;
          return (
            <Pressable key={key} accessibilityRole="tab" aria-selected={active} onPress={() => { setTab(key); setSearch(''); }}
              style={[styles.savedTabPill, active && styles.savedTabPillActive]}>
              <Text style={[styles.savedTabText, active && styles.savedTabTextActive]}>
                {label}{count > 0 ? ` (${count})` : ''}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {verseImage.element}
      {tab === 'verses' && verseImage.failed && (
        <Text accessibilityLiveRegion="polite" style={styles.listeningError}>{t.shareImageError}</Text>
      )}

      {tabs[tab].count > 1 && (
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t.searchPlaceholder}
          placeholderTextColor="#9c8d7a"
          accessibilityLabel={t.searchPlaceholder}
          returnKeyType="search"
          style={styles.searchInput}
        />
      )}

      {query.length > 0 && (tab === 'verses' ? visibleItems : tab === 'prayers' ? visiblePrayers : visibleEntries).length === 0 && (
        <Text accessibilityLiveRegion="polite" style={styles.searchEmpty}>{t.searchNoResults}</Text>
      )}

      {tab === 'verses' && (
        items.length === 0 ? (
          <View style={styles.card}>
            <View style={styles.cardBody}>
              <Text style={styles.eyebrow}>{t.savedEmptyEyebrow}</Text>
              <Text style={styles.title}>{t.savedEmptyTitle}</Text>
              <Text style={styles.bodyText}>{t.savedEmptyBody}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.savedList}>
            {visibleItems.map((item) => (
              <View key={item.id} style={styles.savedCard}>
                <View style={styles.savedCardTop}>
                  <Text style={styles.eyebrow}>{item.reference}</Text>
                  <View style={styles.savedCardActions}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t.shareA11y}
                      hitSlop={10}
                      onPress={async () => {
                        const res = await shareText(formatShareMessage({ title: item.title, text: item.verse, reference: item.reference }));
                        if (res === 'copied') {
                          setCopiedId(item.id);
                          setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1800);
                        }
                      }}
                      style={({ pressed }) => [styles.unsaveBtn, pressed && styles.timerButtonPressed]}
                    >
                      {copiedId === item.id ? (
                        <Text style={styles.copiedTiny}>{t.copiedBtn}</Text>
                      ) : (
                        <Svg width={15} height={15} viewBox="0 0 24 24">
                          <Path
                            d="M 12 3 V 15 M 7 8 L 12 3 L 17 8 M 5 14 V 19 A 2 2 0 0 0 7 21 H 17 A 2 2 0 0 0 19 19 V 14"
                            fill="none"
                            stroke="#8d6c3e"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </Svg>
                      )}
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t.shareImageA11y}
                      disabled={verseImage.busy}
                      hitSlop={10}
                      onPress={() => void verseImage.share({ title: item.title, reference: item.reference,
                        text: displayVerse(item.verse, item.reference, lang) })}
                      style={({ pressed }) => [styles.unsaveBtn, pressed && styles.timerButtonPressed]}
                    >
                      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#8d6c3e" strokeWidth={2}
                        strokeLinecap="round" strokeLinejoin="round">
                        <Path d="M 4 5 H 20 V 19 H 4 Z M 4 16 L 9 11 L 13 15 L 16 12 L 20 16 M 15.5 8.5 H 15.6" />
                      </Svg>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t.removeFavoriteA11y}
                      hitSlop={10}
                      onPress={() => onToggleSave(item.id)}
                      style={({ pressed }) => [styles.unsaveBtn, pressed && styles.timerButtonPressed]}
                    >
                      <Svg width={16} height={16} viewBox="0 0 24 24">
                        <Path
                          d="M 12 20.4 C 12 20.4 4 14.9 4 9.2 C 4 6.4 6.2 4.3 8.8 4.3 C 10.4 4.3 11.4 5.1 12 6.2 C 12.6 5.1 13.6 4.3 15.2 4.3 C 17.8 4.3 20 6.4 20 9.2 C 20 14.9 12 20.4 12 20.4 Z"
                          fill="#b86820"
                          stroke="#b86820"
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                      </Svg>
                    </Pressable>
                  </View>
                </View>
                {item.title && <Text style={styles.savedTitle}>{item.title}</Text>}
                <Text style={styles.savedVerse}>{item.verse}</Text>
                <BibleReaderLink reference={item.reference} lang={lang} onRead={onReadVerse} />
              </View>
            ))}
          </View>
        )
      )}

      {tab === 'prayers' && (
        prayers.length === 0 ? (
          <View style={styles.card}>
            <View style={styles.cardBody}>
              <Text style={styles.title}>{t.savedPrayersEmptyTitle}</Text>
              <Text style={styles.bodyText}>{t.savedPrayersEmptyBody}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.savedList}>
            {visiblePrayers.map(item => (
              <View key={item.id} style={styles.savedCard}>
                <Text accessibilityRole="header" style={styles.savedTitle}>{item.title}</Text>
                <Text style={styles.savedVerse}>{item.prayer}</Text>
                <PrayerFavorite lang={lang} saved showRemoveLabel onChange={saved => onPrayerSavedChange(item.id, saved)} />
              </View>
            ))}
          </View>
        )
      )}

      {tab === 'good' && (
        <View style={styles.savedList}>
          <View style={styles.quickAddCard}>
            <View style={styles.quickAddRow}>
              <TextInput
                value={newGood}
                onChangeText={(text) => {
                  if (savePending.current) return;
                  setNewGood(text);
                  setSaveStatus('idle');
                }}
                editable={!saving}
                placeholder={t.goodThingPlaceholder}
                placeholderTextColor="#9c8d7a"
                maxLength={140}
                returnKeyType="done"
                onSubmitEditing={submitGood}
                style={styles.quickAddInput}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ busy: saving }}
                disabled={saveDisabled}
                onPress={submitGood}
                style={({ pressed }) => [styles.quickAddBtn, saveDisabled && styles.quickAddBtnDisabled, pressed && styles.timerButtonPressed]}
              >
                <Text style={styles.quickAddBtnText}>{saving ? t.journalSaving : t.goodThingAddBtn}</Text>
              </Pressable>
            </View>
            {saveStatus === 'saved' && (
              <Text accessibilityLiveRegion="polite" style={styles.journalSaved}>{t.journalSaved}</Text>
            )}
            {saveStatus === 'error' && (
              <Text accessibilityLiveRegion="polite" style={styles.journalSaveError}>{t.journalSaveError}</Text>
            )}
          </View>

          {journalEntries.length === 0 ? (
            <View style={styles.card}>
              <View style={styles.cardBody}>
                <Text style={styles.eyebrow}>{t.goodThingEmptyEyebrow}</Text>
                <Text style={styles.title}>{t.goodThingEmptyTitle}</Text>
                <Text style={styles.bodyText}>{t.goodThingEmptyBody}</Text>
              </View>
            </View>
          ) : (
            visibleEntries.map(({ source, question, ...entry }) => (
              <View key={entry.id} style={styles.savedCard}>
                <View style={styles.savedCardTop}>
                  <View style={styles.journalMeta}>
                    <Text style={styles.eyebrow}>{formatShortDate(entry.dateKey, lang)}</Text>
                    {source?.type === 'mood' && (
                      <Text style={styles.journalSource}>{t.moodTitle} · {t.moods[source.mood]}</Text>
                    )}
                    {source?.type === 'reflection' && <Text style={styles.journalSource}>{t.stageTabs[1]}</Text>}
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t.deleteEntryA11y}
                    hitSlop={10}
                    onPress={() => onDeleteEntry(entry.id)}
                    style={({ pressed }) => [styles.unsaveBtn, pressed && styles.timerButtonPressed]}
                  >
                    <Text style={styles.deleteX}>✕</Text>
                  </Pressable>
                </View>
                {question && <Text style={styles.savedTitle}>{question}</Text>}
                {source?.type === 'bible' && (
                  <>
                    <Text style={styles.savedTitle}>{source.reference}</Text>
                    <Text style={styles.journalSource}>{source.edition}</Text>
                    <Text style={styles.savedVerse}>{source.text}</Text>
                  </>
                )}
                {Boolean(entry.text) && <Text style={source?.type === 'bible' ? styles.bibleNote : styles.savedVerse}>{entry.text}</Text>}
                {source?.type === 'bible' && (
                  <BibleReaderLink reference={source.reference} lang={lang} label={t.openBibleContext}
                    onRead={reference => onReadContext(reference, source.edition)} />
                )}
              </View>
            ))
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchInput: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#fcf6ea',
    borderWidth: 1,
    borderColor: '#e7dac2',
    color: '#2b221a',
    fontFamily: fonts.regular,
    fontSize: 15.5,
  },
  searchEmpty: {
    color: '#fcf2d9',
    fontFamily: fonts.medium,
    fontSize: 14.5,
    textAlign: 'center',
    textShadowColor: '#101914cc',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  weekBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#10191478',
    marginTop: 6,
  },
  weekDay: { alignItems: 'center', gap: 4 },
  calendarBar: { marginTop: 1, paddingHorizontal: 15, paddingVertical: 7, gap: 13, backgroundColor: '#253020a8' },
  calendarDot: { width: 9, height: 9, borderRadius: 5 },
  calendarDotToday: { backgroundColor: '#ebc278', borderColor: '#ffe9b6', borderWidth: 1 },
  weekDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#fcf2d930',
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekDotLit: {
    backgroundColor: '#ebc278',
    boxShadow: '0px 0px 8px #f5c87499',
  },
  weekDotToday: {
    borderWidth: 1.5,
    borderColor: '#fff8e6',
  },
  weekDotCore: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#fff9ec',
  },
  weekLabel: { color: '#fcf2d999', fontFamily: fonts.medium, fontSize: 11 },
  weekLabelToday: { color: '#fff8e6', fontFamily: fonts.semibold },

  wrap: { width: '100%', alignItems: 'center', gap: 12, paddingVertical: 8 },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#101914c2',
    borderWidth: 1,
    borderColor: '#fff4dc38',
    borderRadius: 20,
    padding: 4,
    gap: 4,
    alignSelf: 'center',
    marginTop: 4,
  },
  tabPill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16 },
  tabPillActive: { backgroundColor: '#fcf6ea' },
  tabText: { color: '#fcf2d9b8', fontFamily: fonts.medium, fontSize: 13 },
  tabTextDone: { color: '#e8c994' },
  tabTextActive: { color: '#2b221a', fontFamily: fonts.semibold },
  card: {
    width: '100%',
    backgroundColor: '#fcf6ea',
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingVertical: 20,
    borderWidth: 1,
    borderColor: '#ffffffc4',
    boxShadow: '0px 12px 28px #0a141052',
    marginTop: 8,
  },
  cardChild: { paddingHorizontal: 18, paddingVertical: 16, borderRadius: 22, marginTop: 5 },
  cardTail: {
    position: 'absolute',
    top: -6,
    alignSelf: 'center',
    width: 14,
    height: 14,
    borderRadius: 3,
    backgroundColor: '#fcf6ea',
    transform: [{ rotate: '45deg' }],
  },
  cardBody: { alignItems: 'center', gap: 10 },
  shareImageError: { textAlign: 'center', color: '#9a4326', fontFamily: fonts.medium, fontSize: 14 },
  listeningError: { marginTop: 10, textAlign: 'center', color: '#9a4326', fontFamily: fonts.medium, fontSize: 14 },
  eyebrow: {
    color: '#80602f',
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  title: { color: '#2b221a', fontFamily: fonts.semibold, fontSize: 22, lineHeight: 27, textAlign: 'center' },
  verse: { color: '#47392b', fontFamily: fonts.medium, fontSize: 17.5, lineHeight: 25, textAlign: 'center' },
  bodyText: { color: '#4d4135', fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, textAlign: 'center' },
  prayerText: { color: '#3b2f23', fontFamily: fonts.medium, fontSize: 16.5, lineHeight: 24, textAlign: 'center' },
  prayerFavorite: { alignItems: 'center', gap: 4 },
  pillRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  savePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#f3e7d0',
  },
  savePillActive: { backgroundColor: '#f6dfba' },
  savePillText: { color: '#7b5f38', fontFamily: fonts.medium, fontSize: 13.5 },
  savePillTextActive: { color: '#8f4f15', fontFamily: fonts.semibold },
  questionBox: {
    width: '100%',
    backgroundColor: '#f3e8d2',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  questionLabel: {
    color: '#80602f',
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  questionText: { color: '#3b2f23', fontFamily: fonts.semibold, fontSize: 16, lineHeight: 21, textAlign: 'center' },
  reflectionNote: { width: '100%', alignItems: 'center', gap: 6 },
  reflectionToggle: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 10 },
  reflectionInput: { minHeight: 86, backgroundColor: '#fcf6ea', textAlignVertical: 'top' },
  reflectionSave: { minHeight: 44, justifyContent: 'center' },

  timerBox: { width: '100%', alignItems: 'center', gap: 10, marginTop: 6, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#e7dac2' },
  durationRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  durationChip: {
    paddingHorizontal: 13,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#f0e4cc',
  },
  durationChipActive: { backgroundColor: '#e4be78' },
  durationChipText: { color: '#705e4a', fontFamily: fonts.medium, fontSize: 13 },
  durationChipTextActive: { color: '#3b2610', fontFamily: fonts.semibold },

  timerButton: {
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#efe2c8',
    borderWidth: 1,
    borderColor: '#dcc49a',
  },
  timerButtonPressed: { opacity: 0.78 },
  timerClock: { color: '#4b3215', fontFamily: fonts.semibold, fontSize: 14.5, letterSpacing: 0.3 },

  backLink: {
    color: '#fff0d2',
    fontFamily: fonts.medium,
    fontSize: 14.5,
    paddingVertical: 6,
    textAlign: 'center',
    textShadowColor: '#17221dd9',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  savedWrap: { paddingBottom: 14 },
  savedTabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: '100%',
    backgroundColor: '#1019147a',
    borderRadius: 18,
    padding: 4,
    gap: 4,
    alignSelf: 'center',
  },
  savedTabPill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14 },
  savedTabPillActive: { backgroundColor: '#fcf6ea' },
  savedTabText: { color: '#fcf2d9c8', fontFamily: fonts.medium, fontSize: 13.5 },
  savedTabTextActive: { color: '#2b221a', fontFamily: fonts.semibold },
  goodInputBox: { width: '100%', gap: 5, marginTop: 2 },
  goodInputLabel: { color: '#80602f', fontFamily: fonts.semibold, fontSize: 10.5, letterSpacing: 1.1, textAlign: 'center' },
  goodInput: {
    width: '100%',
    backgroundColor: '#f3e8d2',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#2b221a',
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  quickAddCard: {
    width: '100%',
    gap: 4,
    backgroundColor: '#fcf6ea',
    borderRadius: 20,
    padding: 8,
    paddingLeft: 14,
    borderWidth: 1,
    borderColor: '#ffffffc4',
    boxShadow: '0px 8px 20px #0a141040',
  },
  quickAddRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  quickAddInput: { flex: 1, color: '#2b221a', fontFamily: fonts.regular, fontSize: 15, paddingVertical: 6 },
  quickAddBtn: { backgroundColor: '#ebc278', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14 },
  quickAddBtnDisabled: { opacity: 0.45 },
  quickAddBtnText: { color: '#3b2610', fontFamily: fonts.semibold, fontSize: 13.5 },
  journalSaved: { color: '#4d6249', fontFamily: fonts.medium, fontSize: 14 },
  journalSaveError: { color: '#9a4326', fontFamily: fonts.medium, fontSize: 14 },
  deleteX: { color: '#80602f', fontFamily: fonts.semibold, fontSize: 13 },
  savedList: { width: '100%', gap: 12 },
  savedCard: {
    width: '100%',
    backgroundColor: '#fcf6ea',
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: '#ffffffc4',
    boxShadow: '0px 10px 24px #0a141045',
  },
  savedCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  journalMeta: { flex: 1, alignItems: 'flex-start', gap: 2, marginRight: 8 },
  journalSource: { color: '#6b5e50', fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  savedCardActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  copiedTiny: { color: '#8f4f15', fontFamily: fonts.semibold, fontSize: 12 },
  unsaveBtn: { padding: 4 },
  savedTitle: { color: '#2b221a', fontFamily: fonts.semibold, fontSize: 18, lineHeight: 23 },
  savedVerse: { color: '#47392b', fontFamily: fonts.regular, fontSize: 16, lineHeight: 23 },
  bibleNote: { color: '#47392b', fontFamily: fonts.regular, fontSize: 16, lineHeight: 23, borderTopWidth: 1, borderTopColor: '#e8dcc4', marginTop: 4, paddingTop: 8 },
});
