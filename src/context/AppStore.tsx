import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { createId } from '@/lib/id';
import {
  defaultSettings,
  loadChats,
  loadProjects,
  loadSettings,
  saveChats,
  saveProjects,
  saveSettings,
} from '@/lib/storage';
import type { AppSettings, Chat, ChatMessage, Project, ProjectDoc } from '@/lib/types';

type AppStoreValue = {
  ready: boolean;
  chats: Chat[];
  projects: Project[];
  settings: AppSettings;
  createChat: (projectId?: string) => Chat;
  updateChat: (chatId: string, updater: (chat: Chat) => Chat) => void;
  deleteChat: (chatId: string) => void;
  appendMessage: (chatId: string, message: Omit<ChatMessage, 'id' | 'createdAt'> & Partial<Pick<ChatMessage, 'id' | 'createdAt'>>) => ChatMessage;
  setMessageContent: (chatId: string, messageId: string, content: string) => void;
  createProject: (name: string, description?: string) => Project;
  updateProject: (projectId: string, updater: (project: Project) => Project) => void;
  deleteProject: (projectId: string) => void;
  addDocument: (projectId: string, doc: Omit<ProjectDoc, 'id' | 'createdAt'> & Partial<Pick<ProjectDoc, 'id' | 'createdAt'>>) => ProjectDoc;
  deleteDocument: (projectId: string, documentId: string) => void;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
};

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [chats, setChats] = useState<Chat[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [nextChats, nextProjects, nextSettings] = await Promise.all([
        loadChats(),
        loadProjects(),
        loadSettings(),
      ]);
      if (cancelled) return;
      setChats(nextChats);
      setProjects(nextProjects);
      setSettings(nextSettings);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    void saveChats(chats);
  }, [chats, ready]);

  useEffect(() => {
    if (!ready) return;
    void saveProjects(projects);
  }, [projects, ready]);

  const createChat = useCallback((projectId?: string) => {
    const now = Date.now();
    const chat: Chat = {
      id: createId('chat'),
      title: 'New chat',
      messages: [],
      projectId,
      createdAt: now,
      updatedAt: now,
    };
    setChats((prev) => [chat, ...prev]);
    return chat;
  }, []);

  const updateChat = useCallback((chatId: string, updater: (chat: Chat) => Chat) => {
    setChats((prev) =>
      prev.map((chat) => (chat.id === chatId ? { ...updater(chat), updatedAt: Date.now() } : chat)),
    );
  }, []);

  const deleteChat = useCallback((chatId: string) => {
    setChats((prev) => prev.filter((chat) => chat.id !== chatId));
  }, []);

  const appendMessage = useCallback(
    (
      chatId: string,
      message: Omit<ChatMessage, 'id' | 'createdAt'> & Partial<Pick<ChatMessage, 'id' | 'createdAt'>>,
    ) => {
      const next: ChatMessage = {
        id: message.id ?? createId('msg'),
        createdAt: message.createdAt ?? Date.now(),
        role: message.role,
        content: message.content,
      };

      setChats((prev) =>
        prev.map((chat) => {
          if (chat.id !== chatId) return chat;
          const title =
            chat.messages.length === 0 && next.role === 'user'
              ? next.content.trim().slice(0, 42) || chat.title
              : chat.title;
          return {
            ...chat,
            title,
            messages: [...chat.messages, next],
            updatedAt: Date.now(),
          };
        }),
      );

      return next;
    },
    [],
  );

  const setMessageContent = useCallback((chatId: string, messageId: string, content: string) => {
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== chatId) return chat;
        return {
          ...chat,
          messages: chat.messages.map((message) =>
            message.id === messageId ? { ...message, content } : message,
          ),
          updatedAt: Date.now(),
        };
      }),
    );
  }, []);

  const createProject = useCallback((name: string, description = '') => {
    const now = Date.now();
    const project: Project = {
      id: createId('project'),
      name: name.trim() || 'Untitled project',
      description: description.trim(),
      documents: [],
      createdAt: now,
      updatedAt: now,
    };
    setProjects((prev) => [project, ...prev]);
    return project;
  }, []);

  const updateProject = useCallback((projectId: string, updater: (project: Project) => Project) => {
    setProjects((prev) =>
      prev.map((project) =>
        project.id === projectId ? { ...updater(project), updatedAt: Date.now() } : project,
      ),
    );
  }, []);

  const deleteProject = useCallback((projectId: string) => {
    setProjects((prev) => prev.filter((project) => project.id !== projectId));
    setChats((prev) =>
      prev.map((chat) =>
        chat.projectId === projectId ? { ...chat, projectId: undefined, updatedAt: Date.now() } : chat,
      ),
    );
  }, []);

  const addDocument = useCallback(
    (
      projectId: string,
      doc: Omit<ProjectDoc, 'id' | 'createdAt'> & Partial<Pick<ProjectDoc, 'id' | 'createdAt'>>,
    ) => {
      const next: ProjectDoc = {
        id: doc.id ?? createId('doc'),
        createdAt: doc.createdAt ?? Date.now(),
        name: doc.name,
        text: doc.text,
      };
      setProjects((prev) =>
        prev.map((project) =>
          project.id === projectId
            ? { ...project, documents: [next, ...project.documents], updatedAt: Date.now() }
            : project,
        ),
      );
      return next;
    },
    [],
  );

  const deleteDocument = useCallback((projectId: string, documentId: string) => {
    setProjects((prev) =>
      prev.map((project) =>
        project.id === projectId
          ? {
              ...project,
              documents: project.documents.filter((doc) => doc.id !== documentId),
              updatedAt: Date.now(),
            }
          : project,
      ),
    );
  }, []);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void saveSettings(next);
      return next;
    });
  }, []);

  const value = useMemo<AppStoreValue>(
    () => ({
      ready,
      chats,
      projects,
      settings,
      createChat,
      updateChat,
      deleteChat,
      appendMessage,
      setMessageContent,
      createProject,
      updateProject,
      deleteProject,
      addDocument,
      deleteDocument,
      updateSettings,
    }),
    [
      ready,
      chats,
      projects,
      settings,
      createChat,
      updateChat,
      deleteChat,
      appendMessage,
      setMessageContent,
      createProject,
      updateProject,
      deleteProject,
      addDocument,
      deleteDocument,
      updateSettings,
    ],
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const value = useContext(AppStoreContext);
  if (!value) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return value;
}
