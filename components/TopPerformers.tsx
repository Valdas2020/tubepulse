import { VideoStats, formatNumber } from '@/lib/youtube';

interface Props {
  videos: VideoStats[];
}

const RANK_CONFIG = [
  {
    label: '#1',
    badgeCls: 'bg-yellow-400 text-black',
    borderCls: 'border-yellow-500/30',
    glowCls: 'shadow-[0_0_24px_2px_rgba(234,179,8,0.12)]',
    textCls: 'text-yellow-400',
    ringCls: 'ring-1 ring-yellow-500/20',
  },
  {
    label: '#2',
    badgeCls: 'bg-gray-400 text-black',
    borderCls: 'border-gray-600/30',
    glowCls: '',
    textCls: 'text-gray-300',
    ringCls: '',
  },
  {
    label: '#3',
    badgeCls: 'bg-amber-700 text-white',
    borderCls: 'border-amber-800/30',
    glowCls: '',
    textCls: 'text-amber-500',
    ringCls: '',
  },
];

function timeAgo(dateStr: string): string {
  const days = Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export default function TopPerformers({ videos }: Props) {
  const top3 = [...videos].sort((a, b) => b.viewCount - a.viewCount).slice(0, 3);
  if (!top3.length) return null;

  return (
    <div>
      <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
        Top Performers
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {top3.map((video, i) => {
          const cfg = RANK_CONFIG[i];
          return (
            <a
              key={video.id}
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex flex-col rounded-xl border ${cfg.borderCls} ${cfg.glowCls} ${cfg.ringCls} overflow-hidden bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] transition-all duration-200 hover:scale-[1.015]`}
            >
              {/* Thumbnail — full width on top */}
              <div className="relative w-full aspect-video overflow-hidden bg-gray-800 shrink-0">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                {/* Rank badge */}
                <div className={`absolute top-2 left-2 text-[11px] font-bold px-2 py-0.5 rounded-md ${cfg.badgeCls}`}>
                  {cfg.label}
                </div>
                {/* Trending badge */}
                {video.trendingLevel !== 'none' && (
                  <div className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    video.trendingLevel === 'viral'
                      ? 'bg-purple-600/90 text-white'
                      : 'bg-red-600/90 text-white'
                  }`}>
                    {video.trendingLevel === 'viral' ? '🚀 Viral' : '🔥 Trending'}
                  </div>
                )}
              </div>

              {/* Info — stacked cleanly below thumbnail */}
              <div className="flex flex-col gap-2 p-3">
                <p className="text-sm font-semibold text-gray-100 line-clamp-2 leading-snug group-hover:text-white transition-colors">
                  {video.title}
                </p>

                {/* Main metric */}
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-xl font-bold tabular-nums ${cfg.textCls}`}>
                    {formatNumber(video.viewCount)}
                  </span>
                  <span className="text-xs text-gray-500">views</span>
                </div>

                {/* Secondary metrics */}
                <div className="flex items-center gap-3 text-xs text-gray-500 border-t border-white/5 pt-2">
                  <span className="flex items-center gap-1">
                    <span className="text-gray-600">⚡</span>
                    {formatNumber(Math.round(video.viewsPerDay))}/day
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="text-gray-600">🕒</span>
                    {timeAgo(video.publishedAt)}
                  </span>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
