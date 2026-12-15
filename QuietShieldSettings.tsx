import { useEffect, useRef, useState } from 'react';
import { AppState, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { detailStyles } from './detailStyles';
import type { Lang } from './i18n';
import { fonts, PlushButton } from './Plush';
import { tovaAndroid, type ShieldApp, type ShieldState } from './tovaAndroid';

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
