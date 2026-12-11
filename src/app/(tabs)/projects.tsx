import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Field } from '@/components/Field';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { Body, Caption, Title } from '@/components/Typography';
import { useAppStore } from '@/context/AppStore';
import { spacing } from '@/theme/colors';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

export default function ProjectsScreen() {
  const { projects, createProject, deleteProject } = useAppStore();
  const [name, setName] = useState('');

  const onCreate = () => {
    const project = createProject(name);
    setName('');
    router.push(`/project/${project.id}`);
  };

  return (
    <Screen>
      <Caption tone="ember">PROJECTS</Caption>
      <Title>Ask about your work</Title>
      <Body tone="muted">
        Keep notes and pasted documents on-device. When you chat inside a project, Ember
        includes that text as private context.
      </Body>

      <Field
        label="New project"
        value={name}
        onChangeText={setName}
        placeholder="Receipts, research, trip plan…"
        onSubmitEditing={onCreate}
      />
      <Button label="Create project" onPress={onCreate} />

      {projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          body="Create a project, paste a few documents, then start a chat that can cite them."
        />
      ) : (
        <View style={styles.list}>
          {projects.map((project) => (
            <ListRow
              key={project.id}
              title={project.name}
              subtitle={
                project.description ||
                `${project.documents.length} document${project.documents.length === 1 ? '' : 's'}`
              }
              meta={`${project.documents.length} docs`}
              onPress={() => router.push(`/project/${project.id}`)}
              onLongPress={() =>
                Alert.alert('Delete project?', project.name, [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => deleteProject(project.id),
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
  list: {
    gap: spacing.sm,
  },
});
