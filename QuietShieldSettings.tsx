import { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { detailStyles } from './detailStyles';
import type { Lang } from './i18n';
import { fonts, PlushButton } from './Plush';
import { tovaAndroid, type ShieldApp, type ShieldState } from './tovaAndroid';

const labels = {
  ro: {
    description: 'Alege ce aplicații să pună pe pauză până închei un Răgaz zilnic.',
    choose: 'Alege aplicațiile',
    hide: 'Închide lista',
    empty: 'Nu am găsit aplicații disponibile.',
    usage: 'Acordă acces la utilizare',
    overlay: 'Permite afișarea peste aplicații',
    start: 'Pornește Quiet Shield',
    stop: 'Oprește Quiet Shield',
    active: 'Activ',
    completed: 'Ai încheiat deja un Răgaz azi. Quiet Shield se aplică din nou mâine cât timp este activ.',
    error: 'Quiet Shield nu a putut aplica modificarea. Încearcă din nou.',
  },
  en: {
    description: 'Choose which apps to pause until you finish a daily moment.',
    choose: 'Choose apps',
    hide: 'Close app list',
    empty: 'There are no apps available to select.',
    usage: 'Grant usage access',
    overlay: 'Allow display over other apps',
    start: 'Start Quiet Shield',
    stop: 'Turn off Quiet Shield',
    active: 'Active',
    completed: 'You already finished a moment today. Quiet Shield resumes tomorrow while it stays on.',
    error: 'Quiet Shield could not apply the change. Try again.',
  },
};

export function QuietShieldSettings({ lang, completedToday }: { lang: Lang; completedToday: boolean }) {
  const native = tovaAndroid;
  const t = labels[lang];
  const [settings, setSettings] = useState<ShieldState | null>(null);
  const [apps, setApps] = useState<ShieldApp[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hasError, setHasError] = useState(false);
  const pending = useRef(false);

  useEffect(() => {
    if (!native) return;
    let active = true;
    function refresh() {
      if (!native || pending.current) return;
      Promise.all([native.getShieldState(), native.getShieldApps()]).then(([next, choices]) => {
        if (!active || pending.current) return;
        setSettings(next);
        setApps(choices);
        setHasError(false);
      }).catch(() => {
        if (active) setHasError(true);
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
  }, [native]);

  if (!native) return null;
  const android = native;
  const selected = settings?.selectedApps ?? [];
  const selectedLabels = apps.filter(app => selected.includes(app.packageName)).map(app => app.label);
  const canStart = Boolean(settings?.usageAccess && settings.overlayAccess && selected.length > 0);

  async function perform(action: () => Promise<unknown>) {
    if (pending.current) return;
    pending.current = true;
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

  function toggleApp(packageName: string) {
    const next = selected.includes(packageName)
      ? selected.filter(value => value !== packageName)
      : [...selected, packageName];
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
        setExpanded(false);
      }
    });
  }

  return (
    <View style={detailStyles.card}>
      <Text style={detailStyles.eyebrow}>Quiet Shield{settings?.running ? ' · ' + t.active : ''}</Text>
      <Text style={styles.description}>{t.description}</Text>

      {!!settings && (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded }}
            onPress={() => setExpanded(value => !value)}
            style={detailStyles.actionRow}
          >
            <Text style={detailStyles.actionRowText}>{expanded ? t.hide : t.choose}</Text>
            <Text style={detailStyles.actionRowArrow}>{expanded ? '−' : '+'}</Text>
          </Pressable>
          {!expanded && selectedLabels.length > 0 && (
            <Text style={styles.note}>{selectedLabels.join(' · ')}</Text>
          )}
          {expanded && (
            <View style={styles.appList}>
              {apps.length === 0 && <Text style={styles.note}>{t.empty}</Text>}
              {apps.map(app => {
                const checked = selected.includes(app.packageName);
                return (
                  <Pressable
                    key={app.packageName}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked, disabled: busy }}
                    disabled={busy}
                    onPress={() => toggleApp(app.packageName)}
                    style={styles.appRow}
                  >
                    <Text style={styles.appLabel}>{app.label}</Text>
                    <Text style={styles.checkmark}>{checked ? '✓' : '○'}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {!settings.usageAccess && (
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => void perform(() => native.openUsageAccess())} style={detailStyles.actionRow}>
              <Text style={detailStyles.actionRowText}>{t.usage}</Text>
              <Text style={detailStyles.actionRowArrow}>›</Text>
            </Pressable>
          )}
          {!settings.overlayAccess && (
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => void perform(() => native.openOverlayAccess())} style={detailStyles.actionRow}>
              <Text style={detailStyles.actionRowText}>{t.overlay}</Text>
              <Text style={detailStyles.actionRowArrow}>›</Text>
            </Pressable>
          )}

          <PlushButton
            label={settings.running ? t.stop : t.start}
            onPress={toggleShield}
            disabled={busy || (!settings.running && !canStart)}
            tone={settings.running ? 'moss' : 'honey'}
          />
          {completedToday && settings.running && <Text style={styles.note}>{t.completed}</Text>}
        </>
      )}
      {hasError && <Text accessibilityLiveRegion="polite" style={styles.error}>{t.error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  description: { color: '#584a3a', fontFamily: fonts.regular, fontSize: 15, lineHeight: 20 },
  note: { color: '#6b5e50', fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  error: { color: '#9a4326', fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  appList: { backgroundColor: '#f3e8d2', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 },
  appRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  appLabel: { flex: 1, color: '#2b221a', fontFamily: fonts.medium, fontSize: 15 },
  checkmark: { color: '#405745', fontFamily: fonts.semibold, fontSize: 19, minWidth: 24, textAlign: 'center' },
});
