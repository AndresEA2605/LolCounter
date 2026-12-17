import { Sparkles } from 'lucide-react';

interface GuideBubbleProps {
  text: string;
  show: boolean;
  tone?: 'violet' | 'mint' | 'amber';
}

export function GuideBubble({ text, show, tone = 'violet' }: GuideBubbleProps) {
  if (!show) return null;

  return (
    <div className={`guide-bubble guide-bubble-${tone}`} role="note">
      <Sparkles size={12} style={{ flexShrink: 0 }} />
      <span>{text}</span>
    </div>
  );
}
