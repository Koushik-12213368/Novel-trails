'use client'

import { useEffect, useState } from 'react'

type User = {
  id: string
  email: string | null
  mobile: string | null
  name: string | null
  role: string
  createdAt: string
  rentals: Array<{ id: string }>
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    fetch('/api/users').then((r) => r.json()).then((data) => setUsers(data.filter((u: User) => u.role === 'USER')))
  }, [])

  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-8">
      <h1 className="font-display text-2xl font-bold text-white mb-8">All Users</h1>
      <div className="card-glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 px-5 text-sm font-medium text-zinc-500">Name</th>
                <th className="text-left py-4 px-5 text-sm font-medium text-zinc-500">Email</th>
                <th className="text-left py-4 px-5 text-sm font-medium text-zinc-500">Mobile</th>
                <th className="text-left py-4 px-5 text-sm font-medium text-zinc-500">Rentals</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="py-4 px-5 text-white">{u.name || '-'}</td>
                  <td className="py-4 px-5 text-zinc-400">{u.email || '-'}</td>
                  <td className="py-4 px-5 text-zinc-400">{u.mobile || '-'}</td>
                  <td className="py-4 px-5 text-zinc-400">{u.rentals?.length || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
