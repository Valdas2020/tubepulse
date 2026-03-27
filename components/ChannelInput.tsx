'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function ChannelInput() {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError('Please enter a YouTube channel URL or handle.');
      return;
    }
    setError('');
    router.push(`/results?channel=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={value}
          onChange={e => { setValue(e.target.value); setError(''); }}
          placeholder="youtube.com/@MrBeast or youtube.com/channel/UC..."
          className="flex-1 px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 text-sm transition"
          autoFocus
        />
        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm transition whitespace-nowrap"
        >
          Analyze Channel
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      <p className="mt-3 text-xs text-gray-500 text-center">
        Works with @handles, /channel/UC... URLs, and channel IDs
      </p>
    </form>
  );
}
