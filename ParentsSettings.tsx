import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useEffectEvent, useRef, useState, type ComponentProps } from 'react';
import { ActivityIndicator, AppState, BackHandler, Image, Keyboard, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { MomentKind } from './daily';
import { strings, type Lang } from './i18n';
import { ExploreSettings, FamilySettings, ParentInput, parentsStyles, TimeSettings } from './ParentsControls';
import { parentsLabels } from './ParentsLabels';
import type { ParentsChildState, ParentsConfig } from './parents';
import { fonts, PlushButton } from './Plush';
import { SettingsView, type SettingsSection } from './SettingsView';
import { sceneInk } from './ShepherdScene';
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
export const previewParentsOnWeb = __DEV__ && Platform.OS === 'web';

type ParentsSection = 'time' | 'explore' | 'together' | 'app' | 'access';
type Gate = 'loading' | 'error' | 'create' | 'unlock' | 'recover';
type AccessResult = {
  result: 'accepted' | 'incorrect' | 'wait' | 'missing' | 'alreadyConfigured';
  token?: string;
  recovery?: string | null;
};

export function ParentsBackdrop({ period, winter }: { period: MomentKind; winter: boolean }) {
  const artwork = winter ? parentsWinterArtwork : parentsArtwork;
  return (
    <View pointerEvents="none" style={styles.backdrop}>
      <Image source={artwork[period]} resizeMode="cover" accessible={false} style={styles.artwork} />
      <LinearGradient
        colors={['#111a1575', '#111a1500', winter ? '#111a1559' : '#111a1500', sceneInk]}
        locations={[0, 0.18, 0.6, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

export function ParentsSettings({ lang, state, save, setMode, updateProgress, refresh, period, winter, appSettings, onClose }: {
  lang: Lang;
  state: ParentsChildState;
  save: (token: string | null, changes: Partial<ParentsConfig>) => Promise<void>;
  setMode: (token: string | null, active: boolean) => Promise<void>;
  updateProgress: (token: string, action: ParentsProgressAction) => Promise<void>;
  refresh: () => void;
  period: MomentKind;
  winter: boolean;
  appSettings: Omit<ComponentProps<typeof SettingsView>, 'lang' | 'section' | 'onSectionChange' | 'embedded'>;
  onClose: () => void;
}) {
  const t = parentsLabels[lang];
  const api = parentsAndroid;
  const [gate, setGate] = useState<Gate>('loading');
  const [section, setSection] = useState<ParentsSection | null>(null);
  const [timePage, setTimePage] = useState<'tova' | 'external'>('tova');
  const [appSection, setAppSection] = useState<SettingsSection>('reminders');
  const [externalSetup, setExternalSetup] = useState(false);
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
  const title = recoveryCode ? t.recovery : unlocked && section ? t[section] : t.settingsTitle;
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
    else setSection(null);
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
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          {unlocked && section && !recoveryCode ? (
            <HeaderButton icon="back" label={t.back} onPress={goBack} disabled={busy} />
          ) : (
            <View style={styles.headerMark}><ParentIcon name="mode" color="#315444" /></View>
          )}
          <Text accessibilityRole="header" style={styles.headerTitle}>{title}</Text>
          <HeaderButton icon="close" label={strings[lang].parentsCloseSettings} onPress={close} />
        </View>
      </View>
      <ScrollView
        key={recoveryCode ? 'code' : unlocked ? section ?? 'home' : gate}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {isHome ? (
          <>
            <View style={styles.hero}>
              <View pointerEvents="none" style={styles.heroArt}>
                <Image source={(winter ? parentsWinterArtwork : parentsArtwork)[period]}
                  style={styles.heroImage} resizeMode="cover" accessible={false} />
                <LinearGradient colors={['#244638', '#24463800']} locations={[0, 0.32]}
                  start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
              </View>
              <View style={styles.heroCopy}>
                <Text accessibilityRole="header" style={styles.heroTitle}>{t.homeTitle}</Text>
                <Text style={styles.heroDescription}>{t.homeDescription}</Text>
              </View>
            </View>

            <View style={[styles.modeCard, state.protected && styles.modeCardActive]}>
              <View style={styles.modeCopy}>
                <Text style={styles.rowTitle}>{t.mode}</Text>
                <Text style={styles.rowDescription}>{state.protected ? t.modeDescriptionOn : t.modeDescriptionOff}</Text>
              </View>
              <Switch
                accessibilityLabel={t.mode}
                accessibilityHint={state.protected ? t.modeDescriptionOn : t.modeDescriptionOff}
                value={state.protected}
                disabled={busy}
                onValueChange={() => void toggleMode()}
                trackColor={{ false: '#b7bfb4', true: '#3e6e53' }}
                thumbColor="#fffdf7"
                ios_backgroundColor="#b7bfb4"
              />
            </View>
            {!!message && <Text accessibilityLiveRegion="polite" style={styles.error}>{message}</Text>}

            <View style={styles.rows}>
              <SettingsRow icon="time" title={t.time} description={t.timeHomeDescription} onPress={() => setSection('time')} />
              <SettingsRow icon="explore" title={t.explore} description={t.lessonHomeDescription} onPress={() => setSection('explore')} />
              <SettingsRow icon="together" title={t.together}
                description={state.config.family ? t.familyReady : t.togetherHomeDescription} onPress={() => setSection('together')} />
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
            {section === 'time' && (
              <View style={styles.panel}>
                <TimeSettings {...editor} token={token} page={timePage} onPage={setTimePage}
                  externalSetup={externalSetup} onExternalSetup={setExternalSetup}
                  updateProgress={action => token ? updateProgress(token, action) : Promise.resolve()} />
              </View>
            )}
            {section === 'explore' && <View style={styles.panel}><ExploreSettings {...editor} /></View>}
            {section === 'together' && <View style={styles.panel}><FamilySettings {...editor} /></View>}
            {section === 'app' && (
              <SettingsView {...appSettings} lang={lang} section={appSection} onSectionChange={setAppSection} embedded />
            )}
            {section === 'access' && (
              <>
                {!accessAction ? (
                  <View style={styles.rows}>
                    <SettingsRow icon="access" title={t.changePin} disabled={busy}
                      onPress={() => { clearFields(); setAccessAction('change'); }} />
                    <SettingsRow icon="access" title={t.newRecovery} disabled={busy} onPress={() => void manage('recovery')} />
                    <SettingsRow icon="mode" title={t.disable} disabled={busy} danger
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

function SettingsRow({ icon, title, description, onPress, disabled, danger }: {
  icon: ParentsSection | 'mode'; title: string; description?: string;
  onPress: () => void; disabled?: boolean; danger?: boolean;
}) {
  const tones = rowTones[icon];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityHint={description} onPress={onPress} disabled={disabled}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed, disabled && styles.dimmed]}>
      <View style={[styles.rowIcon, { backgroundColor: danger ? '#f5e1dc' : tones.background }]}>
        <ParentIcon name={icon} color={danger ? '#943d34' : tones.foreground} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={[styles.rowTitle, danger && styles.dangerLabel]}>{title}</Text>
        {description && <Text style={styles.rowDescription}>{description}</Text>}
      </View>
      <ParentIcon name="next" color="#647568" size={18} />
    </Pressable>
  );
}

const icons = {
  mode: 'M12 3 4.5 6v5.5c0 4.1 3.2 7.7 7.5 9.5 4.3-1.8 7.5-5.4 7.5-9.5V6L12 3Zm-3 9 2 2 4-4',
  time: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-15v5l3 2',
  explore: 'M12 6.5C9.5 4.5 6.5 4 3 5v13c3.5-1 6.5-.5 9 1.5 2.5-2 5.5-2.5 9-1.5V5c-3.5-1-6.5-.5-9 1.5Zm0 0v13',
  together: 'M20.8 8.6c0-2.5-1.9-4.1-4.1-4.1-1.9 0-3.4 1.4-4.7 3-1.3-1.6-2.8-3-4.7-3-2.2 0-4.1 1.6-4.1 4.1 0 4.1 5 7.5 8.8 11 3.8-3.5 8.8-6.9 8.8-11Z',
  app: 'M4 6h16M4 12h16M4 18h16M8 3.5v5M16 9.5v5M10 15.5v5',
  access: 'M7 10V7a5 5 0 1 1 10 0v3M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Zm7 4v3',
  back: 'm14 6-6 6 6 6',
  next: 'm9 6 6 6-6 6',
  close: 'm6 6 12 12M6 18 18 6',
};

const rowTones = {
  time: { background: '#e5eee2', foreground: '#33583f' },
  explore: { background: '#f5e8cb', foreground: '#765421' },
  together: { background: '#f4e3de', foreground: '#8b493f' },
  app: { background: '#e9e9f1', foreground: '#515575' },
  access: { background: '#e6ebe9', foreground: '#456057' },
  mode: { background: '#e5eee2', foreground: '#33583f' },
};

function ParentIcon({ name, color, size = 22 }: { name: keyof typeof icons; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" accessible={false}>
      <Path d={icons[name]} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  artwork: { width: '100%', height: '100%' },
  screen: { flex: 1, backgroundColor: '#f7f5ec' },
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
  hero: { minHeight: 198, justifyContent: 'center', backgroundColor: '#244638', borderRadius: 24, overflow: 'hidden' },
  heroArt: { position: 'absolute', top: 0, bottom: 0, right: 0, width: '53%' },
  heroImage: { position: 'absolute', width: '100%', height: 'auto', aspectRatio: 2 / 3, top: '50%', transform: [{ translateY: '-43%' }] },
  heroCopy: { width: '57%', padding: 16, gap: 5 },
  heroTitle: { color: '#fff8e6', fontFamily: fonts.semibold, fontSize: 28, lineHeight: 29 },
  heroDescription: { color: '#f0f3e8', fontFamily: fonts.medium, fontSize: 15, lineHeight: 19 },
  modeCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72,
    backgroundColor: '#edeee5', borderWidth: 1, borderColor: '#dce1d4', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12,
  },
  modeCardActive: { backgroundColor: '#e3efdf', borderColor: '#cadfc6' },
  modeCopy: { flex: 1, gap: 2 },
  rows: { borderWidth: 1, borderColor: '#e7e4d8', borderRadius: 22, backgroundColor: '#ebe8de', gap: 1, overflow: 'hidden' },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 13, paddingVertical: 11, backgroundColor: '#fffdf7' },
  rowPressed: { backgroundColor: '#f1f1e8' },
  rowIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  rowCopy: { flex: 1, gap: 1 },
  rowTitle: { color: '#283e31', fontFamily: fonts.semibold, fontSize: 18, lineHeight: 21 },
  rowDescription: { color: '#4d5d50', fontFamily: fonts.medium, fontSize: 14, lineHeight: 17 },
  panel: { padding: 15, gap: 12, borderRadius: 22, borderWidth: 1, borderColor: '#e7e4d8', backgroundColor: '#fffdf7' },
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
