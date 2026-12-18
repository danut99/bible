import { useId } from 'react';
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { decorativeSvgProps, fonts } from './Plush';

export const settingsDisplayFont = Platform.OS === 'android' ? 'serif' : 'Georgia';

export function ParentDashboardHeader({ title, badge, closeLabel, onClose }: {
  title: string;
  badge: string;
  closeLabel: string;
  onClose: () => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = fontScale >= 1.4;
  const heading = (
    <View style={[styles.heading, stacked && styles.stackedHeading]}>
      <Text accessibilityRole="header" style={[styles.title, width < 390 && styles.compactTitle]}>{title}</Text>
      <View style={styles.badge}>
        <Svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="#795520" strokeWidth={2} {...decorativeSvgProps}>
          <Path d="M7 10V7a5 5 0 1 1 10 0v3M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Zm7 4v3" />
        </Svg>
        <Text style={styles.badgeText}>{badge}</Text>
      </View>
    </View>
  );
  return (
    <View style={styles.header}>
      <View style={styles.content}>
        <View style={styles.bar}>
          <View style={styles.brand}>
            <View style={styles.mark} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <LanternMark size={28} />
            </View>
            <Text style={styles.brandName}>Tova</Text>
          </View>
          {!stacked && heading}
          <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose}
            style={({ pressed }) => [styles.close, pressed && styles.dimmed]}>
            <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke="#fff5db"
              strokeWidth={1.8} strokeLinecap="round" {...decorativeSvgProps}>
              <Path d="m6 6 12 12M6 18 18 6" />
            </Svg>
          </Pressable>
        </View>
        {stacked && heading}
      </View>
    </View>
  );
}

export function LanternMark({ size }: { size: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" {...decorativeSvgProps}>
      <Defs>
        <RadialGradient id={`${id}glow`} cx="50%" cy="56%" r="48%">
          <Stop offset="0" stopColor="#ffe7a3" stopOpacity="0.85" />
          <Stop offset="0.55" stopColor="#f0ad4e" stopOpacity="0.28" />
          <Stop offset="1" stopColor="#f0ad4e" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id={`${id}glass`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#fff4cf" />
          <Stop offset="0.55" stopColor="#f5c062" />
          <Stop offset="1" stopColor="#d98b34" />
        </LinearGradient>
      </Defs>
      <Circle cx="16" cy="17.5" r="14" fill={`url(#${id}glow)`} />
      <Path d="M 13.5 7.5 A 2.5 2.5 0 0 1 18.5 7.5" fill="none" stroke="#d8b680" strokeWidth="1.7" strokeLinecap="round" />
      <Path d="M 10.2 10.6 C 11.4 8.6 20.6 8.6 21.8 10.6 Z" fill="#8b6239" stroke="#d8b680" strokeWidth="0.9" />
      <Rect x="11" y="10.8" width="10" height="12.4" rx="3.4" fill={`url(#${id}glass)`} stroke="#a3723d" strokeWidth="1.2" />
      <Path d="M 16 13.2 C 17.6 15.2 18.1 16.9 18.1 18.1 A 2.1 2.1 0 1 1 13.9 18.1 C 13.9 16.9 14.4 15.2 16 13.2 Z" fill="#fffbe8" />
      <Rect x="9.6" y="22.8" width="12.8" height="2.7" rx="1.35" fill="#8b6239" stroke="#d8b680" strokeWidth="0.8" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: '#fffdf7', borderBottomWidth: 1, borderBottomColor: '#e8dfcc' },
  content: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 13, paddingVertical: 8, gap: 5 },
  bar: { minHeight: 55, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  mark: {
    width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18,
    backgroundColor: '#21473b', borderWidth: 2, borderColor: '#e9d8b6',
  },
  brandName: { color: '#18392e', fontFamily: settingsDisplayFont, fontWeight: '700', fontSize: 17 },
  heading: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 3 },
  stackedHeading: { flex: 0, alignSelf: 'stretch' },
  title: { color: '#18392e', fontFamily: settingsDisplayFont, fontWeight: '700', fontSize: 23, lineHeight: 26, textAlign: 'center' },
  compactTitle: { fontSize: 20, lineHeight: 23 },
  badge: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12, backgroundColor: '#f5ead0',
  },
  badgeText: { flexShrink: 1, color: '#795520', fontFamily: fonts.medium, fontSize: 12, lineHeight: 14 },
  close: {
    width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22,
    backgroundColor: '#285448', borderWidth: 3, borderColor: '#e9d8b6', boxShadow: '0px 2px 5px #62513035',
  },
  dimmed: { opacity: 0.55 },
});
