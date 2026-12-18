import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useEffectEvent, useRef, useState, type ComponentProps } from 'react';
import { ActivityIndicator, AppState, BackHandler, Image, Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient as SvgGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import type { MomentKind } from './daily';
import { familyLabels } from './familyPlan';
import { FamilyPlanReport, FamilyPlanSettings, getFamilyReport } from './FamilyPlanSettings';
import { strings, type Lang } from './i18n';
import { AllowedContentSettings, LessonSettings, ParentInput, parentsStyles, ParentTabs, TimeSettings } from './ParentsControls';
import { parentsLabels } from './ParentsLabels';
import type { ParentsChildState, ParentsConfig, ParentsUsage } from './parents';
import { decorativeSvgProps, fonts, PlushButton } from './Plush';
import { ParentDashboardHeader, settingsDisplayFont } from './SettingsHeader';
import { SettingsView, type SettingsSection } from './SettingsView';
import { sceneInk, SoftGroundShadow } from './ShepherdScene';
import { parentsAndroid, type ParentsProgressAction } from './tovaAndroid';

const parentsArtwork = {
  morning: require('./assets/onboarding/parents-reading-morning.webp'),
  midday: require('./assets/onboarding/parents-reading-day.webp'),
  evening: require('./assets/onboarding/parents-reading-evening.webp'),
};
const parentsWinterArtwork = {
  morning: require('./assets/onboarding/parents-reading-winter-morning.webp'),
  midday: require('./assets/onboarding/parents-reading-winter-day.webp'),
  evening: require('./assets/onboarding/parents-reading-winter-evening.webp'),
};
const parentsHomeArtwork = {
  morning: require('./assets/onboarding/parents-home-morning.webp'),
  midday: require('./assets/onboarding/parents-home-day.webp'),
  evening: require('./assets/onboarding/parents-home-evening.webp'),
};
const parentsWinterHomeArtwork = {
  morning: require('./assets/onboarding/parents-home-winter-morning.webp'),
  midday: require('./assets/onboarding/parents-home-winter-day.webp'),
  evening: require('./assets/onboarding/parents-home-winter-evening.webp'),
};
const parentsReading = require('./assets/onboarding/parents-home-reading.webp');
const readingAspectRatio = 4 / 3;
const shoreAspectRatio = 2 / 3;
const shoreClearingGround = 0.60;
const readingFeet = 0.96;
export const previewParentsOnWeb = __DEV__ && Platform.OS === 'web';

type ParentsSection = 'plan' | 'report' | 'time' | 'app' | 'access';
type Gate = 'loading' | 'error' | 'create' | 'unlock' | 'recover';
type AccessResult = {
  result: 'accepted' | 'incorrect' | 'wait' | 'missing' | 'alreadyConfigured';
  token?: string;
  recovery?: string | null;
};

export function ParentsHomeScene({ period, winter, width, height, introBottom, actionsTop }: {
  period: MomentKind; winter: boolean; width: number; height: number; introBottom: number; actionsTop: number;
}) {
  const artwork = winter ? parentsWinterHomeArtwork : parentsHomeArtwork;
  const backgroundHeight = Math.max(height, width / shoreAspectRatio);
  const centeredTop = (height - backgroundHeight) / 2;
  const clearingGround = centeredTop + backgroundHeight * shoreClearingGround;
  // Fit the shore and its characters together when the action tray needs more space.
  const groundY = Math.min(clearingGround, actionsTop - 12);
  const backgroundTop = groundY - backgroundHeight * shoreClearingGround;
  const fadeHeight = Math.min(height, backgroundTop + backgroundHeight);
  const availableHeight = Math.max(0, groundY - introBottom - 12) / readingFeet;
  const figureWidth = Math.min(width * 0.92, availableHeight * readingAspectRatio, 400);
  const figureHeight = figureWidth / readingAspectRatio;
  const shadowSize = figureWidth * 1.4;
  return (
    <View pointerEvents="none" style={styles.backdrop}>
      <Image source={artwork[period]} resizeMode="cover" accessible={false}
        fadeDuration={0} style={[styles.shoreArtwork, { top: backgroundTop, height: backgroundHeight }]} />
      <LinearGradient
        colors={['#111a1575', '#111a1500', winter ? '#111a1559' : '#111a1500', sceneInk]}
        locations={[0, 0.18, 0.6, 1]}
        style={[styles.shoreFade, { height: fadeHeight }]}
      />
      {figureWidth > 0 && (
        <View style={[styles.readingFigure, { width: figureWidth, height: figureHeight, top: groundY - figureHeight * readingFeet }]}>
          <View style={[styles.readingShadow, { width: shadowSize, height: shadowSize, bottom: -shadowSize * 0.065 }]}>
            <SoftGroundShadow size={shadowSize} />
          </View>
          <Image source={parentsReading} resizeMode="contain" accessible={false} fadeDuration={0} style={styles.artwork} />
        </View>
      )}
    </View>
  );
}

export function ParentsSettings({ lang, state, save, setMode, updateProgress, refresh, period, winter, now, appSettings, onClose }: {
  lang: Lang;
  state: ParentsChildState;
  save: (token: string | null, changes: Partial<ParentsConfig>) => Promise<void>;
  setMode: (token: string | null, active: boolean) => Promise<void>;
  updateProgress: (token: string, action: ParentsProgressAction) => Promise<void>;
  refresh: () => void;
  period: MomentKind;
  winter: boolean;
  now: Date;
  appSettings: Omit<ComponentProps<typeof SettingsView>, 'lang' | 'section' | 'onSectionChange' | 'embedded'>;
  onClose: () => void;
}) {
  const t = parentsLabels[lang];
  const family = familyLabels[lang];
  const { width, fontScale } = useWindowDimensions();
  const api = parentsAndroid;
  const supportsFamilyPlan = previewParentsOnWeb || !!api?.recordParentsFamilyAction;
  const [gate, setGate] = useState<Gate>('loading');
  const [section, setSection] = useState<ParentsSection | null>(null);
  const [planPage, setPlanPage] = useState<'plan' | 'content'>('plan');
  const [appSection, setAppSection] = useState<SettingsSection>('reminders');
  const [externalSetup, setExternalSetup] = useState<boolean | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const session = useRef<string | null>(null);
  const version = useRef(0);
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [recoveryInput, setRecoveryInput] = useState('');
  const [pin, setPin] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [accessAction, setAccessAction] = useState<'change' | 'disable' | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!api) return;

    function clearSession() {
      version.current++;
      if (session.current) void api?.lockParentsAccess(session.current).catch(() => undefined);
      session.current = null;
    }

    function checkAccess() {
      const current = ++version.current;
      setGate('loading');
      api?.hasParentsPin().then(configured => {
        if (version.current === current) setGate(configured ? 'unlock' : 'create');
      }).catch(() => {
        if (version.current === current) setGate('error');
      });
    }

    checkAccess();
    const appState = AppState.addEventListener('change', next => {
      if (next === 'active') {
        checkAccess();
      } else {
        clearSession();
        pending.current = false;
        setBusy(false);
        setToken(null);
        setGate('loading');
        setRecoveryCode('');
        setRecoveryInput('');
        setAccessAction(null);
        setMessage('');
        setPin('');
        setConfirmation('');
      }
    });
    return () => { clearSession(); appState.remove(); };
  }, [api, attempt]);

  function clearFields() {
    setMessage('');
    setPin('');
    setConfirmation('');
    setRecoveryInput('');
  }

  function lock() {
    version.current++;
    if (session.current) void api?.lockParentsAccess(session.current).catch(() => undefined);
    session.current = null;
    setToken(null);
    setRecoveryCode('');
    setAccessAction(null);
    setSection(null);
    setExternalSetup(null);
    setGate('unlock');
    clearFields();
  }

  async function submitGate() {
    if (!api || pending.current || (gate !== 'create' && gate !== 'unlock' && gate !== 'recover')) return;
    if (gate !== 'unlock' && pin !== confirmation) { setMessage(t.mismatch); return; }
    const current = ++version.current;
    pending.current = true;
    setBusy(true);
    setMessage('');
    try {
      const response = JSON.parse(await api.openParentsAccess(gate, pin, recoveryInput)) as AccessResult;
      if (current !== version.current) {
        if (response.token) void api.lockParentsAccess(response.token).catch(() => undefined);
        return;
      }
      clearFields();
      if (response.result === 'accepted' && response.token) {
        Keyboard.dismiss();
        session.current = response.token;
        setToken(response.token);
        setRecoveryCode(response.recovery ?? '');
        refresh();
      } else if (response.result === 'incorrect' || response.result === 'wait') {
        setMessage(t[response.result]);
      } else {
        setGate(response.result === 'missing' ? 'create' : 'unlock');
      }
    } catch {
      if (current === version.current) setMessage(t.accessError);
    } finally {
      if (current === version.current) { pending.current = false; setBusy(false); }
    }
  }

  async function manage(action: 'change' | 'disable' | 'recovery') {
    if (!api || !token || pending.current) return;
    if (action === 'change' && pin !== confirmation) { setMessage(t.mismatch); return; }
    const current = version.current;
    pending.current = true;
    setBusy(true);
    setMessage('');
    try {
      const code = await api.manageParentsAccess(token, action, pin);
      if (current !== version.current) return;
      clearFields();
      setAccessAction(null);
      if (action === 'disable') {
        lock();
        setGate('create');
        pending.current = false;
        setBusy(false);
        onClose();
      } else {
        setRecoveryCode(code);
      }
      refresh();
    } catch {
      if (current === version.current) setMessage(t.accessError);
    } finally {
      if (current === version.current) { pending.current = false; setBusy(false); }
    }
  }

  async function toggleMode() {
    if (pending.current || (api && !token)) return;
    const current = version.current;
    pending.current = true;
    setBusy(true);
    setMessage('');
    try {
      await setMode(token, !state.protected);
    } catch {
      if (current === version.current) setMessage(t.error);
    } finally {
      if (current === version.current) {
        pending.current = false;
        setBusy(false);
      }
    }
  }

  const unlocked = !api || !!token;
  const isHome = unlocked && !section && !recoveryCode;
  const modeDescription = state.protected ? t.modeDescriptionOn : t.modeDescriptionOff;
  const timeLimit = state.config.external?.minutes ?? null;
  const reportSummary = isHome && supportsFamilyPlan
    ? t.reportFinished.replace('{n}', getFamilyReport(state, now).completed.toLocaleString(lang)) : undefined;
  const sectionTitle = section === 'plan' || section === 'report' ? family[section] : section ? t[section] : t.settingsTitle;
  const title = recoveryCode ? t.recovery : unlocked ? sectionTitle : t.settingsTitle;
  const pinReady = pin.length === 6 && (gate === 'unlock' || confirmation.length === 6) &&
    (gate !== 'recover' || recoveryInput.replace(/-/g, '').length === 20);
  const editor = { lang, state, save: (changes: Partial<ParentsConfig>) => save(token, changes) };

  function close() {
    Keyboard.dismiss();
    onClose();
  }

  function goBack() {
    Keyboard.dismiss();
    clearFields();
    if (accessAction) setAccessAction(null);
    else {
      setSection(null);
      setExternalSetup(null);
    }
  }

  const handleHardwareBack = useEffectEvent(() => {
    if (busy) return true;
    if (unlocked && section && !recoveryCode) {
      goBack();
    } else if (!unlocked && gate === 'recover') {
      clearFields();
      setGate('unlock');
    } else {
      close();
    }
    return true;
  });

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => handleHardwareBack());
    return () => subscription.remove();
  }, []);

  if (!api && !previewParentsOnWeb) return null;

  return (
    <SafeAreaView style={[styles.screen, isHome && styles.dashboardScreen]} edges={['top', 'bottom']}>
      {isHome ? (
        <ParentDashboardHeader title={title} badge={t.parentArea} closeLabel={strings[lang].parentsCloseSettings} onClose={close} />
      ) : (
        <View style={styles.header}>
          <View style={styles.headerContent}>
            {unlocked && section && !recoveryCode ? (
              <HeaderButton icon="back" label={t.back} onPress={goBack} disabled={busy} />
            ) : (
              <View style={styles.headerMark}><ParentIcon name="shield" color="#315444" /></View>
            )}
            <Text accessibilityRole="header" style={styles.headerTitle}>{title}</Text>
            <HeaderButton icon="close" label={strings[lang].parentsCloseSettings} onPress={close} />
          </View>
        </View>
      )}
      <ScrollView
        key={recoveryCode ? 'code' : unlocked ? section ?? 'home' : gate}
        style={styles.scroll}
        contentContainerStyle={[styles.content, isHome && styles.dashboard, section === 'report' && styles.reportContent]}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {isHome ? (
          <>
            <DashboardHero lang={lang} period={period} winter={winter}
              compact={width < 390} stacked={width < 300 || fontScale >= 1.4} />

            <Pressable accessibilityRole="switch" accessibilityLabel={t.mode} accessibilityHint={modeDescription}
              aria-checked={state.protected} aria-disabled={busy} disabled={busy}
              onPress={() => void toggleMode()}
              style={({ pressed }) => [styles.modeCard, state.protected && styles.modeCardActive, (pressed || busy) && styles.dimmed]}>
              <LinearGradient pointerEvents="none"
                colors={state.protected ? ['#fff9eb', '#f4e7cc'] : ['#fdfaf2', '#f6f0e2']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.modeWash} />
              <View style={styles.modeIcon}>
                <ParentIcon name="mode" color="#8c632d" />
              </View>
              <View style={styles.rowCopy}>
                <Text style={styles.rowTitle}>{t.mode}</Text>
                <Text style={styles.rowDescription}>{modeDescription}</Text>
              </View>
              <View style={[styles.modeSwitch, state.protected && styles.modeSwitchOn]} importantForAccessibility="no-hide-descendants">
                <Text style={[styles.modeSwitchLabel, state.protected && styles.modeSwitchLabelOn]}>
                  {state.protected ? t.modeOn : t.modeOff}
                </Text>
                <View style={[styles.modeThumb, state.protected && styles.modeThumbOn]}>
                  {state.protected && <ParentIcon name="check" color="#795014" size={15} />}
                </View>
              </View>
            </Pressable>
            {!!message && <Text accessibilityLiveRegion="polite" style={styles.error}>{message}</Text>}

            <View style={styles.rows}>
              <SettingsRow icon="plan" title={family.plan} description={t.planHomeDescription} badge={t.customizePlan}
                onPress={() => { setPlanPage('plan'); setSection('plan'); }} />
              {supportsFamilyPlan && (
                <SettingsRow icon="report" title={family.report} description={family.reportIntro}
                  badge={reportSummary} onPress={() => setSection('report')} />
              )}
              <SettingsRow icon="time" title={t.time} description={t.timeHomeDescription}
                badge={timeLimit === null ? undefined : t.timeLimitSummary.replace('{duration}', formatTimeLimit(timeLimit, lang))}
                onPress={() => setSection('time')} />
              <SettingsRow icon="app" title={t.app} description={t.appHomeDescription} onPress={() => setSection('app')} />
              {api && <SettingsRow icon="access" title={t.access} description={t.accessHomeDescription} onPress={() => setSection('access')} />}
            </View>
            {!api && <Text style={styles.preview}>{t.preview}</Text>}
          </>
        ) : recoveryCode ? (
          <View style={[styles.panel, styles.gatePanel]}>
            <View style={styles.gateIcon}><ParentIcon name="access" color="#315444" size={25} /></View>
            <Text style={parentsStyles.body}>{t.recoveryHelp}</Text>
            <Text selectable style={styles.recoveryCode}>{recoveryCode}</Text>
            <PlushButton label={t.recoverySaved} onPress={() => setRecoveryCode('')} />
          </View>
        ) : unlocked ? (
          <>
            {section === 'plan' && (
              <View style={styles.panel}>
                <ParentTabs value={planPage} onChange={setPlanPage}
                  tabs={[{ value: 'plan', label: t.weeklyPlanTab }, { value: 'content', label: t.allowedContent }]} />
                {planPage === 'content' ? <AllowedContentSettings {...editor} /> : supportsFamilyPlan
                  ? <FamilyPlanSettings {...editor} now={now} /> : <LessonSettings {...editor} />}
              </View>
            )}
            {section === 'report' && (
              <View style={styles.reportPage}>
                <FamilyPlanReport lang={lang} state={state} now={now}
                  loadUsage={api && token && state.config.external ? async () => JSON.parse(await api.getParentsUsage(token)) as ParentsUsage : undefined} />
              </View>
            )}
            {section === 'time' && (
              <View style={styles.panel}>
                <TimeSettings {...editor} token={token}
                  externalSetup={externalSetup} onExternalSetup={setExternalSetup}
                  updateProgress={action => token ? updateProgress(token, action) : Promise.resolve()} />
              </View>
            )}
            {section === 'app' && (
              <SettingsView {...appSettings} lang={lang} section={appSection} onSectionChange={setAppSection} embedded />
            )}
            {section === 'access' && (
              <>
                {!accessAction ? (
                  <View style={styles.accessRows}>
                    <AccessRow title={t.changePin} disabled={busy}
                      onPress={() => { clearFields(); setAccessAction('change'); }} />
                    <AccessRow title={t.newRecovery} disabled={busy} onPress={() => void manage('recovery')} />
                    <AccessRow title={t.disable} disabled={busy} danger
                      onPress={() => { clearFields(); setAccessAction('disable'); }} />
                  </View>
                ) : (
                  <View style={styles.panel}>
                    <Text accessibilityRole="header" style={parentsStyles.subtitle}>{accessAction === 'change' ? t.changePin : t.disable}</Text>
                    {accessAction === 'change' ? (
                      <>
                        <PinField label={t.pin} value={pin} busy={busy} onChange={setPin} />
                        <PinField label={t.confirmPin} value={confirmation} busy={busy} onChange={setConfirmation} />
                        <PlushButton label={t.save} disabled={busy || pin.length !== 6 || confirmation.length !== 6}
                          onPress={() => void manage('change')} />
                      </>
                    ) : (
                      <>
                        <Text style={parentsStyles.body}>{t.disableConfirm}</Text>
                        <Pressable accessibilityRole="button" disabled={busy} onPress={() => void manage('disable')}
                          style={({ pressed }) => [styles.dangerButton, (pressed || busy) && styles.dimmed]}>
                          <Text style={styles.dangerButtonLabel}>{t.disable}</Text>
                        </Pressable>
                      </>
                    )}
                    <TextButton label={t.cancel} disabled={busy} onPress={goBack} />
                  </View>
                )}
                {!!message && <Text accessibilityLiveRegion="polite" style={styles.error}>{message}</Text>}
              </>
            )}
          </>
        ) : (
          <View style={[styles.panel, styles.gatePanel]}>
            <View style={styles.gateIcon}><ParentIcon name="access" color="#315444" size={25} /></View>
            {gate === 'loading' && (
              <View style={styles.loading}>
                <ActivityIndicator color="#3e6e53" />
                <Text accessibilityLiveRegion="polite" style={parentsStyles.body}>{t.loading}</Text>
              </View>
            )}
            {gate === 'error' && (
              <>
                <Text accessibilityLiveRegion="polite" style={styles.error}>{t.accessError}</Text>
                <PlushButton label={t.retry} onPress={() => setAttempt(value => value + 1)} />
              </>
            )}
            {(gate === 'create' || gate === 'unlock' || gate === 'recover') && (
              <>
                <Text accessibilityRole="header" style={parentsStyles.title}>
                  {gate === 'create' ? t.create : gate === 'recover' ? t.resetPin : t.access}
                </Text>
                <Text style={parentsStyles.body}>
                  {gate === 'create' ? t.intro : gate === 'recover' ? t.recoverIntro : t.unlockIntro}
                </Text>
                {gate === 'recover' && <ParentInput label={t.recovery} value={recoveryInput} maxLength={23}
                  autoCapitalize="characters" autoCorrect={false} editable={!busy}
                  onChangeText={value => setRecoveryInput(value.toUpperCase().replace(/[^A-F0-9-]/g, ''))} />}
                <PinField label={t.pin} value={pin} busy={busy} onChange={setPin} />
                {gate !== 'unlock' && <PinField label={t.confirmPin} value={confirmation} busy={busy} onChange={setConfirmation} />}
                {!!message && <Text accessibilityLiveRegion="polite" style={styles.error}>{message}</Text>}
                <PlushButton label={gate === 'create' ? t.create : gate === 'recover' ? t.resetPin : t.unlock}
                  onPress={() => void submitGate()} disabled={busy || !pinReady} />
                {gate !== 'create' && <TextButton label={gate === 'unlock' ? t.forgot : t.cancel} disabled={busy}
                  onPress={() => {
                    Keyboard.dismiss();
                    clearFields();
                    setGate(gate === 'unlock' ? 'recover' : 'unlock');
                  }} />}
              </>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const heroOutline = 'M18 0H442Q460 0 460 18V172Q460 186 444 189Q230 215 16 189Q0 186 0 172V18Q0 0 18 0Z';

function DashboardHero({ lang, period, winter, compact, stacked }: {
  lang: Lang; period: MomentKind; winter: boolean; compact: boolean; stacked: boolean;
}) {
  const t = parentsLabels[lang];
  return (
    <View style={[styles.hero, stacked && styles.heroStacked]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" viewBox="0 0 460 202" preserveAspectRatio="none" {...decorativeSvgProps}>
          <Defs>
            <SvgGradient id="parentsForest" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0" stopColor="#153a30" />
              <Stop offset="1" stopColor="#0d2f28" />
            </SvgGradient>
            <RadialGradient id="parentsLantern" cx={stacked ? '50%' : '76%'} cy={stacked ? '73%' : '51%'} rx="34%" ry="62%">
              <Stop offset="0.35" stopColor="#efb95b" stopOpacity={0.55} />
              <Stop offset="1" stopColor="#efb95b" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Path d={heroOutline} fill="url(#parentsForest)" />
          <Path d={heroOutline} fill="url(#parentsLantern)" />
        </Svg>
      </View>
      <View style={styles.heroCopy}>
        <View style={styles.heroLabel}>
          <ParentIcon name="sparkle" color="#f7d786" size={13} />
          <Text style={styles.heroLabelText}>{t.controlCenter}</Text>
        </View>
        <Text accessibilityRole="header" style={[styles.heroTitle, compact && styles.heroTitleCompact]}>{t.homeTitle}</Text>
        <Text style={styles.heroDescription}>{t.homeDescription}</Text>
      </View>
      <View pointerEvents="none" style={[styles.heroArt, stacked && styles.heroArtStacked]}>
        <View style={styles.heroPortrait}>
          <Image source={(winter ? parentsWinterArtwork : parentsArtwork)[period]}
            fadeDuration={0} style={styles.heroImage} resizeMode="cover" accessible={false} />
        </View>
        <View style={styles.heroStarTop}><ParentIcon name="sparkle" color="#f7d786" size={24} /></View>
        <View style={styles.heroStarLeft}><ParentIcon name="sparkle" color="#f7d786" size={10} /></View>
        <View style={styles.heroStarBottom}><ParentIcon name="sparkle" color="#f7d786" size={19} /></View>
      </View>
    </View>
  );
}

function formatTimeLimit(minutes: number, lang: Lang) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  const hourLabel = lang === 'ro' ? ' h' : 'h';
  const minuteLabel = lang === 'ro' ? ' min' : 'm';
  if (!hours) return `${minutes}${minuteLabel}`;
  return remainder ? `${hours}${hourLabel} ${remainder}${minuteLabel}` : `${hours}${hourLabel}`;
}

function PinField({ label, value, busy, onChange }: { label: string; value: string; busy: boolean; onChange: (value: string) => void }) {
  return <ParentInput label={label} value={value} editable={!busy} maxLength={6} keyboardType="number-pad"
    secureTextEntry autoComplete="off" importantForAutofill="no" onChangeText={text => onChange(text.replace(/[^0-9]/g, ''))} />;
}

function HeaderButton({ icon, label, onPress, disabled }: {
  icon: 'back' | 'close'; label: string; onPress: () => void; disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} disabled={disabled}
      style={({ pressed }) => [styles.headerButton, pressed && styles.headerButtonPressed, disabled && styles.dimmed]}>
      <ParentIcon name={icon} color="#253c30" />
    </Pressable>
  );
}

function TextButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={({ pressed }) => [styles.textButton, (pressed || disabled) && styles.dimmed]}>
      <Text style={styles.textButtonLabel}>{label}</Text>
    </Pressable>
  );
}

function SettingsRow({ icon, title, description, badge, onPress }: {
  icon: ParentsSection; title: string; description: string; badge?: string; onPress: () => void;
}) {
  const tones = rowTones[icon];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={badge ? `${title}, ${badge}` : title}
      accessibilityHint={description} onPress={onPress}
      style={({ pressed }) => [
        styles.row, { backgroundColor: tones.surface, borderColor: tones.border }, pressed && styles.dimmed,
      ]}>
      <View style={[styles.rowIcon, { backgroundColor: tones.tint }]}>
        <ParentIcon name={icon} color={tones.ink} />
        {icon === 'plan' && (
          <View style={styles.rowAccent}><ParentIcon name="sparkle" color="#d29b4d" size={11} /></View>
        )}
        {icon === 'time' && (
          <View style={styles.rowAccent}><ParentIcon name="moon" color="#ce8b35" size={13} /></View>
        )}
      </View>
      <View style={styles.rowCopy}>
        <View style={styles.rowHeading}>
          <Text style={styles.rowTitle}>{title}</Text>
          {badge && (
            <View style={[styles.rowBadge, { backgroundColor: tones.badge }, icon !== 'report' && styles.rowBadgeEnd]}>
              <Text style={[styles.rowBadgeText, { color: tones.ink }]}>{badge}</Text>
              {icon === 'plan' && <ParentIcon name="arrow" color={tones.ink} size={12} />}
            </View>
          )}
        </View>
        <Text style={styles.rowDescription}>{description}</Text>
      </View>
      {icon !== 'plan' && <ParentIcon name="next" color={tones.ink} size={16} />}
    </Pressable>
  );
}

function AccessRow({ title, onPress, disabled, danger }: {
  title: string; onPress: () => void; disabled: boolean; danger?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.accessRow, pressed && styles.accessRowPressed, disabled && styles.dimmed]}>
      <View style={[styles.accessRowIcon, danger && styles.dangerIcon]}>
        <ParentIcon name={danger ? 'shield' : 'access'} color={danger ? '#943d34' : '#456057'} />
      </View>
      <Text style={[styles.accessRowTitle, danger && styles.dangerLabel]}>{title}</Text>
      <ParentIcon name="next" color="#647568" size={18} />
    </Pressable>
  );
}

const icons = {
  plan: 'M6 4h12a2 2 0 0 1 2 2v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2Zm2-1v3m8-3v3M4 9h16m-12 5h3m-3 3h7',
  report: 'M4 20h16M7 17v-5m5 5V8m5 9V5',
  mode: 'M11 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM9.5 20H2.5v-2a5 5 0 0 1 8-4m3.5 1v-1.5a2.5 2.5 0 1 1 5 0V15m-5.5 0h6a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1Z',
  shield: 'M12 3 4.5 6v5.5c0 4.1 3.2 7.7 7.5 9.5 4.3-1.8 7.5-5.4 7.5-9.5V6L12 3Zm-3 9 2 2 4-4',
  time: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-15v5l3 2',
  app: 'M2.5 6h9m4 0h6m-19 6h4m4 0h11m-19 6h12m4 0h3m-6-12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm-5 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm8 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  access: 'M7 10V7a5 5 0 1 1 10 0v3M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Zm7 4v3',
  back: 'm14 6-6 6 6 6',
  next: 'm9 6 6 6-6 6',
  close: 'm6 6 12 12M6 18 18 6',
  check: 'm5 12 4 4L19 6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  sparkle: 'M12 1c1.8 7.4 3.6 9.2 11 11-7.4 1.8-9.2 3.6-11 11C10.2 15.6 8.4 13.8 1 12 8.4 10.2 10.2 8.4 12 1Z',
  moon: 'M11 2a9.5 9.5 0 1 0 11 11A9 9 0 0 1 11 2Z',
};

const rowTones = {
  plan: { surface: '#e8f1e7', border: '#bbd0be', tint: '#bfd8c2', badge: '#d1e4d3', ink: '#355e48' },
  report: { surface: '#fbf1db', border: '#e5cca0', tint: '#f1d8a5', badge: '#f4e3bf', ink: '#795520' },
  time: { surface: '#e2eff1', border: '#aecbd3', tint: '#b5d8e0', badge: '#cce4e9', ink: '#346473' },
  app: { surface: '#e8e8f5', border: '#c4c3e1', tint: '#c5c6e8', badge: '#d6d7ef', ink: '#535a8c' },
  access: { surface: '#f6f0e5', border: '#e5d7bf', tint: '#ebdfc9', badge: '#eee1cc', ink: '#705940' },
};

function ParentIcon({ name, color, size = 22 }: { name: keyof typeof icons; color: string; size?: number }) {
  const filled = name === 'sparkle' || name === 'moon';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? color : 'none'} stroke={filled ? 'none' : color}
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...decorativeSvgProps}>
      <Path d={icons[name]} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  artwork: { width: '100%', height: '100%' },
  shoreArtwork: { position: 'absolute', width: '100%' },
  shoreFade: { position: 'absolute', top: 0, left: 0, right: 0 },
  readingFigure: { position: 'absolute', alignSelf: 'center' },
  readingShadow: { position: 'absolute', alignSelf: 'center' },
  screen: { flex: 1, backgroundColor: '#f7f5ec' },
  dashboardScreen: { backgroundColor: '#faf8ef' },
  header: { backgroundColor: '#fffdf7', borderBottomWidth: 1, borderBottomColor: '#e7e4d8' },
  headerContent: {
    width: '100%', maxWidth: 540, alignSelf: 'center', minHeight: 65,
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8,
  },
  headerTitle: { flex: 1, color: '#253c30', fontFamily: fonts.semibold, fontSize: 22, lineHeight: 26 },
  headerButton: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 23, backgroundColor: '#eeeee6' },
  headerButtonPressed: { backgroundColor: '#e2e8de' },
  headerMark: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: '#e6eee3' },
  scroll: { flex: 1 },
  content: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24, gap: 14 },
  dashboard: { paddingTop: 14, gap: 16 },
  reportContent: { maxWidth: 596 },
  hero: {
    minHeight: 182, flexDirection: 'row', alignItems: 'center', gap: 12, overflow: 'hidden',
    paddingLeft: 19, paddingRight: 19, paddingTop: 14, paddingBottom: 21,
  },
  heroStacked: { flexDirection: 'column', alignItems: 'stretch', paddingTop: 28 },
  heroArt: { width: '44%', maxWidth: 205 },
  heroArtStacked: { width: '65%', maxWidth: 178, alignSelf: 'center' },
  heroPortrait: {
    aspectRatio: 1.085, borderRadius: '50%', borderWidth: 2, borderColor: '#e7bd72',
    backgroundColor: '#234c42', overflow: 'hidden',
  },
  heroImage: { position: 'absolute', width: '112%', height: '182%', top: '-27%', left: '-8%' },
  heroStarTop: { position: 'absolute', top: '14%', right: -12 },
  heroStarLeft: { position: 'absolute', top: '13%', left: 3 },
  heroStarBottom: { position: 'absolute', bottom: 0, left: 2 },
  heroCopy: { flexShrink: 1, flexGrow: 1, gap: 6 },
  heroLabel: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 4, paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: 12, borderWidth: 1, borderColor: '#fff6db33', backgroundColor: '#fff6db19',
  },
  heroLabelText: { flexShrink: 1, color: '#fff6df', fontFamily: fonts.medium, fontSize: 12, lineHeight: 15 },
  heroTitle: {
    color: '#fff1d1', fontFamily: settingsDisplayFont,
    fontSize: 28, lineHeight: 30, fontWeight: '700',
  },
  heroTitleCompact: { fontSize: 24, lineHeight: 26 },
  heroDescription: { color: '#fff8e9', fontFamily: fonts.regular, fontSize: 14, lineHeight: 17 },
  modeCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 65,
    backgroundColor: '#fbf7ed', borderWidth: 1, borderColor: '#d8cbb1', borderRadius: 16,
    paddingHorizontal: 12, paddingVertical: 10,
  },
  modeCardActive: { borderColor: '#c4aa7e', boxShadow: '0px 2px 8px #8f692b38' },
  modeWash: { ...StyleSheet.absoluteFill, borderRadius: 15 },
  modeIcon: {
    width: 39, height: 39, borderRadius: 13, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#e7d2a7', backgroundColor: '#fff8e7', boxShadow: '0px 1px 5px #8f692b28',
  },
  modeSwitch: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 4, backgroundColor: '#e7e1d3', borderWidth: 1,
    borderColor: '#c8c0af', borderRadius: 20, padding: 3, paddingRight: 7,
  },
  modeSwitchOn: { flexDirection: 'row', backgroundColor: '#118176', borderColor: '#117268', paddingLeft: 7, paddingRight: 3 },
  modeSwitchLabel: { color: '#4d483e', fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, textTransform: 'uppercase' },
  modeSwitchLabelOn: { color: '#fffdf5' },
  modeThumb: {
    width: 23, height: 23, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fffaf0', borderWidth: 1, borderColor: '#d7cdb8',
  },
  modeThumbOn: { backgroundColor: '#f7d88e', borderColor: '#efc267' },
  rows: { gap: 10 },
  row: {
    minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12,
    paddingVertical: 10, borderWidth: 1, borderRadius: 15,
  },
  rowIcon: { width: 41, height: 41, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  rowAccent: { position: 'absolute', top: -3, right: -3 },
  rowCopy: { flex: 1, gap: 1 },
  rowHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 7, rowGap: 2 },
  rowTitle: { flexShrink: 1, color: '#172e28', fontFamily: fonts.semibold, fontSize: 17, lineHeight: 20 },
  rowDescription: { color: '#38453e', fontFamily: fonts.regular, fontSize: 14, lineHeight: 17 },
  rowBadge: {
    flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 12,
    paddingVertical: 2, paddingHorizontal: 7,
  },
  rowBadgeEnd: { marginLeft: 'auto' },
  rowBadgeText: { flexShrink: 1, fontFamily: fonts.medium, fontSize: 12, lineHeight: 15 },
  accessRows: { borderWidth: 1, borderColor: '#e7e4d8', borderRadius: 22, backgroundColor: '#ebe8de', gap: 1, overflow: 'hidden' },
  accessRow: {
    minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 13,
    paddingVertical: 11, backgroundColor: '#fffdf7',
  },
  accessRowPressed: { backgroundColor: '#f1f1e8' },
  accessRowIcon: {
    width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e6ebe9',
  },
  accessRowTitle: { flex: 1, color: '#283e31', fontFamily: fonts.semibold, fontSize: 18, lineHeight: 21 },
  dangerIcon: { backgroundColor: '#f5e1dc' },
  panel: { padding: 15, gap: 12, borderRadius: 22, borderWidth: 1, borderColor: '#e7e4d8', backgroundColor: '#fffdf7' },
  reportPage: { gap: 13 },
  gatePanel: { padding: 18, marginTop: 8 },
  gateIcon: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: '#e6eee3' },
  loading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  preview: { alignSelf: 'center', color: '#556258', fontFamily: fonts.medium, fontSize: 13, lineHeight: 17 },
  recoveryCode: {
    padding: 12, borderRadius: 12, backgroundColor: '#eef2e8',
    color: '#253c30', fontFamily: fonts.semibold, fontSize: 20, lineHeight: 26, letterSpacing: 1, textAlign: 'center',
  },
  error: { color: '#8c3328', fontFamily: fonts.medium, fontSize: 15, lineHeight: 20 },
  dimmed: { opacity: 0.55 },
  textButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  textButtonLabel: { color: '#315444', fontFamily: fonts.semibold, fontSize: 16, textAlign: 'center' },
  dangerLabel: { color: '#8c3328' },
  dangerButton: { minHeight: 46, borderRadius: 16, backgroundColor: '#943d34', alignItems: 'center', justifyContent: 'center', padding: 8 },
  dangerButtonLabel: { color: '#fffdf7', fontFamily: fonts.semibold, fontSize: 16, textAlign: 'center' },
});
