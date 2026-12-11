import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Field } from '@/components/Field';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { Body, Caption, Title } from '@/components/Typography';
import { useAppStore } from '@/context/AppStore';
import { colors, spacing } from '@/theme/colors';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { projects, createChat, addDocument, deleteDocument, updateProject } = useAppStore();
  const project = useMemo(() => projects.find((item) => item.id === id), [projects, id]);
  const [docName, setDocName] = useState('');
  const [docText, setDocText] = useState('');

  if (!project) {
    return (
      <Screen>
        <Title>Project missing</Title>
        <Button label="Back" variant="ghost" onPress={() => router.back()} />
      </Screen>
    );
  }

  const saveDoc = () => {
    if (!docText.trim()) {
      Alert.alert('Add some text', 'Paste a note, receipt, or page before saving.');
      return;
    }
    addDocument(project.id, {
      name: docName.trim() || `Note ${project.documents.length + 1}`,
      text: docText.trim(),
    });
    setDocName('');
    setDocText('');
  };

  const startChat = () => {
    const chat = createChat(project.id);
    router.push(`/chat/${chat.id}`);
  };

  return (
    <Screen>
      <Pressable onPress={() => router.back()}>
        <Caption tone="ember">← Projects</Caption>
      </Pressable>
      <Title>{project.name}</Title>
      <Body tone="muted">
        Documents stay on this device and are injected as chat context when you ask inside
        this project.
      </Body>

      <Field
        label="Project description"
        value={project.description}
        onChangeText={(description) => updateProject(project.id, (current) => ({ ...current, description }))}
        placeholder="Optional"
      />

      <Button label="Chat in this project" onPress={startChat} />

      <View style={styles.section}>
        <Caption>Add a document</Caption>
        <Field label="Title" value={docName} onChangeText={setDocName} placeholder="Q3 notes" />
        <Field
          label="Text"
          value={docText}
          onChangeText={setDocText}
          placeholder="Paste text here…"
          multiline
          style={styles.docInput}
        />
        <Button label="Save document" variant="ghost" onPress={saveDoc} />
      </View>

      {project.documents.length === 0 ? (
        <EmptyState
          title="No documents"
          body="Paste meeting notes, receipts, or excerpts. Images and PDFs can come in a later build."
        />
      ) : (
        <View style={styles.list}>
          {project.documents.map((doc) => (
            <ListRow
              key={doc.id}
              title={doc.name}
              subtitle={doc.text.slice(0, 100)}
              meta={`${doc.text.length} chars`}
              onLongPress={() =>
                Alert.alert('Delete document?', doc.name, [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => deleteDocument(project.id, doc.id),
                  },
                ])
              }
            />
          ))}
        </View>
      )}

      <Text style={styles.hint}>Long-press a document to delete it.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  docInput: {
    minHeight: 140,
    textAlignVertical: 'top',
  },
  list: {
    gap: spacing.sm,
  },
  hint: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: colors.inkFaint,
  },
});
