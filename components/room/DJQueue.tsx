'use client'

import type { Member } from '@/lib/partykit/types'
import { hexA, userColor } from '@/lib/booth'

interface DJQueueProps {
  djQueue: string[]
  members: Map<string, Member>
  nowPlayingDjId: string | null
  userId: string
  canModerate: boolean
  inQueue: boolean
  h: { a: string; a2: string }
  onJoin: () => void
  onLeave: () => void
  onAddTrack: () => void
  onRemoveFromQueue: (targetUserId: string) => void
}

export function DJQueue({
  djQueue, members, nowPlayingDjId, userId, canModerate,
  inQueue, h, onJoin, onLeave, onAddTrack, onRemoveFromQueue,
}: DJQueueProps) {
  return (
    <div style={{ flex: '1 1 0', minHeight: 0, display: 'flex', flexDirection: 'column', borderBottom: '1px solid var(--hairline)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <h2 style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', margin: 0, color: 'var(--text)' }}>
            DJ Queue
          </h2>
          <span style={{
            display: 'inline-flex', alignItems: 'center',
            fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
            fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
            padding: '4px 9px', borderRadius: 999,
            color: h.a, background: hexA(h.a, 0.12), border: `1px solid ${hexA(h.a, 0.32)}`,
          }}>{djQueue.length}</span>
        </div>
        {canModerate && (
          <span style={{
            fontSize: 10, fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
            color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em',
          }}>mod</span>
        )}
      </div>

      {/* Queue rows */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {djQueue.length === 0 && (
          <p style={{ fontSize: 12.5, color: 'var(--text-3)', textAlign: 'center', padding: '16px 0' }}>
            No DJs in queue. Join up!
          </p>
        )}
        {djQueue.map((uid, i) => {
          const m = members.get(uid)
          const name = m?.username ?? uid.slice(0, 8) + '…'
          const isPlaying = uid === nowPlayingDjId
          const isMe = uid === userId
          const col = userColor(name)
          const initial = name.replace(/[^a-z0-9]/gi, '').slice(0, 1).toUpperCase() || '?'
          const canKick = canModerate && !isMe

          return (
            <div
              key={uid}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 10px', borderRadius: 11, position: 'relative',
                background: isPlaying ? hexA(h.a, 0.1) : isMe ? 'rgba(168,134,255,0.06)' : 'transparent',
                border: `1px solid ${isPlaying ? hexA(h.a, 0.4) : isMe ? 'var(--hairline-2)' : 'transparent'}`,
                transition: 'all .14s ease',
              }}
              className={canKick ? 'group' : ''}
            >
              <span style={{
                fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
                fontSize: 12, fontWeight: 700, width: 18, textAlign: 'center',
                color: isPlaying ? h.a : 'var(--text-3)', flexShrink: 0,
              }}>{i + 1}</span>

              <span style={{
                width: 26, height: 26, borderRadius: '32%', display: 'inline-grid', placeItems: 'center',
                fontWeight: 700, fontSize: 11, color: '#0a0812', flexShrink: 0,
                background: `linear-gradient(140deg, ${isMe ? 'var(--accent)' : col}, ${hexA(isMe ? '#a855f7' : col, 0.55)})`,
              }}>{initial}</span>

              <span style={{
                flex: 1, fontSize: 13.5, fontWeight: isPlaying || isMe ? 700 : 500,
                color: isPlaying ? 'var(--text)' : 'var(--text-2)',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {name}
                {isMe && <span style={{ color: 'var(--text-3)', fontWeight: 400 }}> (you)</span>}
              </span>

              {isPlaying && (
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 8px', borderRadius: 999,
                  fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
                  fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em',
                  color: '#0a0812', background: h.a, animation: 'pulseGlow 2s ease-in-out infinite',
                  flexShrink: 0,
                }}>
                  <span style={{ display: 'flex', gap: 1.5, alignItems: 'flex-end', height: 8 }}>
                    {[0, 1, 2].map(b => (
                      <span key={b} style={{
                        width: 2, height: 8, background: '#0a0812', borderRadius: 1,
                        transformOrigin: 'bottom',
                        animation: `barPulse ${0.6 + b * 0.2}s ease-in-out infinite`,
                      }} />
                    ))}
                  </span>
                  Playing
                </span>
              )}

              {canKick && (
                <button
                  onClick={() => onRemoveFromQueue(uid)}
                  title={`Remove ${name}`}
                  style={{
                    position: 'absolute', right: 8, width: 22, height: 22, borderRadius: '50%',
                    display: 'grid', placeItems: 'center', color: 'var(--rose)',
                    background: 'rgba(251,113,133,0.14)', border: '1px solid rgba(251,113,133,0.4)',
                    opacity: 0, transition: 'opacity .14s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                  onMouseLeave={e => (e.currentTarget.style.opacity = '0')}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* Actions */}
      <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button
          onClick={inQueue ? onLeave : onJoin}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            fontWeight: 600, fontSize: 13, letterSpacing: '-0.01em',
            padding: '8px 14px', borderRadius: 999, width: '100%', cursor: 'pointer',
            ...(inQueue
              ? {
                  color: 'var(--text)', background: 'rgba(168,134,255,0.08)',
                  border: '1px solid var(--hairline)',
                }
              : {
                  color: '#0a0812',
                  background: `linear-gradient(135deg, ${h.a}, ${h.a2})`,
                  boxShadow: `0 0 calc(12px * var(--glow)) ${hexA(h.a, 0.55)}`,
                  border: 'none',
                }),
            transition: 'all .18s cubic-bezier(.2,.7,.2,1)',
          }}
        >
          {inQueue ? (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2v-2"/><path d="M18 12H9M15 9l3 3-3 3"/></svg>
              Leave Queue
            </>
          ) : (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6z"/></svg>
              Join Queue
            </>
          )}
        </button>
        <button
          onClick={onAddTrack}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            fontWeight: 600, fontSize: 13, letterSpacing: '-0.01em',
            padding: '8px 14px', borderRadius: 999, width: '100%', cursor: 'pointer',
            color: h.a, background: 'transparent',
            border: `1px solid ${h.a}`,
            transition: 'all .18s cubic-bezier(.2,.7,.2,1)',
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          Add Track
        </button>
      </div>
    </div>
  )
}
