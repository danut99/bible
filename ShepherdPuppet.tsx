import { Animated, Image, Platform, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import Svg, { ClipPath, Defs, Ellipse, G, Image as SvgImage, Path, RadialGradient, Stop } from 'react-native-svg';

// The crop and SVG coordinates use the original 1254 px canvas.
const spriteSize = 1254;
const decorativeSvgProps = Platform.OS === 'web' ? {} : { accessible: false as const };

export type Pose = 'greeting' | 'listening';
type Slice = { left: number; top: number; width: number; height: number };
const standingArea = { left: 355, top: 919, width: 452, height: 335 };
const standingLegs = require('./assets/onboarding/shepherd-greeting-grounded.webp');
const handArea = { left: 274, top: 487, width: 156, height: 169 };
const handOutline = 'M 287 548 C 285 537 291 527 300 522 C 301 509 310 501 322 502 C 335 503 346 510 352 519 C 357 510 364 507 372 509 C 389 511 394 533 398 551 C 402 569 397 588 390 605 C 382 621 374 630 365 634 C 352 631 344 624 333 615 C 318 611 307 602 298 587 C 292 576 287 561 287 548 Z';
const greetingUnderlay = require('./assets/onboarding/shepherd-greeting-underlay.webp');

// Each ear pivot is on its side of the hood.
const poses = {
  greeting: {
    open: require('./assets/onboarding/shepherd-greeting.webp'),
    closed: require('./assets/onboarding/shepherd-greeting-blink.webp'),
    ears: [
      { left: 0, top: 423, width: 272, height: 159 },
      { left: 853, top: 399, width: 63, height: 128 },
    ],
    eyes: [
      { left: 454, top: 327, width: 125, height: 84 },
      { left: 682, top: 303, width: 94, height: 84 },
    ],
    lantern: { x: 1026, y: 529 },
  },
  listening: {
    open: require('./assets/onboarding/shepherd-listening.webp'),
    closed: require('./assets/onboarding/shepherd-listening-blink.webp'),
    ears: [
      { left: 0, top: 546, width: 291, height: 214 },
      { left: 842, top: 469, width: 62, height: 146 },
    ],
    eyes: [
      { left: 443, top: 401, width: 158, height: 108 },
      { left: 699, top: 364, width: 111, height: 108 },
    ],
    lantern: { x: 1020, y: 514 },
  },
} as const;

function bodySlices(parts: readonly Slice[]) {
  const rows = [...new Set([0, ...parts.flatMap(({ top, height }) => [top, top + height]), spriteSize])].sort((a, b) => a - b);
  return rows.slice(0, -1).flatMap((top, index) => {
    const height = rows[index + 1] - top;
    const holes = parts.filter(part => part.top <= top && top < part.top + part.height).sort((a, b) => a.left - b.left);
    const slices: Slice[] = [];
    let left = 0;
    for (const hole of holes) {
      if (hole.left > left) slices.push({ left, top, width: hole.left - left, height });
      left = hole.left + hole.width;
    }
    if (left < spriteSize) slices.push({ left, top, width: spriteSize - left, height });
    return slices;
  });
}

const body = {
  greeting: bodySlices([...poses.greeting.ears, handArea, standingArea]),
  listening: bodySlices(poses.listening.ears),
};

function sliceLayout({ left, top, width, height }: Slice, scale: number) {
  return { left: left * scale, top: top * scale, width: width * scale, height: height * scale };
}

function padSlice(slice: Slice, padding: number): Slice {
  const left = Math.max(0, slice.left - padding);
  const top = Math.max(0, slice.top - padding);
  return {
    left, top,
    width: Math.min(spriteSize, slice.left + slice.width + padding) - left,
    height: Math.min(spriteSize, slice.top + slice.height + padding) - top,
  };
}

function SliceImage({ source, slice, size }: { source: ImageSourcePropType; slice: Slice; size: number }) {
  const scale = size / spriteSize;
  return <Image source={source} resizeMode="stretch" fadeDuration={0} style={[styles.source, {
    width: size, height: size, left: -slice.left * scale, top: -slice.top * scale,
  }]} />;
}

export function ShepherdShadow({ pose, size }: { pose: Pose; size: number }) {
  const greeting = pose === 'greeting';
  const soft = `${pose}-soft-shadow`;
  const contact = `${pose}-contact-shadow`;
  return (
    <Svg width={size} height={size} viewBox="0 0 1254 1254" {...decorativeSvgProps}>
      <Defs>
        <RadialGradient id={soft}>
          <Stop offset="0" stopColor="#302217" stopOpacity="0.36" />
          <Stop offset="1" stopColor="#302217" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id={contact}>
          <Stop offset="0" stopColor="#261a11" stopOpacity="0.66" />
          <Stop offset="1" stopColor="#261a11" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Ellipse cx={greeting ? 568 : 656} cy={greeting ? 1130 : 1141} rx={greeting ? 220 : 270} ry={36} fill={`url(#${soft})`} />
      {greeting ? (
        <>
          <Ellipse cx={462} cy={1130} rx={80} ry={19} fill={`url(#${contact})`} />
          <Ellipse cx={677} cy={1130} rx={83} ry={19} fill={`url(#${contact})`} />
          <Ellipse cx={847} cy={1096} rx={38} ry={12} fill={`url(#${contact})`} />
        </>
      ) : <Ellipse cx={648} cy={1146} rx={154} ry={20} fill={`url(#${contact})`} />}
    </Svg>
  );
}

export function ShepherdPuppet({ pose, size, blink, ears, flame, wave, reduceMotion }: {
  pose: Pose; size: number; blink: Animated.Value; ears: Animated.Value; flame: Animated.Value;
  wave: Animated.Value; reduceMotion: boolean;
}) {
  const spec = poses[pose];
  if (reduceMotion) return <Image source={pose === 'greeting' ? standingLegs : spec.open} resizeMode="contain"
    fadeDuration={0} style={{ width: size, height: size }} />;

  const scale = size / spriteSize;
  const glowSize = size * 0.21;

  return (
    <View pointerEvents="none" style={{ width: size, height: size }}>
      {body[pose].map(area => {
        // Overlap keeps adjacent crops joined when the display rounds their fractional positions.
        const slice = padSlice(area, 7);
        return (
          <View key={`${area.top}:${area.left}`} style={[styles.slice, sliceLayout(slice, scale)]}>
            <SliceImage source={spec.open} slice={slice} size={size} />
          </View>
        );
      })}
      {pose === 'greeting' && (
        <View style={[styles.slice, sliceLayout(standingArea, scale)]}>
          <SliceImage source={standingLegs} slice={standingArea} size={size} />
        </View>
      )}
      {spec.ears.map((area, index) => {
        // The extra strip sits under the fixed hood and keeps the edge attached as the tip turns.
        const overlap = 6;
        const slice = index === 0 ? { ...area, width: area.width + overlap }
          : { ...area, left: area.left - overlap, width: area.width + overlap };
        return (
          <Animated.View key={index} style={[styles.slice, sliceLayout(slice, scale), {
            transformOrigin: index === 0 ? '100% 35%' : '0% 40%',
            transform: [{ rotate: ears.interpolate({ inputRange: [-1, 0, 1], outputRange: index === 0 ? ['-1.6deg', '0deg', '1.6deg'] : ['1.2deg', '0deg', '-1.2deg'] }) }],
          }]}>
            <SliceImage source={spec.open} slice={slice} size={size} />
          </Animated.View>
        );
      })}
      {pose === 'greeting' && (
        <>
          <View style={[styles.slice, sliceLayout(handArea, scale)]}>
            <SliceImage source={greetingUnderlay} slice={handArea} size={size} />
          </View>
          <Animated.View testID="shepherd-waving-hand" style={[StyleSheet.absoluteFill, {
            transformOrigin: [370 * scale, 620 * scale, 0],
            transform: [{ rotate: wave.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '24deg'] }) }],
          }]}>
            <Svg width={size} height={size} viewBox="0 0 1254 1254" {...decorativeSvgProps}>
              <Defs><ClipPath id="greeting-paw"><Path d={handOutline} /></ClipPath></Defs>
              <G clipPath="url(#greeting-paw)">
                <SvgImage href={spec.open} width={spriteSize} height={spriteSize} />
              </G>
            </Svg>
          </Animated.View>
        </>
      )}
      {spec.eyes.map(slice => (
        <Animated.View key={slice.left} style={[styles.slice, styles.eye, sliceLayout(slice, scale), { opacity: blink }]}>
          <SliceImage source={spec.closed} slice={slice} size={size} />
        </Animated.View>
      ))}
      <Animated.View style={[styles.halo, {
        width: glowSize, height: glowSize, borderRadius: glowSize / 2,
        left: spec.lantern.x * scale - glowSize / 2, top: spec.lantern.y * scale - glowSize / 2,
        opacity: flame.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.36] }),
        transform: [{ scale: flame.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1.06] }) }],
      }]}>
        <View style={styles.lanternWarmth} />
        <View style={styles.lanternCore} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  slice: { position: 'absolute', overflow: 'hidden' },
  source: { position: 'absolute' },
  eye: { borderRadius: 9 },
  halo: { position: 'absolute', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f4bd551a' },
  lanternWarmth: { width: '66%', height: '66%', borderRadius: 100, backgroundColor: '#ffc76224' },
  lanternCore: { position: 'absolute', width: '34%', height: '36%', borderRadius: 100, backgroundColor: '#ffe2a452' },
});
