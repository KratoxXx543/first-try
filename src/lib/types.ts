export type Role = 'user' | 'assistant' | 'system';

export type ChatMessage = {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
};

export type Chat = {
  id: string;
  title: string;
  messages: ChatMessage[];
  projectId?: string;
  createdAt: number;
  updatedAt: number;
};

export type ProjectDoc = {
  id: string;
  name: string;
  text: string;
  createdAt: number;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  documents: ProjectDoc[];
  createdAt: number;
  updatedAt: number;
};

export type ServerKind = 'ollama' | 'openai-compatible';

export type AppSettings = {
  baseUrl: string;
  apiKey: string;
  model: string;
  serverKind: ServerKind;
  systemPrompt: string;
};

export type RemoteModel = {
  id: string;
  label: string;
};
