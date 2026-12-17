import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { familyActionKey, familyDayOn, recordFamilyProgress, type FamilyAction, type FamilyPlanDay, type FamilyProgress } from './familyPlan';
import { defaultParentsConfig, defaultParentsState, getLessonToday, type DailyLesson, type ParentsChildState, type ParentsConfig } from './parents';
import { parentsAndroid, type ParentsProgressAction } from './tovaAndroid';

const previewKey = 'tova.parents-preview.v1';

function previewState(config: ParentsConfig, active: boolean, familyProgress: FamilyProgress): ParentsChildState {
  return { ...defaultParentsState, config, familyProgress, protected: active };
}

export function useParents(preview: boolean) {
  const enabled = !!parentsAndroid || preview;
  const [state, setState] = useState(defaultParentsState);
  const [ready, setReady] = useState(!enabled);
  const version = useRef(0);
  const latest = useRef(state);
  const previewFamilyProgress = useRef<FamilyProgress>({});
  const previewMode = useRef(false);
  const previewWrites = useRef(Promise.resolve());

  const accept = useCallback((next: ParentsChildState) => {
    if (JSON.stringify(latest.current.config) === JSON.stringify(next.config)) next.config = latest.current.config;
    latest.current = next;
    setState(next);
    setReady(true);
  }, []);

  const persistPreview = useCallback((config?: ParentsConfig, familyProgress?: FamilyProgress) => {
    const write = previewWrites.current.then(() => {
      return AsyncStorage.setItem(previewKey, JSON.stringify({
        config: config ?? latest.current.config, modeEnabled: previewMode.current,
        familyProgress: familyProgress ?? previewFamilyProgress.current,
      }));
    });
    previewWrites.current = write.catch(() => undefined);
    return write;
  }, []);

  const refresh = useCallback(async () => {
    const android = parentsAndroid;
    if (!android) return;
    const request = ++version.current;
    try {
      const raw = await android.getParentsChildState();
      if (request === version.current) accept(JSON.parse(raw) as ParentsChildState);
    } catch {
      if (request === version.current) accept(latest.current);
    }
  }, [accept]);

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
      const { config, modeEnabled, familyProgress } = JSON.parse(raw) as {
        config: ParentsConfig; modeEnabled?: boolean; familyProgress?: FamilyProgress;
      };
      previewMode.current = modeEnabled === true;
      previewFamilyProgress.current = familyProgress ?? {};
      accept(previewState({ ...defaultParentsConfig, ...config }, previewMode.current, previewFamilyProgress.current));
    }).catch(() => { if (active) accept(defaultParentsState); });
    return () => { active = false; };
  }, [accept, enabled, refresh]);

  const hasExternalRule = state.protected && state.config.external !== null;
  useEffect(() => {
    if (!parentsAndroid || !hasExternalRule) return;
    const interval = setInterval(() => { if (AppState.currentState === 'active') void refresh(); }, 1_500);
    return () => clearInterval(interval);
  }, [hasExternalRule, refresh]);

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
      await persistPreview(config);
      accept(previewState(config, previewMode.current, previewFamilyProgress.current));
    }
  }

  async function setMode(token: string | null, active: boolean) {
    if (parentsAndroid && token) {
      await applyNative(parentsAndroid.setParentsMode(token, active));
    } else if (preview) {
      const previous = previewMode.current;
      const config = latest.current.config;
      previewMode.current = active;
      try {
        await persistPreview(config);
      } catch (error) {
        previewMode.current = previous;
        throw error;
      }
      accept(previewState(config, active, previewFamilyProgress.current));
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
      const config = { ...latest.current.config, lesson: { ...current, answer: current.answer ?? text } };
      const progress = recordFamilyProgress(previewFamilyProgress.current, lesson.day, 'lessons', lesson.storyId);
      await persistPreview(config, progress);
      previewFamilyProgress.current = progress;
      accept(previewState(config, true, progress));
    }
  }

  async function recordFamilyAction(day: FamilyPlanDay, action: FamilyAction) {
    const key = familyActionKey(day, action);
    if (parentsAndroid?.recordParentsFamilyAction) {
      await applyNative(parentsAndroid.recordParentsFamilyAction(day.day, action, key));
    } else if (preview) {
      const config = latest.current.config;
      const current = familyDayOn(config.familyPlan, new Date());
      if (!current || !previewMode.current || current.day !== day.day || familyActionKey(current, action) !== key ||
        (action === 'message' ? !current.message : !current.together)) throw new Error('The family plan changed');
      const progress = recordFamilyProgress(previewFamilyProgress.current, current.day, action, key);
      await persistPreview(config, progress);
      previewFamilyProgress.current = progress;
      accept(previewState(config, true, progress));
    } else {
      throw new Error('Family plan support is unavailable');
    }
  }

  return { state, ready, refresh, save, setMode, updateProgress, complete, finishLesson, recordFamilyAction };
}
