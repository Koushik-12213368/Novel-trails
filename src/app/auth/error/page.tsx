'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

function AuthErrorContent() {
  const params = useSearchParams()
  const error = params.get('error')

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#08080b] p-4">
      <div className="card-glass border border-white/10 p-8 text-center max-w-md">
        <h1 className="font-display text-xl font-bold text-white mb-2">Auth Error</h1>
        <p className="text-zinc-400 text-sm mb-4">{error || 'Something went wrong during sign in.'}</p>
        <p className="text-zinc-500 text-xs mb-6">
          If using Google/Facebook, set OAuth keys in .env. For operator/admin, run: npm run db:seed. If you access via IP (e.g. 192.168.56.1), set NEXTAUTH_URL in .env to match (e.g. http://192.168.56.1:3000).
        </p>
        <Link href="/auth/signin" className="btn-primary inline-block">Back to Sign In</Link>
      </div>
    </div>
  )
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#08080b]"><div className="text-zinc-500">Loading...</div></div>}>
      <AuthErrorContent />
    </Suspense>
  )
}
