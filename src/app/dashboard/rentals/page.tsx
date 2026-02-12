import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'

async function getRentals(userId: string) {
  return prisma.rental.findMany({
    where: { userId },
    include: { vehicle: true },
    orderBy: { createdAt: 'desc' },
  })
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: 'bg-zinc-500/20 text-zinc-400',
    WAITING_ACCEPTANCE: 'bg-amber-500/20 text-amber-400',
    ACCEPTED: 'bg-emerald-500/20 text-emerald-400',
    ACTIVE: 'bg-cyan-500/20 text-cyan-400',
    COMPLETED: 'bg-zinc-500/20 text-zinc-500',
  }
  return (
    <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${styles[status] || styles.PENDING}`}>
      {status.replace(/_/g, ' ')}
    </span>
  )
}

export default async function MyRentalsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect('/auth/signin')
  const uid = (session.user as { id?: string }).id ?? ''
  if (uid.startsWith('operator_') || uid.startsWith('admin_')) redirect('/')

  const rentals = await getRentals(uid)

  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-8">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-zinc-500 hover:text-white text-sm mb-6 transition-colors">← Back to vehicles</Link>
      <h1 className="font-display text-3xl font-bold text-white mb-2">My Rentals</h1>
      <p className="text-zinc-500 mb-8">Track your bookings</p>

      <div className="space-y-4">
        {rentals.length === 0 ? (
          <div className="card-glass p-12 text-center">
            <p className="text-zinc-500">No rentals yet.</p>
            <Link href="/dashboard" className="inline-block mt-4 text-cyan-400 font-medium hover:text-cyan-300">Browse vehicles →</Link>
          </div>
        ) : (
          rentals.map((r) => (
            <Link
              key={r.id}
              href={`/dashboard/rentals/${r.id}`}
              className="block card-glass card-hover p-5"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-display font-semibold text-white">{r.vehicle.name}</p>
                  <p className="text-sm text-zinc-500 mt-0.5">{r.vehicle.type}</p>
                  <div className="mt-2"><StatusBadge status={r.status} /></div>
                  {r.status === 'WAITING_ACCEPTANCE' && (
                    <p className="text-xs text-amber-400/80 mt-2">Waiting for operator · Timer shows after dispatch</p>
                  )}
                </div>
                <span className="px-4 py-2 rounded-xl text-sm font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition-colors">
                  View
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
