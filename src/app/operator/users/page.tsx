'use client'

import { useEffect, useState } from 'react'

type User = {
  id: string
  email: string | null
  mobile: string | null
  name: string | null
  rentals: Array<{ id: string; vehicle: { name: string }; status: string }>
  licenses: Array<{ id: string; imageUrl: string }>
}

export default function OperatorUsersPage() {
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    fetch('/api/users').then((r) => r.json()).then(setUsers)
  }, [])

  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-8">
      <h1 className="font-display text-2xl font-bold text-white mb-8">User Profiles</h1>
      <div className="space-y-4">
        {users.map((u) => (
          <div key={u.id} className="card-glass card-hover p-5">
            <h3 className="font-semibold text-white">{u.name || u.email || u.mobile || 'Unknown'}</h3>
            <p className="text-zinc-500 text-sm">{u.email && `${u.email} · `}{u.mobile}</p>
            <div className="mt-3 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-zinc-500 uppercase mb-1">Licenses</p>
                {u.licenses.length ? (
                  u.licenses.map((l) => (
                    <a key={l.id} href={l.imageUrl} target="_blank" rel="noreferrer" className="text-cyan-400 text-sm hover:text-cyan-300">View license →</a>
                  ))
                ) : (
                  <p className="text-zinc-600 text-sm">None</p>
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-zinc-500 uppercase mb-1">Rentals</p>
                {u.rentals.length ? (
                  <ul className="text-zinc-400 text-sm space-y-0.5">
                    {u.rentals.map((r) => (
                      <li key={r.id}>{r.vehicle.name} · {r.status}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-zinc-600 text-sm">None</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
