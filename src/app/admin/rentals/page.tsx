'use client'

import { useEffect, useState } from 'react'

type Rental = {
  id: string
  status: string
  lpuRegistration: string | null
  createdAt: string
  user: { name: string | null; email: string | null }
  vehicle: { name: string }
}

export default function AdminRentalsPage() {
  const [rentals, setRentals] = useState<Rental[]>([])

  useEffect(() => {
    fetch('/api/rentals').then((r) => r.json()).then(setRentals)
  }, [])

  const statusStyle = (s: string) => {
    if (s === 'ACCEPTED') return 'bg-emerald-500/20 text-emerald-400'
    if (s === 'WAITING_ACCEPTANCE') return 'bg-amber-500/20 text-amber-400'
    return 'bg-zinc-500/20 text-zinc-400'
  }

  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-8">
      <h1 className="font-display text-2xl font-bold text-white mb-8">All Rentals</h1>
      <div className="card-glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 px-5 text-sm font-medium text-zinc-500">Vehicle</th>
                <th className="text-left py-4 px-5 text-sm font-medium text-zinc-500">User</th>
                <th className="text-left py-4 px-5 text-sm font-medium text-zinc-500">LPU</th>
                <th className="text-left py-4 px-5 text-sm font-medium text-zinc-500">Status</th>
                <th className="text-left py-4 px-5 text-sm font-medium text-zinc-500">Date</th>
              </tr>
            </thead>
            <tbody>
              {rentals.map((r) => (
                <tr key={r.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="py-4 px-5 text-white">{r.vehicle.name}</td>
                  <td className="py-4 px-5 text-zinc-400">{r.user.name || r.user.email}</td>
                  <td className="py-4 px-5 text-zinc-400">{r.lpuRegistration || '-'}</td>
                  <td className="py-4 px-5">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${statusStyle(r.status)}`}>{r.status.replace(/_/g, ' ')}</span>
                  </td>
                  <td className="py-4 px-5 text-zinc-500 text-sm">{new Date(r.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
