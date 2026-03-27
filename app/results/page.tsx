'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { AnalyticsResult, VideoStats, sortVideos, filterByDays, formatNumber, computeInsights } from '@/lib/youtube';
import VideoCard from '@/components/VideoCard';
import VideoTable from '@/components/VideoTable';
import StatsChart from '@/components/StatsChart';
import ExportButton from '@/components/ExportButton';
import TopPerformers from '@/components/TopPerformers';
import QuickInsights from '@/components/QuickInsights';

type SortKey = 'views' | 'likes' | 'comments' | 'date' | 'viewsPerDay';
type DayFilter = 7 | 30 | 90;
type ViewMode = 'grid' | 'table';

const SORT_LABELS: Record<SortKey, string> = {
  views: 'Views',
  likes: 'Likes',
  comments: 'Comments',
  date: 'Date',
  viewsPerDay: 'Velocity',
};

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      {/* Channel header skeleton */}
      <div className="flex items-center gap-4 bg-gray-900 rounded-xl border border-gray-800 p-5 animate-pulse">
        <div className="w-16 h-16 rounded-full bg-gray-800 shrink-0" />
        <div className="space-y-2 flex-1">
          <div className="h-5 w-48 bg-gray-800 rounded" />
          <div className="h-4 w-64 bg-gray-800 rounded" />
        </div>
      </div>

      {/* Loading label */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <div className="w-4 h-4 rounded-full border-2 border-gray-600 border-t-red-500 animate-spin" />
        Analyzing channel performance...
      </div>

      {/* Insight skeletons */}
      <div className="flex flex-col sm:flex-row gap-2 animate-pulse">
        <div className="flex-1 h-10 bg-gray-900 rounded-full border border-gray-800" />
        <div className="flex-1 h-10 bg-gray-900 rounded-full border border-gray-800" />
      </div>

      {/* Top performers skeleton */}
      <div className="animate-pulse space-y-3">
        <div className="h-3 w-28 bg-gray-800 rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[0, 1, 2].map(i => (
            <div key={i} className="rounded-xl border border-gray-800 overflow-hidden">
              <div className="aspect-video bg-gray-800" />
              <div className="p-3 space-y-2">
                <div className="h-4 bg-gray-800 rounded" />
                <div className="h-6 w-24 bg-gray-800 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chart skeleton */}
      <div className="h-64 bg-gray-900 rounded-xl border border-gray-800 animate-pulse" />

      {/* Cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden animate-pulse">
            <div className="aspect-video bg-gray-800" />
            <div className="p-3 space-y-2">
              <div className="h-4 bg-gray-800 rounded" />
              <div className="h-4 w-2/3 bg-gray-800 rounded" />
              <div className="grid grid-cols-3 gap-1 mt-2">
                {[0, 1, 2].map(j => <div key={j} className="h-10 bg-gray-800 rounded-lg" />)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UpdatedTimer({ fetchedAt }: { fetchedAt: string }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const base = new Date(fetchedAt).getTime();
    const tick = () => setElapsed(Math.floor((Date.now() - base) / 1000));
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, [fetchedAt]);

  const label = elapsed < 60
    ? `${elapsed}s ago`
    : elapsed < 3600
      ? `${Math.floor(elapsed / 60)}m ago`
      : `${Math.floor(elapsed / 3600)}h ago`;

  return <span className="text-xs text-gray-600 shrink-0">Updated {label}</span>;
}

function ResultsContent() {
  const params = useSearchParams();
  const router = useRouter();
  const channel = params.get('channel') ?? '';

  const [data, setData] = useState<AnalyticsResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [sort, setSort] = useState<SortKey>('views');
  const [days, setDays] = useState<DayFilter>(30);
  const [view, setView] = useState<ViewMode>('grid');

  useEffect(() => {
    if (!channel) { router.push('/'); return; }
    setLoading(true);
    setError('');
    fetch(`/api/youtube?channel=${encodeURIComponent(channel)}`)
      .then(async res => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? 'Failed to fetch');
        setData(json);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [channel, router]);

  const filtered: VideoStats[] = data
    ? sortVideos(filterByDays(data.videos, days), sort)
    : [];

  const trendingCount = filtered.filter(v => v.trendingLevel !== 'none').length;
  const insights = data ? computeInsights(filtered) : [];

  return (
    <div className="min-h-screen px-4 py-8 max-w-7xl mx-auto">
      {/* Nav */}
      <div className="flex items-center justify-between mb-8">
        <a href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </div>
          <span className="font-bold text-lg text-white group-hover:text-red-400 transition">TubePulse</span>
        </a>
        {data && <ExportButton videos={filtered} channelTitle={data.channel.title} />}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-950 border border-red-800 text-red-300 rounded-xl px-5 py-4 flex items-start gap-3">
          <svg className="w-5 h-5 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          <div>
            <p className="font-semibold text-sm">Something went wrong</p>
            <p className="text-sm mt-0.5 opacity-80">{error}</p>
            <a href="/" className="inline-block mt-2 text-sm text-red-400 hover:underline">← Try another channel</a>
          </div>
        </div>
      )}

      {loading && !error && <LoadingSkeleton />}

      {!loading && !error && data && (
        <div className="space-y-6">
          {/* Channel header */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-gray-900 rounded-xl border border-gray-800 p-4 sm:p-5">
            {data.channel.thumbnail && (
              <img
                src={data.channel.thumbnail}
                alt={data.channel.title}
                className="w-14 h-14 rounded-full border-2 border-gray-700 shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-white truncate">{data.channel.title}</h1>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs sm:text-sm text-gray-400">
                <span>{formatNumber(data.channel.subscriberCount)} subscribers</span>
                <span>{data.videos.length} videos analyzed</span>
                <span>{trendingCount} trending/viral</span>
              </div>
            </div>
            <UpdatedTimer fetchedAt={data.fetchedAt} />
          </div>

          {/* Controls — mobile: stacked full-width; desktop: single row */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            {/* Left: timeframe */}
            <div className="flex bg-gray-900 border border-gray-800 rounded-lg p-1 w-full sm:w-auto">
              {([7, 30, 90] as DayFilter[]).map(d => (
                <button
                  key={d}
                  onClick={() => setDays(d)}
                  className={`flex-1 sm:flex-none px-3 py-1.5 rounded-md text-xs font-medium transition ${
                    days === d ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  Last {d}d
                </button>
              ))}
            </div>

            {/* Right: sort + view toggle */}
            <div className="flex gap-2 items-center">
              {/* Sort — scrollable on mobile */}
              <div className="flex bg-gray-900 border border-gray-800 rounded-lg p-1 overflow-x-auto flex-1 sm:flex-none">
                {(Object.keys(SORT_LABELS) as SortKey[]).map(s => (
                  <button
                    key={s}
                    onClick={() => setSort(s)}
                    className={`shrink-0 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                      sort === s ? 'bg-red-600 text-white' : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    {SORT_LABELS[s]}
                  </button>
                ))}
              </div>

              {/* View toggle */}
              <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-lg p-1 shrink-0">
                <button
                  onClick={() => setView('grid')}
                  className={`p-1.5 rounded-md transition ${view === 'grid' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                  title="Grid view"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
                <button
                  onClick={() => setView('table')}
                  className={`p-1.5 rounded-md transition ${view === 'table' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                  title="Table view"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M3 10h18M3 14h18M10 6v12M6 6h12a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {filtered.length > 0 && (
            <>
              <QuickInsights insights={insights} />
              <TopPerformers videos={filtered} />
              <StatsChart videos={filtered} />
            </>
          )}

          {/* Empty state */}
          {filtered.length === 0 && (
            <div className="text-center py-20 text-gray-500">
              <svg className="w-12 h-12 mx-auto mb-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <p className="font-medium text-gray-400">No videos in the last {days} days</p>
              <p className="text-sm mt-1">Try extending the time range</p>
            </div>
          )}

          {filtered.length > 0 && view === 'grid' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((video, i) => (
                <VideoCard key={video.id} video={video} rank={i + 1} />
              ))}
            </div>
          )}

          {filtered.length > 0 && view === 'table' && (
            <VideoTable videos={filtered} sort={sort} onSort={setSort} />
          )}

          <div className="text-center text-xs text-gray-700 py-4">
            Data from YouTube Data API v3 · Built with TubePulse
          </div>
        </div>
      )}
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-500 text-sm">
          <div className="w-4 h-4 rounded-full border-2 border-gray-600 border-t-red-500 animate-spin" />
          Loading...
        </div>
      </div>
    }>
      <ResultsContent />
    </Suspense>
  );
}
