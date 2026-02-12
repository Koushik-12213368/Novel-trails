'use client'

import { useEffect, useState } from 'react'

type Vehicle = {
  id: string
  type: string
  name: string
  costPerDay: number
  costPerHour: number
  available: boolean
}

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])

  useEffect(() => {
    fetch('/api/vehicles').then((r) => r.json()).then(setVehicles)
  }, [])

  const deleteV = async (id: string) => {
    if (!confirm('Delete this vehicle?')) return
    await fetch(`/api/vehicles/${id}`, { method: 'DELETE' })
    setVehicles((prev) => prev.filter((v) => v.id !== id))
  }

  const toggleAvailable = async (v: Vehicle) => {
    await fetch(`/api/vehicles/${v.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ available: !v.available }),
    })
    setVehicles((prev) => prev.map((x) => (x.id === v.id ? { ...x, available: !x.available } : x)))
  }

  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-8">
      <h1 className="font-display text-2xl font-bold text-white mb-8">All Vehicles</h1>
      <div className="space-y-4">
        {vehicles.map((v) => (
          <div key={v.id} className="card-glass card-hover p-5 flex justify-between items-center">
            <div>
              <span className="text-xs font-medium text-cyan-400 uppercase tracking-wider">{v.type}</span>
              <h3 className="font-semibold text-white mt-1">{v.name}</h3>
              <p className="text-zinc-500 text-sm">₹{v.costPerDay}/day · ₹{v.costPerHour}/hr · {v.available ? 'Available' : 'Unavailable'}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => toggleAvailable(v)} className="px-3 py-2 rounded-xl text-sm font-medium bg-white/5 border border-white/10 text-zinc-400 hover:text-white">{v.available ? 'Disable' : 'Enable'}</button>
              <button onClick={() => deleteV(v.id)} className="px-3 py-2 rounded-xl text-sm font-medium bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
