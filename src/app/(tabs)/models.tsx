import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Field } from '@/components/Field';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { Body, Caption, Title } from '@/components/Typography';
import { useAppStore } from '@/context/AppStore';
import { listModels, testConnection } from '@/lib/llm';
import type { RemoteModel } from '@/lib/types';
import { colors, spacing } from '@/theme/colors';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

const PRESETS = [
  {
    label: 'Ollama',
    baseUrl: 'http://127.0.0.1:11434/v1',
    serverKind: 'ollama' as const,
  },
  {
    label: 'LM Studio',
    baseUrl: 'http://127.0.0.1:1234/v1',
    serverKind: 'openai-compatible' as const,
  },
];

export default function ModelsScreen() {
  const { settings, updateSettings } = useAppStore();
  const [models, setModels] = useState<RemoteModel[]>([]);
  const [status, setStatus] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>('');

  const refresh = async () => {
    setBusy(true);
    setError('');
    try {
      const message = await testConnection(settings);
      const next = await listModels(settings);
      setModels(next);
      setStatus(message);
      if (!settings.model && next[0]) {
        await updateSettings({ model: next[0].id });
      }
    } catch (err) {
      setModels([]);
      setStatus('');
      setError(err instanceof Error ? err.message : 'Connection failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Caption tone="ember">MODELS</Caption>
      <Title>Your server, your weights</Title>
      <Body tone="muted">
        Point Ember at Ollama, LM Studio, or any OpenAI-compatible local server. Inference
        never goes through Ember’s cloud — there isn’t one.
      </Body>

      <View style={styles.presets}>
        {PRESETS.map((preset) => (
          <Button
            key={preset.label}
            label={preset.label}
            variant={settings.baseUrl === preset.baseUrl ? 'primary' : 'ghost'}
            onPress={() =>
              void updateSettings({
                baseUrl: preset.baseUrl,
                serverKind: preset.serverKind,
              })
            }
            style={styles.presetButton}
          />
        ))}
      </View>

      <Field
        label="Server URL"
        value={settings.baseUrl}
        onChangeText={(baseUrl) => void updateSettings({ baseUrl })}
        autoCapitalize="none"
        autoCorrect={false}
        hint="On a physical iPhone, replace 127.0.0.1 with your computer’s LAN IP."
      />

      <Field
        label="API key (optional)"
        value={settings.apiKey}
        onChangeText={(apiKey) => void updateSettings({ apiKey })}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        placeholder="Only if your local server requires one"
      />

      <Button
        label={busy ? 'Checking…' : 'Find models'}
        onPress={() => void refresh()}
        disabled={busy}
      />

      {status ? <Caption tone="pine">{status}</Caption> : null}
      {error ? <Caption tone="danger">{error}</Caption> : null}

      {models.length === 0 ? (
        <EmptyState
          title="No models loaded"
          body="Start Ollama (`ollama serve`) or LM Studio’s local server, then tap Find models."
        />
      ) : (
        <View style={styles.list}>
          {models.map((model) => (
            <ListRow
              key={model.id}
              title={model.label}
              subtitle="OpenAI-compatible local endpoint"
              selected={settings.model === model.id}
              trailing={settings.model === model.id ? 'Active' : 'Use'}
              onPress={() => void updateSettings({ model: model.id })}
            />
          ))}
        </View>
      )}

      <View style={styles.note}>
        <Caption tone="faint">
          True on-device GGUF inference (no computer) needs a native engine and an EAS
          development build. This v1 ships the private LAN path first — the same “use your
          computer’s bigger models” idea as Off Grid–style apps.
        </Caption>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  presets: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  presetButton: {
    flexGrow: 1,
  },
  list: {
    gap: spacing.sm,
  },
  note: {
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
});
