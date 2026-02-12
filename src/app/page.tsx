import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions, isOperator, isAdmin } from '@/lib/auth'

export default async function HomePage() {
  const session = await getServerSession(authOptions)

  return (
    <div className="min-h-screen bg-[#08080b] overflow-hidden">
      {/* Gradient orbs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-pink-500/10 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-purple-500/5 blur-[100px]" />
      </div>

      <nav className="relative z-10 flex items-center justify-between p-6 max-w-6xl mx-auto">
        <Link href="/" className="font-display text-xl font-bold tracking-tight text-white hover:text-cyan-400 transition-colors">
          DriveHub
        </Link>
        <div className="flex items-center gap-2">
          {session ? (
            <>
              {(session.user as { id?: string }).id?.startsWith('admin_') && (
                <Link href="/admin" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Admin</Link>
              )}
              {(session.user as { id?: string }).id?.startsWith('operator_') && (
                <Link href="/operator" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Operator</Link>
              )}
              {!(session.user as { id?: string }).id?.startsWith('operator_') && !(session.user as { id?: string }).id?.startsWith('admin_') && (
                <Link href="/dashboard" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Dashboard</Link>
              )}
              <Link href="/api/auth/signout" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Sign Out</Link>
            </>
          ) : (
            <>
              <Link href="/auth/signin" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Sign In</Link>
              <Link href="/auth/register" className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-400 to-cyan-500 text-black hover:shadow-[0_0_30px_-5px_rgba(34,211,238,0.4)] hover:scale-105 transition-all">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </nav>

      <main className="relative z-10 max-w-6xl mx-auto px-6 pt-24 pb-32">
        <div className="text-center">
          <p className="text-cyan-400 font-medium tracking-widest uppercase text-sm mb-4">Self Drive · On Demand</p>
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white mb-6 leading-[1.1]">
            Rent. Drive.
            <br />
            <span className="bg-gradient-to-r from-cyan-400 via-cyan-300 to-pink-400 bg-clip-text text-transparent">Zero hassle.</span>
          </h1>
          <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed">
            Cars and bikes at your fingertips. Simple, fast, and totally your vibe.
          </p>
          {!session ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth/signin"
                className="inline-flex items-center justify-center px-8 py-4 rounded-2xl font-semibold bg-gradient-to-r from-cyan-400 to-cyan-500 text-black hover:shadow-[0_0_40px_-10px_rgba(34,211,238,0.5)] hover:scale-105 active:scale-100 transition-all"
              >
                Sign In to Rent
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center justify-center px-8 py-4 rounded-2xl font-semibold bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-white/20 transition-all"
              >
                Create Account
              </Link>
            </div>
          ) : (
            <Link
              href={isAdmin(session) ? '/admin' : isOperator(session) ? '/operator' : '/dashboard'}
              className="inline-flex items-center justify-center px-8 py-4 rounded-2xl font-semibold bg-gradient-to-r from-cyan-400 to-cyan-500 text-black hover:shadow-[0_0_40px_-10px_rgba(34,211,238,0.5)] hover:scale-105 transition-all"
            >
              Go to Dashboard →
            </Link>
          )}
        </div>

        {/* Floating vehicle icons */}
        <div className="mt-24 flex justify-center gap-16 opacity-40">
          <span className="text-6xl animate-pulse" style={{ animationDuration: '3s' }}>🚗</span>
          <span className="text-6xl animate-pulse" style={{ animationDuration: '3.5s', animationDelay: '0.5s' }}>🏍️</span>
        </div>
      </main>
    </div>
  )
}
