import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions, isOperator, isAdmin } from '@/lib/auth'
import Link from 'next/link'

export default async function OperatorLayout({
  children,
}: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/auth/signin')
  if (!isOperator(session) && !isAdmin(session)) redirect('/')

  return (
    <div className="min-h-screen bg-[#08080b]">
      <nav className="sticky top-0 z-20 border-b border-white/5 bg-[#08080b]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/operator" className="font-display text-lg font-bold text-white hover:text-cyan-400 transition-colors">DriveHub Operator</Link>
          <div className="flex items-center gap-1">
            <Link href="/operator/vehicles" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Vehicles</Link>
            <Link href="/operator/users" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Users</Link>
            <Link href="/operator/rentals" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Rentals</Link>
            {isAdmin(session) && <Link href="/admin" className="px-4 py-2 rounded-xl text-sm font-medium text-amber-400 hover:bg-amber-500/10 transition-all">Admin</Link>}
            <Link href="/api/auth/signout" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Sign Out</Link>
          </div>
        </div>
      </nav>
      {children}
    </div>
  )
}
