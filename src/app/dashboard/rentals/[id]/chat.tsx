'use client'

import { useEffect, useState } from 'react'

export function Chat({
  rentalId,
  userId,
  receiverId,
}: { rentalId: string; userId: string; receiverId: string }) {
  const [messages, setMessages] = useState<Array<{ id: string; content: string; senderName: string; senderId: string | null }>>([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  const load = async () => {
    const res = await fetch(`/api/messages?rentalId=${rentalId}`)
    const data = await res.json()
    if (Array.isArray(data)) setMessages(data)
    else setMessages(data.messages || [])
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 5000)
    return () => clearInterval(interval)
  }, [rentalId])

  const send = async () => {
    if (!content.trim() || loading) return
    setLoading(true)
    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rentalId, receiverId, content: content.trim() }),
    })
    setContent('')
    setLoading(false)
    load()
  }

  return (
    <div className="mt-6">
      <h3 className="font-medium text-white mb-2">Chat with operator</h3>
      <div className="h-48 overflow-y-auto rounded-2xl border border-white/10 bg-white/[0.02] p-3 space-y-2">
        {messages.length === 0 ? (
          <p className="text-zinc-500 text-sm">No messages yet.</p>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`p-3 rounded-xl max-w-[85%] ${m.senderId === userId ? 'ml-auto bg-cyan-500/10 border border-cyan-500/20' : 'bg-white/5 border border-white/10'}`}
            >
              <p className="text-xs text-zinc-500 mb-0.5">{m.senderName}</p>
              <p className="text-sm text-white">{m.content}</p>
            </div>
          ))
        )}
      </div>
      <div className="flex gap-2 mt-2">
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Type a message..."
          className="input-genz flex-1"
        />
        <button onClick={send} disabled={loading || !content.trim()} className="btn-primary px-6 disabled:opacity-50 disabled:hover:scale-100">
          Send
        </button>
      </div>
    </div>
  )
}
