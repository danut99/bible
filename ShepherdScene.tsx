import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { ShepherdPuppet, ShepherdShadow } from './ShepherdPuppet';

export type Scene = 'firstLight' | 'shore' | 'plants' | 'sun' | 'night' | 'creatures' | 'people' | 'greet' | 'listen' | 'moment' | 'home';

export const sceneInk = '#111a15';

const homeBackdrop = require('./assets/onboarding/dawn.webp');
const homeShepherd = require('./assets/onboarding/shepherd-home-v1.png');
const firstLight = require('./assets/onboarding/creation-story-stage-dark-v1.png');
const seaShepherd = require('./assets/onboarding/shepherd-sea-facing-v1.png');
const facingShepherd = require('./assets/onboarding/shepherd-listening.webp');
const shore = require('./assets/onboarding/shore.webp');
const thirdDay = require('./assets/onboarding/creation-third-day-v1.png');
const plants = require('./assets/onboarding/creation-vegetation-v1.png');
const sun = require('./assets/onboarding/creation-day-four-v1.png');
const night = require('./assets/onboarding/creation-day-four-night-v1.png');
const creatures = require('./assets/onboarding/creation-day-five-v1.png');
const people = require('./assets/onboarding/creation-day-six-v1.png');
const storyBackgrounds = { shore: thirdDay, plants, sun, night, creatures, people } as const;

export function getShepherdSize(width: number, height: number) {
  return Math.min(318, height * 0.65, (width - 20) * 0.88);
}

function move(value: Animated.Value, toValue: number, duration: number, easing = Easing.inOut(Easing.sin)) {
  return Animated.timing(value, { toValue, duration, easing, useNativeDriver: true, isInteraction: false });
}

function handWave(wave: Animated.Value) {
  return Animated.sequence([move(wave, 1, 200), move(wave, 0.13, 205), move(wave, 0.87, 190), move(wave, 0, 245)]);
}

export function ShepherdScene({ scene, height, figureBottom, reduceMotion }: { scene: Scene; height: number; figureBottom: number; reduceMotion: boolean }) {
  const creation = scene === 'firstLight';
  const hasShepherd = scene === 'greet' || scene === 'listen';
  const listening = scene === 'listen';
  const storyScene = scene !== 'greet' && scene !== 'listen' && scene !== 'moment' && scene !== 'home';
  const { width } = useWindowDimensions();
  const figureSize = getShepherdSize(width, height);
  const light = useRef(new Animated.Value(creation ? 0.06 : 1)).current;
  const shoreline = useRef(new Animated.Value(creation ? 0 : 1)).current;
  const presence = useRef(new Animated.Value(0)).current;
  const pose = useRef(new Animated.Value(listening ? 1 : 0)).current;
  const breath = useRef(new Animated.Value(0)).current;
  const blink = useRef(new Animated.Value(0)).current;
  const ears = useRef(new Animated.Value(0)).current;
  const flame = useRef(new Animated.Value(0.55)).current;
  const wave = useRef(new Animated.Value(0)).current;
  const priorScene = useRef<Scene>(scene);

  useEffect(() => {
    light.setValue(1);
    shoreline.setValue(creation ? 0 : 1);
  }, [creation, light, shoreline]);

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

  return (
    <View style={[styles.scene, { height }]}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: light }]}>
        <Image source={firstLight} style={styles.photo} resizeMode="cover" fadeDuration={0} />
      </Animated.View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: shoreline }]}>
        <Image source={scene !== 'firstLight' && scene !== 'greet' && scene !== 'listen' && scene !== 'moment' && scene !== 'home' ? storyBackgrounds[scene] : (scene === 'home' || scene === 'moment' ? homeBackdrop : shore)} style={styles.photo} resizeMode="cover" fadeDuration={0} />
      </Animated.View>
      <LinearGradient
        pointerEvents="none"
        colors={scene === 'home' ? ['#101914d9', '#10191470', '#10191408', '#111a1569'] : ['#101914cf', '#10191416', '#10191408', '#111a1569']}
        locations={[0, 0.26, 0.65, 1]}
        style={StyleSheet.absoluteFill}
      />
      {scene === 'home' && (
        <View pointerEvents="none" style={[styles.homeFigure, { width: Math.min(width * 0.66, 270), height: Math.min(width * 0.66, 270), bottom: figureBottom }]}>
          <View style={styles.storyShadow} />
          <Image source={homeShepherd} style={styles.photo} resizeMode="contain" fadeDuration={0} accessible={false} />
        </View>
      )}
      {storyScene && (
        <View pointerEvents="none" style={[styles.storyFigure, { width: Math.min(width * (scene === 'creatures' || scene === 'people' ? 0.46 : 0.56), 240), height: Math.min(width * (scene === 'creatures' || scene === 'people' ? 0.46 : 0.56), 240), bottom: height * 0.18 }]}>
          <View style={styles.storyShadow} />
          <Image source={scene === 'people' ? facingShepherd : seaShepherd} style={styles.photo} resizeMode="contain" fadeDuration={0} accessible={false} />
        </View>
      )}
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
  scene: { width: '100%', overflow: 'hidden', backgroundColor: sceneInk },
  photo: { width: '100%', height: '100%' },
  figure: { position: 'absolute', alignSelf: 'center', bottom: 14 },
  storyFigure: { position: 'absolute', left: 0 },
  homeFigure: { position: 'absolute', alignSelf: 'center' },
  storyShadow: { position: 'absolute', left: '27%', right: '25%', bottom: '8%', height: 7, borderRadius: 20, backgroundColor: '#35291c50' },
  lowerFade: { position: 'absolute', height: '24%', bottom: 0, left: 0, right: 0 },
});
