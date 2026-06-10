'use client'

import { useState } from 'react'
import { hexA } from '@/lib/booth'
import { Avatar } from '@/components/booth/Avatar'
import type { Hue } from '@/components/room/ClubScene'

export interface EmoteDef { e: string; label: string; energy: number }

export const EMOTES: EmoteDef[] = [
  { e: '🔥', label: 'Hype', energy: 13 },
  { e: '🙌', label: 'Hands', energy: 9 },
  { e: '💜', label: 'Love', energy: 7 },
  { e: '⚡', label: 'Bolt', energy: 11 },
]

interface EmoteBarProps {
  h: Hue
  username: string
  level: number
  xp: number
  roomPlaying: boolean
  onEmote: (em: EmoteDef) => void
  onShuffle: () => void
}

export function EmoteBar({ h, username, level, xp, roomPlaying, onEmote, onShuffle }: EmoteBarProps) {
  const xpInto = xp % 100
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      {/* your level */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 9, padding: '7px 12px 7px 8px', borderRadius: 999,
        background: 'rgba(16,16,32,var(--panel-alpha))', border: '1px solid var(--hairline-2)', flexShrink: 0,
      }}>
        <Avatar name={username} color="var(--accent)" size={26} ring />
        <div style={{ lineHeight: 1.15 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 12.5, fontWeight: 700 }}>{username}</span>
            <span style={{ fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 10, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Lv {level}</span>
          </div>
          <div style={{ width: 118, height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.09)', marginTop: 3, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${xpInto}%`, background: `linear-gradient(90deg, ${h.a}, ${h.a2})`, boxShadow: `0 0 8px ${hexA(h.a, 0.7)}`, transition: 'width .4s ease' }} />
          </div>
        </div>
      </div>

      <span style={{ fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 9.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-3)', flexShrink: 0 }}>react</span>

      {/* emote buttons */}
      <div style={{ display: 'flex', gap: 7 }}>
        {EMOTES.map(em => <EmoteBtn key={em.e} em={em} h={h} disabled={!roomPlaying} onClick={() => onEmote(em)} />)}
      </div>

      <div style={{ flex: 1 }} />

      {/* change your move */}
      <button
        onClick={onShuffle}
        disabled={!roomPlaying}
        title="Change your dance"
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 13px', borderRadius: 999,
          fontSize: 12, fontWeight: 600, color: roomPlaying ? 'var(--accent)' : 'var(--text-3)',
          background: hexA(h.a, 0.1), border: `1px solid ${hexA(h.a, 0.35)}`, opacity: roomPlaying ? 1 : 0.5,
          transition: 'all .15s ease', flexShrink: 0, cursor: roomPlaying ? 'pointer' : 'not-allowed',
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6z" /></svg>
        My move
      </button>
    </div>
  )
}

function EmoteBtn({ em, h, onClick, disabled }: { em: EmoteDef; h: Hue; onClick: () => void; disabled: boolean }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      title={em.label}
      style={{
        width: 40, height: 40, borderRadius: 12, display: 'grid', placeItems: 'center', fontSize: 19,
        background: hover && !disabled ? hexA(h.a, 0.16) : 'rgba(8,8,18,0.5)',
        border: `1px solid ${hover && !disabled ? h.a : 'var(--hairline-2)'}`,
        boxShadow: hover && !disabled ? `0 0 16px ${hexA(h.a, 0.5)}` : 'none',
        transform: hover && !disabled ? 'translateY(-2px)' : 'none', opacity: disabled ? 0.4 : 1,
        transition: 'all .15s cubic-bezier(.2,.7,.2,1)', cursor: disabled ? 'not-allowed' : 'pointer',
      }}
    >
      {em.e}
    </button>
  )
}
