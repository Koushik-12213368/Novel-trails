'use client'

import { useParams, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'

export default function RentPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const [vehicle, setVehicle] = useState<{
    id: string
    name: string
    type: string
    costPerDay: number
    costPerHour: number
    costPerSixHours?: number
    costPerTwelveHours?: number
    imageUrl?: string | null
  } | null>(null)
  const [lpuReg, setLpuReg] = useState('')
  const [licenseId, setLicenseId] = useState('')
  const [licenses, setLicenses] = useState<Array<{ id: string; imageUrl: string }>>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    fetch('/api/vehicles')
      .then((r) => r.json())
      .then((list) => {
        const v = list.find((x: { id: string }) => x.id === id)
        setVehicle(v || null)
      })
  }, [id])

  const uploadLicense = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/license/upload', { method: 'POST', body: fd })
    const data = await res.json()
    setUploading(false)
    if (data.id && data.imageUrl) {
      setLicenses((prev) => [...prev, { id: data.id, imageUrl: data.imageUrl }])
      setLicenseId(data.id)
    }
  }

  const submit = async () => {
    if (!vehicle || !lpuReg) {
      setError('LPU registration number is required')
      return
    }
    if (!licenseId && licenses.length === 0) {
      setError('Please upload your driving license')
      return
    }
    setError('')
    setLoading(true)
    const res = await fetch('/api/rentals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        vehicleId: vehicle.id,
        lpuRegistration: lpuReg,
        licenseId: licenseId || licenses[0]?.id,
      }),
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) {
      setError(data.error || 'Failed to create rental')
      return
    }
    router.push(`/dashboard/rentals/${data.id}`)
    router.refresh()
  }

  if (!vehicle) return (
    <div className="max-w-xl mx-auto p-8 flex justify-center">
      <div className="animate-pulse text-zinc-500">Loading...</div>
    </div>
  )

  return (
    <div className="max-w-xl mx-auto p-6 sm:p-8">
      <h1 className="font-display text-2xl font-bold text-white mb-2">Rent {vehicle.name}</h1>
      {vehicle.imageUrl && (
        <div className="mb-4">
          <img src={vehicle.imageUrl} alt={vehicle.name} className="w-full h-48 object-cover rounded-xl border border-white/10" />
        </div>
      )}
      <p className="text-zinc-500 mb-8">
        ₹{vehicle.costPerHour}/hr · ₹{vehicle.costPerSixHours ?? 0}/6hr · ₹{vehicle.costPerTwelveHours ?? 0}/12hr · ₹{vehicle.costPerDay}/day
      </p>

      <div className="card-glass border border-white/10 p-6 sm:p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-2">LPU Registration Number *</label>
          <input
            type="text"
            value={lpuReg}
            onChange={(e) => setLpuReg(e.target.value)}
            placeholder="Enter LPU registration number"
            className="input-genz"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-2">Driving License *</label>
          <div className="relative">
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={uploadLicense}
              disabled={uploading}
              className="w-full text-sm text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-cyan-500/20 file:text-cyan-400 file:font-medium file:cursor-pointer hover:file:bg-cyan-500/30"
            />
          </div>
          {licenses.length > 0 && (
            <p className="text-emerald-400 text-sm mt-2">✓ License uploaded</p>
          )}
          {uploading && <p className="text-zinc-500 text-sm mt-2">Uploading...</p>}
        </div>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button
          onClick={submit}
          disabled={loading}
          className="btn-primary w-full disabled:opacity-50 disabled:hover:scale-100"
        >
          {loading ? 'Creating rental...' : 'Submit Request'}
        </button>
      </div>

      <p className="mt-6 text-zinc-500 text-sm">
        After submitting, wait for the operator to dispatch and set the timer. You can chat with the operator from the rental page.
      </p>
    </div>
  )
}
