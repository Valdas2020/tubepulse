'use client';

import { VideoStats, formatNumber } from '@/lib/youtube';

type SortKey = 'views' | 'likes' | 'comments' | 'date' | 'viewsPerDay';

interface Props {
  videos: VideoStats[];
  sort: SortKey;
  onSort: (key: SortKey) => void;
}

function timeAgo(dateStr: string): string {
  const days = Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function SortIcon({ active }: { active: boolean }) {
  return (
    <svg
      className={`inline-block w-3 h-3 ml-1 transition-colors ${active ? 'text-red-400' : 'text-gray-700'}`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

interface ColDef {
  label: string;
  key: SortKey | null;
  align: 'left' | 'right' | 'center';
}

const COLS: ColDef[] = [
  { label: '#',         key: null,          align: 'left'   },
  { label: 'Title',     key: null,          align: 'left'   },
  { label: 'Views',     key: 'views',       align: 'right'  },
  { label: 'Likes',     key: 'likes',       align: 'right'  },
  { label: 'Comments',  key: 'comments',    align: 'right'  },
  { label: 'Published', key: 'date',        align: 'right'  },
  { label: 'Views/Day', key: 'viewsPerDay', align: 'right'  },
  { label: 'Trend',     key: null,          align: 'center' },
];

export default function VideoTable({ videos, sort, onSort }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-800">
      <table className="w-full text-sm text-gray-300">
        <thead className="bg-gray-900 text-gray-500 text-xs uppercase tracking-wide">
          <tr>
            {COLS.map(col => {
              const isActive = col.key === sort;
              const isSortable = col.key !== null;
              return (
                <th
                  key={col.label}
                  className={`px-4 py-3 text-${col.align} whitespace-nowrap select-none ${
                    isSortable
                      ? 'cursor-pointer hover:text-gray-300 hover:bg-gray-800/60 transition-colors'
                      : ''
                  } ${isActive ? 'text-gray-300' : ''}`}
                  onClick={isSortable ? () => onSort(col.key!) : undefined}
                >
                  {col.label}
                  {isSortable && <SortIcon active={isActive} />}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800">
          {videos.map((video, i) => (
            <tr key={video.id} className="hover:bg-gray-900/50 transition-colors">
              <td className="px-4 py-3 text-gray-600 font-mono text-xs">{i + 1}</td>
              <td className="px-4 py-3 max-w-xs">
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-200 hover:text-white line-clamp-2 leading-snug transition-colors"
                >
                  {video.title}
                </a>
              </td>
              <td className="px-4 py-3 text-right font-semibold text-white tabular-nums">
                {formatNumber(video.viewCount)}
              </td>
              <td className="px-4 py-3 text-right text-gray-300 tabular-nums">
                {formatNumber(video.likeCount)}
              </td>
              <td className="px-4 py-3 text-right text-gray-300 tabular-nums">
                {formatNumber(video.commentCount)}
              </td>
              <td className="px-4 py-3 text-right text-gray-500 whitespace-nowrap">
                {timeAgo(video.publishedAt)}
              </td>
              <td className="px-4 py-3 text-right text-gray-300 tabular-nums font-medium">
                {formatNumber(Math.round(video.viewsPerDay))}
              </td>
              <td className="px-4 py-3 text-center align-middle">
                {video.trendingLevel === 'viral' && (
                  <span className="inline-flex items-center bg-purple-600/20 text-purple-400 text-[11px] font-semibold px-2 py-0.5 rounded-full leading-5">
                    🚀 Viral
                  </span>
                )}
                {video.trendingLevel === 'trending' && (
                  <span className="inline-flex items-center bg-red-600/20 text-red-400 text-[11px] font-semibold px-2 py-0.5 rounded-full leading-5">
                    🔥 Trending
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
