import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { Body, Brand, Caption } from '@/components/Typography';
import { useAppStore } from '@/context/AppStore';
import { colors, spacing } from '@/theme/colors';
import { router } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';

function formatWhen(ts: number) {
  return new Date(ts).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ChatsScreen() {
  const { ready, chats, settings, createChat, deleteChat } = useAppStore();

  const startChat = () => {
    const chat = createChat();
    router.push(`/chat/${chat.id}`);
  };

  return (
    <Screen>
      <View style={styles.hero}>
        <Caption tone="ember">PRIVATE LOCAL AI</Caption>
        <Brand>Ember</Brand>
        <Body tone="muted" style={styles.lede}>
          Chat with models on your phone’s network. Your prompts stay on your devices — no
          account, no cloud subscription.
        </Body>
      </View>

      <View style={styles.actions}>
        <Button label="New chat" onPress={startChat} />
        <Button
          label="Connect a model"
          variant="ghost"
          onPress={() => router.push('/models')}
        />
      </View>

      <View style={styles.status}>
        <Caption>
          {settings.model
            ? `Active model · ${settings.model}`
            : 'No model selected yet'}
        </Caption>
        <Caption tone="faint">{settings.baseUrl}</Caption>
      </View>

      {!ready ? (
        <Caption>Loading your local chats…</Caption>
      ) : chats.length === 0 ? (
        <EmptyState
          title="Nothing here yet"
          body="Start a chat once Ollama or LM Studio is running on your computer. Ember talks to your own server over Wi‑Fi."
        />
      ) : (
        <View style={styles.list}>
          {chats.map((chat) => (
            <ListRow
              key={chat.id}
              title={chat.title}
              subtitle={
                chat.messages.at(-1)?.content?.slice(0, 90) || 'Empty conversation'
              }
              meta={formatWhen(chat.updatedAt)}
              onPress={() => router.push(`/chat/${chat.id}`)}
              onLongPress={() =>
                Alert.alert('Delete chat?', chat.title, [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => deleteChat(chat.id),
                  },
                ])
              }
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  lede: {
    maxWidth: 340,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  status: {
    gap: 4,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  list: {
    gap: spacing.sm,
  },
});
