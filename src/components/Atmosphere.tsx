import { colors } from '@/theme/colors';
import { StyleSheet, View } from 'react-native';

/** Soft layered atmosphere without depending on expo-linear-gradient. */
export function LinearGradientFallback() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={styles.wash} />
      <View style={styles.glowTop} />
      <View style={styles.glowSide} />
      <View style={styles.grain} />
    </View>
  );
}

const styles = StyleSheet.create({
  wash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.bg,
  },
  glowTop: {
    position: 'absolute',
    top: -80,
    left: -40,
    right: -40,
    height: 280,
    backgroundColor: colors.emberSoft,
    opacity: 0.45,
    borderBottomLeftRadius: 220,
    borderBottomRightRadius: 220,
  },
  glowSide: {
    position: 'absolute',
    bottom: 40,
    right: -60,
    width: 220,
    height: 220,
    borderRadius: 220,
    backgroundColor: colors.pineSoft,
    opacity: 0.55,
  },
  grain: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'transparent',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(28,25,21,0.03)',
  },
});
