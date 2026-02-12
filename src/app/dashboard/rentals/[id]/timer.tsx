'use client'

import { useEffect, useState } from 'react'

export function RentalTimer({
  rentalId,
  dispatchTimerEnd,
}: { rentalId: string; dispatchTimerEnd: string | null }) {
  const [endTime, setEndTime] = useState<Date | null>(null)
  const [remaining, setRemaining] = useState<string>('--')

  useEffect(() => {
    if (dispatchTimerEnd) {
      setEndTime(new Date(dispatchTimerEnd))
    } else {
      const interval = setInterval(async () => {
        const res = await fetch(`/api/rentals/${rentalId}/get`)
        if (!res.ok) return
        const r = await res.json()
        if (r?.dispatchTimerEnd) {
          setEndTime(new Date(r.dispatchTimerEnd))
          clearInterval(interval)
        }
      }, 3000)
      return () => clearInterval(interval)
    }
  }, [rentalId, dispatchTimerEnd])

  useEffect(() => {
    if (!endTime) return
    const tick = () => {
      const now = new Date()
      const diff = endTime.getTime() - now.getTime()
      if (diff <= 0) {
        setRemaining('00:00')
        return
      }
      const m = Math.floor(diff / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setRemaining(`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`)
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [endTime])

  if (!dispatchTimerEnd && !endTime) {
    return (
      <div className="mt-4 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
        <p className="text-amber-400 font-medium">⏳ Waiting for operator to dispatch and set timer</p>
      </div>
    )
  }

  return (
    <div className="mt-4 p-5 rounded-2xl bg-white/5 border border-white/10">
      <p className="text-zinc-500 text-sm mb-1">Time remaining</p>
      <p className="font-display text-3xl font-bold text-cyan-400 font-mono tracking-wider">{remaining}</p>
    </div>
  )
}
