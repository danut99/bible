import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BibleReaderLink } from './BibleReader';
import { detailStyles } from './detailStyles';
import type { Lang } from './i18n';
import { getChildFeed, taskLabel, type ParentsChildState } from './parents';
import { externalStatusLabel, parentsStyles } from './ParentsControls';
import { parentsLabels } from './ParentsLabels';
import { fonts, PlushButton } from './Plush';

export function ParentsChildCards({ lang, state, onTask }: {
  lang: Lang; state: ParentsChildState; onTask: () => void;
}) {
  const t = parentsLabels[lang];
  const { config, externalStatus, tovaStatus, tovaRemaining } = state;
  const task = config.external?.task;
  const hasTime = tovaStatus !== 'allowed' || tovaRemaining !== null;
  const hasExternal = !!task && externalStatus !== 'off';
  const needsTask = externalStatus === 'task' || (tovaStatus !== 'allowed' && !state.externalTaskDone);
  return (
    <>
      {(hasTime || hasExternal) && (
        <View style={detailStyles.card}>
          <Text accessibilityRole="header" style={parentsStyles.subtitle}>{t.time}</Text>
          {tovaStatus === 'outside' && <Text style={parentsStyles.body}>{t.tovaOutside}</Text>}
          {tovaStatus === 'exhausted' && <Text style={parentsStyles.body}>{t.tovaExhausted}</Text>}
          {tovaStatus === 'allowed' && tovaRemaining !== null &&
            <Text style={parentsStyles.body}>{t.tovaRemaining} · {Math.ceil(tovaRemaining / 60_000)}</Text>}
          {hasTime && hasExternal && <View style={detailStyles.divider} />}
          {hasExternal && (
            <>
              <Text style={parentsStyles.body}>{t.external} · {externalStatusLabel(externalStatus, lang)}</Text>
              {needsTask && (
                <>
                  <Text style={parentsStyles.body}>{taskLabel(task, lang)}</Text>
                  {task.kind === 'manual' ? <Text style={parentsStyles.body}>{t.manualWait}</Text>
                    : <PlushButton label={t.openTask} onPress={onTask} />}
                </>
              )}
              {externalStatus === 'allowed' &&
                <Text style={parentsStyles.body}>{t.externalRemaining} · {Math.ceil(state.externalRemaining / 60_000)}</Text>}
              {externalStatus === 'exhausted' && state.nextReset > 0 &&
                <Text style={parentsStyles.body}>{t.resets} · {new Date(state.nextReset).toLocaleString(lang, { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</Text>}
            </>
          )}
        </View>
      )}
    </>
  );
}

export function ParentsStoryTile({ kind, label, title, action, status, onPress }: {
  kind: 'daily'; label: string; title?: string; action: string; status?: string; onPress: () => void;
}) {
  const palette = storyTileColors[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title ? `${action} · ${title}` : action}
      accessibilityHint={status}
      onPress={onPress}
      style={({ pressed }) => [styles.readingTile, { borderColor: palette.border, backgroundColor: pressed ? palette.pressed : palette.surface }]}
    >
      <View accessible={false} style={[styles.readingIcon, { backgroundColor: palette.icon }]} pointerEvents="none">
        <Svg width={23} height={23} viewBox="0 0 24 24" fill="none" stroke={palette.accent} strokeWidth="1.7"
          strokeLinecap="round" strokeLinejoin="round">
          <Path d="M12 6.5C9.6 4.7 6.9 4.2 3.5 5.2v13c3.4-1 6.1-.5 8.5 1.3 2.4-1.8 5.1-2.3 8.5-1.3v-13c-3.4-1-6.1-.5-8.5 1.3Zm0 0v13m-5.8-11 2.7.7m-2.7 2.8 2.7.7m6.2-3.5 2.7-.7m-2.7 4.2 2.7-.7" />
        </Svg>
      </View>
      <View style={styles.readingCopy}>
        <Text style={[styles.readingLabel, { color: palette.accent }]}>{label}</Text>
        {title && <Text style={[styles.readingTitle, { color: palette.title }]}>{title}</Text>}
        {status && <Text style={styles.readingStatus}>{status}</Text>}
      </View>
      <View accessible={false} style={[styles.readingArrow, { backgroundColor: palette.arrow }]} pointerEvents="none">
        <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke={palette.accent} strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <Path d="m9 6 6 6-6 6" />
        </Svg>
      </View>
    </Pressable>
  );
}

const storyTileColors = {
  daily: { surface: '#fcf2d9', border: '#fff8e4', pressed: '#f5e4bd', icon: '#f2dfb6', arrow: '#ebc278', accent: '#674921', title: '#35291d' },
};

const styles = StyleSheet.create({
  readingTile: {
    width: '100%',
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 22,
    borderWidth: 1,
    boxShadow: '0px 6px 16px #0a141040',
  },
  readingIcon: { width: 43, height: 43, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  readingCopy: { flex: 1, gap: 1 },
  readingLabel: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 17 },
  readingTitle: { fontFamily: fonts.semibold, fontSize: 21, lineHeight: 25 },
  readingStatus: { color: '#496043', fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  readingArrow: { width: 33, height: 33, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});

export function ParentsReading({ lang, storyId, onReadBible, onFinish }: {
  lang: Lang; storyId: string; onReadBible?: (reference: string) => void; onFinish?: () => Promise<void>;
}) {
  const t = parentsLabels[lang];
  const item = getChildFeed(lang).find(story => story.id === storyId);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!item) return null;

  async function finish() {
    if (!onFinish || busy) return;
    setBusy(true);
    setFailed(false);
    try { await onFinish(); } catch { setFailed(true); } finally { setBusy(false); }
  }

  return (
    <View style={detailStyles.card}>
      <Text accessibilityRole="header" style={parentsStyles.title}>{item.title}</Text>
      {item.subtitle && <Text style={parentsStyles.subtitle}>{item.subtitle}</Text>}
      <Text style={parentsStyles.body}>{item.body}</Text>
      <Text style={parentsStyles.body}>{item.thought}</Text>
      {onReadBible && <BibleReaderLink reference={item.reference} lang={lang} label={t.readBibleStory} onRead={onReadBible} />}
      {onFinish && <PlushButton label={t.finishActivity} disabled={busy} onPress={() => void finish()} />}
      {failed && <Text accessibilityLiveRegion="polite" style={parentsStyles.body}>{t.error}</Text>}
    </View>
  );
}
