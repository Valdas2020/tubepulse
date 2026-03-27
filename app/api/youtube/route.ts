import { NextRequest, NextResponse } from 'next/server';
import { parseChannelUrl, daysAgo, applyTrendingLevels, VideoStats, ChannelInfo } from '@/lib/youtube';

const API_KEY = process.env.YOUTUBE_API_KEY;
const BASE = 'https://www.googleapis.com/youtube/v3';

async function yt(endpoint: string, params: Record<string, string>) {
  const url = new URL(`${BASE}/${endpoint}`);
  url.searchParams.set('key', API_KEY!);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString());
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const reason = err?.error?.errors?.[0]?.reason ?? 'unknown';
    if (reason === 'quotaExceeded' || res.status === 403) {
      throw new Error('QUOTA_EXCEEDED');
    }
    throw new Error(`YouTube API error: ${res.status}`);
  }
  return res.json();
}

async function resolveChannelId(input: string): Promise<{ id: string; title: string; thumbnail: string; subscriberCount: number; videoCount: number }> {
  if (input.startsWith('@') || (!input.startsWith('UC'))) {
    // Search by handle
    const handle = input.startsWith('@') ? input.slice(1) : input;
    const data = await yt('channels', {
      part: 'snippet,statistics',
      forHandle: handle,
    });
    if (!data.items?.length) throw new Error('Channel not found');
    const ch = data.items[0];
    return {
      id: ch.id,
      title: ch.snippet.title,
      thumbnail: ch.snippet.thumbnails?.default?.url ?? '',
      subscriberCount: parseInt(ch.statistics?.subscriberCount ?? '0', 10),
      videoCount: parseInt(ch.statistics?.videoCount ?? '0', 10),
    };
  }

  // Direct channel ID
  const data = await yt('channels', {
    part: 'snippet,statistics',
    id: input,
  });
  if (!data.items?.length) throw new Error('Channel not found');
  const ch = data.items[0];
  return {
    id: ch.id,
    title: ch.snippet.title,
    thumbnail: ch.snippet.thumbnails?.default?.url ?? '',
    subscriberCount: parseInt(ch.statistics?.subscriberCount ?? '0', 10),
    videoCount: parseInt(ch.statistics?.videoCount ?? '0', 10),
  };
}

async function getUploadsPlaylistId(channelId: string): Promise<string> {
  const data = await yt('channels', {
    part: 'contentDetails',
    id: channelId,
  });
  const uploadsId = data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsId) throw new Error('Could not find uploads playlist');
  return uploadsId;
}

async function getRecentVideoIds(playlistId: string, maxResults = 50): Promise<string[]> {
  const data = await yt('playlistItems', {
    part: 'contentDetails',
    playlistId,
    maxResults: String(maxResults),
  });
  return (data.items ?? []).map((item: { contentDetails: { videoId: string } }) => item.contentDetails.videoId);
}

async function getVideoStats(videoIds: string[]): Promise<VideoStats[]> {
  if (!videoIds.length) return [];

  // Batch in groups of 50
  const batches: string[][] = [];
  for (let i = 0; i < videoIds.length; i += 50) {
    batches.push(videoIds.slice(i, i + 50));
  }

  const allVideos: VideoStats[] = [];

  for (const batch of batches) {
    const data = await yt('videos', {
      part: 'snippet,statistics',
      id: batch.join(','),
    });

    for (const item of data.items ?? []) {
      const days = daysAgo(item.snippet.publishedAt);
      const viewCount = parseInt(item.statistics?.viewCount ?? '0', 10);
      const viewsPerDay = viewCount / days;

      allVideos.push({
        id: item.id,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails?.medium?.url ?? item.snippet.thumbnails?.default?.url ?? '',
        publishedAt: item.snippet.publishedAt,
        viewCount,
        likeCount: parseInt(item.statistics?.likeCount ?? '0', 10),
        commentCount: parseInt(item.statistics?.commentCount ?? '0', 10),
        viewsPerDay,
        trendingLevel: 'none' as const,
        url: `https://www.youtube.com/watch?v=${item.id}`,
      });
    }
  }

  return applyTrendingLevels(allVideos);
}

export async function GET(req: NextRequest) {
  if (!API_KEY) {
    return NextResponse.json({ error: 'YouTube API key not configured' }, { status: 500 });
  }

  const channelInput = req.nextUrl.searchParams.get('channel');
  if (!channelInput) {
    return NextResponse.json({ error: 'Missing channel parameter' }, { status: 400 });
  }

  const parsed = parseChannelUrl(channelInput);
  if (!parsed) {
    return NextResponse.json({ error: 'Invalid YouTube channel URL or ID' }, { status: 400 });
  }

  try {
    const channelInfo = await resolveChannelId(parsed);
    const uploadsId = await getUploadsPlaylistId(channelInfo.id);
    const videoIds = await getRecentVideoIds(uploadsId, 50);
    const videos = await getVideoStats(videoIds);

    const channel: ChannelInfo = {
      id: channelInfo.id,
      title: channelInfo.title,
      thumbnail: channelInfo.thumbnail,
      subscriberCount: channelInfo.subscriberCount,
      videoCount: channelInfo.videoCount,
    };

    return NextResponse.json({
      channel,
      videos,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    if (message === 'QUOTA_EXCEEDED') {
      return NextResponse.json(
        { error: 'YouTube API quota exceeded. Please try again tomorrow or use a different API key.' },
        { status: 429 }
      );
    }
    if (message === 'Channel not found') {
      return NextResponse.json({ error: 'Channel not found. Check the URL and try again.' }, { status: 404 });
    }
    console.error('YouTube API error:', err);
    return NextResponse.json({ error: 'Failed to fetch channel data. Please try again.' }, { status: 500 });
  }
}
