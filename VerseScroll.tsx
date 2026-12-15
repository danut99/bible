import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { FlatList, Image, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ImageSourcePropType, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { BibleReaderLink } from './BibleReader';
import { strings, type Lang } from './i18n';
import { fonts } from './Plush';
import type { DiscoverPosition } from './readingProgress';
import { formatShareMessage, shareText } from './share';
import { categoryFilters, getFeedItems, type FeedCategory, type FeedItem, type ScrollBackdrop } from './verses';

const backdrops: Record<ScrollBackdrop, ImageSourcePropType> = {
  dawn: require('./assets/onboarding/dawn.webp'),
  trail: require('./assets/onboarding/trail.webp'),
  homeMorning: require('./assets/onboarding/home-morning.webp'),
  homeDay: require('./assets/onboarding/home-day.webp'),
  homeNight: require('./assets/onboarding/home-night.webp'),
  firstLight: require('./assets/onboarding/first-light.webp'),
  darkShore: require('./assets/onboarding/creation-story-stage-dark-v1.webp'),
  shore: require('./assets/onboarding/shore.webp'),
  storybookShore: require('./assets/onboarding/shore-storybook-v3.webp'),
  dryLand: require('./assets/onboarding/creation-land-v1.webp'),
  thirdDay: require('./assets/onboarding/creation-third-day-v1.webp'),
  plants: require('./assets/onboarding/creation-vegetation-v1.webp'),
  sun: require('./assets/onboarding/creation-day-four-v1.webp'),
  night: require('./assets/onboarding/creation-day-four-night-v1.webp'),
  creatures: require('./assets/onboarding/creation-day-five-v1.webp'),
  people: require('./assets/onboarding/creation-day-six-v1.webp'),
};

export function VerseScroll({
  savedIds,
  lang,
  position,
  childItems,
  childBibleLinkLabel,
  onCategoryChange,
  onCardChange,
  onViewParable,
  onToggleSave,
  onReadVerse,
  readerOpen,
  onClose,
}: {
  savedIds: string[];
  lang: Lang;
  position: DiscoverPosition;
  childItems?: FeedItem[];
  childBibleLinkLabel?: string;
  onCategoryChange: (category: FeedCategory) => void;
  onCardChange: (category: FeedCategory, id: string) => void;
  onViewParable: (id: string) => void;
  onToggleSave: (id: string) => void;
  onReadVerse: (reference: string) => void;
  readerOpen: boolean;
  onClose: () => void;
}) {
  const t = strings[lang];
  const { cards } = position;
  const visibleCategories = childItems
    ? categoryFilters.filter(filter => childItems.some(item => item.category === filter.id))
    : categoryFilters;
  const category = visibleCategories.some(filter => filter.id === position.category)
    ? position.category : visibleCategories[0]?.id ?? 'character';
  const childCatalog = !!childItems;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const listRef = useRef<FlatList<FeedItem>>(null);
  const webScrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingWebIndex = useRef<number | null>(null);
  const { height, width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();

  const frameWidth = Math.min(width, 512);
  const compact = width < 360 || height < 700;
  const cardGap = 14;
  // Leave a clear peek of the next illustrated poster on the right so swipe is immediately obvious.
  const cardWidth = Math.round(frameWidth * 0.82);
  const snapStep = cardWidth + cardGap;
  const sideInset = Math.round((frameWidth - cardWidth) / 2);
  const cardHeight = Math.min(Math.max(height - top - bottom - (compact ? 215 : 240), 420), 560);

  const items = useMemo(
    () => (childItems ?? getFeedItems(lang)).filter((item) => item.category === category),
    [category, childItems, lang]
  );

  const safeIndex = Math.max(0, items.findIndex(item => item.id === cards[category]));
  const activeParableId = category === 'parable' ? items[safeIndex]?.id : undefined;
  const recordParable = useEffectEvent(onViewParable);

  useEffect(() => {
    if (activeParableId) recordParable(activeParableId);
  }, [activeParableId]);

  useEffect(() => () => {
    if (webScrollTimer.current !== null) clearTimeout(webScrollTimer.current);
    pendingWebIndex.current = null;
  }, [category, snapStep]);

  function rememberIndex(index: number) {
    const item = items[index];
    if (item) onCardChange(category, item.id);
  }

  function goToIndex(nextIndex: number) {
    const clamped = Math.max(0, Math.min(items.length - 1, nextIndex));
    if (webScrollTimer.current !== null) clearTimeout(webScrollTimer.current);
    pendingWebIndex.current = null;
    rememberIndex(clamped);
    listRef.current?.scrollToOffset({ offset: clamped * snapStep, animated: true });
  }

  function handleScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(e.nativeEvent.contentOffset.x / snapStep);
    rememberIndex(index);
  }

  function handleWebScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    pendingWebIndex.current = Math.round(e.nativeEvent.contentOffset.x / snapStep);
    if (webScrollTimer.current !== null) clearTimeout(webScrollTimer.current);
    webScrollTimer.current = setTimeout(flushWebScroll, 120);
  }

  function flushWebScroll() {
    if (pendingWebIndex.current === null) return;
    rememberIndex(pendingWebIndex.current);
    pendingWebIndex.current = null;
  }

  useEffect(() => {
    if (readerOpen || Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goToIndex(safeIndex + 1);
      if (e.key === 'ArrowLeft') goToIndex(safeIndex - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <View style={[styles.container, { minHeight: Math.max(height, 640) }]}>
      <View style={[styles.topArea, { paddingTop: Math.max(14, top + 6) }]}>
        <View style={styles.topRow}>
          <Text style={styles.screenTitle}>{t.discoverTitle}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.backHome}
            onPress={() => {
              flushWebScroll();
              onClose();
            }}
            hitSlop={10}
            style={({ pressed }) => [styles.closePill, pressed && styles.pressed]}
          >
            <Text style={styles.closeText}>{t.close}</Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {visibleCategories.map((f) => {
            const active = category === f.id;
            return (
              <Pressable
                key={f.id}
                accessibilityRole="button"
                  aria-pressed={active}
                  onPress={() => {
                    flushWebScroll();
                    onCategoryChange(f.id);
                  }}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {childCatalog && f.id === 'character' ? lang === 'ro' ? 'Învățături' : 'Teachings' : t.categories[f.id]}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.carouselWrap}>
        <FlatList
          key={category + '-' + snapStep}
          ref={listRef}
          data={items}
          horizontal
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          snapToInterval={snapStep}
          snapToAlignment="start"
          decelerationRate="fast"
          onMomentumScrollEnd={handleScroll}
          onScrollEndDrag={handleScroll}
          onScroll={Platform.OS === 'web' ? handleWebScroll : undefined}
          scrollEventThrottle={32}
          initialScrollIndex={safeIndex || undefined}
          contentContainerStyle={{ paddingHorizontal: sideInset, gap: cardGap }}
          getItemLayout={(_, i) => ({ length: snapStep, offset: snapStep * i, index: i })}
          renderItem={({ item }) => {
            const saved = savedIds.includes(item.id);
            const isVerse = item.category === 'verse';
            return (
              <View style={[styles.posterCard, { width: cardWidth, height: cardHeight }]}>
                <Image source={backdrops[item.backdrop]} style={styles.posterImage} resizeMode="cover" fadeDuration={0} accessible={false} />
                <LinearGradient
                  pointerEvents="none"
                  colors={['#0b130f55', '#0b130f00', '#0b130f26', '#0b130fa0', '#0b130fd9']}
                  locations={[0, 0.2, 0.48, 0.76, 1]}
                  style={StyleSheet.absoluteFill}
                />

                <View style={styles.posterTop}>
                  {!childCatalog && <View style={styles.refPill}>
                    <Text style={styles.refText}>{item.reference}</Text>
                  </View>}
                  <View style={styles.posterTopActions}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t.shareA11y}
                      onPress={async () => {
                        const res = await shareText(formatShareMessage({ title: item.title, text: item.body, reference: childCatalog ? '' : item.reference }));
                        if (res === 'copied') {
                          setCopiedId(item.id);
                          setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1800);
                        }
                      }}
                      hitSlop={8}
                      style={({ pressed }) => [styles.heartBtn, copiedId === item.id && styles.heartBtnActive, pressed && styles.pressed]}
                    >
                      {copiedId === item.id ? (
                        <Text style={styles.copiedBadge}>✓</Text>
                      ) : (
                        <Svg width={16} height={16} viewBox="0 0 24 24">
                          <Path
                            d="M 12 3 V 15 M 7 8 L 12 3 L 17 8 M 5 14 V 19 A 2 2 0 0 0 7 21 H 17 A 2 2 0 0 0 19 19 V 14"
                            fill="none"
                            stroke="#fcf2d9"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </Svg>
                      )}
                    </Pressable>
                    {!childCatalog && <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={saved ? t.removeFavoriteA11y : t.saveA11y}
                      onPress={() => onToggleSave(item.id)}
                      hitSlop={8}
                      style={({ pressed }) => [styles.heartBtn, saved && styles.heartBtnActive, pressed && styles.pressed]}
                    >
                      <Svg width={17} height={17} viewBox="0 0 24 24">
                        <Path
                          d="M 12 20.4 C 12 20.4 4 14.9 4 9.2 C 4 6.4 6.2 4.3 8.8 4.3 C 10.4 4.3 11.4 5.1 12 6.2 C 12.6 5.1 13.6 4.3 15.2 4.3 C 17.8 4.3 20 6.4 20 9.2 C 20 14.9 12 20.4 12 20.4 Z"
                          fill={saved ? '#ebc278' : 'none'}
                          stroke={saved ? '#ebc278' : '#fcf2d9'}
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                      </Svg>
                    </Pressable>}
                  </View>
                </View>

                <View style={[styles.posterBottom, compact && styles.posterBottomCompact]}>
                  {item.title && (
                    <View style={styles.titleGroup}>
                      <Text accessibilityRole="header" style={[styles.posterTitle, compact && styles.posterTitleCompact]}>{item.title}</Text>
                      {item.subtitle && <Text style={[styles.posterSubtitle, compact && styles.posterSubtitleCompact]}>{item.subtitle}</Text>}
                    </View>
                  )}

                  <Text style={[styles.posterBody, compact && styles.posterBodyCompact, isVerse && styles.posterBodyVerse]}>{item.body}</Text>

                  <View style={styles.thoughtDivider} />
                  <Text style={[styles.posterThought, compact && styles.posterThoughtCompact]}>{item.thought}</Text>
                </View>
              </View>
            );
          }}
        />
      </View>

      <View style={[styles.bottomArea, { paddingBottom: Math.max(18, bottom + 10) }]}>
        <View style={styles.navRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.prevCardA11y}
            disabled={safeIndex === 0}
            onPress={() => goToIndex(safeIndex - 1)}
            style={({ pressed }) => [styles.arrowBtn, safeIndex === 0 && styles.arrowDisabled, pressed && styles.pressed]}
          >
            <Text style={styles.arrowText}>‹</Text>
          </Pressable>

          <View style={styles.dotsRow}>
            {items.map((it, idx) => (
              <Pressable
                key={it.id}
                accessibilityRole="button"
                accessibilityLabel={t.cardA11y.replace('{n}', String(idx + 1)).replace('{total}', String(items.length))}
                aria-pressed={idx === safeIndex}
                hitSlop={6}
                onPress={() => goToIndex(idx)}
                style={[styles.dot, idx === safeIndex && styles.dotActive]}
              />
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.nextCardA11y}
            disabled={safeIndex >= items.length - 1}
            onPress={() => goToIndex(safeIndex + 1)}
            style={({ pressed }) => [styles.arrowBtn, safeIndex >= items.length - 1 && styles.arrowDisabled, pressed && styles.pressed]}
          >
            <Text style={styles.arrowText}>›</Text>
          </Pressable>
        </View>
        {(!childCatalog || childBibleLinkLabel) && items[safeIndex] &&
          <BibleReaderLink reference={items[safeIndex].reference} lang={lang} onRead={onReadVerse} label={childBibleLinkLabel} onDark />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', maxWidth: 512, alignSelf: 'center', backgroundColor: '#111a15', justifyContent: 'space-between' },

  topArea: { gap: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22 },
  screenTitle: { color: '#fcf2d9', fontFamily: fonts.semibold, fontSize: 23 },
  closePill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#fcf2d918' },
  closeText: { color: '#f3e5c5', fontFamily: fonts.medium, fontSize: 13.5 },

  filterRow: { paddingHorizontal: 22, gap: 8 },
  filterChip: { paddingHorizontal: 15, paddingVertical: 7, borderRadius: 18, backgroundColor: '#fcf2d914' },
  filterChipActive: { backgroundColor: '#ebc278' },
  filterText: { color: '#fcf2d9b8', fontFamily: fonts.medium, fontSize: 13.5 },
  filterTextActive: { color: '#3b2610', fontFamily: fonts.semibold },

  carouselWrap: { justifyContent: 'center', paddingVertical: 10 },
  posterCard: {
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#18241e',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#fcf2d924',
    boxShadow: '0px 18px 36px #050b0880',
  },
  posterImage: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },

  posterTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 12,
    gap: 8,
  },
  refPill: {
    height: 34,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 17,
    backgroundColor: '#10191494',
  },
  refText: { color: '#f5d99d', fontFamily: fonts.medium, fontSize: 11.5, letterSpacing: 0.3 },
  posterTopActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  copiedBadge: { color: '#ebc278', fontFamily: fonts.semibold, fontSize: 14 },
  heartBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#10191494',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heartBtnActive: { backgroundColor: '#2d2317cc', borderWidth: 1, borderColor: '#ebc27880' },

  posterBottom: {
    marginHorizontal: 10,
    marginBottom: 10,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 20,
    backgroundColor: '#0e1713b8',
    borderWidth: 1,
    borderColor: '#fcf2d91c',
    gap: 8,
  },
  posterBottomCompact: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 6,
  },
  titleGroup: { gap: 1 },
  posterTitle: {
    color: '#fff9ec',
    fontFamily: fonts.semibold,
    fontSize: 25,
    lineHeight: 30,
    textShadowColor: '#08100cd9',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  posterTitleCompact: { fontSize: 21, lineHeight: 25 },
  posterSubtitle: {
    color: '#ebc278',
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 19,
  },
  posterSubtitleCompact: { fontSize: 13, lineHeight: 17 },
  posterBody: {
    color: '#f7eedc',
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  posterBodyCompact: { fontSize: 13.5, lineHeight: 19 },
  posterBodyVerse: {
    color: '#fff9ec',
    fontFamily: fonts.medium,
    fontSize: 20,
    lineHeight: 28,
  },
  thoughtDivider: {
    width: 28,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#ebc27899',
    marginTop: 2,
  },
  posterThought: {
    color: '#e8d7b7',
    fontFamily: fonts.medium,
    fontSize: 13.5,
    lineHeight: 19,
  },
  posterThoughtCompact: { fontSize: 12.5, lineHeight: 17 },

  bottomArea: { alignItems: 'center', gap: 8, paddingHorizontal: 22 },
  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18 },
  arrowBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fcf2d916',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowDisabled: { opacity: 0.28 },
  arrowText: { color: '#fcf2d9', fontFamily: fonts.semibold, fontSize: 24, lineHeight: 26, marginTop: -2 },
  dotsRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#fcf2d938' },
  dotActive: { width: 20, backgroundColor: '#ebc278' },
  pressed: { opacity: 0.72 },
});
