'use client'

import type { NowPlaying as NowPlayingType, VoteCounts } from '@/lib/partykit/types'
import { hexA, userColor } from '@/lib/booth'

interface NowPlayingProps {
  nowPlaying: NowPlayingType | null
  votes: VoteCounts
  myVote: 'woot' | 'meh' | 'grab' | null
  isDj: boolean
  h: { a: string; a2: string }
  onVote: (v: 'woot' | 'meh' | 'grab') => void
}

export function NowPlaying({ nowPlaying, votes, myVote, isDj, h, onVote }: NowPlayingProps) {
  if (!nowPlaying) return null

  const djCol = userColor(nowPlaying.djUsername)
  const djInitial = nowPlaying.djUsername.replace(/[^a-z0-9]/gi, '').slice(0, 1).toUpperCase() || '?'

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px',
      borderRadius: 'var(--r-lg)', flexWrap: 'wrap',
      background: 'rgba(16,16,32,var(--panel-alpha))',
      border: '1px solid var(--hairline)',
    }}>
      {/* Track icon chip */}
      <span style={{
        width: 46, height: 46, borderRadius: 10, flexShrink: 0,
        display: 'grid', placeItems: 'center',
        background: `linear-gradient(140deg, ${h.a}, ${h.a2})`,
        boxShadow: `0 0 18px ${hexA(h.a, 0.5)}`,
      }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0a0812" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="7" cy="18" r="2.4"/><circle cx="18" cy="16" r="2.4"/>
          <path d="M9.4 18V6l10.6-2v12"/>
        </svg>
      </span>

      {/* Track info */}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{
          fontSize: 10.5,
          fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
          letterSpacing: '0.1em', textTransform: 'uppercase',
          color: h.a, marginBottom: 3,
        }}>Now playing</div>
        <div style={{
          fontSize: 16.5, fontWeight: 700, letterSpacing: '-0.02em',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>{nowPlaying.title}</div>
        <div style={{
          fontSize: 12.5, color: 'var(--text-2)', marginTop: 2,
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          spun by
          <span style={{
            width: 16, height: 16, borderRadius: '32%', display: 'inline-grid', placeItems: 'center',
            fontWeight: 700, fontSize: 7, color: '#0a0812',
            background: `linear-gradient(140deg, ${djCol}, ${hexA(djCol, 0.55)})`,
          }}>{djInitial}</span>
          <span style={{ color: djCol, fontWeight: 600 }}>{nowPlaying.djUsername}</span>
        </div>
      </div>

      {/* Vote buttons */}
      <div style={{ display: 'flex', gap: 9 }}>
        <VoteBtn
          kind="woot" label="Woot" count={votes.woots} color="var(--green)"
          active={myVote === 'woot'} disabled={isDj}
          icon={<ThumbUp />} onClick={() => onVote('woot')}
        />
        <VoteBtn
          kind="grab" label="Grab" count={votes.grabs} color="var(--purple)"
          active={myVote === 'grab'} disabled={isDj}
          icon={<Star />} onClick={() => onVote('grab')}
        />
        <VoteBtn
          kind="meh" label="Meh" count={votes.mehs} color="var(--rose)"
          active={myVote === 'meh'} disabled={isDj}
          icon={<ThumbDown />} onClick={() => onVote('meh')}
        />
      </div>
    </div>
  )
}

function VoteBtn({ kind, icon, label, count, color, active, disabled, onClick }: {
  kind: string; icon: React.ReactNode; label: string; count: number
  color: string; active: boolean; disabled: boolean; onClick: () => void
}) {
  const colorHex = color.startsWith('var') ? { 'var(--green)': '#4ade80', 'var(--purple)': '#a855f7', 'var(--rose)': '#fb7185' }[color] ?? '#a855f7' : color
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
        padding: '9px 16px', borderRadius: 14, minWidth: 70,
        transition: 'all .16s cubic-bezier(.2,.7,.2,1)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        color: active ? color : disabled ? 'var(--text-3)' : 'var(--text-2)',
        background: active ? hexA(colorHex, 0.16) : 'rgba(8,8,18,0.4)',
        border: `1px solid ${active ? color : 'var(--hairline-2)'}`,
        boxShadow: active ? `0 0 calc(18px * var(--glow)) ${hexA(colorHex, 0.5)}` : 'none',
        transform: active ? 'translateY(-2px)' : 'none',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <span style={{ display: 'flex', transform: active ? 'scale(1.1)' : 'scale(1)', transition: 'transform .16s' }}>{icon}</span>
      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.02em' }}>{label}</span>
      <span style={{
        fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
        fontSize: 13, fontWeight: 700, color: active ? color : 'var(--text)',
      }}>{count}</span>
    </button>
  )
}

function ThumbUp() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 11v9H4a1 1 0 01-1-1v-7a1 1 0 011-1h3z"/><path d="M7 11l4-7a2 2 0 012 1.5V9h5.5a2 2 0 012 2.4l-1.3 6A2 2 0 0118.2 19H7"/></svg>
}
function ThumbDown() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 13V4h3a1 1 0 011 1v7a1 1 0 01-1 1h-3z"/><path d="M17 13l-4 7a2 2 0 01-2-1.5V15H5.5a2 2 0 01-2-2.4l1.3-6A2 2 0 015.8 5H17"/></svg>
}
function Star() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4l2.3 4.9 5.2.7-3.8 3.7.9 5.2-4.6-2.5-4.6 2.5.9-5.2L4.5 9.6l5.2-.7z"/></svg>
}
