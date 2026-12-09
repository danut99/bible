import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgGradient, Stop, Path, Ellipse } from 'react-native-svg';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { getShepherdSize, ShepherdScene, sceneInk, type Scene } from './ShepherdScene';
import { choices, getPassage, type Step, type Theme } from './story';

const storageKey = 'un-ragaz.first-verse.v1';
const onboardingKey = 'un-ragaz.opening-complete.v1';
const cream = '#fcf2d9';
const gold = '#e8c994';
const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
const rounded = Platform.select({ ios: 'Avenir Next', android: 'sans-serif-rounded', default: 'Arial, sans-serif' });

function Opening() {
  const [step, setStep] = useState<Step>('meeting');
  const [theme, setTheme] = useState<Theme | null>(null);
  const [ready, setReady] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const opacity = useRef(new Animated.Value(1)).current;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const transitioning = useRef(false);
  const { height, width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const artworkHeight = Math.max(height, step === 'home' ? 640 : step === 'checkIn' ? 800 : step === 'verse' || step === 'morning' || step === 'evening' ? 840 : 600);
  const figureBottom = step === 'home' ? 183 + bottom : step === 'checkIn' ? 290 + bottom : step === 'verse' || step === 'morning' || step === 'evening' ? 370 + bottom : 110 + bottom;
  const dialogueTop = Math.max(top + 63, artworkHeight - figureBottom - getShepherdSize(width, artworkHeight) - 65);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(onboardingKey).then((value) => {
      if (active && value === 'yes') setStep('home');
    }).catch(() => undefined).finally(() => {
      if (active) setReady(true);
    });
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    }).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  function goTo(next: Step) {
    if (transitioning.current) return;
    if (reduceMotion) {
      scroll.current?.scrollTo({ y: 0, animated: false });
      setStep(next);
      return;
    }
    transitioning.current = true;
    Animated.timing(opacity, { toValue: 0, duration: 250, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(({ finished }) => {
      if (!finished) { transitioning.current = false; return; }
      scroll.current?.scrollTo({ y: 0, animated: false });
      setStep(next);
      requestAnimationFrame(() => {
        Animated.timing(opacity, { toValue: 1, duration: 550, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(() => {
          transitioning.current = false;
        });
      });
    });
  }

  function finishStory() {
    AsyncStorage.setItem(onboardingKey, 'yes').catch(() => undefined);
    goTo('home');
  }

  function selectTheme(next: Theme) {
    setTheme(next);
    AsyncStorage.setItem(storageKey, next).catch(() => undefined);
    goTo('verse');
  }

  function startAgain() {
    setTheme(null);
    AsyncStorage.removeItem(storageKey).catch(() => undefined);
    goTo('meeting');
  }

  const passage = getPassage(theme);
  const story: Partial<Record<Step, { scene: Scene; text: string; reference: string; thought?: string; next?: Step; action: string }>> = {
    creation: { scene: 'firstLight', text: 'La început, apele erau acoperite de întuneric. Apoi Dumnezeu a spus:', reference: 'Geneza 1:2–3', next: 'land', action: 'Și apoi?' },
    land: { scene: 'shore', text: 'În ziua a treia, apele s-au adunat și s-a arătat uscatul.', reference: 'Geneza 1:9–10', next: 'plants', action: 'Mergem mai departe' },
    plants: { scene: 'plants', text: 'Apoi Dumnezeu a făcut să crească iarbă, plante și pomi roditori.', reference: 'Geneza 1:11–13', next: 'sun', action: 'Și apoi?' },
    sun: { scene: 'sun', text: 'În ziua a patra, Dumnezeu a așezat luminători pe cer.', reference: 'Geneza 1:14–19', next: 'night', action: 'Privește cerul' },
    night: { scene: 'night', text: 'Soarele luminează ziua, iar luna și stelele luminează noaptea.', reference: 'Geneza 1:14–19', next: 'creatures', action: 'Și apoi?' },
    creatures: { scene: 'creatures', text: 'În ziua a cincea, Dumnezeu a făcut viețuitoarele apelor și păsările cerului.', reference: 'Geneza 1:20–23', next: 'people', action: 'Mergem mai departe' },
    people: { scene: 'people', text: 'În ziua a șasea, Dumnezeu a făcut animalele de pe pământ și oamenii.', reference: 'Geneza 1:24–27', thought: 'Și în lumea aceasta minunată e loc și pentru tine. Ce bine că ești aici!', action: 'Începe călătoria' },
  };
  const chapter = story[step];
  const scene: Scene = chapter?.scene ?? (step === 'meeting' ? 'greet' : step === 'home' ? 'home' : step === 'morning' || step === 'evening' ? 'moment' : 'listen');
  const spoken = step === 'meeting' ? 'Bună! Vrei să-ți spun cum a început lumea?' : step === 'checkIn' ? 'Iar azi e un nou început. Cu ce gând vii?' : null;

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar style="light" />
      {ready && (
        <ScrollView ref={scroll} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Animated.View style={[styles.frame, { minHeight: artworkHeight, opacity }]}>
            <View style={styles.sceneBackground}>
              <ShepherdScene scene={scene} height={artworkHeight} figureBottom={figureBottom} reduceMotion={reduceMotion} />
            </View>
            <View style={[styles.header, { top: Math.max(16, top + 8) }]} pointerEvents="box-none">
              <Text style={styles.brand}>Un răgaz</Text>
            </View>

            {step === 'home' && (
              <View style={[styles.homeIntro, { top: Math.max(top + 72, 82) }]}>
                <Text accessibilityRole="header" style={styles.homeTitle}>Bine ai venit!</Text>
                <Text style={styles.homeDescription}>Dimineața și seara, hai să ne oprim câteva clipe alături de Dumnezeu.</Text>
              </View>
            )}

            {chapter && (
              <View style={[styles.creationSpeech, { bottom: artworkHeight * (step === 'creatures' ? 0.22 : step === 'people' ? 0.18 : 0.40) }, (step === 'creatures' || step === 'people') && styles.creaturesSpeech]}>
                <View style={styles.creationTail} />
                <LinearGradient pointerEvents="none" colors={['#fff8e9', '#ecddbc']} style={styles.creationSurface} />
                <Text accessibilityRole="header" style={styles.creationLead}>{chapter.text}</Text>
                {step === 'creation' && <Text style={styles.creationWords}>„Să fie lumină!”</Text>}
                <Text style={styles.creationReference}>{chapter.reference}</Text>
                {chapter.thought && <Text style={styles.creationThought}>{chapter.thought}</Text>}
              </View>
            )}

            {spoken && (
              <Animated.View pointerEvents="none" style={[styles.dialogue, { top: dialogueTop }]}>
                <View style={styles.dialogueTail} />
                <Text accessibilityRole="header" style={styles.dialogueText}>{spoken}</Text>
              </Animated.View>
            )}

            <Animated.View style={[styles.chapter, { paddingBottom: Math.max(20, bottom + 12) }]}>
              {chapter && (
                <View style={styles.content}>
                  <Action label={chapter.action} onPress={() => chapter.next ? goTo(chapter.next) : finishStory()} />
                </View>
              )}

              {step === 'meeting' && (
                <View style={styles.content}>
                  <Action label="Spune-mi" onPress={() => goTo('creation')} />
                </View>
              )}

              {step === 'home' && (
                <View style={styles.homeActions}>
                  <HomeAction label="Momentul de dimineață" onPress={() => goTo('morning')} />
                  <HomeAction label="Momentul de seară" onPress={() => goTo('evening')} evening />
                  <Pressable onPress={() => goTo('meeting')} accessibilityRole="button" hitSlop={8}>
                    <Text style={styles.homeLink}>Revezi povestea</Text>
                  </Pressable>
                </View>
              )}

              {(step === 'morning' || step === 'evening') && (
                <View style={styles.content}>
                  <Text style={styles.eyebrow}>{step === 'morning' ? 'DIMINEAȚA' : 'SEARA'}</Text>
                  <Text accessibilityRole="header" style={styles.verseTitle}>{step === 'morning' ? 'Un nou început' : 'Un moment de liniște'}</Text>
                  <Text style={styles.quote}>{step === 'morning' ? 'Astăzi putem primi ziua cu bucurie și recunoștință.' : 'La sfârșitul zilei, putem căuta odihnă și pace în Dumnezeu.'}</Text>
                  <Text style={styles.eyebrow}>{step === 'morning' ? 'Inspirat din Psalmul 118:24' : 'Inspirat din Psalmul 4:8'}</Text>
                  <Text style={styles.description}>{step === 'morning' ? 'Doamne, îți mulțumesc pentru această zi. Călăuzește-mi pașii și ajută-mă să aduc bine în jurul meu. Amin.' : 'Doamne, îți mulțumesc pentru ziua care a trecut. Dă-mi liniște și odihnă în această noapte. Amin.'}</Text>
                  <Action label="Înapoi" onPress={() => goTo('home')} secondary />
                </View>
              )}

              {step === 'checkIn' && (
                <View style={styles.content}>
                  {choices.map(({ id, label }) => (
                    <Action key={id} label={label} onPress={() => selectTheme(id)} secondary />
                  ))}
                  <Pressable onPress={() => goTo('verse')} accessibilityRole="button" hitSlop={8}>
                    <Text style={styles.link}>Arată-mi un verset</Text>
                  </Pressable>
                </View>
              )}

              {step === 'verse' && (
                <View style={styles.content}>
                  <Text style={styles.eyebrow}>{passage.reference} · Biblia Liberă</Text>
                  <Text accessibilityRole="header" style={styles.verseTitle}>{passage.title}</Text>
                  <Text style={styles.quote}>„{passage.quote}”</Text>
                  <Text style={styles.description}>{passage.thought}</Text>
                  <Action label="Alege altă stare" onPress={() => goTo('checkIn')} secondary />
                  <Pressable onPress={startAgain} accessibilityRole="button" hitSlop={8}>
                    <Text style={styles.link}>Revezi începutul</Text>
                  </Pressable>
                </View>
              )}
            </Animated.View>
          </Animated.View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const cushionShape = 'M 28 8 C 17 4 7 10 7 20 C 1 25 2 38 8 44 C 8 55 18 61 30 58 C 48 63 65 58 84 60 C 103 63 122 59 140 60 C 161 63 179 59 199 60 C 220 63 240 59 258 60 C 277 62 293 58 309 60 C 322 63 333 56 333 46 C 339 39 339 25 332 19 C 332 10 322 5 311 9 C 292 5 276 10 258 8 C 238 5 222 10 202 8 C 181 6 162 10 141 8 C 122 6 105 10 85 8 C 66 5 47 10 28 8 Z';

function HomeAction({ label, onPress, evening = false }: { label: string; onPress: () => void; evening?: boolean }) {
  const gradientId = evening ? 'eveningCushion' : 'morningCushion';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.homeButton, pressed && styles.pressed]}>
      <Svg pointerEvents="none" width="100%" height="100%" viewBox="0 0 340 70" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={evening ? '#a7b493' : '#fff0d0'} />
            <Stop offset="0.55" stopColor={evening ? '#748464' : '#ead1a2'} />
            <Stop offset="1" stopColor={evening ? '#647457' : '#d7b986'} />
          </SvgGradient>
        </Defs>
        <Path d={cushionShape} fill={evening ? '#3d4d36' : '#a7895e'} transform="translate(0 5)" />
        <Path d={cushionShape} fill={`url(#${gradientId})`} stroke={evening ? '#adbda1' : '#faeccf'} strokeWidth="1.5" />
        <Path d="M 34 14 C 90 9 137 15 184 12 C 229 9 274 14 306 13" fill="none" stroke={evening ? '#e5eedc' : '#fff8e9'} strokeOpacity="0.28" strokeWidth="3" strokeLinecap="round" />
        <Ellipse cx="38" cy="34" rx="19" ry="19" fill={evening ? '#526548' : '#cf9c5e'} />
        <Ellipse cx="38" cy="32" rx="16" ry="16" fill={evening ? '#809271' : '#ebc38a'} />
      </Svg>
      <Text pointerEvents="none" style={[styles.homeBadgeSymbol, evening && styles.homeBadgeSymbolEvening]}>{evening ? '\u263e' : '\u2600'}</Text>
      <Text style={[styles.homeButtonText, evening && styles.homeButtonTextEvening]}>{label}</Text>
    </Pressable>
  );
}

function Action({ label, onPress, secondary = false }: { label: string; onPress: () => void; secondary?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [
      styles.action, secondary && styles.secondary, pressed && styles.pressed,
    ]}>
      <Text style={[styles.actionText, secondary && styles.secondaryText]}>{label}</Text>
    </Pressable>
  );
}

export default function App() {
  return <SafeAreaProvider><Opening /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: sceneInk },
  scroll: { flexGrow: 1 },
  frame: { width: '100%', maxWidth: 512, alignSelf: 'center', justifyContent: 'flex-end' },
  sceneBackground: { ...StyleSheet.absoluteFill },
  header: { position: 'absolute', left: 23, right: 23, zIndex: 2, gap: 7 },
  brand: { color: cream, fontFamily: serif, fontSize: 23 },
  link: { color: gold, fontSize: 15, paddingVertical: 8, textAlign: 'center' },
  dialogue: { position: 'absolute', left: 24, minWidth: 130, maxWidth: '76%', zIndex: 1,
    backgroundColor: '#fcf2d9', borderRadius: 19, paddingHorizontal: 17, paddingVertical: 11,
    boxShadow: '0px 4px 14px #201a1b29' },
  dialogueTail: { position: 'absolute', right: 23, bottom: -5, width: 14, height: 14,
    borderRadius: 3, backgroundColor: '#fcf2d9', transform: [{ rotate: '45deg' }] },
  dialogueText: { color: '#25382e', fontFamily: serif, fontSize: 20, lineHeight: 26 },
  creationSpeech: { position: 'absolute', right: 18, width: '59%', zIndex: 2, paddingHorizontal: 17, paddingVertical: 17,
    borderRadius: 20, borderBottomLeftRadius: 8, backgroundColor: '#f1e4c9', borderWidth: 1, borderColor: '#d3b88a',
    boxShadow: '0px 5px 0px #806c4955, 0px 10px 24px #07120e66' },
  creaturesSpeech: { width: '51%', right: 12 },
  creationSurface: { ...StyleSheet.absoluteFill, borderRadius: 19, borderBottomLeftRadius: 7 },
  creationTail: { position: 'absolute', left: -6, bottom: 24, width: 14, height: 14, backgroundColor: '#f0e2c6', transform: [{ rotate: '45deg' }] },
  creationLead: { color: '#47544a', fontSize: 14, lineHeight: 20 },
  creationWords: { color: '#78572e', fontFamily: serif, fontSize: 23, lineHeight: 29, marginTop: 10 },
  creationReference: { color: '#8a7047', fontSize: 11, fontWeight: '700', marginTop: 11 },
  creationThought: { color: '#655b49', fontSize: 13, lineHeight: 19, marginTop: 10 },
  homeIntro: { position: 'absolute', top: 82, left: 28, right: 28, alignItems: 'center', gap: 12, zIndex: 2 },
  homeTitle: { color: '#fff8e6', fontFamily: serif, fontWeight: '700', fontSize: 36, lineHeight: 44, textAlign: 'center',
    textShadowColor: '#18231fb0', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 },
  homeDescription: { color: '#fff9e9', fontFamily: rounded, fontSize: 16, lineHeight: 24, textAlign: 'center', maxWidth: 330,
    textShadowColor: '#1b2926ed', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 7 },
  homeActions: { alignItems: 'center', gap: 3, paddingVertical: 5 },
  homeButton: { width: '100%', minHeight: 65, justifyContent: 'center', alignItems: 'center' },
  homeBadgeSymbol: { position: 'absolute', left: '7%', color: '#fff8e3', fontSize: 22, lineHeight: 28, textAlign: 'center', width: '8.5%' },
  homeBadgeSymbolEvening: { color: '#fff2d6', fontSize: 25 },
  homeButtonText: { color: '#493b28', fontFamily: rounded, fontSize: 16, fontWeight: '700', textAlign: 'center',
    paddingLeft: 52, paddingRight: 20, paddingVertical: 17 },
  homeButtonTextEvening: { color: '#fff8e7' },
  homeLink: { color: '#fff0d2', fontFamily: rounded, fontSize: 14, fontWeight: '600', paddingVertical: 7, textAlign: 'center',
    textShadowColor: '#17221dd9', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 5 },
  chapter: { paddingHorizontal: 25 },
  content: { alignItems: 'center', gap: 12, paddingVertical: 10 },
  eyebrow: { color: gold, fontSize: 12, fontWeight: '600', letterSpacing: 1.6, textTransform: 'uppercase', textAlign: 'center' },
  verseTitle: { color: cream, fontFamily: serif, fontSize: 31, lineHeight: 38, textAlign: 'center' },
  quote: { color: cream, fontFamily: serif, fontSize: 21, lineHeight: 30, textAlign: 'center' },
  description: { color: '#d3d5c6', fontSize: 16, lineHeight: 24, textAlign: 'center', maxWidth: 345 },
  action: { width: '100%', minHeight: 52, borderRadius: 26, paddingVertical: 13, paddingHorizontal: 18,
    justifyContent: 'center', alignItems: 'center', backgroundColor: gold, marginTop: 2 },
  actionText: { color: sceneInk, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  secondary: { backgroundColor: '#26332a', borderColor: '#566150', borderWidth: 1 },
  secondaryText: { color: cream },
  pressed: { opacity: 0.76 },
});

