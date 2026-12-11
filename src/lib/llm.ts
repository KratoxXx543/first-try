import type { AppSettings, ChatMessage, RemoteModel } from '@/lib/types';

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

function authHeaders(settings: AppSettings): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (settings.apiKey.trim()) {
    headers.Authorization = `Bearer ${settings.apiKey.trim()}`;
  }
  return headers;
}

export async function listModels(settings: AppSettings): Promise<RemoteModel[]> {
  const base = normalizeBaseUrl(settings.baseUrl);
  const response = await fetch(`${base}/models`, {
    headers: authHeaders(settings),
  });

  if (!response.ok) {
    throw new Error(`Could not list models (${response.status}). Check the server URL.`);
  }

  const data = (await response.json()) as {
    data?: Array<{ id?: string; name?: string }>;
  };

  const models = (data.data ?? [])
    .map((item) => {
      const id = item.id ?? item.name;
      if (!id) return null;
      return { id, label: id };
    })
    .filter((item): item is RemoteModel => item !== null)
    .sort((a, b) => a.label.localeCompare(b.label));

  return models;
}

export async function testConnection(settings: AppSettings): Promise<string> {
  const models = await listModels(settings);
  if (models.length === 0) {
    return 'Connected, but no models were found.';
  }
  return `Connected. Found ${models.length} model${models.length === 1 ? '' : 's'}.`;
}

type StreamArgs = {
  settings: AppSettings;
  messages: ChatMessage[];
  systemPrompt?: string;
  signal?: AbortSignal;
  onToken: (token: string) => void;
};

export async function streamChatCompletion({
  settings,
  messages,
  systemPrompt,
  signal,
  onToken,
}: StreamArgs): Promise<string> {
  if (!settings.model.trim()) {
    throw new Error('Pick a model in Models before chatting.');
  }

  const base = normalizeBaseUrl(settings.baseUrl);
  const payloadMessages = [
    {
      role: 'system' as const,
      content: systemPrompt?.trim() || settings.systemPrompt,
    },
    ...messages
      .filter((message) => message.role === 'user' || message.role === 'assistant')
      .map((message) => ({
        role: message.role,
        content: message.content,
      })),
  ];

  const response = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: authHeaders(settings),
    body: JSON.stringify({
      model: settings.model,
      messages: payloadMessages,
      stream: true,
      temperature: 0.7,
    }),
    signal,
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Chat request failed (${response.status}).`);
  }

  if (!response.body) {
    throw new Error('Streaming is not available in this environment.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || !line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') continue;

      try {
        const parsed = JSON.parse(data) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const token = parsed.choices?.[0]?.delta?.content ?? '';
        if (token) {
          full += token;
          onToken(token);
        }
      } catch {
        // Ignore malformed SSE chunks from some local servers.
      }
    }
  }

  return full;
}

export function buildProjectContext(
  projectName: string,
  documents: Array<{ name: string; text: string }>,
): string {
  if (documents.length === 0) return '';

  const chunks = documents
    .map((doc, index) => {
      const body = doc.text.slice(0, 6000);
      return `Document ${index + 1}: ${doc.name}\n${body}`;
    })
    .join('\n\n---\n\n');

  return [
    `The user is asking inside project "${projectName}".`,
    'Use the following local documents when relevant and name the documents you used.',
    chunks,
  ].join('\n\n');
}
