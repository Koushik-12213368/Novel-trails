'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if ((!email && !mobile) || !password) {
      setError('Provide email or mobile and password')
      return
    }
    setError('')
    setLoading(true)
    const res = await fetch('/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email || undefined, mobile: mobile || undefined, password, name: name || undefined }),
    })
    const data = await res.json().catch(() => ({}))
    setLoading(false)
    if (!res.ok) {
      setError(data.error || 'Registration failed')
      return
    }
    router.push('/auth/signin?registered=1')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#08080b] p-4">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-cyan-500/10 blur-[100px]" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[300px] h-[300px] rounded-full bg-pink-500/10 blur-[80px]" />
      </div>

      <div className="relative w-full max-w-md card-glass border border-white/10 p-8 sm:p-10">
        <div className="text-center mb-8">
          <Link href="/" className="font-display text-2xl font-bold text-white hover:text-cyan-400 transition-colors">DriveHub</Link>
          <p className="text-zinc-500 mt-2 text-sm">Create your account</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="input-genz" />
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-genz" />
          <input type="text" placeholder="Mobile" value={mobile} onChange={(e) => setMobile(e.target.value)} className="input-genz" />
          <input type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="input-genz" />
          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50 disabled:hover:scale-100">
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">Already have an account? <Link href="/auth/signin" className="text-cyan-400 font-medium hover:text-cyan-300">Sign in</Link></p>
        <p className="mt-2 text-center"><Link href="/" className="text-zinc-600 hover:text-zinc-400 text-sm">← Back to home</Link></p>
      </div>
    </div>
  )
}
