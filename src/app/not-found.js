import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="glass-card p-10 rounded-2xl text-center max-w-md">
        <h1 className="text-7xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400 mb-4">404</h1>
        <p className="text-slate-400 mb-6">
          The route you are navigating to does not exist in this network.
        </p>
        <Link href="/dashboard">
          <button className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)]">
            Return to Command Center
          </button>
        </Link>
      </div>
    </main>
  );
}