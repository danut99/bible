import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState, type ComponentRef } from 'react';
import { Image, PixelRatio, Platform, StyleSheet, Text, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { getCurrentPeriod, type MomentKind } from './daily';
import { fonts } from './Plush';
import { periodBackdrops } from './ShepherdScene';

type VerseCard = { title?: string; text: string; reference: string; period?: MomentKind };

const cardWidth = 360;
const cardHeight = 450;
const exportScale = 3;

export function useVerseImageShare() {
  const [card, setCard] = useState<(VerseCard & { period: MomentKind }) | null>(null);
  const [failed, setFailed] = useState(false);
  const view = useRef<ComponentRef<typeof View>>(null);
  const imageLoaded = useRef<((loaded: boolean) => void) | null>(null);

  async function share(next: VerseCard) {
    if (imageLoaded.current) return;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    setFailed(false);
    try {
      const loaded = new Promise<void>((resolve, reject) => {
        imageLoaded.current = (ok) => {
          clearTimeout(timeout);
          if (ok) resolve();
          else reject(new Error('Share card background did not load'));
        };
        timeout = setTimeout(() => imageLoaded.current?.(false), 5000);
      });
      setCard({ ...next, period: next.period ?? getCurrentPeriod() });
      await loaded;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const uri = await captureCard(view.current);
      await openShareSheet(uri, next.reference);
    } catch (error) {
      console.error('Could not share the verse image', error);
      setFailed(true);
    } finally {
      clearTimeout(timeout);
      imageLoaded.current = null;
      setCard(null);
    }
  }

  const element = card && (
    <View pointerEvents="none" style={styles.offscreen} aria-hidden>
      <View ref={view} collapsable={false} style={styles.card}>
        <Image source={periodBackdrops[card.period]} resizeMode="cover" style={styles.backdrop}
          onLoad={() => imageLoaded.current?.(true)} onError={() => imageLoaded.current?.(false)} />
        <LinearGradient colors={['#0b130f55', '#0b130f00', '#0b130f77']} locations={[0, 0.42, 1]}
          style={StyleSheet.absoluteFill} />
        <Text allowFontScaling={false} style={styles.brand}>Tova</Text>
        <View style={styles.body}>
          <Text allowFontScaling={false} style={styles.reference}>{card.reference}</Text>
          {card.title && <Text allowFontScaling={false} style={styles.title}>{card.title}</Text>}
          <Text allowFontScaling={false} style={[styles.verse, card.text.length > 180 && styles.verseLong]}>
            {card.text}
          </Text>
        </View>
      </View>
    </View>
  );

  return { element, share, busy: card !== null, failed };
}

async function captureCard(view: ComponentRef<typeof View> | null) {
  if (Platform.OS === 'web') {
    if (!(view instanceof HTMLElement)) throw new Error('Share card is missing');
    const { default: html2canvas } = await import('html2canvas-pro');
    const canvas = await html2canvas(view, { scale: exportScale, useCORS: true });
    return canvas.toDataURL('image/png');
  }
  // iOS measures the requested size in points. Android uses pixels.
  const scale = exportScale / (Platform.OS === 'ios' ? PixelRatio.get() : 1);
  return captureRef(view, { format: 'png', width: cardWidth * scale, height: cardHeight * scale, result: 'tmpfile' });
}

async function openShareSheet(uri: string, title: string) {
  if (Platform.OS === 'web') {
    const blob = await (await fetch(uri)).blob();
    const file = new File([blob], 'tova-verset.png', { type: 'image/png' });
    if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ title, files: [file] });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  const { isAvailableAsync, shareAsync } = await import('expo-sharing');
  if (!(await isAvailableAsync())) throw new Error('Image sharing is unavailable');
  await shareAsync(uri, { mimeType: 'image/png', dialogTitle: title });
}

const styles = StyleSheet.create({
  offscreen: { position: 'absolute', top: 0, left: -cardWidth * 3, width: cardWidth, height: cardHeight },
  card: { width: cardWidth, height: cardHeight, overflow: 'hidden', backgroundColor: '#17221d' },
  backdrop: { position: 'absolute', top: -12, left: 0, width: '100%', height: cardWidth * 1.5 },
  brand: { position: 'absolute', top: 18, left: 22, color: '#fff0d2', fontFamily: fonts.semibold, fontSize: 25,
    textShadowColor: '#0b130fcc', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
  body: { position: 'absolute', left: 20, right: 20, bottom: 24, gap: 5, paddingHorizontal: 18, paddingVertical: 16,
    borderRadius: 24, borderWidth: 1, borderColor: '#ffffffc4', backgroundColor: '#fcf6ea' },
  reference: { color: '#80602f', fontFamily: fonts.semibold, fontSize: 12, lineHeight: 17, letterSpacing: 0.6, textAlign: 'center' },
  title: { color: '#2b221a', fontFamily: fonts.semibold, fontSize: 22, lineHeight: 27, textAlign: 'center' },
  verse: { color: '#47392b', fontFamily: fonts.medium, fontSize: 20, lineHeight: 26, textAlign: 'center' },
  verseLong: { fontSize: 17, lineHeight: 22 },
});
