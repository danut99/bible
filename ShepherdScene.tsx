import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, StyleSheet, useWindowDimensions, View, type ImageResizeMode, type ImageSourcePropType } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import type { MomentKind } from './daily';
import { ShepherdPuppet, ShepherdShadow } from './ShepherdPuppet';

export type Scene = 'firstLight' | 'shore' | 'plants' | 'sun' | 'night' | 'creatures' | 'people' | 'rest' | 'greet' | 'listen' | 'moment' | 'middayMoment' | 'eveningMoment' | 'home' | 'detail';

export const sceneInk = '#111a15';
const useNativeDriver = Platform.OS !== 'web';

const homeBackdrop = require('./assets/onboarding/dawn.webp');
export const periodBackdrops: Record<MomentKind, ImageSourcePropType> = {
  morning: require('./assets/onboarding/home-morning.webp'),
  midday: require('./assets/onboarding/home-day.webp'),
  evening: require('./assets/onboarding/home-night.webp'),
};
const winterBackdrops: Record<MomentKind, ImageSourcePropType> = {
  morning: require('./assets/onboarding/home-winter-morning.webp'),
  midday: require('./assets/onboarding/home-winter-day.webp'),
  evening: require('./assets/onboarding/home-winter-evening.webp'),
};
const homeShepherd = require('./assets/onboarding/shepherd-home-v1.webp');
const firstLight = require('./assets/onboarding/creation-story-stage-dark-v1.webp');
const seaShepherd = require('./assets/onboarding/shepherd-sea-facing-v1.webp');
const facingShepherd = require('./assets/onboarding/shepherd-listening.webp');
const shore = require('./assets/onboarding/shore.webp');
const thirdDay = require('./assets/onboarding/creation-third-day-v1.webp');
const plants = require('./assets/onboarding/creation-vegetation-v1.webp');
const sun = require('./assets/onboarding/creation-day-four-v1.webp');
const night = require('./assets/onboarding/creation-day-four-night-v1.webp');
const creatures = require('./assets/onboarding/creation-day-five-v1.webp');
const people = require('./assets/onboarding/creation-day-six-v1.webp');
const storyBackgrounds = { firstLight, shore: thirdDay, plants, sun, night, creatures, people, rest: homeBackdrop } as const;

export const preloadSources: ImageSourcePropType[] = [
  homeBackdrop,
  ...Object.values(periodBackdrops),
  homeShepherd,
  firstLight,
  seaShepherd,
  facingShepherd,
  shore,
  thirdDay,
  plants,
  sun,
  night,
  creatures,
  people,
];

export function getShepherdSize(width: number, height: number) {
  return Math.min(318, height * 0.56, (width - 20) * 0.84);
}

export const storyFigureLeft = 2;
export function getStoryFigureSize(frameWidth: number, screenHeight = 844, centered = false) {
  return centered
    ? Math.min(frameWidth * 0.58, screenHeight * 0.31, 250)
    : Math.min(frameWidth * 0.43, screenHeight * 0.27, 210);
}

type Layer = { id: number; source: ImageSourcePropType; fade: Animated.Value };

// Fades a new image in over the previous one instead of cutting through black.
function Crossfade({ source, reduceMotion, resizeMode = 'cover', duration = 900, settle = false }: {
  source: ImageSourcePropType; reduceMotion: boolean; resizeMode?: ImageResizeMode; duration?: number; settle?: boolean;
}) {
  const [layers, setLayers] = useState<Layer[]>(() => [{ id: 0, source, fade: new Animated.Value(1) }]);
  const nextId = useRef(1);
  const started = useRef(0);
  const top = layers[layers.length - 1];

  useEffect(() => {
    setLayers(previous => {
      if (previous[previous.length - 1].source === source) return previous;
      const layer = { id: nextId.current++, source, fade: new Animated.Value(reduceMotion ? 1 : 0) };
      return reduceMotion ? [layer] : [...previous.slice(-2), layer];
    });
  }, [source, reduceMotion]);

  const reveal = useCallback((layer: Layer) => {
    if (started.current === layer.id) return;
    started.current = layer.id;
    Animated.timing(layer.fade, { toValue: 1, duration, easing: Easing.inOut(Easing.quad), useNativeDriver }).start(({ finished }) => {
      if (finished) setLayers(previous => previous[previous.length - 1].id === layer.id ? [layer] : previous);
    });
  }, [duration]);

  // Waits for the image to load, with a fallback so a missed load event never leaves the layer hidden.
  useEffect(() => {
    if (layers.length < 2) return;
    const fallback = setTimeout(() => reveal(top), 700);
    return () => clearTimeout(fallback);
  }, [layers.length, reveal, top]);

  return (
    <>
      {layers.map(layer => (
        <Animated.View key={layer.id} pointerEvents="none" style={[StyleSheet.absoluteFill, {
          opacity: layer.fade,
          transform: settle ? [{ scale: layer.fade.interpolate({ inputRange: [0, 1], outputRange: [1.05, 1] }) }] : [],
        }]}>
          <Image source={layer.source} style={styles.photo} resizeMode={resizeMode} fadeDuration={0}
            onLoad={layer.id === top.id && layers.length > 1 ? () => reveal(layer) : undefined} />
        </Animated.View>
      ))}
    </>
  );
}

const decorativeSvgProps = Platform.OS === 'web' ? {} : { accessible: false as const };

export function SoftGroundShadow({ size, seated = false }: { size: number | '100%'; seated?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" style={StyleSheet.absoluteFill} {...decorativeSvgProps}>
      <Defs>
        <RadialGradient id={`${id}s`} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor="#261a11" stopOpacity={seated ? 0.62 : 0.34} />
          <Stop offset="0.6" stopColor="#261a11" stopOpacity={seated ? 0.32 : 0.12} />
          <Stop offset="1" stopColor="#261a11" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Ellipse cx="100" cy={seated ? 180 : 183} rx={seated ? 80 : 54} ry={seated ? 13 : 9} fill={`url(#${id}s)`} />
    </Svg>
  );
}

function move(value: Animated.Value, toValue: number, duration: number, easing = Easing.inOut(Easing.sin)) {
  return Animated.timing(value, { toValue, duration, easing, useNativeDriver, isInteraction: false });
}

function handWave(wave: Animated.Value) {
  return Animated.sequence([move(wave, 1, 200), move(wave, 0.13, 205), move(wave, 0.87, 190), move(wave, 0, 245)]);
}

export function HomeShepherd({ period, reduceMotion }: { period: MomentKind; reduceMotion: boolean }) {
  const { width, height } = useWindowDimensions();
  const source = period === 'morning' ? seaShepherd : period === 'evening' ? facingShepherd : homeShepherd;
  const maxHeight = Math.min(width * 0.66, height * 0.32, 275);
  return (
    <View pointerEvents="none" style={styles.homeSpace}>
      <View style={[styles.homeFigure, { maxHeight }]}>
        <SoftGroundShadow size="100%" seated />
        <Crossfade source={source} reduceMotion={reduceMotion} resizeMode="contain" duration={450} />
      </View>
    </View>
  );
}

export function ShepherdScene({ scene, period, winter, height, figureBottom, storyFigureBottom, reduceMotion }: {
  scene: Scene; period: MomentKind; winter: boolean; height: number; figureBottom: number; storyFigureBottom: number; reduceMotion: boolean;
}) {
  const hasShepherd = scene === 'greet' || scene === 'listen';
  const listening = scene === 'listen';
  const isHome = scene === 'home';
  const isDetail = scene === 'detail';
  const isMoment = scene === 'moment' || scene === 'middayMoment' || scene === 'eveningMoment';
  const storyScene = scene !== 'greet' && scene !== 'listen' && !isHome && !isDetail;
  const { width } = useWindowDimensions();
  const figureSize = getShepherdSize(width, height);
  const frameWidth = Math.min(width, 512);
  const storyCentered = scene === 'rest' || isMoment;
  const storySize = getStoryFigureSize(frameWidth, height, storyCentered);
  const storyLeft = storyCentered ? (frameWidth - storySize) / 2 + 6 : storyFigureLeft;
  const storyPresence = useRef(new Animated.Value(storyScene ? 1 : 0)).current;
  const storyLift = useRef(new Animated.Value(storyFigureBottom)).current;
  const storySwap = useRef(new Animated.Value(1)).current;
  const storySource = scene === 'rest' || isMoment ? facingShepherd : seaShepherd;
  const shownStoryRef = useRef({ source: storySource, left: storyLeft, size: storySize });
  const [displayedStory, setDisplayedStory] = useState(shownStoryRef.current);
  const storySettled = useRef(storyScene);
  const presence = useRef(new Animated.Value(0)).current;
  const pose = useRef(new Animated.Value(listening ? 1 : 0)).current;
  const breath = useRef(new Animated.Value(0)).current;
  const blink = useRef(new Animated.Value(0)).current;
  const ears = useRef(new Animated.Value(0)).current;
  const flame = useRef(new Animated.Value(0.55)).current;
  const wave = useRef(new Animated.Value(0)).current;
  const priorScene = useRef<Scene>(scene);

  useEffect(() => {
    if (reduceMotion) {
      storyPresence.setValue(storyScene ? 1 : 0);
      storySettled.current = storyScene;
      return;
    }
    if (!storyScene) {
      storySettled.current = false;
      // Hide immediately when leaving story/moment for Home or Greeting so it never overlaps the other shepherd.
      storyPresence.setValue(0);
      return;
    }
    const arrival = Animated.timing(storyPresence, {
      toValue: 1, duration: 520, delay: 140,
      easing: Easing.out(Easing.cubic), useNativeDriver,
    });
    arrival.start(({ finished }) => { if (finished) storySettled.current = true; });
    return () => arrival.stop();
  }, [reduceMotion, storyPresence, storyScene]);

  // Follow panel height smoothly without jumping.
  useEffect(() => {
    if (reduceMotion || !storySettled.current) {
      storyLift.setValue(storyFigureBottom);
      return;
    }
    const glide = Animated.timing(storyLift, { toValue: storyFigureBottom, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver });
    glide.start();
    return () => glide.stop();
  }, [reduceMotion, storyFigureBottom, storyLift]);

  // When changing between standing-left and sitting-center poses, fade out cleanly first so
  // source, position, and size all swap atomically while invisible (zero scale jump or double exposure).
  useEffect(() => {
    const prev = shownStoryRef.current;
    if (prev.source === storySource && Math.abs(prev.left - storyLeft) < 1 && Math.abs(prev.size - storySize) < 1) return;
    if (reduceMotion || !storyScene) {
      const next = { source: storySource, left: storyLeft, size: storySize };
      shownStoryRef.current = next;
      setDisplayedStory(next);
      storySwap.setValue(1);
      return;
    }
    let cancelled = false;
    storySwap.stopAnimation();
    Animated.timing(storySwap, { toValue: 0, duration: 160, easing: Easing.in(Easing.quad), useNativeDriver }).start(({ finished }) => {
      if (!finished || cancelled) return;
      const next = { source: storySource, left: storyLeft, size: storySize };
      shownStoryRef.current = next;
      setDisplayedStory(next);
      Animated.timing(storySwap, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver }).start();
    });
    return () => { cancelled = true; };
  }, [reduceMotion, storyLeft, storyScene, storySize, storySource, storySwap]);

  useEffect(() => {
    const previous = priorScene.current;
    priorScene.current = scene;
    const target = listening ? 1 : 0;
    if (reduceMotion || (previous !== 'greet' && previous !== 'listen') || !hasShepherd) {
      pose.setValue(target);
      return;
    }
    const poseChange = move(pose, target, 560);
    poseChange.start();
    return () => poseChange.stop();
  }, [hasShepherd, listening, pose, reduceMotion, scene]);

  useEffect(() => {
    if (reduceMotion) {
      presence.setValue(hasShepherd ? 1 : 0);
      return;
    }
    const arrival = move(presence, hasShepherd ? 1 : 0, hasShepherd ? 740 : 470);
    arrival.start();
    return () => arrival.stop();
  }, [hasShepherd, presence, reduceMotion]);

  useEffect(() => {
    breath.setValue(0);
    blink.setValue(0);
    ears.setValue(0);
    flame.setValue(0.55);
    wave.setValue(0);
    if (!hasShepherd || reduceMotion) return;

    const breathing = Animated.loop(Animated.sequence([move(breath, 1, 1850), move(breath, 0, 2050)]));
    const blinking = Animated.loop(Animated.sequence([
      Animated.delay(2700), move(blink, 1, 78), Animated.delay(62), move(blink, 0, 125),
      Animated.delay(4300), move(blink, 1, 72), Animated.delay(56), move(blink, 0, 120),
    ]));
    const earMovement = Animated.loop(Animated.sequence([
      Animated.delay(1140), move(ears, 1, 230), move(ears, -0.5, 270), move(ears, 0, 380),
      Animated.delay(2810), move(ears, -0.65, 380), move(ears, 0, 520),
    ]));
    const flicker = Animated.loop(Animated.sequence([
      move(flame, 0.94, 440), move(flame, 0.41, 640), move(flame, 0.78, 340), move(flame, 0.55, 820),
    ]));
    const ambient = [breathing, blinking, earMovement, flicker];
    ambient.forEach(animation => animation.start());
    return () => { ambient.forEach(animation => animation.stop()); wave.stopAnimation(); };
  }, [blink, breath, ears, flame, hasShepherd, reduceMotion, wave]);

  useEffect(() => {
    if (scene !== 'greet' || reduceMotion) return;
    const hello = setTimeout(() => handWave(wave).start(), 560);
    return () => { clearTimeout(hello); wave.stopAnimation(); wave.setValue(0); };
  }, [scene, reduceMotion, wave]);

  function greetBack() {
    if (reduceMotion) return;
    wave.stopAnimation();
    wave.setValue(0);
    handWave(wave).start();
  }

  const greetingOpacity = pose.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const character = (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [
      { scaleY: breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.008] }) },
    ], transformOrigin: listening ? '50% 91.4%' : '50% 90%' }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: greetingOpacity }]}>
        <ShepherdPuppet pose="greeting" size={figureSize} blink={blink} ears={ears} flame={flame} wave={wave} reduceMotion={reduceMotion} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: pose }]}>
        <ShepherdPuppet pose="listening" size={figureSize} blink={blink} ears={ears} flame={flame} wave={wave} reduceMotion={reduceMotion} />
      </Animated.View>
    </Animated.View>
  );

  const backdrops = winter ? winterBackdrops : periodBackdrops;
  const backdropSource = isHome || isDetail ? backdrops[period]
    : scene === 'eveningMoment' ? backdrops.evening
    : scene === 'moment' ? backdrops.morning
    : scene === 'middayMoment' ? backdrops.midday
    : scene === 'greet' || scene === 'listen' ? shore
    : storyBackgrounds[scene];

  return (
    <View style={[styles.scene, { minHeight: height }]}>
      <Crossfade source={backdropSource} reduceMotion={reduceMotion} settle />
      <LinearGradient
        pointerEvents="none"
        colors={isHome
          ? ['#101914d9', '#10191470', '#10191408', winter ? '#111a15a6' : '#111a1569']
          : isMoment || isDetail
            ? ['#101914b8', '#10191440', '#111a15b8', '#111a15f0']
            : ['#101914cf', '#10191416', '#10191408', '#111a1569']}
        locations={isMoment || isDetail ? [0, 0.34, 0.64, 1] : [0, 0.26, 0.65, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View pointerEvents="none" style={[styles.storyFigure, {
        width: displayedStory.size, height: displayedStory.size, left: displayedStory.left, opacity: Animated.multiply(storyPresence, storySwap),
        transform: [
          { translateY: Animated.multiply(storyLift, -1) },
          { translateY: storyPresence.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
        ],
      }]}>
        <SoftGroundShadow size={displayedStory.size} />
        <Image source={displayedStory.source} style={styles.photo} resizeMode="contain" fadeDuration={0} accessible={false} />
      </Animated.View>
      <Animated.View pointerEvents={scene === 'greet' && !reduceMotion ? 'auto' : 'none'}
        style={[styles.figure, { height: figureSize, width: figureSize, bottom: figureBottom, opacity: presence, marginLeft: figureSize * 0.14 }]}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: greetingOpacity }]}>
          <ShepherdShadow pose="greeting" size={figureSize} />
        </Animated.View>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: pose }]}>
          <ShepherdShadow pose="listening" size={figureSize} />
        </Animated.View>
        {character}
        {scene === 'greet' && !reduceMotion && (
          <Pressable onPress={greetBack} accessibilityRole="button" accessibilityLabel="Salută păstorul" style={StyleSheet.absoluteFill} />
        )}
      </Animated.View>
      <LinearGradient pointerEvents="none" colors={['#111a1500', '#111a1529', sceneInk]} locations={[0, 0.62, 1]} style={styles.lowerFade} />
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { flex: 1, width: '100%', overflow: 'hidden', backgroundColor: sceneInk },
  photo: { width: '100%', height: '100%' },
  figure: { position: 'absolute', alignSelf: 'center', bottom: 14 },
  storyFigure: { position: 'absolute', bottom: 0 },
  homeSpace: { flexGrow: 1, flexBasis: 140, justifyContent: 'flex-end' },
  homeFigure: { flex: 1, transform: [{ translateY: 9 }] },
  lowerFade: { position: 'absolute', height: '24%', bottom: 0, left: 0, right: 0 },
});
