import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BibleReaderLink } from './BibleReader';
import { detailStyles } from './detailStyles';
import type { Lang } from './i18n';
import { getChildFeed, overviewRewardMax, taskLabel, type ParentsChildState } from './parents';
import { externalStatusLabel, parentsStyles } from './ParentsControls';
import { parentsLabels } from './ParentsLabels';
import { decorativeSvgProps, fonts, PlushButton } from './Plush';

export function hasChildTimeSettings(state: ParentsChildState) {
  return state.externalStatus !== 'off';
}

export function ChildHomeButton({ kind, label, description, compact = false, hint, unread, onPress }: {
  kind: keyof typeof activityTones | 'time'; label: string; description?: string; compact?: boolean;
  hint?: string; unread?: boolean; onPress: () => void;
}) {
  const tone = kind === 'time' ? null : activityTones[kind];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} onPress={onPress}
      style={({ pressed }) => [styles.homeButton, compact && styles.homeButtonCompact, !tone && styles.homeButtonAuxiliary,
        tone && { backgroundColor: tone.colors[1], borderColor: tone.edge, borderBottomColor: tone.shadow,
          boxShadow: `0px 0px 9px ${tone.glow}, 0px 4px 8px #0a141040` },
        pressed && styles.homeButtonPressed]}>
      {tone && (
        <>
          <LinearGradient pointerEvents="none" colors={tone.colors} locations={[0, 0.53, 1]} style={styles.activityFace} />
          <LinearGradient pointerEvents="none" colors={[tone.highlight, '#ffffff00']} style={styles.activityHighlight} />
        </>
      )}
      {kind === 'time' ? (
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#f0c983" strokeWidth={1.7}
          strokeLinecap="round" strokeLinejoin="round" {...decorativeSvgProps}>
          <Path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-15v5l3 2" />
        </Svg>
      ) : kind === 'bible' ? <OverviewIcon size={compact ? 40 : 50} /> : <StorybookIcon kind={kind} size={compact ? 42 : 55} />}
      <View style={styles.homeButtonCopy}>
        <Text style={[styles.homeButtonLabel, tone && { color: tone.ink }]}>{label}</Text>
        {description && !compact && <Text style={[styles.homeButtonDescription, tone && { color: tone.ink }]}>{description}</Text>}
      </View>
      {unread && <View style={styles.unreadDot} accessible={false} />}
    </Pressable>
  );
}

const overviewArt = require('./assets/onboarding/bible-overview.png');

// The lower-left panel of the Bible in Brief artwork shows Tova walking toward Noah's ark.
function OverviewIcon({ size }: { size: number }) {
  return (
    <View accessible={false} pointerEvents="none"
      style={{ width: size, height: size, margin: 2, overflow: 'hidden', borderRadius: size / 2, borderWidth: 2, borderColor: '#f3ecff' }}>
      <Image source={overviewArt} resizeMode="stretch" accessible={false}
        style={{ position: 'absolute', width: size * 2, height: size * 2, left: 0, top: -size }} />
    </View>
  );
}

const spriteCells = { story: [0, 0], prayer: [1, 0], stories: [2, 0], letter: [0, 1], together: [1, 1] } as const;
const storybookIcons = require('./assets/onboarding/parents-storybook-icons.png');

function StorybookIcon({ kind, size }: { kind: keyof typeof spriteCells; size: number }) {
  const [column, row] = spriteCells[kind];
  return (
    <View accessible={false} pointerEvents="none" style={{ width: size, height: size, overflow: 'hidden' }}>
      <Image source={storybookIcons} resizeMode="stretch" accessible={false}
        style={{ position: 'absolute', width: size * 3, height: size * 2, left: -column * size, top: -row * size }} />
    </View>
  );
}

const activityTones = {
  prayer: { colors: ['#ffcf6a', '#f8b840', '#eda233'], edge: '#dc9f40', shadow: '#af7327', glow: '#ffc04d55', highlight: '#ffda8180', ink: '#4d2e10' },
  stories: { colors: ['#93dc9b', '#76c786', '#65b577'], edge: '#6db784', shadow: '#448453', glow: '#8de8a04f', highlight: '#b4efaa65', ink: '#183f26' },
  letter: { colors: ['#7bd4e9', '#60c6dc', '#4bb0ca'], edge: '#54acc2', shadow: '#287f97', glow: '#78d8ef50', highlight: '#a2e8ef65', ink: '#173f50' },
  together: { colors: ['#ffa991', '#fb947b', '#ef7f65'], edge: '#e48b72', shadow: '#b95a47', glow: '#ff9d8353', highlight: '#ffbc9b65', ink: '#592719' },
  bible: { colors: ['#c9b6ec', '#b49dde', '#9f87cc'], edge: '#9c85c6', shadow: '#6a5596', glow: '#c2a8f450', highlight: '#ddd0f865', ink: '#2d1f4d' },
} as const;

export function ParentsChildCards({ lang, state, onTask }: {
  lang: Lang; state: ParentsChildState; onTask: () => void;
}) {
  const t = parentsLabels[lang];
  const { config, externalStatus } = state;
  const task = config.external?.task;
  if (!task || externalStatus === 'off') return null;
  return (
    <View style={detailStyles.card}>
      <Text accessibilityRole="header" style={parentsStyles.subtitle}>{t.time}</Text>
      <Text style={parentsStyles.body}>{externalStatusLabel(externalStatus, lang)}</Text>
      {externalStatus === 'lesson' && <PlushButton label={t.openLesson} onPress={onTask} />}
      {externalStatus === 'task' && (
        <>
          <Text style={parentsStyles.body}>{taskLabel(task, lang)}</Text>
          {task.kind === 'overview' && (
            <Text style={parentsStyles.body}>
              {t.overviewProgress.replace('{n}', String(state.externalProgress ?? 0)).replace('{total}', String(task.max ?? overviewRewardMax))}
            </Text>
          )}
          {task.kind === 'manual' ? <Text style={parentsStyles.body}>{t.manualWait}</Text>
            : <PlushButton label={task.kind === 'overview' ? t.openOverview : t.openTask} onPress={onTask} />}
          {task.kind === 'family' && <Text style={parentsStyles.body}>{t.manualWait}</Text>}
        </>
      )}
      {externalStatus === 'allowed' &&
        <Text style={parentsStyles.body}>{t.externalRemaining} · {Math.ceil(state.externalRemaining / 60_000)}</Text>}
      {externalStatus === 'exhausted' && state.nextReset > 0 &&
        <Text style={parentsStyles.body}>{t.resets} · {new Date(state.nextReset).toLocaleString(lang, { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</Text>}
    </View>
  );
}

export function ParentsStoryTile({ label, title, action, status, onPress, listenLabel, listening, progress, onListen, compact = false }: {
  label: string; title: string; action: string; status?: string; onPress: () => void;
  listenLabel: string; listening: boolean; progress: number; onListen: () => void; compact?: boolean;
}) {
  return (
    <View style={[styles.readingTile, compact && styles.readingTileCompact]}>
      <LinearGradient pointerEvents="none" colors={['#fff8e4', '#faedcc']} style={styles.readingFace} />
      <Pressable accessibilityRole="button" accessibilityLabel={`${action} · ${title}`} accessibilityHint={status} onPress={onPress}
        style={({ pressed }) => [styles.readingMain, compact && styles.readingMainCompact, pressed && styles.readingTilePressed]}>
        <View style={[styles.readingCrest, compact && styles.readingCrestCompact]} pointerEvents="none" accessible={false}>
          <Svg width="100%" height="100%" viewBox="0 0 84 78" style={StyleSheet.absoluteFill} {...decorativeSvgProps}>
            <Path d="M4 57V37c0-9 6-16 15-17 1-7 8-13 16-13 5 0 9 2 12 5 4-4 10-5 15-3 6 2 10 7 11 13 5 3 8 8 8 14v21Z" fill="#fff5dc" />
            <Path d="M4 55V37c0-9 6-16 15-17 1-7 8-13 16-13 5 0 9 2 12 5 4-4 10-5 15-3 6 2 10 7 11 13 5 3 8 8 8 14v19"
              fill="none" stroke="#dfbf88" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
          <StorybookIcon kind="story" size={compact ? 55 : 76} />
        </View>
        <LinearGradient colors={['#ffe3a2', '#f4b757']} style={[styles.readingRibbon, compact && styles.readingRibbonCompact]} pointerEvents="none">
          <Text style={styles.readingLabel}>{label}</Text>
        </LinearGradient>
        <View style={styles.readingCopy}>
          <Text style={styles.readingTitle}>{title}</Text>
          <View style={styles.readingTrack} accessible={false}>
            <LinearGradient colors={['#ebc278', '#ce934b']} style={[styles.readingFill, { width: `${100 * (status && !listening ? 1 : progress)}%` }]} />
          </View>
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={listenLabel} accessibilityState={{ selected: listening }}
        onPress={onListen} style={({ pressed }) => [styles.listenButton, pressed && styles.listenButtonPressed]}>
        <LinearGradient pointerEvents="none" colors={['#418950', '#266438']} style={styles.listenFace} />
        <View style={styles.listenContent} pointerEvents="none">
          <View style={listening ? styles.stopGlyph : styles.playGlyph} accessible={false} />
          <Text style={styles.listenLabel}>{listenLabel}</Text>
        </View>
        {!!status && (
          <View style={styles.readingDone} accessible={false} pointerEvents="none">
            <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="#fff8eb" strokeWidth={2.7} strokeLinecap="round" strokeLinejoin="round">
              <Path d="m5 12 4 4L19 6" />
            </Svg>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  homeButton: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    minHeight: 73, minWidth: 0, paddingHorizontal: 9, paddingVertical: 5, gap: 6, overflow: 'hidden',
    borderRadius: 17, borderWidth: 2, borderBottomWidth: 4, backgroundColor: '#566b51', boxShadow: '0px 4px 10px #0a141040',
  },
  homeButtonCompact: { minHeight: 58, paddingHorizontal: 6 },
  homeButtonAuxiliary: { minHeight: 48, justifyContent: 'center', backgroundColor: '#22372f', borderColor: '#fcf2d930' },
  homeButtonPressed: { opacity: 0.83, transform: [{ translateY: 1 }] },
  activityFace: { ...StyleSheet.absoluteFill, borderRadius: 14 },
  activityHighlight: { position: 'absolute', top: 0, left: 3, right: 3, height: 16, borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  homeButtonCopy: { flexShrink: 1, minWidth: 0, gap: 1 },
  homeButtonLabel: { color: '#fff8e7', fontFamily: fonts.semibold, fontSize: 16, lineHeight: 19 },
  homeButtonDescription: { color: '#fff8e7', fontFamily: fonts.medium, fontSize: 12, lineHeight: 14 },
  unreadDot: { position: 'absolute', top: 6, right: 6, width: 6, height: 6, borderRadius: 3, backgroundColor: '#be8e47' },
  readingTile: {
    width: '100%',
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 17,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#f2dfb6',
    borderBottomColor: '#be8e47',
    backgroundColor: '#fcf2d9',
    boxShadow: '0px 6px 16px #0a141040',
  },
  readingTileCompact: { minHeight: 74 },
  readingFace: { ...StyleSheet.absoluteFill, borderRadius: 14 },
  readingMain: { flex: 1, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center',
    minWidth: 0, paddingLeft: 87, paddingTop: 10, paddingBottom: 9, borderTopLeftRadius: 15, borderBottomLeftRadius: 15 },
  readingMainCompact: { paddingLeft: 62, paddingTop: 10, paddingBottom: 7 },
  readingTilePressed: { backgroundColor: '#f5e4bd' },
  readingCopy: { flex: 1, minWidth: 0, gap: 4 },
  readingCrest: { position: 'absolute', width: 85, height: 83, left: -2, top: -19, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  readingCrestCompact: { width: 61, height: 67, top: -14 },
  readingRibbon: { position: 'absolute', top: -14, left: 61, paddingLeft: 26, paddingRight: 13, minHeight: 24,
    justifyContent: 'center', zIndex: 1, borderRadius: 12, borderWidth: 1, borderColor: '#cb8b3e', borderBottomWidth: 2 },
  readingRibbonCompact: { left: 43, paddingLeft: 19, paddingRight: 10 },
  readingLabel: { color: '#60381c', fontFamily: fonts.semibold, textTransform: 'uppercase', fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
  readingTitle: { color: '#754421', fontFamily: fonts.semibold, fontSize: 20, lineHeight: 23 },
  readingTrack: { width: '88%', maxWidth: 204, height: 5, borderRadius: 3, overflow: 'hidden', backgroundColor: '#e8d1a7' },
  readingFill: { height: '100%', borderRadius: 3 },
  listenButton: { alignItems: 'center', justifyContent: 'center', minHeight: 44,
    marginHorizontal: 7, paddingHorizontal: 9, borderRadius: 15, borderWidth: 1, borderBottomWidth: 3,
    borderColor: '#4f955a', borderBottomColor: '#225737', backgroundColor: '#397f47', boxShadow: '0px 2px 6px #4ba15d50' },
  listenFace: { ...StyleSheet.absoluteFill, borderRadius: 13 },
  listenButtonPressed: { opacity: 0.83, transform: [{ translateY: 1 }] },
  listenContent: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  playGlyph: { width: 0, height: 0, borderTopWidth: 5, borderBottomWidth: 5, borderLeftWidth: 8,
    borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: '#fff8eb' },
  stopGlyph: { width: 8, height: 8, borderRadius: 1, backgroundColor: '#fff8eb' },
  listenLabel: { color: '#fff8eb', fontFamily: fonts.semibold, fontSize: 14, lineHeight: 17 },
  readingDone: { position: 'absolute', top: -6, right: -5, width: 18, height: 18, alignItems: 'center', justifyContent: 'center',
    borderRadius: 9, borderWidth: 1, borderColor: '#eef3df', backgroundColor: '#397f47' },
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
