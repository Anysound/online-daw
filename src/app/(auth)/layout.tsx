import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <Link href="/" className="flex items-center gap-3 mb-8 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
              <rect x="1" y="6" width="3" height="8" rx="0.5" />
              <rect x="5" y="3" width="3" height="11" rx="0.5" />
              <rect x="9" y="5" width="3" height="9" rx="0.5" />
              <rect x="13" y="1" width="3" height="13" rx="0.5" />
            </svg>
          </div>
          <span className="text-lg font-bold text-zinc-100 tracking-tight group-hover:text-cyan-400 transition-colors">
            Online DAW
          </span>
        </Link>

        <div className="bg-zinc-900/80 rounded-xl border border-zinc-800 p-6 backdrop-blur-sm">
          {children}
        </div>
      </div>
    </main>
  );
}
