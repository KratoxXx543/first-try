import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { Body, Caption, Title } from '@/components/Typography';
import { useAppStore } from '@/context/AppStore';
import { colors, spacing } from '@/theme/colors';
import { Alert, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const { settings, updateSettings } = useAppStore();

  const wipe = () => {
    Alert.alert(
      'Erase local data?',
      'This deletes chats, projects, and settings stored on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Erase',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            Alert.alert('Done', 'Restart the app to reload empty local state.');
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <Caption tone="ember">SETTINGS</Caption>
      <Title>Privacy by default</Title>
      <Body tone="muted">
        Ember stores chats and documents in on-device storage. There is no Ember account and
        no telemetry endpoint in this build.
      </Body>

      <Field
        label="System prompt"
        value={settings.systemPrompt}
        onChangeText={(systemPrompt) => void updateSettings({ systemPrompt })}
        multiline
        style={styles.prompt}
      />

      <View style={styles.card}>
        <Caption tone="pine">What stays local</Caption>
        <Body>
          Prompts, chat history, project documents, and your chosen server URL. Model
          inference runs on the machine you configure — usually your computer via Ollama or
          LM Studio.
        </Body>
      </View>

      <View style={styles.card}>
        <Caption>Ship to iPhone</Caption>
        <Body tone="muted">
          Use Expo Go for quick testing, then `eas build --platform ios` and `eas submit`
          with your Apple Developer account for TestFlight.
        </Body>
      </View>

      <Button label="Erase local data" variant="danger" onPress={wipe} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  prompt: {
    minHeight: 140,
    textAlignVertical: 'top',
  },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 18,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.line,
  },
});
