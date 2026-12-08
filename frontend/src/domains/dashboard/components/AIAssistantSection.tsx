import { useState } from 'react';
import type { FormEvent } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { streamAssistantApi } from '@/infrastructure/api/aiApi';
import { useAuth } from '@/hooks/useAuth';
import type { AiChatMessage } from '@/shared/types/dashboard';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface AIAssistantSectionProps {
  className?: string;
}

export function AIAssistantSection({ className }: AIAssistantSectionProps) {
  const { token } = useAuth();
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      role: 'assistant',
      content: 'Hi operative. Ask me about secure coding, SQLi defense, XSS prevention, or incident response.',
    },
  ]);
  const [prompt, setPrompt] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string>('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!token || !prompt.trim()) {
      return;
    }

    const userMessage: AiChatMessage = { role: 'user', content: prompt.trim() };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setPrompt('');
    setIsSending(true);
    setError('');

    try {
      const streamingMessages = nextMessages.filter((message) => message.content.trim().length > 0);
      setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

      await streamAssistantApi(token, streamingMessages, (tokenChunk) => {
        setMessages((prev) => {
          const next = [...prev];
          const lastIndex = next.length - 1;

          if (lastIndex < 0 || next[lastIndex].role !== 'assistant') {
            return [...next, { role: 'assistant', content: tokenChunk }];
          }

          next[lastIndex] = {
            ...next[lastIndex],
            content: `${next[lastIndex].content}${tokenChunk}`,
          };
          return next;
        });
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Assistant request failed');
      setMessages((prev) => {
        if (prev.length === 0) {
          return prev;
        }

        const last = prev[prev.length - 1];
        if (last.role === 'assistant' && last.content.length === 0) {
          return prev.slice(0, -1);
        }

        return prev;
      });
    } finally {
      setIsSending(false);
    }
  }

  return (
    <Card id='assistant' className={`h-full min-h-[calc(100vh-10rem)] border-white/10 bg-[linear-gradient(180deg,#1b2028_0%,#131a23_100%)] shadow-[0_0_0_1px_rgba(0,227,253,0.08),0_30px_90px_rgba(0,0,0,0.4)] ${className ?? ''}`}>
      <CardHeader className='border-b border-white/10 pb-4'>
        <CardTitle>AI Assistant</CardTitle>
      </CardHeader>
      <CardContent className='flex h-[calc(100%-4.5rem)] flex-col p-4'>
        <div className='flex-1 space-y-3 overflow-y-auto rounded-xl border border-white/10 bg-[#0f1620] p-4'>
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`rounded-lg px-3 py-2 text-sm ${
                message.role === 'assistant'
                  ? 'mr-10 border border-accent-cyan/20 bg-accent-cyan/10 text-text'
                  : 'ml-10 border border-accent-lime/20 bg-accent-lime/10 text-text'
              }`}
            >
              <p className='mb-1 text-xs uppercase tracking-wider text-muted'>{message.role}</p>
              {message.role === 'assistant' ? (
                <div className='prose prose-invert prose-sm max-w-none break-words'>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
                </div>
              ) : (
                <p>{message.content}</p>
              )}
            </div>
          ))}
        </div>

        <form className='mt-4 flex items-end gap-2 rounded-xl border border-white/10 bg-[#0d141d] p-2' onSubmit={handleSubmit}>
          <input
            className='h-11 flex-1 rounded-lg border border-white/10 bg-surface2 px-3 py-2 text-sm outline-none focus:border-accent-cyan'
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder='Ask about secure coding practices...'
            disabled={isSending}
          />
          <button
            className='h-11 rounded-lg bg-accent-cyan px-5 text-sm font-semibold text-[#003b42] disabled:opacity-60'
            type='submit'
            disabled={isSending}
          >
            {isSending ? 'Streaming...' : 'Send'}
          </button>
        </form>
        {error ? <p className='mt-2 text-sm text-accent-orange'>{error}</p> : null}
      </CardContent>
    </Card>
  );
}
