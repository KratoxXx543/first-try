import { colors } from '@/theme/colors';
import { Text, type TextProps, type TextStyle } from 'react-native';

type Props = TextProps & {
  tone?: 'ink' | 'muted' | 'faint' | 'ember' | 'pine' | 'danger';
};

const toneMap = {
  ink: colors.ink,
  muted: colors.inkMuted,
  faint: colors.inkFaint,
  ember: colors.ember,
  pine: colors.pine,
  danger: colors.danger,
} as const;

export function Brand({ children, style, ...rest }: Props) {
  return (
    <Text {...rest} style={[styles.brand, style]}>
      {children}
    </Text>
  );
}

export function Title({ children, style, tone = 'ink', ...rest }: Props) {
  return (
    <Text {...rest} style={[styles.title, { color: toneMap[tone] }, style]}>
      {children}
    </Text>
  );
}

export function Body({ children, style, tone = 'ink', ...rest }: Props) {
  return (
    <Text {...rest} style={[styles.body, { color: toneMap[tone] }, style]}>
      {children}
    </Text>
  );
}

export function Caption({ children, style, tone = 'muted', ...rest }: Props) {
  return (
    <Text {...rest} style={[styles.caption, { color: toneMap[tone] }, style]}>
      {children}
    </Text>
  );
}

const styles = {
  brand: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 42,
    lineHeight: 46,
    letterSpacing: -1.2,
    color: colors.ink,
  } satisfies TextStyle,
  title: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.6,
  } satisfies TextStyle,
  body: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 24,
  } satisfies TextStyle,
  caption: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.2,
  } satisfies TextStyle,
};
