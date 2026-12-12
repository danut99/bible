import { requireOptionalNativeModule } from 'expo';
import { Linking, Platform } from 'react-native';
import type { MomentKind } from './daily';

export type ShieldApp = { label: string; packages: string[]; installed: boolean };
export type ShieldState = {
  usageAccess: boolean;
  overlayAccess: boolean;
  running: boolean;
  selectedApps: string[];
};

export const tovaAndroid = Platform.OS === 'android'
  ? requireOptionalNativeModule<{
      syncWidget(rotationStart: number, verses: string, language: string): Promise<void>;
      setShieldCompletedDay(day: string): Promise<void>;
      getShieldState(): Promise<ShieldState>;
      getShieldApps(): Promise<ShieldApp[]>;
      setShieldApps(packages: string[]): Promise<string[]>;
      openUsageAccess(): Promise<void>;
      openOverlayAccess(): Promise<void>;
      startShield(): Promise<boolean>;
      stopShield(): Promise<boolean>;
    }>('TovaAndroid')
  : null;

export type MomentDestination = MomentKind | 'current';

export function listenToAndroidMoments(onOpen: (kind: MomentDestination) => void) {
  if (!tovaAndroid) return;

  let active = true;
  function handle(url: string | null | undefined) {
    if (!active) return;
    if (url === 'tova://moment/morning') onOpen('morning');
    if (url === 'tova://moment/current') onOpen('current');
  }

  const subscription = Linking.addEventListener('url', ({ url }) => handle(url));
  Linking.getInitialURL().then(handle).catch(() => undefined);
  return () => {
    active = false;
    subscription.remove();
  };
}
