import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { bibleEditions, formatBibleReference, getBiblePassages, type BibleFragment, type BibleReading } from './bible';
import { loadBibleChapter } from './bibleChapterCache';
import BibleReadingText from './BibleReadingText';
import { strings, type Lang } from './i18n';
import { fonts } from './Plush';
import { readerTextSizes, stepReaderTextSize } from './preferences';

const readerLandscape = require('./assets/onboarding/home-morning.webp');
const readerShepherd = require('./assets/onboarding/shepherd-home-v1.webp');

export function BibleReaderLink({ reference, lang, onRead, onDark = false, label }: {
  reference: string;
  lang: Lang;
  onRead: (reference: string) => void;
  onDark?: boolean;
  label?: string;
}) {
  const passages = getBiblePassages(reference);
  if (!passages.length) return null;
  const t = strings[lang];
  const { firstVerse, lastVerse } = passages[0];
  const linkLabel = label ?? (passages.length > 1 || firstVerse === undefined || lastVerse !== firstVerse
    ? t.readFullPassage : t.readFullVerse);

  return (
    <Pressable onPress={() => onRead(reference)} accessibilityRole="button" accessibilityLabel={linkLabel} hitSlop={4}
      style={({ pressed }) => [styles.link, onDark && styles.linkOnDark, pressed && styles.pressed]}>
      <Text style={[styles.linkLabel, onDark && styles.lightLabel]}>{linkLabel}</Text>
      <Text aria-hidden style={[styles.arrow, onDark && styles.lightLabel]}>›</Text>
    </Pressable>
  );
}

export function BibleReader({ reference, lang, editionLang, openInContext = false, reduceMotion, textSize, onTextSizeChange, onClose, onSave, onFullChapterRead }: {
  reference: string;
  lang: Lang;
  editionLang: Lang;
  openInContext?: boolean;
  reduceMotion: boolean;
  textSize: number;
  onTextSizeChange: (size: number) => void;
  onClose: () => void;
  onSave?: (fragment: BibleFragment, note: string) => Promise<void>;
  onFullChapterRead?: (id: string) => void;
}) {
  const t = strings[lang];
  const passages = useMemo(() => getBiblePassages(reference), [reference]);
  const [readings, setReadings] = useState<BibleReading[] | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [chapterIndex, setChapterIndex] = useState<number | null>(openInContext ? 0 : null);
  const [closing, setClosing] = useState(false);
  const chapter = chapterIndex === null ? null : passages[chapterIndex];
  const backLabel = openInContext ? t.backToJournal : chapter ? t.backToPassage : onSave ? t.close : t.backToBibleStory;

  function goBack() {
    if (chapter && !openInContext) setChapterIndex(null);
    else if (Platform.OS === 'ios') setClosing(true);
    else onClose();
  }

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 10000);
    const requests = passages.map(async passage => {
      const verses = await loadBibleChapter(passage, editionLang, controller.signal).catch(() => null);
      return { passage, verses };
    });
    Promise.all(requests).then(results => {
      clearTimeout(timeout);
      if (active) setReadings(results);
    });
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [editionLang, passages, attempt]);

  return (
    <Modal visible={!closing} onDismiss={Platform.OS === 'ios' ? onClose : undefined}
      onRequestClose={goBack} animationType={reduceMotion ? 'none' : 'slide'}>
      <SafeAreaProvider style={styles.backdrop}>
        <SafeAreaView style={styles.screen}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Image source={readerLandscape} resizeMode="cover" style={styles.landscape} accessible={false} />
            <LinearGradient colors={['#111a15e6', '#111a1536', '#111a150d', '#111a15a6']}
              locations={[0, 0.28, 0.66, 1]} style={StyleSheet.absoluteFill} />
            {!chapter && (
              <>
                <View style={styles.shepherdShadow} />
                <Image source={readerShepherd} resizeMode="contain" style={styles.shepherd} accessible={false} />
              </>
            )}
          </View>
          <View style={styles.readerHeader}>
            <Pressable accessibilityRole="button" accessibilityLabel={backLabel}
              onPress={goBack} style={({ pressed }) => [styles.close, chapter && styles.chapterBack, pressed && styles.pressed]}>
              <Text style={chapter ? styles.backGlyph : styles.closeLabel}>{chapter ? '‹' : backLabel}</Text>
            </Pressable>
            {chapter ? (
              <View style={styles.chapterHeading}>
                <Text accessibilityRole="header" style={styles.chapterTitle}>{formatBibleReference(chapter.bookName, chapter.chapter)}</Text>
                <Text style={styles.chapterEdition}>{bibleEditions[editionLang].name}</Text>
              </View>
            ) : (
              <Text accessibilityRole="header" style={styles.edition}>{bibleEditions[editionLang].name}</Text>
            )}
            <View style={styles.sizeControls}>
              <Pressable accessibilityRole="button" accessibilityLabel={t.textSmallerA11y}
                disabled={textSize === readerTextSizes[0]} onPress={() => onTextSizeChange(stepReaderTextSize(textSize, -1))}
                style={({ pressed }) => [styles.sizeButton, textSize === readerTextSizes[0] && styles.sizeDisabled, pressed && styles.pressed]}>
                <Text style={styles.sizeSmall}>A</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={t.textLargerA11y}
                disabled={textSize === readerTextSizes.at(-1)} onPress={() => onTextSizeChange(stepReaderTextSize(textSize, 1))}
                style={({ pressed }) => [styles.sizeButton, textSize === readerTextSizes.at(-1) && styles.sizeDisabled, pressed && styles.pressed]}>
                <Text style={styles.sizeLarge}>A</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.readerBody}>
            {readings ? (
              <BibleReadingText readings={readings} lang={lang} editionLang={editionLang} chapterIndex={chapterIndex} textSize={textSize}
                canSave={!!onSave} onSave={async (fragment, note) => { await onSave?.(fragment, note); }} dom={{ style: styles.readerBody }}
                onFullChapterRead={async index => {
                  const { book, chapter } = readings[index].passage;
                  onFullChapterRead?.(`${book}.${chapter}`);
                }}
                onChapterChange={async index => setChapterIndex(index)}
                onRetry={async () => {
                  setReadings(null);
                  setAttempt(value => value + 1);
                }} />
            ) : (
              <View style={styles.loading} accessibilityLiveRegion="polite">
                <ActivityIndicator color="#ebc278" />
                <Text style={styles.loadingLabel}>{t.bibleLoading}</Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 7 },
  linkOnDark: { minHeight: 36 },
  linkLabel: { color: '#674d33', fontFamily: fonts.semibold, fontSize: 15, flexShrink: 1 },
  arrow: { color: '#88613c', fontFamily: fonts.semibold, fontSize: 21, lineHeight: 25 },
  lightLabel: { color: '#ebc278' },
  pressed: { opacity: 0.65 },
  backdrop: { flex: 1, backgroundColor: '#111a15' },
  screen: { flex: 1, width: '100%', maxWidth: 512, alignSelf: 'center', overflow: 'hidden', backgroundColor: '#17221d' },
  landscape: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  shepherd: { position: 'absolute', alignSelf: 'center', width: '47%', maxWidth: 218, height: '27%', maxHeight: 218, bottom: 14 },
  shepherdShadow: { position: 'absolute', alignSelf: 'center', width: '22%', maxWidth: 96, height: 7, bottom: 27,
    borderRadius: 16, backgroundColor: '#3e2a174d', boxShadow: '0px 0px 12px 4px #3e2a173d' },
  readerHeader: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18 },
  close: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 22,
    borderWidth: 1, borderColor: '#f3e5c52e', backgroundColor: '#17221db8' },
  closeLabel: { color: '#f3e5c5', fontFamily: fonts.medium, fontSize: 15 },
  chapterBack: { width: 44, paddingHorizontal: 0, alignItems: 'center' },
  backGlyph: { color: '#fcf2d9', fontFamily: fonts.semibold, fontSize: 29, lineHeight: 33 },
  chapterHeading: { flex: 1, paddingVertical: 6 },
  chapterTitle: { color: '#fcf2d9', fontFamily: fonts.semibold, fontSize: 22, lineHeight: 27 },
  chapterEdition: { color: '#f4e3bf', fontFamily: fonts.medium, fontSize: 13, lineHeight: 17 },
  edition: { flex: 1, color: '#fcf2d9', fontFamily: fonts.semibold, fontSize: 17, textAlign: 'right',
    textShadowColor: '#111a15cc', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 5 },
  readerBody: { flex: 1, minHeight: 0 },
  loading: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 44,
    paddingHorizontal: 18, paddingVertical: 11, borderRadius: 18, backgroundColor: '#17221dd9' },
  loadingLabel: { color: '#fcf2d9', fontFamily: fonts.medium, fontSize: 15 },
  sizeControls: { flexDirection: 'row', gap: 4 },
  sizeButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#f3e5c52e', backgroundColor: '#17221db8' },
  sizeDisabled: { opacity: 0.4 },
  sizeSmall: { color: '#f3e5c5', fontFamily: fonts.semibold, fontSize: 14 },
  sizeLarge: { color: '#f3e5c5', fontFamily: fonts.semibold, fontSize: 21 },
});
