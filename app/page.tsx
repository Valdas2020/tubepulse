import ChannelInput from '@/components/ChannelInput';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
      {/* Logo / Hero */}
      <div className="flex flex-col items-center text-center mb-10 gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </div>
          <span className="text-3xl font-bold tracking-tight text-white">TubePulse</span>
        </div>
        <p className="text-gray-400 text-base max-w-md">
          Paste any YouTube channel URL and instantly discover which videos are crushing it this month.
        </p>
      </div>

      <ChannelInput />

      {/* Feature pills */}
      <div className="mt-12 flex flex-wrap gap-2 justify-center">
        {[
          '🔥 Trending detection',
          '📊 Bar chart analytics',
          '⬇️ CSV export',
          '🗂️ Sort & filter',
          '📱 Mobile-friendly',
        ].map(f => (
          <span key={f} className="px-3 py-1.5 rounded-full bg-gray-800 border border-gray-700 text-xs text-gray-400">
            {f}
          </span>
        ))}
      </div>

      {/* Examples */}
      <div className="mt-8 text-center">
        <p className="text-xs text-gray-600 mb-2">Try these examples:</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {[
            { label: 'MrBeast', url: 'youtube.com/@MrBeast' },
            { label: 'Fireship', url: 'youtube.com/@Fireship' },
            { label: 'Lex Fridman', url: 'youtube.com/@lexfridman' },
          ].map(({ label, url }) => (
            <a
              key={label}
              href={`/results?channel=${encodeURIComponent(url)}`}
              className="text-xs text-gray-500 hover:text-red-400 underline underline-offset-2 transition"
            >
              {label}
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
