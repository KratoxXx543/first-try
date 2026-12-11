import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Body, Caption, Title } from '@/components/Typography';
import { useAppStore } from '@/context/AppStore';
import { createId } from '@/lib/id';
import { buildProjectContext, streamChatCompletion } from '@/lib/llm';
import { colors, spacing } from '@/theme/colors';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    chats,
    projects,
    settings,
    appendMessage,
    setMessageContent,
  } = useAppStore();
  const chat = useMemo(() => chats.find((item) => item.id === id), [chats, id]);
  const project = useMemo(
    () => projects.find((item) => item.id === chat?.projectId),
    [projects, chat?.projectId],
  );

  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  if (!chat) {
    return (
      <Screen>
        <Title>Chat missing</Title>
        <Button label="Back" variant="ghost" onPress={() => router.back()} />
      </Screen>
    );
  }

  const send = async () => {
    const content = draft.trim();
    if (!content || busy) return;

    setDraft('');
    setError('');
    setBusy(true);

    appendMessage(chat.id, { role: 'user', content });
    const assistantId = createId('msg');
    appendMessage(chat.id, { id: assistantId, role: 'assistant', content: '' });

    const controller = new AbortController();
    abortRef.current = controller;

    const projectContext = project
      ? buildProjectContext(
          project.name,
          project.documents.map((doc) => ({ name: doc.name, text: doc.text })),
        )
      : '';

    const systemPrompt = [settings.systemPrompt, projectContext].filter(Boolean).join('\n\n');

    try {
      const history = [
        ...chat.messages,
        { id: createId('tmp'), role: 'user' as const, content, createdAt: Date.now() },
      ];

      let assembled = '';
      await streamChatCompletion({
        settings,
        messages: history,
        systemPrompt,
        signal: controller.signal,
        onToken: (token) => {
          assembled += token;
          setMessageContent(chat.id, assistantId, assembled);
        },
      });

      if (!assembled.trim()) {
        setMessageContent(
          chat.id,
          assistantId,
          'No tokens came back. Check that the model is loaded on your local server.',
        );
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setMessageContent(chat.id, assistantId, 'Stopped.');
      } else {
        const message = err instanceof Error ? err.message : 'Request failed.';
        setError(message);
        setMessageContent(chat.id, assistantId, `Error: ${message}`);
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Caption tone="ember">← Chats</Caption>
        </Pressable>
        <Title style={styles.title} numberOfLines={1}>
          {chat.title}
        </Title>
        <Caption tone="faint">
          {project ? `Project · ${project.name}` : settings.model || 'No model selected'}
        </Caption>
      </View>

      <FlatList
        ref={listRef}
        data={chat.messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messages}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.role === 'user' ? styles.userBubble : styles.assistantBubble,
            ]}
          >
            <Text style={styles.role}>{item.role === 'user' ? 'You' : 'Ember'}</Text>
            <Text style={styles.messageText}>
              {item.content || (busy ? '…' : '')}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Body tone="muted">
              Ask anything. Replies stream from your configured local server.
            </Body>
          </View>
        }
      />

      {error ? (
        <View style={styles.errorBox}>
          <Caption tone="danger">{error}</Caption>
        </View>
      ) : null}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={8}
      >
        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Message Ember…"
            placeholderTextColor={colors.inkFaint}
            style={styles.input}
            multiline
            editable={!busy}
          />
          <View style={styles.composerActions}>
            {busy ? (
              <Pressable
                onPress={() => abortRef.current?.abort()}
                style={styles.stop}
              >
                <Text style={styles.stopText}>Stop</Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => void send()}
              disabled={busy || !draft.trim()}
              style={[styles.send, (busy || !draft.trim()) && styles.sendDisabled]}
            >
              {busy ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.sendText}>Send</Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    backgroundColor: 'rgba(243,237,228,0.92)',
  },
  title: {
    fontSize: 24,
  },
  messages: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  empty: {
    paddingVertical: spacing.xl,
  },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    maxWidth: '92%',
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.emberSoft,
    borderColor: 'rgba(196,92,38,0.25)',
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.bgCard,
    borderColor: colors.line,
  },
  role: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.inkMuted,
    marginBottom: 4,
  },
  messageText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
  },
  errorBox: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  composer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    backgroundColor: 'rgba(255,252,247,0.96)',
    gap: spacing.sm,
  },
  input: {
    minHeight: 48,
    maxHeight: 140,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.white,
  },
  composerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  send: {
    minWidth: 88,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ember,
    paddingHorizontal: spacing.md,
  },
  sendDisabled: {
    opacity: 0.45,
  },
  sendText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.white,
    fontSize: 15,
  },
  stop: {
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  stopText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.ink,
  },
});
