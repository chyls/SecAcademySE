import { API_BASE_URL, requestJson } from '@/infrastructure/api/httpClient';
import type { AiChatMessage } from '@/shared/types/dashboard';

export async function chatWithAssistantApi(token: string, messages: AiChatMessage[]): Promise<{ reply: string }> {
  return requestJson<{ reply: string }>('/api/ai/chat', {
    method: 'POST',
    token,
    body: { messages },
  });
}

export async function streamAssistantApi(
  token: string,
  messages: AiChatMessage[],
  onToken: (token: string) => void
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/ai/chat/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ messages }),
  });

  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(data?.message ?? `Streaming failed with status ${response.status}`);
  }

  if (!response.body) {
    throw new Error('Streaming response body is empty');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();

    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });

    let splitIndex = buffer.indexOf('\n\n');
    while (splitIndex !== -1) {
      const rawEvent = buffer.slice(0, splitIndex);
      buffer = buffer.slice(splitIndex + 2);

      const lines = rawEvent.split('\n').map((line) => line.trim()).filter(Boolean);
      for (const line of lines) {
        if (!line.startsWith('data:')) {
          continue;
        }

        const dataRaw = line.slice(5).trim();
        if (dataRaw === '[DONE]') {
          return;
        }

        const data = JSON.parse(dataRaw) as { token?: string };
        if (data.token) {
          onToken(data.token);
        }
      }

      splitIndex = buffer.indexOf('\n\n');
    }
  }
}
