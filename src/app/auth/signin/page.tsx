'use client'

import { useState, Suspense } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

function SignInForm() {
  const [tab, setTab] = useState<'user' | 'operator' | 'admin'>('user')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleUserSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await signIn('credentials', {
      email: email || undefined,
      mobile: mobile || undefined,
      password,
      redirect: false,
    })
    setLoading(false)
    if (res?.error) {
      setError('Invalid email/mobile or password')
      return
    }
    router.push(searchParams.get('callbackUrl') || '/dashboard')
    router.refresh()
  }

  const handleOperatorSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await signIn('operator', { username, password, redirect: false })
    setLoading(false)
    if (res?.error) {
      setError('Invalid operator credentials')
      return
    }
    router.push('/operator')
    router.refresh()
  }

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await signIn('admin', { username, password, redirect: false })
    setLoading(false)
    if (res?.error) {
      setError('Invalid admin credentials')
      return
    }
    router.push('/admin')
    router.refresh()
  }

  const handleGoogle = () => signIn('google', { callbackUrl: '/dashboard' })
  const handleFacebook = () => signIn('facebook', { callbackUrl: '/dashboard' })

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#08080b] p-4">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-cyan-500/10 blur-[100px]" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[300px] h-[300px] rounded-full bg-pink-500/10 blur-[80px]" />
      </div>

      <div className="relative w-full max-w-md card-glass border border-white/10 p-8 sm:p-10">
        <div className="text-center mb-8">
          <Link href="/" className="font-display text-2xl font-bold text-white hover:text-cyan-400 transition-colors">DriveHub</Link>
          <p className="text-zinc-500 mt-2 text-sm">Welcome back</p>
        </div>

        <div className="flex gap-1 mb-6 p-1 rounded-2xl bg-white/5">
          {(['user', 'operator', 'admin'] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setError('') }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === t ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
        )}

        {tab === 'user' && (
          <>
            <form onSubmit={handleUserSignIn} className="space-y-4">
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-genz" />
              <input type="text" placeholder="Mobile (optional)" value={mobile} onChange={(e) => setMobile(e.target.value)} className="input-genz" />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className="input-genz" />
              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50 disabled:hover:scale-100">
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={handleGoogle} className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 flex items-center justify-center gap-2 text-sm font-medium transition-all">
                <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Google
              </button>
              <button onClick={handleFacebook} className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 flex items-center justify-center gap-2 text-sm font-medium transition-all">
                <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                Facebook
              </button>
            </div>
            <p className="mt-4 text-center text-sm text-zinc-500">New? <Link href="/auth/register" className="text-cyan-400 font-medium hover:text-cyan-300">Sign up</Link></p>
            <p className="mt-2 text-center text-xs text-zinc-600">Demo: test@test.com / test123</p>
            <p className="mt-1 text-center text-xs text-zinc-700">Google &amp; Facebook need OAuth keys in .env</p>
          </>
        )}

        {(tab === 'operator' || tab === 'admin') && (
          <>
          <p className="mb-4 text-xs text-zinc-600">Default: operator / operator123 · admin / admin123</p>
          <form onSubmit={tab === 'operator' ? handleOperatorSignIn : handleAdminSignIn} className="space-y-4">
            <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required className="input-genz" />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className="input-genz" />
            <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50 disabled:hover:scale-100"            >
              {loading ? 'Signing in...' : `${tab === 'operator' ? 'Operator' : 'Admin'} Sign In`}
            </button>
          </form>
          </>
        )}

        <p className="mt-6 text-center"><Link href="/" className="text-zinc-500 hover:text-zinc-300 text-sm">← Back to home</Link></p>
      </div>
    </div>
  )
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#08080b]"><div className="text-zinc-500">Loading...</div></div>}>
      <SignInForm />
    </Suspense>
  )
}
