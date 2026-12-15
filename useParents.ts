import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { getDateKey } from './daily';
import { defaultParentsConfig, defaultParentsState, getLessonToday, inSchedule, type DailyLesson, type ParentsChildState, type ParentsConfig } from './parents';
import { parentsAndroid, type ParentsProgressAction } from './tovaAndroid';

const previewKey = 'tova.parents-preview.v1';

function previewState(config: ParentsConfig, active: boolean, used: number): ParentsChildState {
  if (!active) return { ...defaultParentsState, config };
  const available = !config.tova.schedule || inSchedule(config.tova.schedule, new Date());
  const remaining = config.tova.minutes === null ? null : Math.max(0, config.tova.minutes * 60_000 - used);
  return {
    ...defaultParentsState,
    config,
    protected: true,
    tovaRemaining: remaining,
    tovaStatus: !available ? 'outside' : remaining === 0 ? 'exhausted' : 'allowed',
  };
}

export function useParents(preview: boolean) {
  const enabled = !!parentsAndroid || preview;
  const [state, setState] = useState(defaultParentsState);
  const [ready, setReady] = useState(!enabled);
  const version = useRef(0);
  const latest = useRef(state);
  const previewTime = useRef({ day: '', used: 0, last: 0 });
  const previewMode = useRef(false);
  const childUsage = useRef(false);
  const previewWrites = useRef(Promise.resolve());

  const accept = useCallback((next: ParentsChildState) => {
    if (JSON.stringify(latest.current.config) === JSON.stringify(next.config)) next.config = latest.current.config;
    latest.current = next;
    setState(next);
    setReady(true);
  }, []);

  const persistPreview = useCallback((config?: ParentsConfig) => {
    const write = previewWrites.current.then(() => {
      const { day, used } = previewTime.current;
      return AsyncStorage.setItem(previewKey, JSON.stringify({
        config: config ?? latest.current.config, day, used, modeEnabled: previewMode.current,
      }));
    });
    previewWrites.current = write.catch(() => undefined);
    return write;
  }, []);

  const refresh = useCallback(() => {
    const android = parentsAndroid;
    if (!android) return;
    const request = ++version.current;
    android.getParentsChildState().then(raw => {
      if (request === version.current) accept(JSON.parse(raw) as ParentsChildState);
    }).catch(() => {
      if (request === version.current) {
        accept({ ...latest.current, tovaStatus: 'outside' });
      }
    });
  }, [accept]);

  const tracking = state.protected && (state.config.external !== null || !!state.config.lesson ||
    state.config.tova.minutes !== null || state.config.tova.schedule !== null);

  useEffect(() => {
    if (!enabled) return;
    if (parentsAndroid) {
      refresh();
      const subscription = AppState.addEventListener('change', next => {
        if (next === 'active') refresh();
      });
      return () => { version.current++; subscription.remove(); };
    }
    let active = true;
    AsyncStorage.getItem(previewKey).then(raw => {
      if (!active) return;
      if (!raw) { accept(defaultParentsState); return; }
      const { config, day, used, modeEnabled } = JSON.parse(raw) as { config: ParentsConfig; day: string; used: number; modeEnabled?: boolean };
      previewMode.current = modeEnabled === true;
      const today = getDateKey(new Date());
      previewTime.current = { day: today, used: day === today ? used : 0, last: Date.now() };
      accept(previewState({ ...defaultParentsConfig, ...config }, previewMode.current, previewTime.current.used));
    }).catch(() => { if (active) accept(defaultParentsState); });
    return () => { active = false; };
  }, [accept, enabled, refresh]);

  useEffect(() => {
    if (!tracking) return;
    if (parentsAndroid) {
      const interval = setInterval(() => { if (AppState.currentState === 'active') refresh(); }, 1_500);
      return () => clearInterval(interval);
    }
    const timer = setInterval(() => {
      if (!previewMode.current) return;
      const now = new Date();
      const time = previewTime.current;
      const today = getDateKey(now);
      if (today !== time.day) {
        time.day = today;
        time.used = 0;
      }
      const current = latest.current;
      const continuous = time.last > 0 && now.getTime() - time.last < 3_000;
      if (childUsage.current && continuous && (typeof document === 'undefined' || !document.hidden) &&
        current.tovaStatus === 'allowed' && current.tovaRemaining !== null) {
        time.used += now.getTime() - time.last;
        void persistPreview().catch(() => undefined);
      }
      time.last = now.getTime();
      accept(previewState(current.config, true, time.used));
    }, 1_500);
    return () => clearInterval(timer);
  }, [accept, persistPreview, refresh, tracking]);

  const setChildUsage = useCallback((active: boolean) => {
    if (active === childUsage.current) return;
    childUsage.current = active;
    previewTime.current.last = Date.now();
    void parentsAndroid?.setParentsChildUsage(active).catch(() => undefined);
  }, []);

  async function applyNative(operation: Promise<string>) {
    const request = ++version.current;
    const next = JSON.parse(await operation) as ParentsChildState;
    if (version.current === request) accept(next);
    else refresh();
  }

  async function save(token: string | null, changes: Partial<ParentsConfig>) {
    if (parentsAndroid && token) {
      await applyNative(parentsAndroid.saveParentsConfig(token, JSON.stringify(changes)));
    } else if (preview) {
      const config = { ...latest.current.config, ...changes };
      if (!previewTime.current.day) previewTime.current.day = getDateKey(new Date());
      await persistPreview(config);
      accept(previewState(config, previewMode.current, previewTime.current.used));
    }
  }

  async function setMode(token: string | null, active: boolean) {
    if (parentsAndroid && token) {
      await applyNative(parentsAndroid.setParentsMode(token, active));
    } else if (preview) {
      const previous = previewMode.current;
      const config = latest.current.config;
      previewMode.current = active;
      if (!previewTime.current.day) previewTime.current.day = getDateKey(new Date());
      previewTime.current.last = Date.now();
      try {
        await persistPreview(config);
      } catch (error) {
        previewMode.current = previous;
        throw error;
      }
      accept(previewState(config, active, previewTime.current.used));
    }
  }

  async function updateProgress(token: string, action: ParentsProgressAction) {
    if (parentsAndroid) await applyNative(parentsAndroid.updateParentsProgress(token, action));
  }

  async function complete(activity: string) {
    if (parentsAndroid) await applyNative(parentsAndroid.completeParentsActivity(activity));
  }

  async function finishLesson(lesson: DailyLesson, answer: string) {
    const text = answer.trim();
    if (!text || text.length > 500) throw new Error('Invalid lesson answer');
    if (parentsAndroid) {
      await applyNative(parentsAndroid.finishParentsLesson(lesson.day, lesson.storyId, text));
    } else if (preview) {
      const current = getLessonToday(latest.current.config);
      if (!current || current.day !== lesson.day || current.storyId !== lesson.storyId || !previewMode.current) {
        throw new Error('The daily lesson changed');
      }
      if (current.answer === null) await save(null, { lesson: { ...current, answer: text } });
    }
  }

  return { state, ready, refresh, save, setMode, setChildUsage, updateProgress, complete, finishLesson };
}
