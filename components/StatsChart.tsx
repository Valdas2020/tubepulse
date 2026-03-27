'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { VideoStats, formatNumber } from '@/lib/youtube';

interface Props {
  videos: VideoStats[];
}

function truncate(title: string, max = 28): string {
  return title.length > max ? title.slice(0, max) + '…' : title;
}

export default function StatsChart({ videos }: Props) {
  const top5 = [...videos]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 5)
    .map(v => ({
      name: truncate(v.title),
      views: v.viewCount,
      likes: v.likeCount,
    }));

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
      <h3 className="text-sm font-semibold text-gray-300 mb-4">Top 5 Videos by Views</h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={top5} margin={{ top: 0, right: 0, left: 0, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis
            dataKey="name"
            tick={{ fill: '#6b7280', fontSize: 11 }}
            angle={-30}
            textAnchor="end"
            interval={0}
          />
          <YAxis
            tick={{ fill: '#6b7280', fontSize: 11 }}
            tickFormatter={formatNumber}
            width={50}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#111827',
              border: '1px solid #374151',
              borderRadius: 8,
              color: '#f9fafb',
              fontSize: 12,
            }}
            formatter={(value) => [formatNumber(Number(value)), 'Views']}
          />
          <Bar dataKey="views" fill="#dc2626" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
