import { setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import type { Lang } from './i18n';

const speechStartTimeoutMs = 12_000;
let pendingSpeechStop: Promise<void> | null = null;

export function useReadAloud(lang: Lang, text: string, scope: string, trackProgress = false) {
  const [status, setStatus] = useState<'idle' | 'active' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const requestRef = useRef<{ queued: boolean; startupTimer: ReturnType<typeof setTimeout> } | null>(null);

  const cancel = useCallback(() => {
    const request = requestRef.current;
    if (!request) return;
    requestRef.current = null;
    clearTimeout(request.startupTimer);
    if (request.queued) pendingSpeechStop = Speech.stop().catch(() => undefined);
  }, []);

  async function toggle() {
    if (requestRef.current) {
      cancel();
      setStatus('idle');
      return;
    }

    const request = {
      queued: false,
      startupTimer: setTimeout(() => {
        if (requestRef.current !== request) return;
        cancel();
        setStatus('error');
      }, speechStartTimeoutMs),
    };
    requestRef.current = request;
    setStatus('active');
    if (trackProgress) setProgress(0);

    function finish(next: 'idle' | 'error', completed = false) {
      if (requestRef.current !== request) return;
      clearTimeout(request.startupTimer);
      requestRef.current = null;
      if (trackProgress && completed) setProgress(1);
      setStatus(next);
    }

    try {
      if (Platform.OS === 'web') {
        if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') {
          finish('error');
          return;
        }
      } else if (pendingSpeechStop) {
        await pendingSpeechStop;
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

      if (requestRef.current !== request) return;
      request.queued = true;
      Speech.speak(text, {
        language: Platform.OS === 'android' ? lang : lang === 'ro' ? 'ro-RO' : 'en-US',
        rate: 0.92,
        useApplicationAudioSession: true,
        onStart: () => clearTimeout(request.startupTimer),
        onDone: () => finish('idle', true),
        onStopped: () => finish('idle'),
        onError: () => finish('error'),
        onBoundary: trackProgress ? (event: { charIndex: number }) => {
          if (requestRef.current !== request || !text.length) return;
          setProgress(value => Math.max(value, Math.min(1, event.charIndex / text.length)));
        } : undefined,
      });
    } catch {
      finish('error');
    }
  }

  useEffect(() => {
    setStatus('idle');
    setProgress(0);
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        cancel();
        setStatus('idle');
      }
    });
    return () => {
      subscription.remove();
      cancel();
    };
  }, [cancel, lang, scope, text]);

  return { status, progress, toggle };
}
