import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface LessonMarkdownProps {
  children: string;
}

// Renders lesson and challenge text (written as Markdown in the backend content files).
export function LessonMarkdown({ children }: LessonMarkdownProps) {
  return (
    <div className='space-y-4 text-[15px] leading-7 text-text/90'>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h3: ({ children: content }) => <h3 className='pt-2 font-heading text-xl font-semibold text-text'>{content}</h3>,
          p: ({ children: content }) => <p>{content}</p>,
          ul: ({ children: content }) => <ul className='list-disc space-y-1 pl-6 marker:text-accent-cyan'>{content}</ul>,
          ol: ({ children: content }) => <ol className='list-decimal space-y-1 pl-6 marker:text-accent-cyan'>{content}</ol>,
          strong: ({ children: content }) => <strong className='font-semibold text-accent-lime'>{content}</strong>,
          pre: ({ children: content }) => (
            <pre className='overflow-x-auto rounded-xl border border-white/10 bg-[#0b111a] p-4 font-mono text-sm leading-6 text-accent-cyan'>
              {content}
            </pre>
          ),
          code: ({ className, children: content }) =>
            className?.startsWith('language-') ? (
              <code className={className}>{content}</code>
            ) : (
              <code className='rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-accent-cyan'>{content}</code>
            ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
