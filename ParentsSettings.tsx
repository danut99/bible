import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Image, Keyboard, Platform, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import type { MomentKind } from './daily';
import { detailStyles } from './detailStyles';
import { strings, type Lang } from './i18n';
import { ExploreSettings, FamilySettings, ParentInput, parentsStyles, TimeSettings } from './ParentsControls';
import { parentsLabels } from './ParentsLabels';
import type { ParentsChildState, ParentsConfig } from './parents';
import { PlushButton } from './Plush';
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

export type ParentsSection = 'time' | 'explore' | 'together' | 'access';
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

export function ParentsSettings({ lang, state, save, setMode, updateProgress, refresh, onDisable, renderHome, style }: {
  lang: Lang;
  state: ParentsChildState;
  save: (token: string | null, changes: Partial<ParentsConfig>) => Promise<void>;
  setMode: (token: string | null, active: boolean) => Promise<void>;
  updateProgress: (token: string, action: ParentsProgressAction) => Promise<void>;
  refresh: () => void;
  onDisable: () => void;
  renderHome?: (actions: {
    openSection: (section: ParentsSection) => void;
    toggleMode: () => void;
    busy: boolean;
    message: string;
  }) => ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = parentsLabels[lang];
  const api = parentsAndroid;
  const [gate, setGate] = useState<Gate>('loading');
  const [section, setSection] = useState<ParentsSection | null>(null);
  const [timePage, setTimePage] = useState<'tova' | 'external'>('tova');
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
        onDisable();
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

  if (!api && !previewParentsOnWeb) return null;
  const unlocked = !api || !!token;
  const pinReady = pin.length === 6 && (gate === 'unlock' || confirmation.length === 6) &&
    (gate !== 'recover' || recoveryInput.replace(/-/g, '').length === 20);
  const editor = { lang, state, save: (changes: Partial<ParentsConfig>) => save(token, changes) };

  if (renderHome && unlocked && !section && !recoveryCode) {
    return renderHome({ openSection: setSection, toggleMode: () => void toggleMode(), busy, message });
  }

  const card = (
    <View style={styles.sheet}>
      <View style={styles.handle} />
      <View style={styles.sheetHeader}>
        <View style={styles.sheetTitleWrap}>
          <Text style={styles.sheetEyebrow}>{unlocked ? t.parentSpace : strings[lang].parentsLabel}</Text>
          <Text accessibilityRole="header" style={styles.sheetTitle}>
            {unlocked ? section === 'explore' ? t.lesson : section ? t[section] : t.mode : strings[lang].parentsLabel}
          </Text>
        </View>
        {section && (
          <PlushButton label={t.back} tone="moss" disabled={busy}
            onPress={() => { setSection(null); setAccessAction(null); clearFields(); }} />
        )}
      </View>
      {recoveryCode ? (
        <>
          <Text style={parentsStyles.body}>{t.recoveryHelp}</Text>
          <Text selectable style={parentsStyles.subtitle}>{recoveryCode}</Text>
          <PlushButton label={t.recoverySaved} onPress={() => setRecoveryCode('')} />
        </>
      ) : unlocked ? (
        <>
          {!section && (
            <>
              {!api && <Text style={parentsStyles.body}>{t.preview}</Text>}
              <PlushButton label={t.time} onPress={() => setSection('time')} />
              <PlushButton label={t.lesson} tone="moss" onPress={() => setSection('explore')} />
              <PlushButton label={t.together} tone="moss" onPress={() => setSection('together')} />
              {api && <PlushButton label={t.access} tone="moss" onPress={() => setSection('access')} />}
              {api && <PlushButton label={t.lock} tone="moss" onPress={lock} />}
            </>
          )}
          {section === 'time' && <TimeSettings {...editor} token={token} page={timePage} onPage={setTimePage}
            externalSetup={externalSetup} onExternalSetup={setExternalSetup}
            updateProgress={action => token ? updateProgress(token, action) : Promise.resolve()} />}
          {section === 'explore' && <ExploreSettings {...editor} />}
          {section === 'together' && <FamilySettings {...editor} />}
          {section === 'access' && (
            <>
              {!accessAction && (
                <>
                  <PlushButton label={t.changePin} disabled={busy} onPress={() => { clearFields(); setAccessAction('change'); }} />
                  <PlushButton label={t.newRecovery} tone="moss" disabled={busy} onPress={() => void manage('recovery')} />
                  <PlushButton label={t.disable} tone="moss" disabled={busy} onPress={() => { clearFields(); setAccessAction('disable'); }} />
                </>
              )}
              {accessAction === 'change' && (
                <>
                  <PinField label={t.pin} value={pin} busy={busy} onChange={setPin} />
                  <PinField label={t.confirmPin} value={confirmation} busy={busy} onChange={setConfirmation} />
                  <PlushButton label={t.save} disabled={busy || pin.length !== 6 || confirmation.length !== 6} onPress={() => void manage('change')} />
                </>
              )}
              {accessAction === 'disable' && (
                <>
                  <Text style={parentsStyles.body}>{t.disableConfirm}</Text>
                  <PlushButton label={t.disable} disabled={busy} onPress={() => void manage('disable')} />
                </>
              )}
              {accessAction && <PlushButton label={t.cancel} tone="moss" disabled={busy}
                onPress={() => { setAccessAction(null); clearFields(); }} />}
            </>
          )}
        </>
      ) : (
        <>
          {gate === 'loading' && <Text style={parentsStyles.body}>{t.loading}</Text>}
          {gate === 'error' && (
            <>
              <Text style={styles.error}>{t.accessError}</Text>
              <PlushButton label={t.retry} onPress={() => setAttempt(value => value + 1)} />
            </>
          )}
          {(gate === 'create' || gate === 'unlock' || gate === 'recover') && (
            <>
              {gate === 'create' && <Text style={parentsStyles.body}>{t.intro}</Text>}
              {gate === 'recover' && <ParentInput label={t.recovery} value={recoveryInput} maxLength={23}
                autoCapitalize="characters" autoCorrect={false} editable={!busy}
                onChangeText={value => setRecoveryInput(value.toUpperCase().replace(/[^A-F0-9-]/g, ''))} />}
              <PinField label={t.pin} value={pin} busy={busy} onChange={setPin} />
              {gate !== 'unlock' && <PinField label={t.confirmPin} value={confirmation} busy={busy} onChange={setConfirmation} />}
              <PlushButton label={gate === 'create' ? t.create : gate === 'recover' ? t.resetPin : t.unlock}
                onPress={() => void submitGate()} disabled={busy || !pinReady} />
              {gate !== 'create' && <PlushButton label={gate === 'unlock' ? t.forgot : t.cancel} tone="moss" disabled={busy}
                onPress={() => { clearFields(); setGate(gate === 'unlock' ? 'recover' : 'unlock'); }} />}
            </>
          )}
        </>
      )}
      {!!message && <Text accessibilityLiveRegion="polite" style={styles.error}>{message}</Text>}
    </View>
  );
  return style ? <ScrollView style={style} keyboardShouldPersistTaps="handled" bounces={false}>{card}</ScrollView> : card;
}

function PinField({ label, value, busy, onChange }: { label: string; value: string; busy: boolean; onChange: (value: string) => void }) {
  return <ParentInput label={label} value={value} editable={!busy} maxLength={6} keyboardType="number-pad"
    secureTextEntry autoComplete="off" importantForAutofill="no" onChangeText={text => onChange(text.replace(/[^0-9]/g, ''))} />;
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  artwork: { width: '100%', height: '100%' },
  error: { color: '#933927', fontSize: 15 },
  sheet: {
    width: '100%', gap: 12, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 18,
    borderRadius: 28, backgroundColor: '#17231ff2', borderWidth: 1, borderColor: '#fff7dc26',
    boxShadow: '0px 18px 45px #050b08a8',
  },
  handle: { alignSelf: 'center', width: 38, height: 4, borderRadius: 2, backgroundColor: '#e8d7b76b', marginBottom: 2 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  sheetTitleWrap: { flex: 1, gap: 1 },
  sheetEyebrow: { color: '#e3b967', fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase' },
  sheetTitle: { color: '#fff7e3', fontFamily: fonts.semibold, fontSize: 24, lineHeight: 29 },
});
