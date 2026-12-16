import { useEffect, useId, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

export const winterGarlandHeight = 32;
const useNativeDriver = Platform.OS !== 'web';

const bulbColors = [
  { glass: '#edb06f', light: '#ffd89b' },
  { glass: '#b5c5a0', light: '#dcebc2' },
  { glass: '#d58c83', light: '#ffc0ad' },
  { glass: '#e8d1a1', light: '#fff2ce' },
];

function Garland({ width, top, reduceMotion }: { width: number; top: number; reduceMotion: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [glow] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion) return;
    const twinkle = Animated.loop(Animated.timing(glow, {
      toValue: 1, duration: 6400, easing: Easing.linear, useNativeDriver, isInteraction: false,
    }));
    twinkle.start();
    return () => { twinkle.stop(); glow.setValue(0); };
  }, [glow, reduceMotion]);

  const bulbs = [0.05, 0.13, 0.22, 0.31, 0.4, 0.54, 0.62, 0.71, 0.8, 0.89, 0.97].map((position, index) => {
    const firstArc = position < 0.47;
    const t = firstArc ? position / 0.47 : (position - 0.47) / 0.53;
    const start = firstArc ? 2 : 5;
    const end = firstArc ? 5 : 2;
    const y = (1 - t) ** 2 * start + 2 * (1 - t) * t * 24 + t ** 2 * end;
    return { x: position * width, y, ...bulbColors[index % bulbColors.length] };
  });
  const cable = `M 0 2 Q ${width * 0.235} 24 ${width * 0.47} 5 Q ${width * 0.735} 24 ${width} 2`;

  return (
    <View style={[styles.garland, { top, height: winterGarlandHeight }]}>
      <Svg width={width} height={winterGarlandHeight}>
        <Path d={cable} fill="none" stroke="#141b16" strokeWidth={2} />
        <Path d={cable} fill="none" stroke="#82917a" strokeOpacity={0.65} strokeWidth={0.75} />
      </Svg>
      {[0, 1].map(group => (
        <Animated.View key={group} style={[StyleSheet.absoluteFill, {
          opacity: reduceMotion ? 0.8 : glow.interpolate({ inputRange: [0, 0.5, 1],
            outputRange: group === 0 ? [0.72, 1, 0.72] : [1, 0.65, 1] }),
        }]}>
          <Svg width={width} height={winterGarlandHeight}>
            <Defs>
              {bulbColors.map(({ light }, index) => (
                <RadialGradient key={light} id={`${id}lamp${group}${index}`}>
                  <Stop offset="0" stopColor={light} stopOpacity={0.72} />
                  <Stop offset="0.45" stopColor={light} stopOpacity={0.35} />
                  <Stop offset="1" stopColor={light} stopOpacity={0} />
                </RadialGradient>
              ))}
            </Defs>
            {bulbs.map(({ x, y, glass, light }, index) => index % 2 === group && (
              <G key={`${x}:${y}`} transform={`translate(${x} ${y})`}>
                <Circle cy={6} r={13} fill={`url(#${id}lamp${group}${index % bulbColors.length})`} />
                <Rect x={-2} y={0} width={4} height={4} rx={1} fill="#475849" />
                <Path d="M-2 3 C-4 5 -4 9 0 10 C4 9 4 5 2 3 Z" fill={glass} stroke={light} strokeWidth={0.75} />
                <Ellipse cx={-0.8} cy={5.8} rx={0.65} ry={1.3} fill="#fff7de" opacity={0.8} />
              </G>
            ))}
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}

type Flake = readonly [x: number, y: number, radius: number];
const fineSnow: Flake[] = [
  [0.08, 0.09, 1.5], [0.27, 0.05, 1.2], [0.82, 0.12, 1.6], [0.64, 0.21, 1.2],
  [0.15, 0.29, 1.8], [0.89, 0.37, 1.4], [0.37, 0.42, 1.2], [0.55, 0.5, 1.6],
  [0.08, 0.59, 1.3], [0.73, 0.64, 1.6], [0.44, 0.73, 1.2], [0.94, 0.78, 1.7],
  [0.29, 0.84, 1.6], [0.67, 0.94, 1.4], [0.12, 0.91, 1.2], [0.92, 0.97, 1.2],
];
const nearSnow: Flake[] = [
  [0.74, 0.05, 2.7], [0.12, 0.16, 3.4], [0.9, 0.25, 2.5], [0.22, 0.39, 2.8],
  [0.7, 0.48, 3.5], [0.09, 0.55, 2.1], [0.85, 0.66, 3.4], [0.15, 0.74, 2.5],
  [0.57, 0.81, 2.4], [0.39, 0.94, 3.3],
];

function SnowLayer({ width, height, flakes, drift, duration, reduceMotion }: {
  width: number; height: number; flakes: Flake[]; drift: number; duration: number; reduceMotion: boolean;
}) {
  const [fall] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion) return;
    const snowfall = Animated.loop(Animated.timing(fall, {
      toValue: 1, duration, easing: Easing.linear, useNativeDriver, isInteraction: false,
    }));
    snowfall.start();
    return () => { snowfall.stop(); fall.setValue(0); };
  }, [duration, fall, reduceMotion]);

  const shapes = flakes.map(([x, y, radius]) => radius >= 3
    ? <G key={`${x}:${y}`} transform={`translate(${x * width} ${y * height}) scale(${radius})`} opacity={0.76}>
        <Path d="M0 -1 V1 M-.87 -.5 L.87 .5 M-.87 .5 L.87 -.5" stroke="#f7f9ff" strokeWidth={0.27} strokeLinecap="round" />
      </G>
    : <Circle key={`${x}:${y}`} cx={x * width} cy={y * height} r={radius} fill="#f7f9ff" opacity={radius > 2 ? 0.72 : 0.58} />);

  return (
    <Animated.View style={[styles.snowLayer, !reduceMotion && { transform: [
      { translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [-height, 0] }) },
      { translateX: fall.interpolate({ inputRange: [0, 0.25, 0.75, 1], outputRange: [0, drift, -drift, 0] }) },
    ] }]}>
      <Svg width={width} height={reduceMotion ? height : height * 2}>
        {shapes}
        {!reduceMotion && <G y={height}>{shapes}</G>}
      </Svg>
    </Animated.View>
  );
}

export function WinterHomeDecor({ width, height, garlandTop, reduceMotion }: {
  width: number; height: number; garlandTop: number; reduceMotion: boolean;
}) {
  return (
    <View pointerEvents="none" aria-hidden style={styles.decor}>
      <SnowLayer width={width} height={height} flakes={fineSnow} drift={6} duration={28000} reduceMotion={reduceMotion} />
      <SnowLayer width={width} height={height} flakes={nearSnow} drift={-12} duration={21000} reduceMotion={reduceMotion} />
      <Garland width={width} top={garlandTop} reduceMotion={reduceMotion} />
    </View>
  );
}

const styles = StyleSheet.create({
  decor: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  garland: { position: 'absolute', left: 0, right: 0 },
  snowLayer: { position: 'absolute', top: 0, left: 0 },
});
