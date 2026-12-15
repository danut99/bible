import { requireNativeView, requireOptionalNativeModule } from 'expo';
import { Fragment, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type LayoutChangeEvent, type NativeScrollEvent, type ViewProps } from 'react-native';
import { formatBibleReference, type BibleFragment, type BibleReading, type BibleVerse } from './bible';
import { strings, type Lang } from './i18n';
import { fonts, PlushButton } from './Plush';

type SelectedText = { firstVerse: number; lastVerse: number; text: string };

type BibleTextProps = ViewProps & {
  verses: BibleVerse[];
  focusVerse: number;
  focusThrough: number;
  saveLabel: string;
  textSize: number;
  onSaveSelection: (event: { nativeEvent: SelectedText }) => void;
  onContentHeight: (event: { nativeEvent: { height: number } }) => void;
  onReachEnd: () => void;
};

const excerptMinHeight = 226;

const NativeBibleText = requireOptionalNativeModule('TovaBibleReader')
  ? requireNativeView<BibleTextProps>('TovaBibleReader')
  : null;

export default function BibleReadingText({ readings, lang, chapterIndex, textSize, onChapterChange, onRetry, onSave, onFullChapterRead }: {
  readings: BibleReading[];
  lang: Lang;
  chapterIndex: number | null;
  textSize: number;
  onChapterChange: (index: number | null) => Promise<void>;
  onRetry: () => Promise<void>;
  onSave: (fragment: BibleFragment, note: string) => Promise<void>;
  onFullChapterRead: () => Promise<void>;
}) {
  const t = strings[lang];
  const [activeIndex, setActiveIndex] = useState(0);
  const [draft, setDraft] = useState<BibleFragment | null>(null);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const savePending = useRef(false);
  const fallbackScroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [layout, setLayout] = useState({ card: 0, viewport: 0, text: 0 });
  const { passage, verses } = readings[chapterIndex ?? activeIndex];
  const { bookName, chapter, firstVerse, lastVerse } = passage;
  const showingChapter = chapterIndex !== null || firstVerse === undefined;

  function reachedEnd() {
    if (showingChapter && verses?.length) void onFullChapterRead();
  }

  function checkFallbackEnd({ layoutMeasurement, contentOffset, contentSize }: NativeScrollEvent) {
    if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 24) reachedEnd();
  }

  const displayVerses = useMemo(() => showingChapter || !verses ? verses
    : verses.filter(verse => verse.number >= firstVerse && verse.number <= (lastVerse ?? firstVerse)),
  [showingChapter, verses, firstVerse, lastVerse]);
  const heading = formatBibleReference(bookName, chapter, showingChapter ? undefined : firstVerse, lastVerse);
  const compactPassage = !showingChapter && readings.length === 1;
  const focusVerse = chapterIndex === null ? 0 : firstVerse ?? 0;
  const focusThrough = chapterIndex === null ? 0 : lastVerse ?? focusVerse;
  // The card's title and footer stay the same size, so the card fits its text at card - viewport + text.
  // It still shrinks to the available space and scrolls when the passage is longer than the screen.
  const fittedHeight = compactPassage && layout.card && layout.viewport && layout.text
    ? Math.max(excerptMinHeight, Math.ceil(layout.card - layout.viewport + layout.text))
    : undefined;

  function measure(key: keyof typeof layout, value: number) {
    setLayout(current => Math.abs(current[key] - value) < 1 ? current : { ...current, [key]: value });
  }
  const measureCard = ({ nativeEvent }: LayoutChangeEvent) => measure('card', nativeEvent.layout.height);
  const measureViewport = ({ nativeEvent }: LayoutChangeEvent) => measure('viewport', nativeEvent.layout.height);

  function prepareSave({ firstVerse, lastVerse, text }: SelectedText) {
    setDraft({ reference: formatBibleReference(bookName, chapter, firstVerse, lastVerse), text });
    setNote('');
    setStatus('idle');
  }

  function cancelSave() {
    if (savePending.current) return;
    setDraft(null);
    setStatus('idle');
    Keyboard.dismiss();
  }

  async function saveFragment() {
    if (!draft || savePending.current) return;
    savePending.current = true;
    setStatus('saving');
    try {
      await onSave(draft, note);
      Keyboard.dismiss();
      setDraft(null);
      setStatus('saved');
    } catch {
      setStatus('error');
    } finally {
      savePending.current = false;
    }
  }

  return (
    <View style={[styles.root, compactPassage && styles.excerptLayout]}>
      <View style={[styles.reader, compactPassage && (fittedHeight ? [styles.fittedCard, { height: fittedHeight }] : styles.excerptCard)]}
        onLayout={compactPassage ? measureCard : undefined} importantForAccessibility={draft ? 'no-hide-descendants' : 'auto'}>
        {chapterIndex === null && readings.length > 1 && (
          <View style={styles.tabs} accessibilityRole="tablist">
            {readings.map(({ passage }, index) => (
              <Pressable key={index} accessibilityRole="tab" accessibilityState={{ selected: activeIndex === index }}
                onPress={() => {
                  setActiveIndex(index);
                  setStatus('idle');
                }} style={[styles.tab, activeIndex === index && styles.tabActive]}>
                <Text style={styles.linkText}>{formatBibleReference(passage.bookName, passage.chapter, passage.firstVerse, passage.lastVerse)}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <View style={styles.headingArea}>
          {chapterIndex === null && <Text style={styles.title} accessibilityRole="header">{heading}</Text>}
          {!!displayVerses?.length && <Text style={styles.hint}>{NativeBibleText ? t.selectBibleText : t.bibleSelectUnavailable}</Text>}
        </View>
        {displayVerses?.length ? (
          <>
            <View style={styles.content} onLayout={compactPassage ? measureViewport : undefined}>
              {NativeBibleText ? (
                <NativeBibleText style={styles.content} verses={displayVerses}
                  focusVerse={focusVerse} focusThrough={focusThrough} textSize={textSize}
                  saveLabel={t.saveA11y} onSaveSelection={({ nativeEvent }) => prepareSave(nativeEvent)}
                  onContentHeight={({ nativeEvent }) => measure('text', nativeEvent.height)}
                  onReachEnd={reachedEnd} />
              ) : (
                <ScrollView key={`${chapterIndex}-${activeIndex}`} ref={fallbackScroll}
                  style={styles.content} contentContainerStyle={styles.fallbackContent}
                  onContentSizeChange={(_, height) => measure('text', height)}
                  onScroll={({ nativeEvent }) => checkFallbackEnd(nativeEvent)} scrollEventThrottle={250}>
                  <Text selectable style={[styles.fallbackVerse, { fontSize: textSize, lineHeight: Math.round(textSize * 1.45) }]} onTextLayout={focusVerse ? ({ nativeEvent: { lines } }) => {
                    const line = lines.find(({ text }) => text.startsWith(`${focusVerse}  `));
                    if (line) requestAnimationFrame(() => fallbackScroll.current?.scrollTo({ y: line.y, animated: false }));
                  } : undefined}>
                    {displayVerses.map((verse, index) => (
                      <Fragment key={verse.number}>
                        {index > 0 && '\n\n'}
                        <Text style={focusVerse > 0 && verse.number >= focusVerse && verse.number <= focusThrough ? styles.fallbackFocus : undefined}>
                          {`${verse.number}  ${verse.text}`}
                        </Text>
                      </Fragment>
                    ))}
                  </Text>
                </ScrollView>
              )}
            </View>
            {!showingChapter && (
              <View style={styles.footer}>
                <Pressable accessibilityRole="button" accessibilityLabel={t.readBibleChapter}
                  onPress={() => void onChapterChange(activeIndex)} style={[styles.link, styles.chapterButton]}>
                  <Text style={styles.linkText}>{t.readBibleChapter}</Text>
                  <Text aria-hidden style={styles.chapterArrow}>›</Text>
                </Pressable>
              </View>
            )}
          </>
        ) : (
          <View style={styles.headingArea}>
            <Text accessibilityLiveRegion="polite" style={styles.hint}>{t.bibleLoadError}</Text>
            <Pressable accessibilityRole="button" onPress={() => void onRetry()} style={styles.link}>
              <Text style={styles.linkText}>{t.retryBible}</Text>
            </Pressable>
          </View>
        )}
        {status === 'saved' && <Text accessibilityLiveRegion="polite" style={styles.confirmation}>{t.passageSaved}</Text>}
      </View>
      {draft && (
        <View style={styles.scrim} accessibilityViewIsModal>
          <ScrollView style={styles.editor} contentContainerStyle={styles.editorContent} keyboardShouldPersistTaps="handled">
            <Text style={styles.title} accessibilityRole="header">{draft.reference}</Text>
            <Text style={styles.quote} numberOfLines={6}>{draft.text}</Text>
            <Text style={styles.linkText}>{t.passageNote}</Text>
            <TextInput value={note} onChangeText={setNote} accessibilityLabel={t.passageNote} editable={status !== 'saving'}
              maxLength={2000} multiline style={styles.note} />
            {status === 'error' && <Text accessibilityLiveRegion="polite" style={styles.error}>{t.passageSaveError}</Text>}
            <PlushButton label={status === 'saving' ? t.journalSaving : t.savePassage} disabled={status === 'saving'} onPress={() => void saveFragment()} />
            <Pressable accessibilityRole="button" disabled={status === 'saving'} onPress={cancelSave} style={styles.link}>
              <Text style={styles.linkText}>{t.settingsCancel}</Text>
            </Pressable>
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 12 },
  excerptLayout: { paddingTop: 34 },
  reader: { flex: 1, backgroundColor: '#fcf6ea', borderRadius: 24, overflow: 'hidden', borderWidth: 1,
    borderColor: '#ffffffc4', boxShadow: '0px 12px 28px #0a141052' },
  excerptCard: { flexGrow: 0, flexShrink: 1, flexBasis: '47%', minHeight: excerptMinHeight, maxHeight: 360 },
  fittedCard: { flexGrow: 0, flexShrink: 1, minHeight: excerptMinHeight },
  content: { flex: 1 },
  headingArea: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 4, gap: 4 },
  title: { color: '#33281e', fontFamily: fonts.semibold, fontSize: 24, lineHeight: 30 },
  hint: { color: '#6a5947', fontFamily: fonts.medium, fontSize: 14 },
  footer: { marginHorizontal: 18, paddingVertical: 9, borderTopColor: '#e7dac2', borderTopWidth: 1 },
  link: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center' },
  linkText: { color: '#684b2d', fontFamily: fonts.semibold, fontSize: 15 },
  chapterButton: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 13, borderRadius: 22,
    backgroundColor: '#f3e5c8', borderWidth: 1, borderColor: '#ebd8b6' },
  chapterArrow: { color: '#684b2d', fontFamily: fonts.semibold, fontSize: 20, lineHeight: 24 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, paddingTop: 12, gap: 6 },
  tab: { paddingHorizontal: 10, minHeight: 44, borderRadius: 16, justifyContent: 'center' },
  tabActive: { backgroundColor: '#f3e7d0' },
  fallbackContent: { padding: 18 },
  fallbackVerse: { color: '#3b2e22', fontFamily: 'serif', fontSize: 20, lineHeight: 29 },
  fallbackFocus: { backgroundColor: '#f3ead4' },
  confirmation: { color: '#3e573a', backgroundColor: '#eaf0df', paddingHorizontal: 18, paddingVertical: 8, fontFamily: fonts.medium, fontSize: 15 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: '#111a1599', justifyContent: 'flex-end', paddingHorizontal: 10, paddingBottom: 8 },
  editor: { flexGrow: 0, backgroundColor: '#fcf6ea', borderRadius: 24, borderWidth: 1,
    borderColor: '#ffffffc4', boxShadow: '0px 12px 26px #0a141052' },
  editorContent: { padding: 18, gap: 9 },
  quote: { borderLeftWidth: 3, borderLeftColor: '#c7ad78', paddingLeft: 10, color: '#47392b', fontFamily: fonts.regular, fontSize: 16, lineHeight: 23 },
  note: { minHeight: 76, textAlignVertical: 'top', backgroundColor: '#fffaf1', borderWidth: 1, borderColor: '#cbbba2', borderRadius: 12, padding: 9, color: '#382e23', fontFamily: fonts.regular, fontSize: 16 },
  error: { color: '#913b25', fontFamily: fonts.medium, fontSize: 14 },
});
