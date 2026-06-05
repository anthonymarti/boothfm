'use client'

import { useEffect, useRef, useState } from 'react'
import type { ChatMessage } from '@/lib/partykit/types'
import { hexA, userColor } from '@/lib/booth'

interface ChatPanelProps {
  messages: ChatMessage[]
  onSend: (content: string) => void
  welcome: string | null
  h: { a: string; a2: string }
}

export function ChatPanel({ messages, onSend, welcome, h }: ChatPanelProps) {
  const [input, setInput] = useState('')
  const [focus, setFocus] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages.length])

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed) return
    onSend(trimmed)
    setInput('')
  }

  return (
    <div style={{ flex: '1.15 1 0', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '12px 16px 8px' }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', margin: 0 }}>
          Chat
        </h2>
        <span style={{
          width: 6, height: 6, borderRadius: '50%',
          background: 'var(--green)', boxShadow: '0 0 8px var(--green)',
          animation: 'dotPulse 1.8s infinite',
        }} />
      </div>

      {/* Messages */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '6px 14px', display: 'flex', flexDirection: 'column', gap: 9 }}>
        {welcome && (
          <div style={{
            padding: '9px 12px', borderRadius: 10,
            background: hexA(h.a, 0.07), border: `1px solid ${hexA(h.a, 0.2)}`,
            fontSize: 12.5, color: 'var(--text-2)', marginBottom: 4,
          }}>
            <span style={{ color: h.a, fontWeight: 600 }}>★ </span>{welcome}
          </div>
        )}
        {messages.map(msg => <ChatMsg key={msg.id} msg={msg} />)}
      </div>

      {/* Input */}
      <form onSubmit={handleSend} style={{ padding: 12, borderTop: '1px solid var(--hairline)' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: 'rgba(8,8,18,0.6)', borderRadius: 'var(--r)',
          border: `1px solid ${focus ? 'var(--accent)' : 'var(--hairline-2)'}`,
          boxShadow: focus ? '0 0 0 3px rgba(168,85,247,0.14)' : 'none',
          padding: '0 13px', transition: 'all .16s ease',
        }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            placeholder="Say something…"
            maxLength={300}
            style={{
              flex: 1, background: 'none', border: 'none', outline: 'none',
              color: 'var(--text)', fontSize: 14, padding: '10px 0', letterSpacing: '-0.01em', minWidth: 0,
            }}
          />
          <button
            type="submit"
            disabled={!input.trim()}
            style={{
              display: 'flex', padding: 6, borderRadius: 8,
              color: input.trim() ? h.a : 'var(--text-3)',
              background: input.trim() ? hexA(h.a, 0.12) : 'transparent',
              opacity: input.trim() ? 1 : 0.5,
              cursor: input.trim() ? 'pointer' : 'not-allowed',
              transition: 'all .14s ease',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l15-7-7 15-2-6-6-2z"/></svg>
          </button>
        </div>
      </form>
    </div>
  )
}

function ChatMsg({ msg }: { msg: ChatMessage }) {
  if (msg.msgType === 'system') {
    return (
      <div className="fade-in" style={{
        fontSize: 12, fontStyle: 'italic', color: 'var(--text-3)',
        textAlign: 'center', padding: '2px 0',
      }}>
        — {msg.content} —
      </div>
    )
  }

  const col = userColor(msg.username)
  const initial = msg.username.replace(/[^a-z0-9]/gi, '').slice(0, 1).toUpperCase() || '?'

  return (
    <div className="fade-in" style={{ display: 'flex', gap: 9, alignItems: 'flex-start' }}>
      <span style={{
        width: 24, height: 24, borderRadius: '32%', display: 'grid', placeItems: 'center',
        fontWeight: 700, fontSize: 10, color: '#0a0812', flexShrink: 0,
        background: `linear-gradient(140deg, ${col}, ${hexA(col, 0.55)})`,
      }}>{initial}</span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <span style={{ fontSize: 12.5, fontWeight: 700, color: col }}>{msg.username}</span>
        <span style={{
          fontSize: 13.5, color: 'var(--text)', marginLeft: 7,
          wordBreak: 'break-word', lineHeight: 1.45,
        }}>{msg.content}</span>
      </div>
    </div>
  )
}
