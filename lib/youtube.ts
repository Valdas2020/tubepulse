export type TrendingLevel = 'none' | 'trending' | 'viral';

export interface VideoStats {
  id: string;
  title: string;
  thumbnail: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  viewsPerDay: number;
  trendingLevel: TrendingLevel;
  url: string;
}

export interface ChannelInfo {
  id: string;
  title: string;
  thumbnail: string;
  subscriberCount: number;
  videoCount: number;
}

export interface AnalyticsResult {
  channel: ChannelInfo;
  videos: VideoStats[];
  fetchedAt: string;
}

export function parseChannelUrl(input: string): string | null {
  const trimmed = input.trim();

  // Direct channel ID
  if (/^UC[\w-]{22}$/.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const pathname = url.pathname;

    // /channel/UC...
    const channelMatch = pathname.match(/\/channel\/(UC[\w-]{22})/);
    if (channelMatch) return channelMatch[1];

    // /@handle or /c/handle or /user/handle
    const handleMatch = pathname.match(/^\/@([\w.-]+)/) ||
                        pathname.match(/^\/c\/([\w.-]+)/) ||
                        pathname.match(/^\/user\/([\w.-]+)/);
    if (handleMatch) return `@${handleMatch[1]}`;
  } catch {
    if (trimmed.startsWith('@')) return trimmed;
  }

  return null;
}

export function daysAgo(dateStr: string): number {
  const published = new Date(dateStr);
  const now = new Date();
  return Math.max(1, Math.floor((now.getTime() - published.getTime()) / (1000 * 60 * 60 * 24)));
}

export function filterByDays(videos: VideoStats[], days: number): VideoStats[] {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return videos.filter(v => new Date(v.publishedAt) >= cutoff);
}

export function sortVideos(
  videos: VideoStats[],
  by: 'views' | 'likes' | 'comments' | 'date' | 'viewsPerDay'
): VideoStats[] {
  return [...videos].sort((a, b) => {
    switch (by) {
      case 'views': return b.viewCount - a.viewCount;
      case 'likes': return b.likeCount - a.likeCount;
      case 'comments': return b.commentCount - a.commentCount;
      case 'date': return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      case 'viewsPerDay': return b.viewsPerDay - a.viewsPerDay;
    }
  });
}

// Compute trending level based on views/day vs channel average
// > 2.5x average → viral, > 1.5x average → trending
export function applyTrendingLevels(videos: VideoStats[]): VideoStats[] {
  if (!videos.length) return videos;
  const avg = videos.reduce((sum, v) => sum + v.viewsPerDay, 0) / videos.length;
  return videos.map(v => ({
    ...v,
    trendingLevel: v.viewsPerDay > avg * 2.5
      ? 'viral'
      : v.viewsPerDay > avg * 1.5
        ? 'trending'
        : 'none',
  }));
}

export interface Insight {
  text: string;
  highlight?: boolean;
}

export function computeInsights(videos: VideoStats[]): Insight[] {
  if (!videos.length) return [];

  const byViews = [...videos].sort((a, b) => b.viewCount - a.viewCount);
  const avg = videos.reduce((sum, v) => sum + v.viewsPerDay, 0) / videos.length;
  const top = byViews[0];
  const insights: Insight[] = [];

  // Insight 1: top video vs average
  if (top && avg > 0) {
    const ratio = top.viewsPerDay / avg;
    insights.push({
      text: `Top video is performing ${ratio.toFixed(1)}x above channel average views/day`,
      highlight: ratio >= 2,
    });
  }

  // Insight 2: trending/viral count
  const viralCount = videos.filter(v => v.trendingLevel === 'viral').length;
  const trendingCount = videos.filter(v => v.trendingLevel === 'trending').length;
  if (viralCount > 0) {
    insights.push({ text: `${viralCount} video${viralCount > 1 ? 's are' : ' is'} going viral right now 🚀` });
  } else if (trendingCount > 0) {
    insights.push({ text: `${trendingCount} video${trendingCount > 1 ? 's are' : ' is'} trending above normal velocity` });
  }

  // Insight 3: recent vs older
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 14);
  const recent = videos.filter(v => new Date(v.publishedAt) >= cutoff);
  const older = videos.filter(v => new Date(v.publishedAt) < cutoff);
  if (recent.length > 0 && older.length > 0) {
    const recentAvg = recent.reduce((s, v) => s + v.viewsPerDay, 0) / recent.length;
    const olderAvg = older.reduce((s, v) => s + v.viewsPerDay, 0) / older.length;
    if (recentAvg > olderAvg * 1.2) {
      insights.push({ text: `Recent uploads outperform older content by ${(recentAvg / olderAvg).toFixed(1)}x` });
    }
  }

  return insights.slice(0, 2);
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function toCSV(videos: VideoStats[]): string {
  const headers = ['Title', 'Views', 'Likes', 'Comments', 'Published', 'Views/Day', 'Trending', 'URL'];
  const rows = videos.map(v => [
    `"${v.title.replace(/"/g, '""')}"`,
    v.viewCount,
    v.likeCount,
    v.commentCount,
    v.publishedAt,
    v.viewsPerDay.toFixed(1),
    v.trendingLevel !== 'none' ? v.trendingLevel : 'No',
    v.url,
  ]);
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}
