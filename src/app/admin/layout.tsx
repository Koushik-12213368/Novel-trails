import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions, isAdmin } from '@/lib/auth'
import Link from 'next/link'

export default async function AdminLayout({
  children,
}: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session || !isAdmin(session)) redirect('/auth/signin')

  return (
    <div className="min-h-screen bg-[#08080b]">
      <nav className="sticky top-0 z-20 border-b border-white/5 bg-[#0a0a0f]/95 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/admin" className="font-display text-lg font-bold text-white hover:text-amber-400 transition-colors">DriveHub Admin</Link>
          <div className="flex items-center gap-1">
            <Link href="/admin" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Overview</Link>
            <Link href="/admin/vehicles" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Vehicles</Link>
            <Link href="/admin/users" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Users</Link>
            <Link href="/admin/rentals" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Rentals</Link>
            <Link href="/operator" className="px-4 py-2 rounded-xl text-sm font-medium text-cyan-400 hover:bg-cyan-500/10 transition-all">Operator</Link>
            <Link href="/api/auth/signout" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Sign Out</Link>
          </div>
        </div>
      </nav>
      {children}
    </div>
  )
}
