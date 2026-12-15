import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { getCurrentPeriod } from './daily';
import type { Lang } from './i18n';
import { fonts } from './Plush';

// Paraphrased verses keep their marker in the reference and are shown without quotation marks.
type VerseCard = { text: string; reference: string; quoted?: boolean };

const backdrops = {
  morning: require('./assets/onboarding/home-morning.webp'),
  midday: require('./assets/onboarding/home-day.webp'),
  evening: require('./assets/onboarding/home-night.webp'),
};

const cardWidth = 360;
const cardHeight = 450;

// Renders the verse off screen on the Tova scenery, captures it as a 1080 × 1350 image and opens the share sheet.
// It resolves 'failed' when sharing an image is not possible, so callers can fall back to sharing text.
export function useVerseImageShare(lang: Lang): { element: ReactNode; share: (card: VerseCard) => Promise<'shared' | 'failed'> } {
  const [card, setCard] = useState<VerseCard | null>(null);
  const view = useRef<ComponentRef<typeof View>>(null);
  const ready = useRef<(() => void) | null>(null);
  const busy = useRef(false);

  async function share(next: VerseCard): Promise<'shared' | 'failed'> {
    if (busy.current) return 'failed';
    busy.current = true;
    try {
      const loaded = new Promise<void>((resolve, reject) => {
        ready.current = resolve;
        setTimeout(() => reject(new Error('Share card did not load')), 5000);
      });
      setCard(next);
      await loaded;
      // Give the card one more frame so its text is drawn before the capture.
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const uri = await captureRef(view, {
        format: 'png', width: 1080, height: 1350, result: Platform.OS === 'web' ? 'data-uri' : 'tmpfile',
      });
      return await openShareSheet(uri, next.reference);
    } catch (error) {
      console.error('Could not share the verse image', error);
      return 'failed';
    } finally {
      ready.current = null;
      busy.current = false;
      setCard(null);
    }
  }

  const element = card && (
    <View pointerEvents="none" style={styles.offscreen} aria-hidden>
      <View ref={view} collapsable={false} style={styles.card}>
        <Image source={backdrops[getCurrentPeriod()]} resizeMode="cover" style={StyleSheet.absoluteFill}
          onLoad={() => ready.current?.()} />
        <LinearGradient colors={['#0b130f33', '#0b130f1a', '#0b130fb3', '#0b130fe6']} locations={[0, 0.3, 0.62, 1]}
          style={StyleSheet.absoluteFill} />
        <Text style={styles.brand}>Tova</Text>
        <View style={styles.body}>
          <Text style={[styles.verse, card.text.length > 180 && styles.verseLong]}>
            {card.quoted === false ? card.text : lang === 'ro' ? `„${card.text}”` : `“${card.text}”`}
          </Text>
          <Text style={styles.reference}>{card.reference}</Text>
        </View>
      </View>
    </View>
  );

  return { element, share };
}

async function openShareSheet(uri: string, title: string): Promise<'shared' | 'failed'> {
  if (Platform.OS === 'web') {
    const blob = await (await fetch(uri)).blob();
    const file = new File([blob], 'tova-verset.png', { type: 'image/png' });
    if (typeof navigator.share !== 'function' || !navigator.canShare?.({ files: [file] })) return 'failed';
    await navigator.share({ title, files: [file] });
    return 'shared';
  }
  const { isAvailableAsync, shareAsync } = await import('expo-sharing');
  if (!(await isAvailableAsync())) return 'failed';
  await shareAsync(uri, { mimeType: 'image/png', dialogTitle: title });
  return 'shared';
}

const styles = StyleSheet.create({
  offscreen: { position: 'absolute', top: 0, left: -cardWidth * 3, width: cardWidth, height: cardHeight },
  card: { width: cardWidth, height: cardHeight, overflow: 'hidden', backgroundColor: '#17221d' },
  brand: { position: 'absolute', top: 18, left: 22, color: '#f4dfb4', fontFamily: fonts.semibold, fontSize: 20,
    textShadowColor: '#0b130fcc', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
  body: { position: 'absolute', left: 26, right: 26, bottom: 30, gap: 10 },
  verse: { color: '#fcf2d9', fontFamily: fonts.medium, fontSize: 22, lineHeight: 30,
    textShadowColor: '#0b130fcc', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
  verseLong: { fontSize: 18, lineHeight: 25 },
  reference: { color: '#ebc278', fontFamily: fonts.semibold, fontSize: 15, letterSpacing: 0.6 },
});
