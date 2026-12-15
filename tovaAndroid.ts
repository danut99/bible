import { requireOptionalNativeModule } from 'expo';
import { Linking, Platform } from 'react-native';
import type { MomentKind } from './daily';

export type ShieldApp = { label: string; packages: string[]; installed: boolean };
export type ShieldState = {
  usageAccess: boolean;
  overlayAccess: boolean;
  running: boolean;
  selectedApps: string[];
  // Older native builds do not report this count yet.
  stillnessChoices?: number;
};

export const tovaAndroid = Platform.OS === 'android'
  ? requireOptionalNativeModule<{
      syncWidget(rotationStart: number, verses: string, language: string): Promise<void>;
      setShieldCompletedMoments(day: string, moments: MomentKind[]): Promise<void>;
      getShieldState(): Promise<ShieldState>;
      getShieldApps(): Promise<ShieldApp[]>;
      setShieldApps(packages: string[]): Promise<string[]>;
      openUsageAccess(): Promise<void>;
      openOverlayAccess(): Promise<void>;
      startShield(): Promise<boolean>;
      resumeShield(): Promise<void>;
      stopShield(): Promise<boolean>;
    }>('TovaAndroid')
  : null;

export type TovaDestination = MomentKind | 'current' | 'shield';

export function listenToAndroidLinks(onOpen: (destination: TovaDestination) => void) {
  if (!tovaAndroid) return;

  let active = true;
  function handle(url: string | null | undefined) {
    if (!active) return;
    if (url === 'tova://moment/morning') onOpen('morning');
    if (url === 'tova://moment/current') onOpen('current');
    if (url === 'tova://quiet-shield') onOpen('shield');
  }

  const subscription = Linking.addEventListener('url', ({ url }) => handle(url));
  Linking.getInitialURL().then(handle).catch(() => undefined);
  return () => {
    active = false;
    subscription.remove();
  };
}
