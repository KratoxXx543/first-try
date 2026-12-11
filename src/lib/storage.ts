import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppSettings, Chat, Project } from '@/lib/types';

const KEYS = {
  chats: 'ember.chats',
  projects: 'ember.projects',
  settings: 'ember.settings',
} as const;

export const defaultSettings: AppSettings = {
  baseUrl: 'http://127.0.0.1:11434/v1',
  apiKey: '',
  model: '',
  serverKind: 'ollama',
  systemPrompt:
    'You are Ember, a private local assistant. Be concise, practical, and honest. Prefer grounded answers. If context from project documents is provided, cite which document you used.',
};

export async function loadChats(): Promise<Chat[]> {
  const raw = await AsyncStorage.getItem(KEYS.chats);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Chat[];
  } catch {
    return [];
  }
}

export async function saveChats(chats: Chat[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.chats, JSON.stringify(chats));
}

export async function loadProjects(): Promise<Project[]> {
  const raw = await AsyncStorage.getItem(KEYS.projects);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Project[];
  } catch {
    return [];
  }
}

export async function saveProjects(projects: Project[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.projects, JSON.stringify(projects));
}

export async function loadSettings(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(KEYS.settings);
  if (!raw) return { ...defaultSettings };
  try {
    return { ...defaultSettings, ...(JSON.parse(raw) as AppSettings) };
  } catch {
    return { ...defaultSettings };
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
}
