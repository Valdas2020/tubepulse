import { VideoStats, formatNumber } from '@/lib/youtube';

interface Props {
  video: VideoStats;
  rank: number;
}

function timeAgo(dateStr: string): string {
  const days = Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export default function VideoCard({ video, rank }: Props) {
  const badge = video.trendingLevel === 'viral'
    ? { label: '🚀 Viral', cls: 'bg-purple-600/90' }
    : video.trendingLevel === 'trending'
      ? { label: '🔥 Trending', cls: 'bg-red-600/90' }
      : null;

  return (
    <a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col bg-gray-900 rounded-xl border border-gray-800 hover:border-gray-600 overflow-hidden transition-all duration-200 hover:scale-[1.02] hover:shadow-xl hover:shadow-black/40"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden bg-gray-800">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute top-2 left-2 bg-black/70 text-gray-400 text-xs font-mono px-2 py-0.5 rounded">
          #{rank}
        </div>
        {badge && (
          <div className={`absolute top-2 right-2 ${badge.cls} text-white text-[11px] font-bold px-2 py-0.5 rounded-full leading-5`}>
            {badge.label}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-2 flex-1">
        <h3 className="text-sm font-medium text-gray-100 line-clamp-2 leading-snug group-hover:text-white transition-colors">
          {video.title}
        </h3>

        <div className="mt-auto flex items-center justify-between text-xs text-gray-500">
          <span>{timeAgo(video.publishedAt)}</span>
          <span className="text-gray-600">{video.viewsPerDay >= 1000 ? `${formatNumber(Math.round(video.viewsPerDay))}/day` : ''}</span>
        </div>

        <div className="grid grid-cols-3 gap-1 text-center">
          <div className="bg-gray-800 rounded-lg px-2 py-1.5">
            <div className="text-xs font-semibold text-white">{formatNumber(video.viewCount)}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">views</div>
          </div>
          <div className="bg-gray-800 rounded-lg px-2 py-1.5">
            <div className="text-xs font-semibold text-white">{formatNumber(video.likeCount)}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">likes</div>
          </div>
          <div className="bg-gray-800 rounded-lg px-2 py-1.5">
            <div className="text-xs font-semibold text-white">{formatNumber(video.commentCount)}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">comments</div>
          </div>
        </div>
      </div>
    </a>
  );
}
