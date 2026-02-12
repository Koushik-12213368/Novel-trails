import Link from 'next/link'
import { prisma } from '@/lib/prisma'

async function getVehicles() {
  return prisma.vehicle.findMany({ where: { available: true }, orderBy: { createdAt: 'desc' } })
}

export default async function DashboardPage() {
  const vehicles = await getVehicles()

  return (
    <div className="max-w-6xl mx-auto p-6 sm:p-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-2">Available Vehicles</h1>
        <p className="text-zinc-500">Pick your ride and hit the road</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map((v) => (
          <Link
            key={v.id}
            href={`/dashboard/rent/${v.id}`}
            className="group block card-glass card-hover overflow-hidden"
          >
            <div className="h-44 bg-gradient-to-br from-white/5 to-white/[0.02] flex items-center justify-center border-b border-white/5">
              {v.imageUrl ? (
                <img src={v.imageUrl} alt={v.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              ) : (
                <span className="text-6xl opacity-60 group-hover:scale-110 transition-transform">{v.type === 'CAR' ? '🚗' : '🏍️'}</span>
              )}
            </div>
            <div className="p-5">
              <span className="text-xs font-medium text-cyan-400 uppercase tracking-wider">{v.type}</span>
              <h2 className="font-display text-lg font-semibold text-white mt-1 group-hover:text-cyan-400 transition-colors">{v.name}</h2>
              <p className="text-zinc-500 text-sm mt-1 line-clamp-1">{v.description || 'Ready to roll'}</p>
              <div className="mt-4 flex justify-between items-center">
                <span className="text-zinc-400 text-sm">
                  ₹{v.costPerHour}/hr · ₹{v.costPerSixHours ?? 0}/6hr · ₹{v.costPerTwelveHours ?? 0}/12hr · ₹{v.costPerDay}/day
                </span>
                <span className="px-4 py-2 rounded-xl text-sm font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 group-hover:bg-cyan-500/20 transition-colors">
                  Rent →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10">
        <Link href="/dashboard/rentals" className="inline-flex items-center gap-2 text-cyan-400 font-medium hover:text-cyan-300 transition-colors">
          View my rentals
          <span>→</span>
        </Link>
      </div>
    </div>
  )
}
