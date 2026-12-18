import { useEffect, useRef, useState } from 'react';
import { AppState, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { detailStyles } from './detailStyles';
import type { Lang } from './i18n';
import { fonts, PlushButton } from './Plush';
import { tovaAndroid, type ShieldApp, type ShieldLimitsConfig, type ShieldLimitsState, type ShieldState } from './tovaAndroid';

const labels = {
  ro: {
    description: 'Dimineața, la prânz și seara, aplicațiile alese sunt puse pe pauză până închei momentul de liniște cu Dumnezeu.',
    choose: 'Alege aplicațiile',
    unavailable: 'Indisponibilă',
    usage: 'Acces la utilizare',
    usageBody: 'Tova află când deschizi una dintre aplicațiile alese.',
    overlay: 'Afișare peste alte aplicații',
    overlayBody: 'Tova afișează ecranul de pauză peste aplicația aleasă.',
    settingsHelp: 'Activează aceste permisiuni pentru Tova în setările Android.',
    start: 'Pornește Quiet Shield',
    stop: 'Oprește Quiet Shield',
    completed: 'Ai încheiat momentul acesta. Quiet Shield revine la următorul moment al zilei.',
    error: 'Quiet Shield nu a putut aplica modificarea. Încearcă din nou.',
    retry: 'Reîncearcă',
    later: 'Mai târziu',
    limitsTitle: 'Timp zilnic pentru fiecare aplicație',
    limitsHelp: 'Când timpul unei aplicații se termină, ea rămâne pe pauză. Fiecare episod nou din Biblia pe scurt cu răspunsuri corecte îți aduce timp în plus.',
    off: 'Fără limită', left: 'Rămas azi: {n} min',
    rewardMinutes: 'Minute pentru fiecare episod', rewardMax: 'Câte episoade pe zi',
    saveLimits: 'Salvează limitele', saved: 'Limitele au fost salvate.',
  },
  en: {
    description: 'Each morning, midday and evening, your selected apps stay paused until you finish that quiet moment with God.',
    choose: 'Choose apps',
    unavailable: 'Unavailable',
    usage: 'Usage access',
    usageBody: 'Tova can tell when you open one of your selected apps.',
    overlay: 'Display over other apps',
    overlayBody: 'Tova shows the pause screen over the app you selected.',
    settingsHelp: 'Enable these permissions for Tova in Android settings.',
    start: 'Start Quiet Shield',
    stop: 'Turn off Quiet Shield',
    completed: 'You finished this moment. Quiet Shield returns at the next moment of the day.',
    error: 'Quiet Shield could not apply the change. Try again.',
    retry: 'Retry',
    later: 'Maybe later',
    limitsTitle: 'Daily time per app',
    limitsHelp: 'When an app’s time runs out, it stays paused. Each new Bible in Brief episode with correct answers earns you more time.',
    off: 'No limit', left: 'Left today: {n} min',
    rewardMinutes: 'Minutes per episode', rewardMax: 'Episodes per day',
    saveLimits: 'Save limits', saved: 'Limits saved.',
  },
};

export function QuietShieldIntro({ lang, onContinue, onClose }: {
  lang: Lang;
  onContinue: () => void;
  onClose: () => void;
}) {
  return (
    <Modal animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <ScrollView style={styles.dialog} bounces={false} keyboardShouldPersistTaps="handled">
          <QuietShieldSettings lang={lang} currentMomentCompleted={false} onContinue={onContinue} onClose={onClose} />
        </ScrollView>
      </View>
    </Modal>
  );
}

export function QuietShieldSettings({ lang, currentMomentCompleted, onContinue, onClose }: {
  lang: Lang;
  currentMomentCompleted: boolean;
  onContinue?: () => void;
  onClose?: () => void;
}) {
  const native = tovaAndroid;
  const t = labels[lang];
  const [settings, setSettings] = useState<ShieldState | null>(null);
  const [apps, setApps] = useState<ShieldApp[]>([]);
  const [busy, setBusy] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const pending = useRef(false);
  const refreshVersion = useRef(0);

  useEffect(() => {
    if (!native) return;
    let active = true;
    function refresh() {
      if (!native || pending.current) return;
      const version = ++refreshVersion.current;
      Promise.all([native.getShieldState(), native.getShieldApps()]).then(([next, choices]) => {
        if (!active || pending.current || version !== refreshVersion.current) return;
        setSettings(next);
        setApps(choices);
        setHasError(false);
      }).catch(() => {
        if (active && version === refreshVersion.current) setHasError(true);
      });
    }
    refresh();
    const appState = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    const focus = AppState.addEventListener('focus', refresh);
    return () => {
      active = false;
      appState.remove();
      focus.remove();
    };
  }, [native, loadAttempt]);

  if (!native) return null;
  const android = native;
  const selected = settings?.selectedApps ?? [];
  const needsPermissions = settings && (!settings.usageAccess || !settings.overlayAccess);
  const canStart = settings && !needsPermissions &&
    apps.some(app => app.installed && app.packages.some(packageName => selected.includes(packageName)));

  async function perform(action: () => Promise<unknown>) {
    if (pending.current) return;
    pending.current = true;
    refreshVersion.current++;
    setBusy(true);
    setHasError(false);
    try {
      await action();
    } catch {
      setHasError(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function toggleApp(app: ShieldApp) {
    const checked = app.packages.some(packageName => selected.includes(packageName));
    const next = checked
      ? selected.filter(packageName => !app.packages.includes(packageName))
      : [...selected, ...app.packages];
    void perform(async () => {
      const updated = await android.setShieldApps(next);
      setSettings(previous => previous && {
        ...previous,
        selectedApps: updated,
        running: previous.running && updated.length > 0,
      });
    });
  }

  function toggleShield() {
    void perform(async () => {
      if (settings?.running) {
        await android.stopShield();
        setSettings(previous => previous && { ...previous, running: false });
      } else {
        const started = await android.startShield();
        if (!started) {
          setSettings(await android.getShieldState());
          setHasError(true);
          return;
        }
        setSettings(previous => previous && { ...previous, running: true });
      }
    });
  }

  return (
    <View style={[detailStyles.card, onContinue && styles.intro]}>
      <Text accessibilityRole="header" style={styles.title}>Quiet Shield</Text>
      <Text style={styles.description}>{t.description}</Text>

      {!!needsPermissions && (
        <View style={styles.permissions}>
          <Text style={styles.note}>{t.settingsHelp}</Text>
          {!settings.usageAccess && (
            <PermissionRow title={t.usage} description={t.usageBody} disabled={busy} onPress={() => void perform(() => android.openUsageAccess())} />
          )}
          {!settings.overlayAccess && (
            <PermissionRow title={t.overlay} description={t.overlayBody} disabled={busy} onPress={() => void perform(() => android.openOverlayAccess())} />
          )}
        </View>
      )}

      {onContinue ? (
        <>
          <PlushButton label={t.choose} onPress={onContinue} disabled={busy} />
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.dismiss}>
            <Text style={detailStyles.actionRowText}>{t.later}</Text>
          </Pressable>
        </>
      ) : settings && (
        <>
          <View style={styles.appList}>
            {apps.map(app => {
              const checked = app.packages.some(packageName => selected.includes(packageName));
              const disabled = busy || !app.installed;
              return (
                <Pressable
                  key={app.label}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked, disabled }}
                  disabled={disabled}
                  onPress={() => toggleApp(app)}
                  style={styles.appRow}
                >
                  <Text style={styles.appLabel}>{app.label}</Text>
                  {app.installed
                    ? <Text style={styles.checkmark}>{checked ? '✓' : '○'}</Text>
                    : <Text style={styles.note}>{t.unavailable}</Text>}
                </Pressable>
              );
            })}
          </View>
          <PlushButton
            label={settings.running ? t.stop : t.start}
            onPress={toggleShield}
            disabled={busy || (!settings.running && !canStart)}
            tone={settings.running ? 'moss' : 'honey'}
          />
          {currentMomentCompleted && settings.running && <Text style={styles.note}>{t.completed}</Text>}
          {android.getShieldLimits && (
            <ShieldLimitsEditor lang={lang} apps={apps.filter(app => app.installed && app.packages.some(name => selected.includes(name)))}
              busy={busy} perform={perform} />
          )}
        </>
      )}
      {hasError && (
        <>
          <Text accessibilityLiveRegion="polite" style={styles.error}>{t.error}</Text>
          {!settings && <PlushButton label={t.retry} onPress={() => setLoadAttempt(value => value + 1)} />}
        </>
      )}
    </View>
  );
}

const limitChoices = [0, 15, 30, 60, 120];

function ShieldLimitsEditor({ lang, apps, busy, perform }: {
  lang: Lang; apps: ShieldApp[]; busy: boolean; perform: (action: () => Promise<unknown>) => Promise<void>;
}) {
  const t = labels[lang];
  const android = tovaAndroid!;
  const [state, setState] = useState<ShieldLimitsState | null>(null);
  const [draft, setDraft] = useState<ShieldLimitsConfig | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    android.getShieldLimits?.().then(next => {
      if (!active) return;
      setState(next);
      setDraft({ limits: next.limits, rewardMinutes: next.rewardMinutes, rewardMax: next.rewardMax });
    }).catch(() => undefined);
    return () => { active = false; };
  }, [android]);

  if (!draft || !apps.length) return null;
  const current = draft;

  function update(change: Partial<ShieldLimitsConfig>) {
    setSaved(false);
    setDraft({ ...current, ...change });
  }

  function setLimit(label: string, minutes: number) {
    const limits = { ...current.limits };
    if (minutes) limits[label] = minutes;
    else delete limits[label];
    update({ limits });
  }

  function save() {
    void perform(async () => {
      const visible = Object.fromEntries(Object.entries(current.limits).filter(([label]) => apps.some(app => app.label === label)));
      const next = await android.setShieldLimits!(JSON.stringify({ ...current, limits: visible }));
      setState(next);
      setSaved(true);
    });
  }

  return (
    <View style={styles.limits}>
      <Text accessibilityRole="header" style={styles.limitsTitle}>{t.limitsTitle}</Text>
      <Text style={styles.note}>{t.limitsHelp}</Text>
      {apps.map(app => {
        const value = current.limits[app.label] ?? 0;
        const left = state?.remaining[app.label];
        return (
          <View key={app.label} style={styles.limitApp}>
            <Text style={styles.appLabel}>{app.label}</Text>
            <View accessibilityRole="radiogroup" accessibilityLabel={app.label} style={styles.pills}>
              {limitChoices.map(minutes => (
                <Pill key={minutes} label={minutes ? `${minutes} min` : t.off} selected={value === minutes}
                  disabled={busy} onPress={() => setLimit(app.label, minutes)} />
              ))}
            </View>
            {left !== undefined && state?.limits[app.label] === value && (
              <Text style={styles.note}>{t.left.replace('{n}', String(Math.ceil(left / 60_000)))}</Text>
            )}
          </View>
        );
      })}
      {Object.keys(current.limits).length > 0 && (
        <>
          <Text style={styles.appLabel}>{t.rewardMinutes}</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel={t.rewardMinutes} style={styles.pills}>
            {[10, 15, 20, 30].map(minutes => (
              <Pill key={minutes} label={`${minutes} min`} selected={current.rewardMinutes === minutes} disabled={busy}
                onPress={() => update({ rewardMinutes: minutes })} />
            ))}
          </View>
          <Text style={styles.appLabel}>{t.rewardMax}</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel={t.rewardMax} style={styles.pills}>
            {[1, 2, 3].map(max => (
              <Pill key={max} label={String(max)} selected={current.rewardMax === max} disabled={busy}
                onPress={() => update({ rewardMax: max })} />
            ))}
          </View>
        </>
      )}
      <PlushButton label={t.saveLimits} tone="moss" onPress={save} disabled={busy} />
      {saved && <Text accessibilityLiveRegion="polite" style={styles.note}>{t.saved}</Text>}
    </View>
  );
}

function Pill({ label, selected, disabled, onPress }: { label: string; selected: boolean; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected, disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.pill, selected && styles.pillSelected, pressed && detailStyles.pressed]}>
      <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function PermissionRow({ title, description, disabled, onPress }: {
  title: string;
  description: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={styles.permission}>
      <View style={styles.permissionCopy}>
        <Text style={styles.appLabel}>{title}</Text>
        <Text style={styles.note}>{description}</Text>
      </View>
      <Text style={detailStyles.actionRowArrow}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  limits: { gap: 10, paddingTop: 6 },
  limitsTitle: { color: '#2b221a', fontFamily: fonts.semibold, fontSize: 18, lineHeight: 23 },
  limitApp: { gap: 6 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: { minHeight: 40, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12,
    borderRadius: 20, borderWidth: 1, borderColor: '#d9c7a4', backgroundColor: '#fffaf0' },
  pillSelected: { borderColor: '#6f8f63', backgroundColor: '#e5eee2' },
  pillText: { color: '#4b3a26', fontFamily: fonts.medium, fontSize: 14 },
  pillTextSelected: { color: '#2f4a2b', fontFamily: fonts.semibold },
  backdrop: { flex: 1, backgroundColor: '#0a1512b3', justifyContent: 'center', alignItems: 'center', padding: 18 },
  dialog: { flexGrow: 0, width: '100%', maxWidth: 430, maxHeight: '85%' },
  intro: { padding: 20, gap: 12 },
  title: { color: '#2b221a', fontFamily: fonts.semibold, fontSize: 23, lineHeight: 28 },
  description: { color: '#584a3a', fontFamily: fonts.regular, fontSize: 15, lineHeight: 20 },
  note: { color: '#6b5e50', fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  error: { color: '#9a4326', fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  permissions: { gap: 6 },
  permission: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  permissionCopy: { flex: 1 },
  dismiss: { alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  appList: { backgroundColor: '#f3e8d2', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 4 },
  appRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  appLabel: { color: '#2b221a', fontFamily: fonts.medium, fontSize: 15 },
  checkmark: { color: '#405745', fontFamily: fonts.semibold, fontSize: 19, minWidth: 24, textAlign: 'center' },
});
