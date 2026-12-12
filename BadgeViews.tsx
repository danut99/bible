import { useEffect, useRef, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { badgeIds, type BadgeId } from './badges';
import { detailStyles } from './detailStyles';
import { strings, type Lang } from './i18n';
import { fonts, PlushButton } from './Plush';
import { prepareWebShareFile, shareImage } from './share';

const artwork: Record<BadgeId, number> = {
  morning: require('./assets/badges/morning.webp'),
  midday: require('./assets/badges/midday.webp'),
  evening: require('./assets/badges/evening.webp'),
  'full-day': require('./assets/badges/full-day.webp'),
  parable: require('./assets/badges/parable.webp'),
  favorite: require('./assets/badges/favorite.webp'),
  chapter: require('./assets/badges/chapter.webp'),
  'three-days': require('./assets/badges/three-days.webp'),
  'three-parables': require('./assets/badges/three-parables.webp'),
  'three-favorites': require('./assets/badges/three-favorites.webp'),
};

const badgeText: Record<Lang, Record<BadgeId, readonly [name: string, requirement: string]>> = {
  ro: {
    morning: ['Prima dimineață', 'Termină primul răgaz de dimineață.'],
    midday: ['Primul răgaz de zi', 'Termină primul răgaz din timpul zilei.'],
    evening: ['Prima seară', 'Termină primul răgaz de seară.'],
    'full-day': ['O zi întreagă', 'Termină toate cele trei răgazuri în aceeași zi.'],
    parable: ['Prima pildă', 'Deschide o pildă din „Descoperă”.'],
    favorite: ['Un verset de păstrat', 'Salvează primul verset la Favorite.'],
    chapter: ['Primul capitol', 'Deschide un capitol complet în Biblie.'],
    'three-days': ['Trei zile de răgaz', 'Termină câte un răgaz în trei zile diferite.'],
    'three-parables': ['Trei pilde', 'Deschide trei pilde diferite din „Descoperă”.'],
    'three-favorites': ['Trei versete de păstrat', 'Adună trei versete la Favorite.'],
  },
  en: {
    morning: ['First morning', 'Finish your first morning pause.'],
    midday: ['First midday pause', 'Finish your first midday pause.'],
    evening: ['First evening', 'Finish your first evening pause.'],
    'full-day': ['A whole day', 'Finish all three pauses on the same day.'],
    parable: ['First parable', 'Open a parable in Discover.'],
    favorite: ['A verse to keep', 'Save your first verse to Favorites.'],
    chapter: ['First chapter', 'Open a full chapter in the Bible.'],
    'three-days': ['Three days of pauses', 'Finish a pause on three different days.'],
    'three-parables': ['Three parables', 'Open three different parables in Discover.'],
    'three-favorites': ['Three verses to keep', 'Collect three verses in Favorites.'],
  },
};

export function AvatarButton({ lang, expanded, onPress }: { lang: Lang; expanded: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={strings[lang].profileMenu}
      accessibilityState={{ expanded }} onPress={onPress}
      style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}>
      <View style={styles.avatarClip}>
        <Image source={require('./assets/onboarding/shepherd-greeting.webp')} resizeMode="contain"
          accessible={false} style={styles.avatarImage} />
      </View>
    </Pressable>
  );
}

export function ProfileMenu({ lang, top, compact, onClose, onBadges, onSettings }: {
  lang: Lang;
  top: number;
  compact: boolean;
  onClose: () => void;
  onBadges: () => void;
  onSettings: () => void;
}) {
  const t = strings[lang];
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onClose}>
      <View style={styles.menuOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />
        <View pointerEvents="box-none" style={[styles.menuFrame, { paddingTop: top + 50, paddingHorizontal: compact ? 14 : 23 }]}>
          <View style={styles.menu} accessibilityViewIsModal aria-modal>
            <Pressable accessibilityRole="button" onPress={onBadges} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke="#70573a" strokeWidth={1.7} strokeLinejoin="round">
                <Circle cx="12" cy="9" r="5.5" />
                <Path d="M8.2 13.2 6 21l6-3 6 3-2.2-7.8M12 6.5v5M9.5 9h5" strokeLinecap="round" />
              </Svg>
              <Text style={styles.menuLabel}>{t.myBadges}</Text>
            </Pressable>
            <View style={detailStyles.divider} />
            <Pressable accessibilityRole="button" onPress={onSettings} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke="#70573a" strokeWidth={1.7} strokeLinejoin="round">
                <Circle cx="12" cy="12" r="3" />
                <Path d="M10 3h4l.6 2.4 1.4.8 2.4-.7 2 3.5-1.7 1.8v1.7l1.7 1.8-2 3.5-2.4-.7-1.4.8L14 21h-4l-.6-2.4-1.4-.8-2.4.7-2-3.5 1.7-1.8v-1.7L3.6 9l2-3.5 2.4.7 1.4-.8z" />
              </Svg>
              <Text style={styles.menuLabel}>{t.settingsLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function BadgeCollection({ lang, earned }: { lang: Lang; earned: BadgeId[] }) {
  const t = strings[lang];
  return (
    <View style={detailStyles.wrap}>
      <Text accessibilityRole="header" style={detailStyles.heading}>{t.myBadges}</Text>
      <Text style={styles.count}>{t.badgesCount(earned.length, badgeIds.length)}</Text>
      {badgeIds.map(id => {
        const [name, requirement] = badgeText[lang][id];
        const unlocked = earned.includes(id);
        return (
          <View key={id} style={[detailStyles.card, styles.badgeRow]}>
            <Image source={artwork[id]} resizeMode="contain" accessible={false}
              style={[styles.badgeImage, !unlocked && styles.lockedImage]} />
            <View style={styles.badgeCopy}>
              <Text accessibilityRole="header" style={styles.badgeName}>{name}</Text>
              <Text style={styles.requirement}>{requirement}</Text>
              <Text style={[styles.status, unlocked && styles.earned]}>{unlocked ? t.badgeEarned : t.badgeLocked}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function BadgeUnlock({ lang, ids, reduceMotion, onClose, onExplore }: {
  lang: Lang;
  ids: BadgeId[];
  reduceMotion: boolean;
  onClose: () => void;
  onExplore: () => void;
}) {
  const t = strings[lang];
  const files = useRef<Partial<Record<BadgeId, File>>>({});
  const sharing = useRef(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<BadgeId | null>(null);

  useEffect(() => {
    let active = true;
    for (const id of ids) {
      void prepareWebShareFile(artwork[id], `tova-${id}.webp`).then(file => {
        if (active && file) files.current[id] = file;
      });
    }
    return () => { active = false; };
  }, [ids]);

  async function shareBadge(id: BadgeId) {
    if (sharing.current) return;
    sharing.current = true;
    setBusy(true);
    setCopied(null);
    const [name] = badgeText[lang][id];
    try {
      const result = await shareImage({
        moduleId: artwork[id], file: files.current[id], title: name, message: t.shareBadgeMessage(name),
      });
      if (result === 'copied') setCopied(id);
    } finally {
      sharing.current = false;
      setBusy(false);
    }
  }

  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={onClose} animationType={reduceMotion ? 'none' : 'fade'}>
      <View style={styles.unlockOverlay}>
        <View style={styles.dialog} accessibilityViewIsModal aria-modal>
          <Text accessibilityRole="header" style={styles.unlockTitle}>{ids.length === 1 ? t.badgeUnlocked : t.badgesUnlocked}</Text>
          <ScrollView style={styles.unlockedList} contentContainerStyle={styles.unlockedContent}>
            {ids.map(id => {
              const [name] = badgeText[lang][id];
              return (
                <View key={id} style={[styles.unlockedBadge, ids.length > 1 && styles.unlockedBadgeSmall]}>
                  <Image source={artwork[id]} accessibilityIgnoresInvertColors accessible={false} resizeMode="contain"
                    style={ids.length === 1 ? styles.unlockImage : styles.badgeImage} />
                  <View style={[styles.unlockedCopy, ids.length > 1 && styles.unlockedCopySmall]}>
                    <Text style={styles.unlockName}>{name}</Text>
                    <Pressable accessibilityRole="button" accessibilityLabel={t.shareBadgeLabel(name)} disabled={busy}
                      onPress={() => void shareBadge(id)} style={({ pressed }) => [styles.shareButton, pressed && styles.pressed]}>
                      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#70573a" strokeWidth={2}
                        strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <Path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
                      </Svg>
                      <Text accessibilityLiveRegion="polite" style={styles.shareText}>{copied === id ? t.copiedBtn : t.shareBadge}</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </ScrollView>
          <PlushButton label={t.exploreBadges} onPress={onExplore} />
          <Pressable accessibilityRole="button" onPress={onClose} style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}>
            <Text style={styles.closeText}>{t.close}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  avatarButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  avatarClip: { width: 37, height: 37, borderRadius: 19, backgroundColor: '#475342', borderColor: '#efd195', borderWidth: 1.5, overflow: 'hidden' },
  avatarImage: { position: 'absolute', top: -4, left: -9, width: 56, height: 56 },
  pressed: { opacity: 0.68 },
  menuOverlay: { flex: 1, backgroundColor: '#0e171530' },
  menuFrame: { width: '100%', maxWidth: 512, alignSelf: 'center', alignItems: 'flex-end' },
  menu: { minWidth: 182, maxWidth: '100%', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: '#fffaf0', backgroundColor: '#fcf2d9', boxShadow: '0px 8px 24px #151c1590' },
  menuRow: { minHeight: 47, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 6 },
  menuLabel: { color: '#33291e', fontFamily: fonts.semibold, fontSize: 16, flexShrink: 1 },
  count: { color: '#fcf2d9', fontFamily: fonts.medium, textAlign: 'center', fontSize: 15, marginBottom: 5,
    textShadowColor: '#101914cc', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 5 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 12, paddingVertical: 10 },
  badgeImage: { width: 68, height: 68 },
  lockedImage: { opacity: 0.54 },
  badgeCopy: { flex: 1 },
  badgeName: { color: '#33291e', fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22 },
  requirement: { color: '#594b3d', fontFamily: fonts.regular, fontSize: 14, lineHeight: 19, marginVertical: 2 },
  status: { color: '#695a49', fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
  earned: { color: '#476246' },
  unlockOverlay: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40, backgroundColor: '#102019b5' },
  dialog: { width: '100%', maxWidth: 350, maxHeight: '100%', alignItems: 'center', gap: 10, paddingHorizontal: 20,
    paddingTop: 20, paddingBottom: 8, borderRadius: 26, borderWidth: 1, borderColor: '#fffaf0', backgroundColor: '#fcf2d9' },
  unlockTitle: { color: '#725531', textAlign: 'center', fontFamily: fonts.semibold, fontSize: 19, lineHeight: 24 },
  unlockedList: { width: '100%', flexGrow: 0, flexShrink: 1 },
  unlockedContent: { gap: 5, paddingBottom: 5 },
  unlockedBadge: { alignItems: 'center', gap: 4 },
  unlockedBadgeSmall: { flexDirection: 'row', gap: 8 },
  unlockedCopy: { alignItems: 'center', alignSelf: 'stretch' },
  unlockedCopySmall: { alignItems: 'flex-start', flex: 1 },
  unlockImage: { width: 138, height: 138 },
  unlockName: { flexShrink: 1, color: '#33291e', fontFamily: fonts.semibold, textAlign: 'center', fontSize: 20, lineHeight: 24 },
  shareButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  shareText: { color: '#70573a', fontFamily: fonts.semibold, fontSize: 15 },
  closeButton: { alignItems: 'center', justifyContent: 'center', minHeight: 44, width: '100%' },
  closeText: { color: '#594b3d', fontFamily: fonts.semibold, fontSize: 15 },
});
