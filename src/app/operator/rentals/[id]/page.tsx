'use client'

import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function OperatorChatPage() {
  const params = useParams()
  const id = params?.id as string
  const [messages, setMessages] = useState<Array<{ content: string; senderName: string; senderId: string | null }>>([])
  const [content, setContent] = useState('')
  const [receiverId, setReceiverId] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/rentals').then((r) => r.json()).then((rentals) => {
      const r = rentals.find((x: { id: string }) => x.id === id)
      if (r) setReceiverId(r.userId)
    })
  }, [id])

  const load = () => {
    if (!id) return
    fetch(`/api/messages?rentalId=${id}`).then((r) => r.json()).then((data) => setMessages(Array.isArray(data) ? data : data.messages || []))
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 3000)
    return () => clearInterval(interval)
  }, [id])

  const send = async () => {
    if (!content.trim() || !receiverId || loading) return
    setLoading(true)
    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rentalId: id, receiverId, content: content.trim() }),
    })
    setContent('')
    setLoading(false)
    load()
  }

  return (
    <div className="max-w-2xl mx-auto p-6 sm:p-8">
      <Link href="/operator/rentals" className="inline-flex items-center gap-2 text-zinc-500 hover:text-white text-sm mb-6 transition-colors">← Back to rentals</Link>
      <h1 className="font-display text-xl font-bold text-white mb-4">Chat · Rental {id.slice(0, 8)}</h1>
      <div className="card-glass p-4">
        <div className="h-72 overflow-y-auto space-y-2 mb-4">
          {messages.map((m, i) => (
            <div key={i} className={`p-3 rounded-xl max-w-[85%] ${m.senderId ? 'bg-white/5 border border-white/10' : 'ml-auto bg-cyan-500/10 border border-cyan-500/20'}`}>
              <p className="text-xs text-zinc-500 mb-0.5">{m.senderName}</p>
              <p className="text-sm text-white">{m.content}</p>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Type a message..."
            className="input-genz flex-1"
          />
          <button onClick={send} disabled={loading || !content.trim()} className="btn-primary px-6 disabled:opacity-50 disabled:hover:scale-100">Send</button>
        </div>
      </div>
    </div>
  )
}
