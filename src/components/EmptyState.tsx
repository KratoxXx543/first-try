import { Body, Title } from '@/components/Typography';
import { colors, spacing } from '@/theme/colors';
import { StyleSheet, View } from 'react-native';

type Props = {
  title: string;
  body: string;
};

export function EmptyState({ title, body }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.mark} />
      <Title style={styles.title}>{title}</Title>
      <Body tone="muted">{body}</Body>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  mark: {
    width: 42,
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.ember,
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: 24,
  },
});
