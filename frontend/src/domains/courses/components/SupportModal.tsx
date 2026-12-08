import { Button } from '@/components/ui/button';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const faqs = [
  {
    question: 'How do I earn more XP?',
    answer: 'Complete active nodes, read module docs, and use the AI assistant for mission tips.',
  },
  {
    question: 'How is leaderboard rank calculated?',
    answer: 'Rank is based on total XP from completed modules and daily streak bonuses.',
  },
  {
    question: 'Where can I report a bug?',
    answer: 'Use the in-app support channel or email support@secacademy.io.',
  },
] as const;

export function SupportModal({ isOpen, onClose }: SupportModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className='fixed inset-0 z-50 grid place-items-center bg-black/50 p-4'>
      <div className='w-full max-w-xl rounded-xl border border-white/10 bg-surface p-5'>
        <h3 className='font-heading text-xl'>Support Center</h3>
        <div className='mt-4 space-y-3'>
          {faqs.map((faq) => (
            <div key={faq.question} className='rounded-lg border border-white/10 bg-surface2 p-3'>
              <p className='font-semibold text-text'>{faq.question}</p>
              <p className='mt-1 text-sm text-muted'>{faq.answer}</p>
            </div>
          ))}
        </div>
        <div className='mt-4 flex justify-end'>
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}
