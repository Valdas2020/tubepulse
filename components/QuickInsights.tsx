import { Insight } from '@/lib/youtube';

interface Props {
  insights: Insight[];
}

const ICONS = ['📈', '💡'];

export default function QuickInsights({ insights }: Props) {
  if (!insights.length) return null;

  return (
    <div className="flex flex-col sm:flex-row gap-2">
      {insights.map((insight, i) => (
        <div
          key={i}
          className={`flex-1 flex items-center gap-2.5 rounded-full px-4 py-2.5 border text-sm ${
            insight.highlight
              ? 'bg-red-950/30 border-red-700/40 text-red-200 shadow-sm shadow-red-950/30'
              : 'bg-gray-900 border-gray-700/60 text-gray-300'
          }`}
        >
          <span className="shrink-0 text-base leading-none">{ICONS[i] ?? '💡'}</span>
          <span className="leading-snug">{insight.text}</span>
        </div>
      ))}
    </div>
  );
}
