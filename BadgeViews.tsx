import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { BadgeId } from './badges';
import { detailStyles } from './detailStyles';
import { strings, type Lang } from './i18n';
import { fonts } from './Plush';
import { formatShareMessage, prepareWebShareFile, shareImage } from './share';

const artwork: Record<BadgeId, number> = {
  morning: require('./assets/badges/morning.webp'),
  midday: require('./assets/badges/midday.webp'),
  evening: require('./assets/badges/evening.webp'),
  'full-day': require('./assets/badges/full-day.webp'),
  'three-days': require('./assets/badges/three-days.webp'),
  'days-7': require('./assets/badges/days-7.webp'),
  'full-week': require('./assets/badges/full-week.webp'),
  'days-30': require('./assets/badges/days-30.webp'),
  'days-100': require('./assets/badges/days-100.webp'),
  parable: require('./assets/badges/parable.webp'),
  'three-parables': require('./assets/badges/three-parables.webp'),
  favorite: require('./assets/badges/favorite.webp'),
  'three-favorites': require('./assets/badges/three-favorites.webp'),
  chapter: require('./assets/badges/chapter.webp'),
  'stillness-10': require('./assets/badges/stillness-10.webp'),
};

type BadgeText = { name: string; requirement: string; verse: string; reference: string };

const badgeText: Record<Lang, Record<BadgeId, BadgeText>> = {
  ro: {
    morning: { name: 'Prima dimineață', requirement: 'Primul răgaz de dimineață.',
      verse: 'Bunătățile Domnului nu s-au sfârșit, îndurările Lui nu sunt la capăt, ci se înnoiesc în fiecare dimineață. Și credincioșia Ta este atât de mare!',
      reference: 'Plângerile lui Ieremia 3:22–23' },
    midday: { name: 'Primul răgaz de zi', requirement: 'Primul răgaz din timpul zilei.',
      verse: 'Seara, dimineața și la amiază, oftez și gem, și El va auzi glasul meu.', reference: 'Psalmul 55:17' },
    evening: { name: 'Prima seară', requirement: 'Primul răgaz de seară.',
      verse: 'Eu mă culc și adorm în pace, căci numai Tu, Doamne, îmi dai liniște deplină în locuința mea.', reference: 'Psalmul 4:8' },
    'full-day': { name: 'O zi întreagă', requirement: 'Toate cele trei răgazuri în aceeași zi.',
      verse: 'De la răsăritul soarelui până la apusul lui, fie Numele Domnului lăudat.', reference: 'Psalmul 113:3' },
    'three-days': { name: 'Trei zile de răgaz', requirement: 'Un răgaz în trei zile diferite.',
      verse: 'Domnul este Păstorul meu: nu voi duce lipsă de nimic.', reference: 'Psalmul 23:1' },
    'days-7': { name: 'Șapte zile de răgaz', requirement: 'Un răgaz în 7 zile diferite, oricând ar fi ele.',
      verse: 'Dumnezeu a binecuvântat ziua a șaptea și a sfințit-o.', reference: 'Geneza 2:3' },
    'full-week': { name: 'O săptămână luminată', requirement: 'Toate luminițele unei săptămâni, de luni până duminică.',
      verse: 'Aceasta este ziua pe care a făcut-o Domnul: să ne bucurăm și să ne veselim în ea!', reference: 'Psalmul 118:24' },
    'days-30': { name: 'Treizeci de zile', requirement: 'Un răgaz în 30 de zile diferite, oricând ar fi ele.',
      verse: 'Ci își găsește plăcerea în Legea Domnului, și zi și noapte cugetă la Legea Lui!', reference: 'Psalmul 1:2' },
    'days-100': { name: 'O sută de zile', requirement: 'Un răgaz în 100 de zile diferite, oricând ar fi ele.',
      verse: 'Până aici Domnul ne-a ajutat.', reference: '1 Samuel 7:12' },
    parable: { name: 'Prima pildă', requirement: 'O pildă deschisă în „Descoperă”.',
      verse: 'Dar ferice de ochii voștri că văd; și de urechile voastre că aud!', reference: 'Matei 13:16' },
    'three-parables': { name: 'Trei pilde', requirement: 'Trei pilde diferite în „Descoperă”.',
      verse: 'Îmi deschid gura și vorbesc în pilde, vestesc înțelepciunea vremurilor străvechi.', reference: 'Psalmul 78:2' },
    favorite: { name: 'Un verset de păstrat', requirement: 'Primul verset salvat la Favorite.',
      verse: 'Strâng Cuvântul Tău în inima mea, ca să nu păcătuiesc împotriva Ta!', reference: 'Psalmul 119:11' },
    'three-favorites': { name: 'Trei versete de păstrat', requirement: 'Trei versete salvate la Favorite.',
      verse: 'Cuvântul lui Hristos să locuiască din belșug în voi în toată înțelepciunea.', reference: 'Coloseni 3:16' },
    chapter: { name: 'Primul capitol', requirement: 'Un capitol din Biblie citit până la capăt.',
      verse: 'Cuvântul Tău este o candelă pentru picioarele mele și o lumină pe cărarea mea.', reference: 'Psalmul 119:105' },
    'stillness-10': { name: 'Liniștea aleasă', requirement: 'De 10 ori „Alege liniștea” când Quiet Shield te oprește.',
      verse: 'Opriți-vă și să știți că Eu sunt Dumnezeu.', reference: 'Psalmul 46:10' },
  },
  en: {
    morning: { name: 'First morning', requirement: 'Your first morning pause.',
      verse: 'Because of the loving devotion of the LORD we are not consumed, for His mercies never fail. They are new every morning; great is Your faithfulness!',
      reference: 'Lamentations 3:22–23' },
    midday: { name: 'First midday pause', requirement: 'Your first midday pause.',
      verse: 'Morning, noon, and night, I cry out in distress, and He hears my voice.', reference: 'Psalm 55:17' },
    evening: { name: 'First evening', requirement: 'Your first evening pause.',
      verse: 'I will lie down and sleep in peace, for You alone, O LORD, make me dwell in safety.', reference: 'Psalm 4:8' },
    'full-day': { name: 'A whole day', requirement: 'All three pauses on the same day.',
      verse: 'From where the sun rises to where it sets, the name of the LORD is praised.', reference: 'Psalm 113:3' },
    'three-days': { name: 'Three days of pauses', requirement: 'A pause on three different days.',
      verse: 'The LORD is my shepherd; I shall not want.', reference: 'Psalm 23:1' },
    'days-7': { name: 'Seven days of pauses', requirement: 'A pause on 7 different days, whenever they come.',
      verse: 'Then God blessed the seventh day and sanctified it.', reference: 'Genesis 2:3' },
    'full-week': { name: 'A week of lights', requirement: 'Every light in one week, Monday to Sunday.',
      verse: 'This is the day that the LORD has made; we will rejoice and be glad in it.', reference: 'Psalm 118:24' },
    'days-30': { name: 'Thirty days', requirement: 'A pause on 30 different days, whenever they come.',
      verse: 'But his delight is in the Law of the LORD, and on His law he meditates day and night.', reference: 'Psalm 1:2' },
    'days-100': { name: 'A hundred days', requirement: 'A pause on 100 different days, whenever they come.',
      verse: 'Thus far the LORD has helped us.', reference: '1 Samuel 7:12' },
    parable: { name: 'First parable', requirement: 'A parable opened in Discover.',
      verse: 'But blessed are your eyes because they see, and your ears because they hear.', reference: 'Matthew 13:16' },
    'three-parables': { name: 'Three parables', requirement: 'Three different parables in Discover.',
      verse: 'I will open my mouth in parables; I will utter things hidden from the beginning.', reference: 'Psalm 78:2' },
    favorite: { name: 'A verse to keep', requirement: 'Your first verse saved to Favorites.',
      verse: 'I have hidden Your word in my heart that I might not sin against You.', reference: 'Psalm 119:11' },
    'three-favorites': { name: 'Three verses to keep', requirement: 'Three verses saved to Favorites.',
      verse: 'Let the word of Christ richly dwell within you.', reference: 'Colossians 3:16' },
    chapter: { name: 'First chapter', requirement: 'A Bible chapter read to the end.',
      verse: 'Your word is a lamp to my feet and a light to my path.', reference: 'Psalm 119:105' },
    'stillness-10': { name: 'Stillness chosen', requirement: 'Choose stillness 10 times when Quiet Shield pauses an app.',
      verse: 'Be still and know that I am God.', reference: 'Psalm 46:10' },
  },
};

function NewLabel({ lang }: { lang: Lang }) {
  return (
    <View style={styles.newLabel}>
      <Text style={styles.newLabelText}>{strings[lang].badgeNew}</Text>
    </View>
  );
}

export function AvatarButton({ lang, expanded, hasNew, onPress }: {
  lang: Lang;
  expanded: boolean;
  hasNew: boolean;
  onPress: () => void;
}) {
  const t = strings[lang];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={hasNew ? `${t.profileMenu}, ${t.newBadgesA11y}` : t.profileMenu}
      accessibilityState={{ expanded }} onPress={onPress}
      style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}>
      <View style={styles.avatarClip}>
        <Image source={require('./assets/onboarding/shepherd-greeting.webp')} resizeMode="contain"
          accessible={false} style={styles.avatarImage} />
      </View>
      {hasNew && <View style={styles.avatarDot} />}
    </Pressable>
  );
}

export function ProfileMenu({ lang, top, compact, hasNewBadges, winter, onWinterChange, onClose, onBadges, onSettings, onParents, parentsActionLabel, childTime }: {
  lang: Lang;
  top: number;
  compact: boolean;
  hasNewBadges: boolean;
  winter: boolean;
  onWinterChange: () => void;
  onClose: () => void;
  onBadges?: () => void;
  onSettings?: () => void;
  onParents?: () => void;
  parentsActionLabel: string;
  childTime?: { label: string; onOpen: () => void };
}) {
  const t = strings[lang];
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onClose}>
      <View style={styles.menuOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />
        <View pointerEvents="box-none" style={[styles.menuFrame, { paddingTop: top + 50, paddingHorizontal: compact ? 14 : 23 }]}>
          <View style={styles.menu} accessibilityViewIsModal aria-modal>
            <Pressable accessibilityRole="switch" accessibilityLabel={t.winterDecor} accessibilityState={{ checked: winter }}
              aria-checked={winter} onPress={onWinterChange} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke="#70573a" strokeWidth={1.7}
                strokeLinecap="round">
                <Path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 5l3 2 3-2M9 19l3-2 3 2" />
              </Svg>
              <Text style={styles.menuLabel}>{t.winter}</Text>
              <View style={[styles.menuSwitch, winter && styles.menuSwitchActive]}>
                <View style={[styles.menuSwitchThumb, winter && styles.menuSwitchThumbActive]} />
              </View>
            </Pressable>
            {(onBadges || onSettings || onParents || childTime) && <View style={detailStyles.divider} />}
            {onBadges && <Pressable accessibilityRole="button" accessibilityLabel={hasNewBadges ? `${t.myBadges}, ${t.newBadgesA11y}` : t.myBadges}
              onPress={onBadges} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke="#70573a" strokeWidth={1.7} strokeLinejoin="round">
                <Circle cx="12" cy="9" r="5.5" />
                <Path d="M8.2 13.2 6 21l6-3 6 3-2.2-7.8M12 6.5v5M9.5 9h5" strokeLinecap="round" />
              </Svg>
              <Text style={styles.menuLabel}>{t.myBadges}</Text>
              {hasNewBadges && <NewLabel lang={lang} />}
            </Pressable>}
            {onBadges && onSettings && <View style={detailStyles.divider} />}
            {onSettings && <Pressable accessibilityRole="button" onPress={onSettings} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke="#70573a" strokeWidth={1.7} strokeLinejoin="round">
                <Circle cx="12" cy="12" r="3" />
                <Path d="M10 3h4l.6 2.4 1.4.8 2.4-.7 2 3.5-1.7 1.8v1.7l1.7 1.8-2 3.5-2.4-.7-1.4.8L14 21h-4l-.6-2.4-1.4-.8-2.4.7-2-3.5 1.7-1.8v-1.7L3.6 9l2-3.5 2.4.7 1.4-.8z" />
              </Svg>
              <Text style={styles.menuLabel}>{t.settingsLabel}</Text>
            </Pressable>}
            {childTime && (
              <Pressable accessibilityRole="button" onPress={childTime.onOpen} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
                <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke="#70573a" strokeWidth={1.7} strokeLinecap="round">
                  <Circle cx="12" cy="12" r="9" />
                  <Path d="M12 7v5l3 2" />
                </Svg>
                <Text style={styles.menuLabel}>{childTime.label}</Text>
              </Pressable>
            )}
            {onParents && (
              <>
                {(onBadges || onSettings || childTime) && <View style={detailStyles.divider} />}
                <Pressable accessibilityRole="button" accessibilityLabel={parentsActionLabel} onPress={onParents} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
                  <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke="#70573a" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                    <Circle cx="9" cy="8" r="3" />
                    <Circle cx="17.5" cy="10" r="2.5" />
                    <Path d="M3 19v-1a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1m2-4h1a3 3 0 0 1 3 3v1" />
                  </Svg>
                  <Text style={styles.menuLabel}>{parentsActionLabel}</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function BadgeCollection({ lang, ids, earned, unseen, onSeen }: {
  lang: Lang;
  ids: readonly BadgeId[];
  earned: BadgeId[];
  unseen: BadgeId[];
  onSeen: () => void;
}) {
  const t = strings[lang];
  // Keep the "New" labels for this visit even though the badges are marked as seen right away.
  const [fresh] = useState(unseen);
  const markSeen = useEffectEvent(onSeen);
  const files = useRef<Partial<Record<BadgeId, File>>>({});
  const sharing = useRef(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<BadgeId | null>(null);
  const earnedCount = ids.filter(id => earned.includes(id)).length;
  const ordered = [...ids.filter(id => fresh.includes(id)), ...ids.filter(id => !fresh.includes(id))];

  useEffect(() => {
    markSeen();
  }, []);

  useEffect(() => {
    let active = true;
    for (const id of earned) {
      void prepareWebShareFile(artwork[id], `tova-${id}.webp`).then(file => {
        if (active && file) files.current[id] = file;
      });
    }
    return () => { active = false; };
  }, [earned]);

  async function shareBadge(id: BadgeId) {
    if (sharing.current) return;
    sharing.current = true;
    setBusy(true);
    setCopied(null);
    const { name, verse, reference } = badgeText[lang][id];
    const quoted = lang === 'ro' ? `„${verse}”` : `“${verse}”`;
    try {
      const result = await shareImage({
        moduleId: artwork[id], file: files.current[id], title: name,
        message: formatShareMessage({ text: quoted, reference }),
      });
      if (result === 'copied') setCopied(id);
    } finally {
      sharing.current = false;
      setBusy(false);
    }
  }

  return (
    <View style={detailStyles.wrap}>
      <Text accessibilityRole="header" style={detailStyles.heading}>{t.myBadges}</Text>
      <Text style={styles.count}>{t.badgesCount(earnedCount, ids.length)}</Text>
      {ordered.map(id => {
        const { name, requirement, verse, reference } = badgeText[lang][id];
        const unlocked = earned.includes(id);
        return (
          <View key={id} style={[detailStyles.card, styles.badgeRow]}>
            <Image source={artwork[id]} resizeMode="contain" accessible={false}
              style={[styles.badgeImage, !unlocked && styles.lockedImage]} />
            <View style={styles.badgeCopy}>
              <View style={styles.badgeTitleRow}>
                <Text accessibilityRole="header" style={styles.badgeName}>{name}</Text>
                {fresh.includes(id) && <NewLabel lang={lang} />}
              </View>
              <Text style={styles.requirement}>{requirement}</Text>
              {unlocked ? (
                <>
                  <Text style={styles.verse}>{lang === 'ro' ? `„${verse}”` : `“${verse}”`}</Text>
                  <Text style={styles.reference}>{reference}</Text>
                  <View style={styles.statusRow}>
                    <Text style={[styles.status, styles.earned]}>{t.badgeEarned}</Text>
                    <Pressable accessibilityRole="button" accessibilityLabel={t.shareBadgeLabel(name)} disabled={busy}
                      onPress={() => void shareBadge(id)} hitSlop={4} style={({ pressed }) => [styles.shareButton, pressed && styles.pressed]}>
                      <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#70573a" strokeWidth={2}
                        strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <Path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
                      </Svg>
                      <Text accessibilityLiveRegion="polite" style={styles.shareText}>{copied === id ? t.copiedBtn : t.shareBadge}</Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <Text style={styles.status}>{t.badgeLocked}</Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  avatarButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  avatarClip: { width: 37, height: 37, borderRadius: 19, backgroundColor: '#475342', borderColor: '#efd195', borderWidth: 1.5, overflow: 'hidden' },
  avatarImage: { position: 'absolute', top: -4, left: -9, width: 56, height: 56 },
  avatarDot: { position: 'absolute', top: 4, right: 3, width: 11, height: 11, borderRadius: 6,
    backgroundColor: '#f5c062', borderWidth: 1.5, borderColor: '#1c2a22', boxShadow: '0px 0px 6px #f5c062b3' },
  pressed: { opacity: 0.68 },
  menuOverlay: { flex: 1, backgroundColor: '#0e171530' },
  menuFrame: { width: '100%', maxWidth: 512, alignSelf: 'center', alignItems: 'flex-end' },
  menu: { minWidth: 182, maxWidth: '100%', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: '#fffaf0', backgroundColor: '#fcf2d9', boxShadow: '0px 8px 24px #151c1590' },
  menuRow: { minHeight: 47, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 6 },
  menuLabel: { color: '#33291e', fontFamily: fonts.semibold, fontSize: 16, flexShrink: 1 },
  menuSwitch: { width: 34, height: 20, marginLeft: 'auto', borderRadius: 10, padding: 2, backgroundColor: '#c9bda6', justifyContent: 'center' },
  menuSwitchActive: { backgroundColor: '#6f8879' },
  menuSwitchThumb: { width: 16, height: 16, borderRadius: 8, backgroundColor: '#fffaf0' },
  menuSwitchThumbActive: { transform: [{ translateX: 14 }] },
  newLabel: { paddingHorizontal: 8, paddingVertical: 1, borderRadius: 10, backgroundColor: '#f6dfba' },
  newLabelText: { color: '#7a4512', fontFamily: fonts.semibold, fontSize: 12, lineHeight: 17 },
  count: { color: '#fcf2d9', fontFamily: fonts.medium, textAlign: 'center', fontSize: 15, marginBottom: 5,
    textShadowColor: '#101914cc', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 5 },
  badgeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 13, paddingHorizontal: 12, paddingVertical: 10 },
  badgeImage: { width: 68, height: 68 },
  lockedImage: { opacity: 0.54 },
  badgeCopy: { flex: 1 },
  badgeTitleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  badgeName: { color: '#33291e', fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22, flexShrink: 1 },
  requirement: { color: '#594b3d', fontFamily: fonts.regular, fontSize: 14, lineHeight: 19, marginVertical: 2 },
  verse: { color: '#47392b', fontFamily: fonts.medium, fontSize: 14.5, lineHeight: 20, marginTop: 4 },
  reference: { color: '#80602f', fontFamily: fonts.semibold, fontSize: 12.5, lineHeight: 17, marginTop: 2 },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  status: { color: '#695a49', fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
  earned: { color: '#476246' },
  shareButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  shareText: { color: '#70573a', fontFamily: fonts.semibold, fontSize: 14 },
});
