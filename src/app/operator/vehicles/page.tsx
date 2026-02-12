'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

type Vehicle = {
  id: string
  type: string
  name: string
  description: string | null
  costPerDay: number
  costPerHour: number
  costPerSixHours: number
  costPerTwelveHours: number
  available: boolean
}

export default function OperatorVehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    type: 'CAR',
    name: '',
    description: '',
    imageUrl: '',
    costPerDay: '',
    costPerHour: '',
    costPerSixHours: '',
    costPerTwelveHours: '',
  })
  const [loading, setLoading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)

  const load = () => fetch('/api/vehicles').then((r) => r.json()).then(setVehicles)

  useEffect(() => { load() }, [])

  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await fetch('/api/vehicles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: form.type,
        name: form.name,
        description: form.description || null,
        imageUrl: form.imageUrl || null,
        costPerDay: Number(form.costPerDay) || 0,
        costPerHour: Number(form.costPerHour) || 0,
        costPerSixHours: Number(form.costPerSixHours) || 0,
        costPerTwelveHours: Number(form.costPerTwelveHours) || 0,
      }),
    })
    setLoading(false)
    setShowForm(false)
    setForm({
      type: 'CAR',
      name: '',
      description: '',
      imageUrl: '',
      costPerDay: '',
      costPerHour: '',
      costPerSixHours: '',
      costPerTwelveHours: '',
    })
    load()
  }

  const updatePrice = async (
    id: string,
    costPerDay: number,
    costPerHour: number,
    costPerSixHours: number,
    costPerTwelveHours: number,
  ) => {
    await fetch(`/api/vehicles/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ costPerDay, costPerHour, costPerSixHours, costPerTwelveHours }),
    })
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('Are you sure you want to delete this vehicle?')) return
    setDeletingId(id)
    try {
      await fetch(`/api/vehicles/${id}`, { method: 'DELETE' })
      await load()
    } finally {
      setDeletingId(null)
    }
  }

  const uploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/vehicles/upload', { method: 'POST', body: fd })
    const data = await res.json()
    setUploadingImage(false)
    if (data.imageUrl) {
      setForm((f) => ({ ...f, imageUrl: data.imageUrl }))
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="font-display text-2xl font-bold text-white">Vehicles</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 rounded-xl text-sm font-medium bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/30 transition-all"
        >
          {showForm ? 'Cancel' : '+ Add Vehicle'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={create} className="card-glass p-6 mb-6 space-y-4">
          <h3 className="font-semibold text-white">Add Vehicle</h3>
          <div className="grid grid-cols-2 gap-4">
            <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} className="input-genz">
              <option value="CAR">Car</option>
              <option value="BIKE">Bike</option>
            </select>
            <input placeholder="Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="input-genz" />
            <input placeholder="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="input-genz col-span-2" />
            <input
              type="file"
              accept="image/*"
              onChange={uploadImage}
              className="col-span-2 text-sm text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-cyan-500/20 file:text-cyan-400 file:font-medium file:cursor-pointer hover:file:bg-cyan-500/30"
            />
            <input
              placeholder="Image URL (optional)"
              value={form.imageUrl}
              onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
              className="input-genz col-span-2"
            />
            <input
              type="number"
              placeholder="Cost per day (₹)"
              value={form.costPerDay}
              onChange={(e) => setForm((f) => ({ ...f, costPerDay: e.target.value }))}
              className="input-genz"
            />
            <input
              type="number"
              placeholder="Cost per hour (₹)"
              value={form.costPerHour}
              onChange={(e) => setForm((f) => ({ ...f, costPerHour: e.target.value }))}
              className="input-genz"
            />
            <input
              type="number"
              placeholder="Cost per 6 hours (₹)"
              value={form.costPerSixHours}
              onChange={(e) => setForm((f) => ({ ...f, costPerSixHours: e.target.value }))}
              className="input-genz"
            />
            <input
              type="number"
              placeholder="Cost per 12 hours (₹)"
              value={form.costPerTwelveHours}
              onChange={(e) => setForm((f) => ({ ...f, costPerTwelveHours: e.target.value }))}
              className="input-genz"
            />
          </div>
          {uploadingImage && <p className="text-zinc-500 text-sm">Uploading image...</p>}
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : 'Add'}
          </button>
        </form>
      )}

      <div className="space-y-4">
        {vehicles.map((v) => (
          <VehicleRow key={v.id} vehicle={v} onUpdate={updatePrice} onDelete={remove} deleting={deletingId === v.id} />
        ))}
      </div>
    </div>
  )
}

function VehicleRow({
  vehicle,
  onUpdate,
  onDelete,
  deleting,
}: {
  vehicle: Vehicle
  onUpdate: (id: string, day: number, hr: number, six: number, twelve: number) => void
  onDelete: (id: string) => void
  deleting: boolean
}) {
  const [day, setDay] = useState(String(vehicle.costPerDay))
  const [hr, setHr] = useState(String(vehicle.costPerHour))
  const [six, setSix] = useState(String(vehicle.costPerSixHours ?? 0))
  const [twelve, setTwelve] = useState(String(vehicle.costPerTwelveHours ?? 0))
  const [edit, setEdit] = useState(false)

  const save = () => {
    onUpdate(
      vehicle.id,
      Number(day) || 0,
      Number(hr) || 0,
      Number(six) || 0,
      Number(twelve) || 0,
    )
    setEdit(false)
  }

  return (
    <div className="card-glass card-hover p-5 flex justify-between items-center">
      <div>
        <span className="text-xs font-medium text-cyan-400 uppercase tracking-wider">{vehicle.type}</span>
        <h3 className="font-semibold text-white mt-1">{vehicle.name}</h3>
        <p className="text-zinc-500 text-sm">{vehicle.description || '-'}</p>
        {vehicle.imageUrl && (
          <img src={vehicle.imageUrl} alt={vehicle.name} className="mt-2 w-40 h-24 object-cover rounded-lg border border-white/10" />
        )}
      </div>
      <div className="flex items-center gap-2">
        {edit ? (
          <>
            <input type="number" value={day} onChange={(e) => setDay(e.target.value)} className="input-genz w-24" placeholder="Day" />
            <input type="number" value={hr} onChange={(e) => setHr(e.target.value)} className="input-genz w-24" placeholder="Hr" />
            <input type="number" value={six} onChange={(e) => setSix(e.target.value)} className="input-genz w-24" placeholder="6 hr" />
            <input type="number" value={twelve} onChange={(e) => setTwelve(e.target.value)} className="input-genz w-24" placeholder="12 hr" />
            <button onClick={save} className="px-3 py-2 rounded-xl text-sm font-medium bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">Save</button>
          </>
        ) : (
          <>
            <span className="text-zinc-500 text-sm">₹{vehicle.costPerDay}/day · ₹{vehicle.costPerHour}/hr</span>
            <button
              onClick={() => setEdit(true)}
              className="px-3 py-2 rounded-xl text-sm font-medium bg-white/5 border border-white/10 text-zinc-400 hover:text-white"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(vehicle.id)}
              disabled={deleting}
              className="px-3 py-2 rounded-xl text-sm font-medium bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 disabled:opacity-60"
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
