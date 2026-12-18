import { requireOptionalNativeModule } from 'expo';
import { Linking, Platform } from 'react-native';
import type { MomentKind } from './daily';
import type { FamilyAction } from './familyPlan';
import type { ParentsApp } from './parents';

export type ShieldApp = { label: string; packages: string[]; installed: boolean };
export type ShieldState = {
  usageAccess: boolean;
  overlayAccess: boolean;
  running: boolean;
  selectedApps: string[];
  // Older native builds do not report this count yet.
  stillnessChoices?: number;
};

export type ShieldLimitsState = {
  limits: Record<string, number>;
  remaining: Record<string, number>;
  rewardMinutes: number;
  rewardMax: number;
  episodesToday: number;
};
export type ShieldLimitsConfig = { limits: Record<string, number>; rewardMinutes: number; rewardMax: number };

export type ParentsProgressAction = 'confirm' | 'bonus' | 'suspend' | 'resume';
export type ParentsApi = {
  hasParentsPin(): Promise<boolean>;
  openParentsAccess(action: 'create' | 'unlock' | 'recover', pin: string, recovery: string): Promise<string>;
  lockParentsAccess(token: string): Promise<void>;
  manageParentsAccess(token: string, action: 'change' | 'recovery' | 'disable', pin: string): Promise<string>;
  getParentsApps(token: string): Promise<ParentsApp[]>;
  getParentsUsage(token: string): Promise<string>;
  getParentsChildState(): Promise<string>;
  saveParentsConfig(token: string, config: string): Promise<string>;
  setParentsMode(token: string, active: boolean): Promise<string>;
  updateParentsProgress(token: string, action: ParentsProgressAction): Promise<string>;
  completeParentsActivity(activity: string): Promise<string>;
  finishParentsLesson(day: string, storyId: string, answer: string): Promise<string>;
  recordParentsFamilyAction?(day: string, action: FamilyAction, key: string): Promise<string>;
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
      // Older native builds have no per-app limits.
      getShieldLimits?(): Promise<ShieldLimitsState>;
      setShieldLimits?(config: string): Promise<ShieldLimitsState>;
      completeShieldEpisode?(episodeId: string): Promise<boolean>;
    } & Partial<ParentsApi>>('TovaAndroid')
  : null;

export const parentsAndroid = tovaAndroid?.getParentsChildState && tovaAndroid.openParentsAccess &&
  tovaAndroid.setParentsMode && tovaAndroid.finishParentsLesson
  ? tovaAndroid as typeof tovaAndroid & ParentsApi
  : null;

export type TovaDestination = MomentKind | 'current' | 'shield' | 'parents-task' | 'overview';

export function listenToAndroidLinks(onOpen: (destination: TovaDestination) => void) {
  if (!tovaAndroid) return;

  let active = true;
  function handle(url: string | null | undefined) {
    if (!active) return;
    if (url === 'tova://moment/morning') onOpen('morning');
    if (url === 'tova://moment/current') onOpen('current');
    if (url === 'tova://quiet-shield') onOpen('shield');
    if (url === 'tova://parents/task') onOpen('parents-task');
    if (url === 'tova://overview/next') onOpen('overview');
  }

  const subscription = Linking.addEventListener('url', ({ url }) => handle(url));
  Linking.getInitialURL().then(handle).catch(() => undefined);
  return () => {
    active = false;
    subscription.remove();
  };
}
