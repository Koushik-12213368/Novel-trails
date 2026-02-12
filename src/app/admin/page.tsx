import { prisma } from '@/lib/prisma'
import Link from 'next/link'

async function getStats() {
  const [users, vehicles, rentals, operators] = await Promise.all([
    prisma.user.count({ where: { role: 'USER' } }),
    prisma.vehicle.count(),
    prisma.rental.count(),
    prisma.operator.count(),
  ])
  return { users, vehicles, rentals, operators }
}

export default async function AdminPage() {
  const stats = await getStats()

  const cards = [
    { label: 'Users', value: stats.users, href: '/admin/users', color: 'cyan' },
    { label: 'Vehicles', value: stats.vehicles, href: '/admin/vehicles', color: 'purple' },
    { label: 'Rentals', value: stats.rentals, href: '/admin/rentals', color: 'pink' },
    { label: 'Operators', value: stats.operators, color: 'amber' },
  ]

  const colorMap: Record<string, string> = {
    cyan: 'border-cyan-500/20 bg-cyan-500/5 hover:border-cyan-500/40',
    purple: 'border-purple-500/20 bg-purple-500/5 hover:border-purple-500/40',
    pink: 'border-pink-500/20 bg-pink-500/5 hover:border-pink-500/40',
    amber: 'border-amber-500/20 bg-amber-500/5 hover:border-amber-500/40',
  }

  const textColorMap: Record<string, string> = {
    cyan: 'text-cyan-400',
    purple: 'text-purple-400',
    pink: 'text-pink-400',
    amber: 'text-amber-400',
  }

  return (
    <div className="max-w-6xl mx-auto p-6 sm:p-8">
      <h1 className="font-display text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
      <p className="text-zinc-500 mb-8">Full oversight and control</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {cards.map((c) => (
          c.href ? (
            <Link
              key={c.label}
              href={c.href}
              className={`card-glass card-hover p-6 border ${colorMap[c.color]}`}
            >
              <p className="text-zinc-500 text-sm mb-1">{c.label}</p>
              <p className={`font-display text-3xl font-bold ${textColorMap[c.color]}`}>{c.value}</p>
              <p className="text-zinc-500 text-sm mt-2">View →</p>
            </Link>
          ) : (
            <div key={c.label} className={`card-glass p-6 border ${colorMap[c.color]}`}>
              <p className="text-zinc-500 text-sm mb-1">{c.label}</p>
              <p className={`font-display text-3xl font-bold ${textColorMap[c.color]}`}>{c.value}</p>
            </div>
          )
        ))}
      </div>
      <p className="text-zinc-500">Use the navigation to manage vehicles, users, and view all rentals. Admin has full access to all actions.</p>
    </div>
  )
}
