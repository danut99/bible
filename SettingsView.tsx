import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { strings, type Lang } from './i18n';
import { formatHour, type ReminderSettings } from './notifications';
import { fonts } from './Plush';
import { detailStyles } from './detailStyles';
import { QuietShieldSettings } from './QuietShieldSettings';
import { tovaAndroid } from './tovaAndroid';

export type SettingsSection = 'reminders' | 'shield' | 'general';

const sections: SettingsSection[] = tovaAndroid ? ['reminders', 'shield', 'general'] : ['reminders', 'general'];
const sectionLabels = {
  ro: { reminders: 'Remindere', shield: 'Blocare', general: 'General' },
  en: { reminders: 'Reminders', shield: 'Shield', general: 'General' },
} as const;

function adjustTime(hour: number, minute: number, deltaMinutes: number, minHour: number, maxHour: number) {
  const total = hour * 60 + minute + deltaMinutes;
  const clamped = Math.max(minHour * 60, Math.min(maxHour * 60 + 30, total));
  return { hour: Math.floor(clamped / 60), minute: clamped % 60 };
}

export function SettingsView({
  lang,
  settings,
  statusNote,
  currentMomentCompleted,
  section,
  onSectionChange,
  onChange,
  onReplayStory,
  onResetProgress,
  bellEnabled,
  onBellChange,
  embedded = false,
}: {
  lang: Lang;
  settings: ReminderSettings;
  statusNote: string | null;
  currentMomentCompleted: boolean;
  section: SettingsSection;
  onSectionChange: (section: SettingsSection) => void;
  onChange: (next: ReminderSettings) => void;
  onReplayStory?: () => void;
  onResetProgress: () => void;
  bellEnabled: boolean;
  onBellChange: (enabled: boolean) => void;
  embedded?: boolean;
}) {
  const t = strings[lang];
  const [confirmReset, setConfirmReset] = useState(false);

  function stepMorning(delta: number) {
    const next = adjustTime(settings.morningHour, settings.morningMinute, delta, 5, 11);
    onChange({ ...settings, morningHour: next.hour, morningMinute: next.minute });
  }

  function stepMidday(delta: number) {
    const next = adjustTime(settings.middayHour, settings.middayMinute, delta, 12, 17);
    onChange({ ...settings, middayHour: next.hour, middayMinute: next.minute });
  }

  function stepEvening(delta: number) {
    const next = adjustTime(settings.eveningHour, settings.eveningMinute, delta, 18, 23);
    onChange({ ...settings, eveningHour: next.hour, eveningMinute: next.minute });
  }

  return (
    <View style={styles.wrap}>
      {!embedded && <Text accessibilityRole="header" style={styles.heading}>{t.settingsLabel}</Text>}
      <View accessibilityRole="tablist" style={[styles.tabs, embedded && styles.embeddedTabs]}>
        {sections.map(value => (
          <Pressable
            key={value}
            accessibilityRole="tab"
            accessibilityState={{ selected: section === value }}
            onPress={() => onSectionChange(value)}
            style={[styles.tab, section === value && (embedded ? styles.embeddedTabSelected : styles.tabSelected)]}
          >
            <Text style={[styles.tabLabel, embedded && styles.embeddedTabLabel, section === value && styles.tabLabelSelected]}>
              {sectionLabels[lang][value]}
            </Text>
          </Pressable>
        ))}
      </View>

      {section === 'reminders' && <View style={[styles.card, embedded && styles.embeddedCard]}>
        <View style={styles.row}>
          <Text style={styles.rowTitle}>{t.settingsMorning}</Text>
          <Switch
            accessibilityLabel={t.settingsMorning}
            value={settings.morningEnabled}
            onValueChange={(value) => onChange({ ...settings, morningEnabled: value })}
            trackColor={{ false: '#dfd2ba', true: '#d6a45c' }}
            thumbColor="#fffaf0"
          />
        </View>

        {settings.morningEnabled && (
          <View style={styles.timeRow}>
            <Text style={styles.timeLabel}>{t.settingsTimeLabel}</Text>
            <View style={styles.stepper}>
              <Pressable accessibilityRole="button" accessibilityLabel={t.earlierA11y.replace('{moment}', t.settingsMorning)}
                hitSlop={8} onPress={() => stepMorning(-30)} style={styles.stepBtn}>
                <Text style={styles.stepBtnText}>−</Text>
              </Pressable>
              <Text style={styles.timeValue}>{formatHour(settings.morningHour, settings.morningMinute)}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={t.laterA11y.replace('{moment}', t.settingsMorning)}
                hitSlop={8} onPress={() => stepMorning(30)} style={styles.stepBtn}>
                <Text style={styles.stepBtnText}>+</Text>
              </Pressable>
            </View>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.rowTitle}>{t.settingsMidday}</Text>
          <Switch
            accessibilityLabel={t.settingsMidday}
            value={settings.middayEnabled}
            onValueChange={(value) => onChange({ ...settings, middayEnabled: value })}
            trackColor={{ false: '#dfd2ba', true: '#c9974d' }}
            thumbColor="#fffaf0"
          />
        </View>

        {settings.middayEnabled && (
          <View style={styles.timeRow}>
            <Text style={styles.timeLabel}>{t.settingsTimeLabel}</Text>
            <View style={styles.stepper}>
              <Pressable accessibilityRole="button" accessibilityLabel={t.earlierA11y.replace('{moment}', t.settingsMidday)}
                hitSlop={8} onPress={() => stepMidday(-30)} style={styles.stepBtn}>
                <Text style={styles.stepBtnText}>−</Text>
              </Pressable>
              <Text style={styles.timeValue}>{formatHour(settings.middayHour, settings.middayMinute)}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={t.laterA11y.replace('{moment}', t.settingsMidday)}
                hitSlop={8} onPress={() => stepMidday(30)} style={styles.stepBtn}>
                <Text style={styles.stepBtnText}>+</Text>
              </Pressable>
            </View>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.rowTitle}>{t.settingsEvening}</Text>
          <Switch
            accessibilityLabel={t.settingsEvening}
            value={settings.eveningEnabled}
            onValueChange={(value) => onChange({ ...settings, eveningEnabled: value })}
            trackColor={{ false: '#dfd2ba', true: '#566b51' }}
            thumbColor="#fffaf0"
          />
        </View>

        {settings.eveningEnabled && (
          <View style={styles.timeRow}>
            <Text style={styles.timeLabel}>{t.settingsTimeLabel}</Text>
            <View style={styles.stepper}>
              <Pressable accessibilityRole="button" accessibilityLabel={t.earlierA11y.replace('{moment}', t.settingsEvening)}
                hitSlop={8} onPress={() => stepEvening(-30)} style={styles.stepBtn}>
                <Text style={styles.stepBtnText}>−</Text>
              </Pressable>
              <Text style={styles.timeValue}>{formatHour(settings.eveningHour, settings.eveningMinute)}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={t.laterA11y.replace('{moment}', t.settingsEvening)}
                hitSlop={8} onPress={() => stepEvening(30)} style={styles.stepBtn}>
                <Text style={styles.stepBtnText}>+</Text>
              </Pressable>
            </View>
          </View>
        )}

        {(statusNote || Platform.OS === 'web') && (
          <Text style={styles.note}>
            {statusNote ?? t.settingsWebNote}
          </Text>
        )}
      </View>}

      {section === 'shield' && <QuietShieldSettings lang={lang} currentMomentCompleted={currentMomentCompleted} />}

      {section === 'general' && <View style={[styles.card, embedded && styles.embeddedCard]}>
        <View style={styles.row}>
          <Text style={[styles.rowTitle, styles.rowTitleFlexible]}>{t.settingsBell}</Text>
          <Switch
            value={bellEnabled}
            onValueChange={onBellChange}
            accessibilityLabel={t.settingsBell}
            trackColor={{ false: '#dfd2ba', true: '#d6a45c' }}
            thumbColor="#fffaf0"
          />
        </View>

        <View style={styles.divider} />

        {onReplayStory && (
          <>
            <Pressable accessibilityRole="button" onPress={onReplayStory} style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}>
              <Text style={styles.actionRowText}>{t.settingsReplay}</Text>
              <Text style={styles.actionRowArrow}>›</Text>
            </Pressable>
            <View style={styles.divider} />
          </>
        )}

        {!confirmReset ? (
          <Pressable accessibilityRole="button" onPress={() => setConfirmReset(true)} style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}>
            <Text style={styles.dangerText}>{t.settingsReset}</Text>
            <Text style={styles.actionRowArrow}>›</Text>
          </Pressable>
        ) : (
          <View style={styles.confirmBox}>
            <Text style={styles.confirmLabel}>{t.settingsConfirmReset}</Text>
            <View style={styles.confirmButtons}>
              <Pressable accessibilityRole="button" onPress={() => setConfirmReset(false)} style={styles.cancelPill}>
                <Text style={styles.cancelPillText}>{t.settingsCancel}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                style={styles.confirmPill}
              >
                <Text style={styles.confirmPillText}>{t.settingsConfirmYes}</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>}

      {!embedded && <Text style={styles.footer}>{t.settingsFooter}</Text>}
    </View>
  );
}

const settingsStyles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 16, backgroundColor: '#14261de6' },
  tab: { flex: 1, minHeight: 40, paddingHorizontal: 4, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  tabSelected: { backgroundColor: '#fcf2d9' },
  tabLabel: { color: '#f0dfbf', fontFamily: fonts.medium, fontSize: 15, textAlign: 'center' },
  tabLabelSelected: { color: '#32271c', fontFamily: fonts.semibold },
  embeddedTabs: { backgroundColor: '#eaeee5' },
  embeddedTabSelected: { backgroundColor: '#fffdf7', borderWidth: 1, borderColor: '#cdd9c8' },
  embeddedTabLabel: { color: '#293f32' },
  embeddedCard: { backgroundColor: '#fffdf7', borderColor: '#e7e4d8', boxShadow: 'none' },
  langRow: { flexDirection: 'row', gap: 10 },
  langBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: '#f1e5cd',
    alignItems: 'center',
  },
  langBtnActive: { backgroundColor: '#ebc278' },
  langBtnText: { color: '#6b5e50', fontFamily: fonts.medium, fontSize: 15 },
  langBtnTextActive: { color: '#3b2610', fontFamily: fonts.semibold },
  cardIntro: { color: '#6b5e50', fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingVertical: 2 },
  rowTitle: { color: '#2b221a', fontFamily: fonts.semibold, fontSize: 15.5 },
  rowTitleFlexible: { flex: 1 },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f3e8d2',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  timeLabel: { color: '#6b5e50', fontFamily: fonts.medium, fontSize: 14 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e5d4b4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBtnText: { color: '#3b2610', fontFamily: fonts.semibold, fontSize: 18, lineHeight: 20 },
  timeValue: { color: '#2b221a', fontFamily: fonts.semibold, fontSize: 16, minWidth: 48, textAlign: 'center' },
  note: { color: '#7b6e60', fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18 },
  dangerText: { color: '#9a4326', fontFamily: fonts.medium, fontSize: 15.5 },
  confirmBox: { gap: 10, paddingVertical: 4 },
  confirmLabel: { color: '#2b221a', fontFamily: fonts.medium, fontSize: 14.5 },
  confirmButtons: { flexDirection: 'row', gap: 10 },
  cancelPill: { flex: 1, paddingVertical: 9, borderRadius: 16, backgroundColor: '#ede1ca', alignItems: 'center' },
  cancelPillText: { color: '#5c4f41', fontFamily: fonts.medium, fontSize: 14 },
  confirmPill: { flex: 1, paddingVertical: 9, borderRadius: 16, backgroundColor: '#a8492a', alignItems: 'center' },
  confirmPillText: { color: '#fff8eb', fontFamily: fonts.semibold, fontSize: 14 },
  footer: { color: '#fcf2d980', fontFamily: fonts.regular, fontSize: 12.5, textAlign: 'center', marginTop: 2 },
});

const styles = { ...detailStyles, ...settingsStyles };
