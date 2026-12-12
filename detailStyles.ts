import { StyleSheet } from 'react-native';
import { fonts } from './Plush';

export const detailStyles = StyleSheet.create({
  wrap: { width: '100%', gap: 10, paddingBottom: 8 },
  heading: {
    color: '#fff8e6',
    fontFamily: fonts.semibold,
    fontSize: 23,
    lineHeight: 28,
    textAlign: 'center',
    textShadowColor: '#101914cc',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  card: {
    width: '100%',
    backgroundColor: '#fcf6ea',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 8,
    borderWidth: 1,
    borderColor: '#ffffffc4',
    boxShadow: '0px 10px 24px #0a141045',
  },
  eyebrow: { color: '#9c7844', fontFamily: fonts.semibold, fontSize: 11.5, letterSpacing: 1.3 },
  actionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  actionRowText: { color: '#2b221a', fontFamily: fonts.medium, fontSize: 15.5 },
  actionRowArrow: { color: '#9c7844', fontFamily: fonts.semibold, fontSize: 22, lineHeight: 24 },
  divider: { height: 1, backgroundColor: '#e8dcc4' },
  pressed: { opacity: 0.72 },
});
