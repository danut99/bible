import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { useEffect, useState } from 'react';
import { BackHandler, Image, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BibleReaderLink } from './BibleReader';
import BibleReadingText from './BibleReadingText';
import type { BibleFragment } from './bible';
import { getOverviewPassages, getOverviewResumes, overviewEpisodes, overviewLabels, overviewTestaments, type OverviewProgress, type OverviewTestament } from './bibleOverview';
import { detailStyles } from './detailStyles';
import { strings, type Lang } from './i18n';
import { useReadAloud } from './useReadAloud';
import { fonts } from './Plush';
import { readerTextSizes, stepReaderTextSize } from './preferences';

const illustrations = require('./assets/onboarding/bible-overview.png');
const episodeScenes: Record<string, number> = {
  'creation-and-eden': require('./assets/onboarding/creation-day-six-v1.webp'),
  'outside-eden': require('./assets/onboarding/trail.webp'),
  'abram-leaves-haran': require('./assets/onboarding/home-day.webp'),
  'abraham-covenant': require('./assets/onboarding/creation-day-four-night-v1.webp'),
  'gabriel-announces-two-births': require('./assets/onboarding/dawn.webp'),
  'baptism-in-the-jordan': require('./assets/onboarding/shore.webp'),
  'wilderness-and-galilee': require('./assets/onboarding/creation-land-v1.webp'),
  'jesus-calls-the-fishermen': require('./assets/onboarding/first-light.webp'),
};

type Episode = (typeof overviewEpisodes)[number];

function ReadCheck() {
  return (
    <Svg aria-hidden width={15} height={15} viewBox="0 0 16 16">
      <Path d="M2.5 8.5 6.2 12 13.5 4" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function StoryRibbon() {
  return (
    <Svg aria-hidden width={44} height={61} viewBox="0 0 44 61" style={styles.storyRibbon}>
      <Path d="M2 0H43V61L22 51 2 61Z" fill="#362309" opacity={0.38} />
      <Path d="M2 0H42V57L22 47 2 57Z" fill="#f3bb5a" stroke="#ffe2a0" strokeWidth={1.5} />
      <Path d="M6 0V50L22 42 38 50V0" fill="none" stroke="#a46326" strokeDasharray="3 2" />
      <Path d="M22 9 26 18 36 19 29 26 31 36 22 31 13 36 15 26 8 19 18 18Z"
        fill="#855022" stroke="#ffdf91" strokeWidth={1.5} strokeLinejoin="round" />
    </Svg>
  );
}

export function BibleOverview({ lang, progress, onOpen, onReadBible, section, onContents, onBack }: {
  lang: Lang;
  progress: OverviewProgress;
  section: OverviewTestament | null;
  onContents: (selected: OverviewTestament) => void;
  onBack: () => void;
  onReadBible: (reference: string) => void;
  onOpen: (id: string) => void;
}) {
  const t = overviewLabels[lang];
  const [choosing, setChoosing] = useState(false);
  const resumes = getOverviewResumes(progress);
  const resume = resumes[0] ?? overviewEpisodes.find(episode => !progress.completedIds.includes(episode.id));
  const completed = overviewEpisodes.filter(episode => progress.completedIds.includes(episode.id)).length;
  const total = overviewEpisodes.length;
  const percent = Math.round(completed / total * 100);
  const journey = !resume ? t.reread : progress.lastEpisodeId || completed ? t.resume : t.start;
  const { width } = useWindowDimensions();
  const compact = width < 380;

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [onBack]);

  if (section) {
    const { episodes, code } = section;
    const { book, part } = section[lang];
    const numbers = episodes.flatMap(item => item.chapters.flat());
    return (
      <View style={styles.overview}>
        <Pressable accessibilityRole="button" onPress={onBack} style={styles.contentsBack}>
          <Text style={styles.headerButtonText}>‹ {t.sections}</Text>
        </Pressable>
        <Text accessibilityRole="header" style={detailStyles.heading}>{t[section.id]}</Text>
        <View style={styles.ribbon}>
          <View style={styles.tagStitch} />
          <Text style={styles.ribbonText}>{part} · {book} {numbers[0]}–{numbers.at(-1)}</Text>
        </View>
        {episodes.map((episode, index) => {
          const read = progress.completedIds.includes(episode.id);
          const current = resumes.some(option => option.id === episode.id);
          const chapters = episode.chapters.flat();
          const countRead = chapters.filter(number => progress.chapters.includes(`${code}.${number}`)).length;
          const scene = episodeScenes[episode.id] ? (
            <Image accessible={false} style={styles.scene} source={episodeScenes[episode.id]} />
          ) : (
            <Image source={illustrations} accessible={false} resizeMode="stretch"
              style={[styles.thumbArt, section.id === 'oldTestament' ? styles.leftArt : styles.rightArt]} />
          );
          const saved = progress.bookmarks.includes(episode.id);
          const position = t.position(index + 1, episodes.length);
          return (
            <View key={episode.id} style={[detailStyles.card, styles.lessonCard, read && styles.readCard]}>
              <View style={[styles.stitches, styles.paperStitch]} pointerEvents="none" />
              <Pressable accessibilityRole="button" onPress={() => onOpen(episode.id)}
                style={({ pressed }) => [read ? styles.readCover : styles.episodeRow, pressed && detailStyles.pressed]}>
                {read ? (
                  <>
                    <View style={styles.coverScene}>
                      {episodeScenes[episode.id] ? scene : <View style={styles.coverAtlas}>{scene}</View>}
                      <LinearGradient colors={['#123f39', '#123f39ca', '#123f3900']}
                        locations={[0, 0.45, 0.9]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        style={StyleSheet.absoluteFill} />
                    </View>
                    <View style={[styles.stitches, styles.coverStitch]} />
                    <StoryRibbon />
                    <Text style={styles.coverStatus}>{t.storyRead}</Text>
                    <Text style={styles.coverTitle}>{episode[lang].title}</Text>
                    <View style={styles.coverMeta}>
                      <Text style={styles.coverPosition}>{position}</Text>
                      <Text style={styles.readAgain}>{t.readAgain} ›</Text>
                    </View>
                    {saved && <Text style={styles.coverPosition}>{t.bookmarked}</Text>}
                  </>
                ) : (
                  <>
                    <View style={styles.lessonIcon}>{scene}</View>
                    <View style={styles.episodeInfo}>
                      <Text style={styles.rowTitle}>{episode[lang].title}</Text>
                      <Text style={styles.secondary}>{position}{current ? ` · ${t.current}` : ''}</Text>
                      {saved && <Text style={styles.saved}>{t.bookmarked}</Text>}
                    </View>
                    <Text aria-hidden style={detailStyles.actionRowArrow}>›</Text>
                  </>
                )}
              </Pressable>
              <Text style={styles.chapterCount}>{t.chapters(countRead, chapters.length)}</Text>
              <View style={styles.chapters}>
                {chapters.map(number => {
                  const reference = `${book} ${number}`;
                  const done = progress.chapters.includes(`${code}.${number}`);
                  return (
                    <Pressable key={number} accessibilityRole="button" accessibilityLabel={done ? `${reference}, ${t.done}` : reference}
                      onPress={() => onReadBible(reference)}
                      style={({ pressed }) => [styles.chapter, done && styles.readMark, pressed && detailStyles.pressed]}>
                      {done && <ReadCheck />}
                      <Text style={done ? styles.readText : styles.chapterText}>{reference}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
        <View style={styles.comingSoon}>
          <View style={styles.stitches} pointerEvents="none" />
          <Text style={styles.comingSoonText}>{t.comingSoon}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.overview}>
      <Text accessibilityRole="header" style={detailStyles.heading}>{t.title}</Text>
      <View style={[styles.panel, styles.banner, { minHeight: Math.min(width, 512) * 0.45 }]}>
        <View pointerEvents="none" style={styles.bannerScene}>
          <Image source={illustrations} accessible={false} resizeMode="contain" style={styles.bannerArt} />
          <LinearGradient colors={['#123c3c', '#123c3c00']} style={styles.skyBlend} />
        </View>
        <View style={styles.stitches} pointerEvents="none" />
        <View style={styles.bannerText}>
          <View style={styles.tag}>
            <View style={styles.tagStitch} />
            <Text style={styles.tagText}>{t.yourProgress}</Text>
          </View>
          <Text style={[styles.progressTitle, compact && styles.smallTitle]}>{t.progress(completed, total)}</Text>
          <Text style={styles.percent}>{t.percentage(percent)}</Text>
          <View style={styles.track} accessibilityRole="progressbar" accessibilityLabel={t.yourProgress}
            accessibilityValue={{ min: 0, max: total, now: completed, text: t.readCount(completed, total) }}>
            <LinearGradient colors={['#f5c46b', '#d99942', '#ebb252']} style={[styles.fill, { width: `${percent}%` }]} />
          </View>
          <Text style={styles.readCount}>{t.readCount(completed, total)}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={journey} hitSlop={6}
            onPress={() => {
              if (resumes.length > 1) setChoosing(true);
              else onOpen((resume ?? overviewEpisodes[0]).id);
            }}
            style={({ pressed }) => [styles.journey, pressed && detailStyles.pressed]}>
            <LinearGradient colors={['#ffdfa1', '#ecb663']} style={styles.journeyInner}>
              <View style={styles.tagStitch} />
              <Text aria-hidden style={styles.star}>★</Text>
              <Text style={styles.journeyText}>{journey}</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
      {choosing && (
        <Modal transparent animationType="none" onRequestClose={() => setChoosing(false)}>
          <View style={styles.scrim}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setChoosing(false)} accessible={false} />
            <ScrollView style={styles.chooser} contentContainerStyle={styles.chooserBody}>
              <Text accessibilityRole="header" style={styles.chooserTitle}>{t.chooseResume}</Text>
              {resumes.map(({ id, testament, index, ...episode }, order) => (
                <Pressable key={id} accessibilityRole="button"
                  onPress={() => { setChoosing(false); onOpen(id); }}
                  style={({ pressed }) => [styles.resumeRow, pressed && detailStyles.pressed]}>
                  <View style={styles.lessonIcon}>
                    <Image source={illustrations} accessible={false} resizeMode="stretch"
                      style={[styles.thumbArt, testament.id === 'oldTestament' ? styles.leftArt : styles.rightArt]} />
                  </View>
                  <View style={styles.episodeInfo}>
                    <Text style={styles.saved}>{t[testament.id]}</Text>
                    <Text style={styles.rowTitle}>{episode[lang].title}</Text>
                    <Text style={styles.secondary}>{t.position(index + 1, testament.episodes.length)}</Text>
                    {order === 0 && <Text style={styles.chapterCount}>{t.latest}</Text>}
                  </View>
                  <Text aria-hidden style={detailStyles.actionRowArrow}>›</Text>
                </Pressable>
              ))}
              <Pressable accessibilityRole="button" onPress={() => setChoosing(false)} style={styles.cancel}>
                <Text style={styles.headerButtonText}>{strings[lang].settingsCancel}</Text>
              </Pressable>
            </ScrollView>
          </View>
        </Modal>
      )}
      <View style={styles.sections}>
        <LinearGradient pointerEvents="none"
          colors={['#071e3000', '#071e30be', '#071e30be', '#071e3000']}
          locations={[0, 0.32, 0.73, 1]} style={styles.sectionShade} />
        <Text accessibilityRole="header" style={styles.sectionTitle}>{t.sections}</Text>
        <Text style={styles.choose}>{t.choose}</Text>
      </View>
      {overviewTestaments.map(testament => {
        const { id, episodes } = testament;
        const old = id === 'oldTestament';
        const count = episodes.filter(episode => progress.completedIds.includes(episode.id)).length;
        return (
          <View key={id} style={styles.section}>
            <Pressable accessibilityRole="button" accessibilityLabel={`${t[id]}, ${t.finished(count, episodes.length)}`}
              onPress={() => onContents(testament)}
              style={({ pressed }) => [styles.panel, old ? styles.oldPanel : styles.newPanel, pressed && detailStyles.pressed]}>
              <LinearGradient colors={old ? ['#d9965e', '#b26b40'] : ['#8aa586', '#5c806b']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              <View style={styles.texture} pointerEvents="none">
                <Image source={illustrations} resizeMode="stretch" accessible={false} style={styles.textureArt} />
              </View>
              <View style={[styles.stitches, styles.lightStitch]} pointerEvents="none" />
              <View style={[styles.testament, compact && styles.narrow]}>
                <View style={[styles.thumbnail, !old && styles.greenFrame, compact && styles.smallThumbnail]}>
                  <Image source={illustrations} accessible={false} resizeMode="stretch"
                    style={[styles.thumbArt, old ? styles.leftArt : styles.rightArt]} />
                </View>
                <View style={styles.episodeInfo}>
                  <Text style={styles.testamentTitle}>{t[id]}</Text>
                  <Text style={styles.description}>{old ? t.oldDescription : t.newDescription}</Text>
                  <View style={[styles.badge, !old && styles.greenBadge]}>
                    <Text aria-hidden style={styles.check}>✓</Text>
                    <Text style={styles.badgeText}>{t.finished(count, episodes.length)}</Text>
                  </View>
                </View>
                <View style={[styles.open, !old && styles.greenBadge]}>
                  <View style={styles.tagStitch} />
                  <Text style={styles.openText}>{t.open} →</Text>
                </View>
              </View>
            </Pressable>

          </View>
        );
      })}
    </View>
  );
}

export function BibleOverviewEpisode({ episode, lang, completed, bookmarked, onBookmark, textSize, onTextSizeChange, onClose, onReadBible, onSave, onNext, readerOpen }: {
  episode: Episode;
  lang: Lang;
  completed: boolean;
  bookmarked: boolean;
  onBookmark: () => void;
  textSize: number;
  onTextSizeChange: (size: number) => void;
  onClose: () => void;
  onReadBible: (reference: string) => void;
  onSave: (fragment: BibleFragment, note: string) => Promise<void>;
  onNext: (id: string, nextId?: string) => void;
  readerOpen: boolean;
}) {
  const t = overviewLabels[lang];
  const app = strings[lang];
  const { testament, index } = episode;
  const { episodes } = testament;
  const next = episodes[index + 1];

  const { height, width } = useWindowDimensions();
  const compact = height < 670 || width < 360;
  const landscape = height < 480;
  const story = episode[lang];
  const audio = useReadAloud(lang, story.title + '. ' + story.paragraphs.join(' '), episode.id, true);
  const playing = audio.status === 'active';
  const nextLabel = completed ? next ? t.next : t.episodes : next ? t.markAndNext : t.markAndClose;

  useEffect(() => {
    if (readerOpen) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose, readerOpen]);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <Image source={require('./assets/onboarding/home-winter-evening.webp')} resizeMode="cover"
        style={styles.backdrop} accessible={false} />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" onPress={onClose} hitSlop={6} style={styles.backButton}>
          <View style={styles.tagStitch} />
          <Text style={styles.headerButtonText}>‹ {t.episodes}</Text>
        </Pressable>
        <View style={styles.episodeInfo}>
          {!landscape && <Text style={styles.partLabel}>{testament[lang].part}</Text>}
          <Text style={styles.position}>{t.position(index + 1, episodes.length)}</Text>
        </View>
        <View style={styles.sizeButtons}>
          {([-1, 1] as const).map(direction => {
            const smaller = direction === -1;
            const disabled = textSize === (smaller ? readerTextSizes[0] : readerTextSizes.at(-1));
            return (
              <Pressable key={direction} accessibilityRole="button" accessibilityLabel={smaller ? app.textSmallerA11y : app.textLargerA11y}
                disabled={disabled} onPress={() => onTextSizeChange(stepReaderTextSize(textSize, direction))}
                style={[styles.sizeButton, disabled && styles.sizeDisabled]}>
                <Text style={styles.headerButtonText}>{smaller ? 'A−' : 'A+'}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      {!landscape && (
        <View style={styles.ribbon}>
          <View style={styles.tagStitch} />
          <Text style={styles.ribbonText}>{t[testament.id]} · {testament[lang].book}</Text>
        </View>
      )}
      {!landscape && (
        <Image source={require('./assets/onboarding/bible-reading.png')} resizeMode="contain" accessible={false}
          style={[styles.shepherd, compact && styles.smallShepherd]} />
      )}
      <View style={[styles.paper, landscape && styles.flatPaper]}>
        <View style={[styles.stitches, styles.paperStitch]} pointerEvents="none" />
        <View style={styles.body}>
          <BibleReadingText key={episode.id} summary={story} lang={lang} editionLang={lang}
            textSize={textSize - 2} canSave onSave={onSave} dom={{ style: styles.body }} />
        </View>
        <View style={styles.audioBar}>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: playing }}
            onPress={audio.toggle} style={styles.listen}>
            <Svg width={17} height={17} viewBox="0 0 24 24">
              <Path d="M3 9h4l5-4v14l-5-4H3z M16 8a6 6 0 0 1 0 8 M19 5a10 10 0 0 1 0 14"
                fill="none" stroke="#705331" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
            <Text style={styles.listenText}>{playing ? t.stop : t.listen}</Text>
            <View style={styles.audioTrack}>
              <View style={[styles.audioFill, { width: `${audio.progress * 100}%` }]} />
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={bookmarked ? t.removeBookmark : t.bookmark}
            accessibilityState={{ selected: bookmarked }} onPress={onBookmark} style={styles.bookmark}>
            <Svg width={20} height={20} viewBox="0 0 24 24">
              <Path d="M6 4Q6 3 7 3H17Q18 3 18 4V21L12 16L6 21Z" stroke="#735030" strokeWidth="1.6"
                strokeLinejoin="round" fill={bookmarked ? '#d59842' : 'none'} />
            </Svg>
          </Pressable>
        </View>
        {audio.status === 'error' && <Text accessibilityLiveRegion="polite" style={styles.error}>{app.listeningError}</Text>}
      </View>
      <View style={styles.footer}>
        <LinearGradient pointerEvents="none" colors={['#071c2900', '#071c29ca', '#0d22318c', '#071c29bd']}
          locations={[0, 0.33, 0.72, 1]} style={styles.footerShade} />
        {getOverviewPassages(episode, lang).map(({ label, reference }) => (
          <BibleReaderLink key={reference} reference={reference} lang={lang} onDark
            label={`${t.readPassage} · ${label}`} onRead={ref => {
              if (playing) void audio.toggle();
              onReadBible(ref);
            }} />
        ))}
        <Pressable accessibilityRole="button" accessibilityLabel={nextLabel} onPress={() => onNext(episode.id, next?.id)}
          style={({ pressed }) => [styles.nextButton, pressed && detailStyles.pressed]}>
          <LinearGradient colors={['#f5bc63', '#de983d']} style={styles.nextFace}>
            <View style={[styles.stitches, styles.nextStitch]} />
            <Text style={styles.nextText}>{!completed && '✓  '}{nextLabel}</Text>
          </LinearGradient>
        </Pressable>
        {!landscape && (
          <View style={styles.dots} accessible={false}>
            {episodes.map(item => <View key={item.id} style={[styles.dot, item.id === episode.id && styles.activeDot]} />)}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overview: { gap: 13, paddingBottom: 15 },
  scrim: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#051825ba', padding: 18 },
  chooser: { width: '100%', maxWidth: 430, maxHeight: '90%', flexGrow: 0, borderRadius: 22, backgroundColor: '#fff8e9' },
  chooserBody: { paddingHorizontal: 17, paddingTop: 16, paddingBottom: 6 },
  chooserTitle: { fontFamily: fonts.semibold, fontSize: 21, color: '#49351f', paddingBottom: 10 },
  resumeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderTopColor: '#e5cfa7', borderTopWidth: 1 },
  cancel: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  comingSoon: { backgroundColor: '#19403f', borderColor: '#53716a', borderWidth: 1, borderRadius: 18, padding: 16 },
  comingSoonText: { color: '#ffe1a6', fontFamily: fonts.semibold, textAlign: 'center', fontSize: 16 },
  panel: { borderWidth: 1.5, borderRadius: 18, overflow: 'hidden', boxShadow: '0px 5px 8px #08161b70' },
  banner: { backgroundColor: '#123c3c', borderColor: '#53716a', justifyContent: 'center' },
  // One square atlas contains the banner on top and the two Testament illustrations below.
  bannerScene: { position: 'absolute', bottom: 0, width: '100%', aspectRatio: 2.02, overflow: 'hidden' },
  bannerArt: { position: 'absolute', top: 0, width: '100%', height: '202%' },
  skyBlend: { height: '12%' },
  bannerText: { marginLeft: '5%', width: '55%', paddingVertical: 12, alignItems: 'flex-start' },
  stitches: { position: 'absolute', inset: 4, borderRadius: 13, borderStyle: 'dashed', borderWidth: 1, borderColor: '#c4e1d652' },
  tag: { backgroundColor: '#eabb6e', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 6, boxShadow: '0px 2px 3px #20130769' },
  tagStitch: { position: 'absolute', inset: 3, borderRadius: 5, borderStyle: 'dashed', borderWidth: 1, borderColor: '#6a432653' },
  tagText: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 17, color: '#533312' },
  progressTitle: { color: '#fff1cf', fontFamily: fonts.semibold, fontSize: 22, lineHeight: 25, marginTop: 4 },
  smallTitle: { fontSize: 16, lineHeight: 21 },
  percent: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 19, color: '#d6e5db' },
  track: { height: 14, width: '100%', marginVertical: 9, backgroundColor: '#f5e1ba', borderColor: '#cfb48c',
    borderWidth: 1.5, borderRadius: 10, justifyContent: 'center' },
  fill: { height: '100%', borderRadius: 10 },
  readCount: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: '#fcf2d9' },
  journey: { marginTop: 6, borderRadius: 8, boxShadow: '0px 3px 4px #08161580', backgroundColor: '#a66d30', paddingBottom: 2 },
  journeyInner: { borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, minHeight: 32, paddingVertical: 5 },
  star: { color: '#fff1b1', fontSize: 15, textShadowColor: '#a9641a', textShadowRadius: 2 },
  journeyText: { fontFamily: fonts.semibold, flexShrink: 1, fontSize: 13, lineHeight: 18, color: '#4d3219' },
  sections: { marginTop: 9, paddingLeft: 2 },
  sectionShade: { position: 'absolute', top: -22, bottom: -24, left: -25, right: -25 },
  sectionTitle: { color: '#fff1d2', fontFamily: fonts.semibold, fontSize: 21, lineHeight: 27 },
  choose: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 20, color: '#fffaf0' },
  section: { gap: 8 },
  oldPanel: { borderColor: '#e4b481', backgroundColor: '#be7645' },
  newPanel: { borderColor: '#a4bf9e', backgroundColor: '#678971' },
  texture: { ...StyleSheet.absoluteFill, overflow: 'hidden', opacity: 0.1 },
  textureArt: { width: '205%', height: '320%', position: 'absolute', top: 0, left: 0 },
  lightStitch: { borderColor: '#ffefd48c' },
  testament: { flexDirection: 'row', alignItems: 'center', padding: 13, gap: 9, minHeight: 106 },
  narrow: { padding: 10, gap: 7 },
  thumbnail: { width: 65, height: 69, borderRadius: 12, borderWidth: 2, borderColor: '#f2ce91',
    boxShadow: '0px 3px 4px #45211270', overflow: 'hidden' },
  greenFrame: { borderColor: '#adc9a5' },
  smallThumbnail: { width: 53, height: 60 },
  thumbArt: { width: '204%', height: '204%', position: 'absolute', bottom: -1 },
  leftArt: { left: -1 },
  rightArt: { right: -1 },
  testamentTitle: { color: '#fff6dc', fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22,
    textShadowColor: '#48331f85', textShadowRadius: 3, textShadowOffset: { width: 0, height: 1 } },
  description: { fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 16, color: '#fff5e3',
    textShadowColor: '#4129108c', textShadowRadius: 2, textShadowOffset: { width: 0, height: 1 } },
  badge: { alignSelf: 'flex-start', marginTop: 6, backgroundColor: '#f9e4bf', paddingVertical: 4,
    paddingHorizontal: 8, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 5, boxShadow: '0px 2px 2px #4e322854' },
  greenBadge: { backgroundColor: '#e2ecd6' },
  check: { backgroundColor: '#5d8251', color: '#fff', fontSize: 11, width: 14, lineHeight: 14, textAlign: 'center', borderRadius: 7, overflow: 'hidden' },
  badgeText: { color: '#473521', fontFamily: fonts.medium, fontSize: 12, lineHeight: 16, flexShrink: 1 },
  open: { borderRadius: 15, backgroundColor: '#f5c995', paddingHorizontal: 8, paddingVertical: 7, boxShadow: '0px 3px 4px #40271059' },
  openText: { color: '#56351c', fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
  contentsBack: { alignSelf: 'flex-start', borderRadius: 9, backgroundColor: '#f5e8ce', paddingHorizontal: 13, paddingVertical: 8 },
  lessonCard: { paddingVertical: 14, gap: 4, backgroundColor: '#fff8e9', borderColor: '#e5cfa7' },
  readCard: { paddingTop: 0, borderColor: '#e5b35d', borderWidth: 2, overflow: 'hidden' },
  readCover: { backgroundColor: '#123f39', marginHorizontal: -16, paddingLeft: 17, paddingRight: '28%',
    paddingVertical: 14, minHeight: 112, justifyContent: 'center', marginBottom: 5, gap: 2,
    borderBottomWidth: 2, borderBottomColor: '#e5b35d', overflow: 'hidden' },
  coverScene: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '50%', overflow: 'hidden', justifyContent: 'center' },
  coverAtlas: { width: '100%', aspectRatio: 1, minHeight: '100%', overflow: 'hidden' },
  coverStitch: { borderColor: '#ffdc8d85', borderBottomLeftRadius: 2, borderBottomRightRadius: 2 },
  storyRibbon: { position: 'absolute', top: 0, right: 16 },
  coverStatus: { color: '#ffda89', fontFamily: fonts.semibold, textTransform: 'uppercase',
    letterSpacing: 1.4, fontSize: 13, lineHeight: 18 },
  coverTitle: { color: '#fff9e9', fontFamily: fonts.semibold, fontSize: 20, lineHeight: 24,
    textShadowColor: '#102d27', textShadowRadius: 4, textShadowOffset: { width: 0, height: 1 } },
  coverMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, marginTop: 2 },
  coverPosition: { color: '#e4f2dc', fontFamily: fonts.medium, fontSize: 14, lineHeight: 19 },
  readAgain: { color: '#ffda89', fontFamily: fonts.semibold, fontSize: 14, lineHeight: 19 },
  readMark: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#286343' },
  readText: { color: '#fff', fontFamily: fonts.semibold, fontSize: 14 },
  lessonIcon: { width: 52, height: 55, borderRadius: 12, overflow: 'hidden', borderWidth: 1.5, borderColor: '#e5ca95' },
  scene: { width: '100%', height: '100%' },
  secondary: { color: '#6a5947', fontFamily: fonts.medium, fontSize: 14, lineHeight: 19 },
  saved: { color: '#865521', fontFamily: fonts.semibold, fontSize: 13 },
  chapterCount: { color: '#465942', fontFamily: fonts.medium, fontSize: 14, marginBottom: 4 },
  chapters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingBottom: 4 },
  chapter: { paddingVertical: 9, paddingHorizontal: 11, borderRadius: 17, backgroundColor: '#f1e4cd' },
  chapterText: { color: '#3e362b', fontFamily: fonts.medium, fontSize: 14 },
  episodeRow: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 11,
    borderBottomWidth: 1, borderBottomColor: '#e8dcc4', paddingBottom: 8, marginBottom: 4 },
  episodeInfo: { flex: 1 },
  rowTitle: { color: '#33281e', fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22 },
  screen: { flex: 1, minHeight: 0, width: '100%', maxWidth: 512, alignSelf: 'center', backgroundColor: '#213b2e', paddingHorizontal: 18 },
  backdrop: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 5, paddingVertical: 8 },
  backButton: { backgroundColor: '#f5e8ce', borderRadius: 9, paddingVertical: 7, paddingHorizontal: 10 },
  headerButtonText: { color: '#563a20', fontFamily: fonts.semibold, fontSize: 14, lineHeight: 19 },
  position: { color: '#fff0d6', fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, textAlign: 'center' },
  partLabel: { color: '#ffda95', fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20, textAlign: 'center' },
  sizeButtons: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sizeButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#f5e8ce', alignItems: 'center', justifyContent: 'center' },
  sizeDisabled: { opacity: 0.45 },
  ribbon: { alignSelf: 'center', paddingHorizontal: 17, paddingVertical: 5, borderRadius: 4, backgroundColor: '#ecbb75',
    boxShadow: '0px 3px 4px #0f191699' },
  ribbonText: { color: '#523014', fontFamily: fonts.semibold, fontSize: 13, lineHeight: 17 },
  shepherd: { zIndex: 2, width: 150, height: 100, alignSelf: 'center', marginBottom: -26, marginTop: 4 },
  smallShepherd: { width: 95, height: 64, marginBottom: -20 },
  paper: { flex: 1, zIndex: 1, paddingTop: 34, paddingBottom: 13, paddingHorizontal: 8, minHeight: 0, backgroundColor: '#fff9ed', borderWidth: 2,
    borderRadius: 20, borderColor: '#f4dfbb', boxShadow: '0px 5px 9px #0a141082, inset 0px 0px 20px #c79b543f' },
  flatPaper: { paddingTop: 10, paddingBottom: 8 },
  paperStitch: { borderColor: '#bb965e99' },
  body: { flex: 1, minHeight: 0 },
  audioBar: { marginHorizontal: 7, marginTop: 6, backgroundColor: '#f4ead8', borderWidth: 1, borderColor: '#dfcfb4',
    borderRadius: 10, flexDirection: 'row', alignItems: 'center' },
  listen: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 9, minHeight: 38, gap: 7 },
  listenText: { color: '#624425', fontFamily: fonts.medium, fontSize: 13 },
  audioTrack: { flex: 1, backgroundColor: '#e0cfb1', height: 4, borderRadius: 3 },
  audioFill: { backgroundColor: '#bc8034', height: 4, borderRadius: 3 },
  bookmark: { width: 42, minHeight: 38, justifyContent: 'center', alignItems: 'center' },
  error: { fontFamily: fonts.medium, color: '#8c3d28', fontSize: 12, marginHorizontal: 8 },
  footer: { paddingTop: 5, paddingBottom: 6 },
  footerShade: { position: 'absolute', top: -32, bottom: -45, left: -18, right: -18 },
  nextButton: { borderRadius: 14, marginTop: 4, backgroundColor: '#b67b34', paddingBottom: 3, boxShadow: '0px 3px 5px #14181075' },
  nextFace: { borderRadius: 14, minHeight: 44, padding: 8, justifyContent: 'center', alignItems: 'center' },
  nextStitch: { borderRadius: 10, borderColor: '#965d28aa' },
  nextText: { fontFamily: fonts.semibold, color: '#4f3117', fontSize: 16, textAlign: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingVertical: 9 },
  dot: { width: 7, height: 7, borderRadius: 4, borderWidth: 1, borderColor: '#dfd4ad' },
  activeDot: { backgroundColor: '#efca86' },
});
