'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

type Rental = {
  id: string
  status: string
  lpuRegistration: string | null
  dispatchTimerEnd: string | null
  user: { id: string; name: string | null; email: string | null }
  vehicle: { id: string; name: string }
}

export default function OperatorRentalsPage() {
  const [rentals, setRentals] = useState<Rental[]>([])

  useEffect(() => {
    fetch('/api/rentals').then((r) => r.json()).then(setRentals)
  }, [])

  const setTimer = async (id: string, minutes: number) => {
    const end = new Date(Date.now() + minutes * 60 * 1000)
    await fetch(`/api/rentals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dispatchTimerEnd: end.toISOString() }),
    })
    setRentals((prev) => prev.map((r) => (r.id === id ? { ...r, dispatchTimerEnd: end.toISOString() } : r)))
  }

  const accept = async (id: string) => {
    await fetch(`/api/rentals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accept: true }),
    })
    setRentals((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'ACCEPTED', dispatchTimerEnd: new Date().toISOString() } : r)))
  }

  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-8">
      <h1 className="font-display text-2xl font-bold text-white mb-8">Rentals</h1>
      <div className="space-y-4">
        {rentals.map((r) => (
          <div key={r.id} className="card-glass card-hover p-5">
            <div className="flex justify-between items-start flex-wrap gap-4">
              <div>
                <h3 className="font-semibold text-white">{r.vehicle.name}</h3>
                <p className="text-sm text-zinc-500">{r.user.name || r.user.email} · LPU: {r.lpuRegistration || '-'}</p>
                <span className={`inline-block mt-2 px-2.5 py-1 rounded-lg text-xs font-medium ${r.status === 'WAITING_ACCEPTANCE' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  {r.status.replace(/_/g, ' ')}
                </span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {r.status === 'WAITING_ACCEPTANCE' && !r.dispatchTimerEnd && (
                  <>
                    <button onClick={() => setTimer(r.id, 30)} className="px-3 py-2 rounded-xl text-sm font-medium bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30">Set 30m</button>
                    <button onClick={() => setTimer(r.id, 60)} className="px-3 py-2 rounded-xl text-sm font-medium bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30">Set 60m</button>
                  </>
                )}
                {r.status === 'WAITING_ACCEPTANCE' && (
                  <button onClick={() => accept(r.id)} className="px-4 py-2 rounded-xl text-sm font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30">Accept</button>
                )}
                <Link href={`/operator/rentals/${r.id}`} className="px-4 py-2 rounded-xl text-sm font-medium bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/30 inline-block">Chat</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
