import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import Link from 'next/link'

export default async function DashboardLayout({
  children,
}: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/auth/signin')
  const id = (session.user as { id?: string }).id ?? ''
  if (id.startsWith('operator_') || id.startsWith('admin_')) redirect('/')

  return (
    <div className="min-h-screen bg-[#08080b]">
      <nav className="sticky top-0 z-20 border-b border-white/5 bg-[#08080b]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="font-display text-lg font-bold text-white hover:text-cyan-400 transition-colors">DriveHub</Link>
          <div className="flex items-center gap-2">
            <span className="text-sm text-zinc-500 hidden sm:inline">{session.user?.name || session.user?.email}</span>
            <Link href="/dashboard/rentals" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">My Rentals</Link>
            <Link href="/api/auth/signout" className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all">Sign Out</Link>
          </div>
        </div>
      </nav>
      {children}
    </div>
  )
}
