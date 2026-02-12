import Link from 'next/link'

export default function OperatorPage() {
  const cards = [
    { href: '/operator/vehicles', icon: '🚗', title: 'Vehicles', desc: 'Manage cars and bikes, set pricing' },
    { href: '/operator/users', icon: '👥', title: 'Users', desc: 'View user profiles' },
    { href: '/operator/rentals', icon: '📋', title: 'Rentals', desc: 'Dispatch, set timer, accept, chat' },
  ]

  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-8">
      <h1 className="font-display text-3xl font-bold text-white mb-2">Operator Dashboard</h1>
      <p className="text-zinc-500 mb-8">Manage vehicles, users, and rentals</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group block card-glass card-hover p-6"
          >
            <span className="text-4xl opacity-80 group-hover:scale-110 transition-transform block mb-4">{c.icon}</span>
            <h2 className="font-display text-lg font-semibold text-white group-hover:text-cyan-400 transition-colors">{c.title}</h2>
            <p className="text-zinc-500 text-sm mt-1">{c.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
