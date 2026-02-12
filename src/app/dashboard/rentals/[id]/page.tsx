import { redirect, notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { RentalTimer } from './timer'
import { Chat } from './chat'

async function getRental(id: string, userId: string) {
  const r = await prisma.rental.findUnique({
    where: { id },
    include: { vehicle: true, user: true },
  })
  if (!r || r.userId !== userId) return null
  return r
}

export default async function RentalDetailPage({
  params,
}: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect('/auth/signin')
  const uid = (session.user as { id?: string }).id ?? ''
  if (uid.startsWith('operator_') || uid.startsWith('admin_')) redirect('/')

  const { id } = await params
  const rental = await getRental(id, uid)
  if (!rental) notFound()

  return (
    <div className="max-w-2xl mx-auto p-6 sm:p-8">
      <Link href="/dashboard/rentals" className="inline-flex items-center gap-2 text-zinc-500 hover:text-white text-sm mb-6 transition-colors">← Back</Link>

      <div className="card-glass border border-white/10 p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-white">{rental.vehicle.name}</h1>
        <p className="text-zinc-500 mt-1">{rental.vehicle.type} · <span className="text-zinc-400">{rental.status.replace(/_/g, ' ')}</span></p>

        {rental.status === 'WAITING_ACCEPTANCE' && (
          <RentalTimer rentalId={rental.id} dispatchTimerEnd={rental.dispatchTimerEnd?.toISOString() ?? null} />
        )}
        {rental.dispatchTimerEnd && rental.status === 'ACCEPTED' && (
          <div className="mt-4 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-emerald-400 font-medium">✓ Accepted by operator · Timer stopped</p>
          </div>
        )}

        <Chat rentalId={rental.id} userId={uid} receiverId="system-operator" />
      </div>
    </div>
  )
}
