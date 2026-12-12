import { Pressable, StyleSheet, Text, View } from 'react-native';

export const fonts = {
  regular: 'Baloo2_400Regular',
  medium: 'Baloo2_500Medium',
  semibold: 'Baloo2_600SemiBold',
} as const;

export type PlushTone = 'honey' | 'moss';

export function PlushButton({ label, onPress, tone = 'honey', disabled = false }: {
  label: string;
  onPress: () => void;
  tone?: PlushTone;
  disabled?: boolean;
}) {
  const moss = tone === 'moss';
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={[styles.button, disabled && styles.disabled]}>
      {({ pressed }) => (
        <View style={[
          styles.buttonBody,
          moss ? styles.moss : styles.honey,
          pressed && (moss ? styles.mossPressed : styles.honeyPressed),
        ]}>
          <Text style={[styles.buttonText, moss && styles.buttonTextLight]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: '100%' },
  disabled: { opacity: 0.55 },
  buttonBody: {
    minHeight: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    borderBottomWidth: 4,
    boxShadow: '0px 8px 20px #0a120e45',
  },
  honey: {
    backgroundColor: '#ebc278',
    borderBottomColor: '#be8e47',
  },
  honeyPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 2,
    backgroundColor: '#e4b86a',
  },
  moss: {
    backgroundColor: '#566b51',
    borderBottomColor: '#364633',
  },
  mossPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 2,
    backgroundColor: '#4c6048',
  },
  buttonText: { color: '#3b2610', fontFamily: fonts.semibold, fontSize: 17, textAlign: 'center', letterSpacing: 0.2 },
  buttonTextLight: { color: '#fff8eb' },
});
