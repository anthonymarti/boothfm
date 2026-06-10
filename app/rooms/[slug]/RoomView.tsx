'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useRoom } from '@/hooks/useRoom'
import { useFloorGame } from '@/hooks/useFloorGame'
import { VideoPlayer } from '@/components/room/VideoPlayer'
import { NowPlaying } from '@/components/room/NowPlaying'
import { DJQueue } from '@/components/room/DJQueue'
import { ChatPanel } from '@/components/room/ChatPanel'
import { TrackSearch } from '@/components/room/TrackSearch'
import { PlayerErrorBoundary } from '@/components/room/PlayerErrorBoundary'
import { ClubScene } from '@/components/room/ClubScene'
import { EmoteBar } from '@/components/room/EmoteBar'
import { Wordmark } from '@/components/booth/Wordmark'
import { slugHue, HUES, hexA, userColor } from '@/lib/booth'

interface Room {
  id: string
  slug: string
  name: string
  description: string | null
  welcome_message: string | null
}

interface RoomViewProps {
  room: Room
  userId: string
  username: string
}

export function RoomView({ room, userId, username }: RoomViewProps) {
  const { state, send } = useRoom({ slug: room.slug, userId })
  const [showSearch, setShowSearch] = useState(false)

  const hueName = slugHue(room.slug)
  const h = HUES[hueName]
  const roomPlaying = !!state.nowPlaying

  // gamified floor state (client-side visual layer)
  const game = useFloorGame({ roomPlaying, h })

  const inQueue = state.djQueue.includes(userId)
  const isDj = state.nowPlaying?.djUserId === userId
  const myMember = state.members.get(userId)
  const canModerate = ['host', 'co-host', 'bouncer'].includes(myMember?.role ?? '')

  const djName = state.nowPlaying?.djUsername ?? '—'
  const dj = { name: djName, color: roomPlaying ? userColor(djName) : h.a }

  // everyone on the floor except me and the current DJ → club dancers
  const audience = useMemo(
    () => Array.from(state.members.values())
      .filter(m => m.userId !== userId && m.username !== djName)
      .map(m => ({ name: m.username, color: userColor(m.username) })),
    [state.members, userId, djName],
  )

  function handleSendChat(content: string) { send({ type: 'CHAT', content }) }

  function handleVote(vote: 'woot' | 'meh' | 'grab') {
    const turningOn = state.myVote !== vote
    game.registerVote(vote, turningOn)
    send({ type: 'VOTE', vote })
  }

  function handleJoinQueue() { send({ type: 'QUEUE_JOIN' }) }
  function handleLeaveQueue() { send({ type: 'QUEUE_LEAVE' }) }
  function handleTrackSelected(result: { videoId: string; title: string; duration: number }) {
    send({ type: 'QUEUE_ADD', videoId: result.videoId, title: result.title, duration: result.duration })
    setShowSearch(false)
  }
  function handleTrackEnded() {
    if (game.hot) game.celebrate() // hot track ended → floor goes wild
    send({ type: 'REQUEST_ADVANCE' })
  }
  function handleSkip() {
    if (game.hot) game.celebrate()
    send({ type: 'SKIP' })
  }
  function handleRemoveFromQueue(targetUserId: string) { send({ type: 'QUEUE_REMOVE', targetUserId }) }

  const userCol = userColor(username)
  const userInitial = username.replace(/[^a-z0-9]/gi, '').slice(0, 1).toUpperCase() || '?'

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', '--accent': h.a, '--accent-2': h.a2 } as React.CSSProperties}>
      {/* ── HEADER ── */}
      <header style={{
        display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px',
        borderBottom: '1px solid var(--hairline)',
        background: 'rgba(8,8,16,0.8)', backdropFilter: 'blur(14px)', zIndex: 20, flexShrink: 0,
      }}>
        <Link href="/rooms" style={{ display: 'flex', alignItems: 'center', gap: 9, color: 'var(--text-3)' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
        </Link>
        <Link href="/" style={{ display: 'flex' }}><Wordmark size={21} /></Link>

        <div style={{ width: 1, height: 24, background: 'var(--hairline-2)' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ width: 9, height: 9, borderRadius: '50%', flexShrink: 0, background: h.a, boxShadow: `0 0 10px ${h.a}`, animation: 'dotPulse 1.6s infinite' }} />
          <h1 style={{ fontSize: 16.5, fontWeight: 700, letterSpacing: '-0.02em', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text)' }}>{room.name}</h1>
        </div>

        {!state.connected && (
          <span className="fade-in" style={{
            display: 'flex', alignItems: 'center', gap: 7, padding: '6px 12px', borderRadius: 999,
            background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.4)',
            color: 'var(--amber)', fontSize: 12.5, fontWeight: 600, flexShrink: 0,
          }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', border: '2px solid rgba(251,191,36,0.33)', borderTopColor: 'var(--amber)', animation: 'spin .7s linear infinite', display: 'inline-block' }} />
            Reconnecting…
          </span>
        )}

        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 5, flexShrink: 0,
          fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
          fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
          padding: '4px 9px', borderRadius: 999, color: h.a, background: hexA(h.a, 0.12), border: `1px solid ${hexA(h.a, 0.32)}`,
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0111 0"/><path d="M16 5.2a3.2 3.2 0 010 5.6M16.5 19a5.5 5.5 0 00-2.2-4.4"/>
          </svg>
          {state.members.size} online
        </span>

        {canModerate && state.nowPlaying && (
          <button
            onClick={handleSkip}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 600, fontSize: 13, letterSpacing: '-0.01em',
              padding: '8px 14px', borderRadius: 999, flexShrink: 0, color: h.a, background: 'transparent',
              border: `1px solid ${h.a}`, transition: 'all .18s cubic-bezier(.2,.7,.2,1)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 5v14l9-7z"/><path d="M16 5v14"/></svg>
            Skip
          </button>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 9, paddingLeft: 4, flexShrink: 0 }}>
          <span style={{
            width: 30, height: 30, borderRadius: '32%', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 12, color: '#0a0812',
            background: `linear-gradient(140deg, ${userCol}, ${hexA(userCol, 0.55)})`, boxShadow: `0 0 0 2px var(--bg), 0 0 0 3px ${userCol}`,
          }}>{userInitial}</span>
          <div style={{ lineHeight: 1.1 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{username}</div>
            <div style={{ fontSize: 10.5, color: canModerate ? h.a : 'var(--text-3)', fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{myMember?.role ?? 'listener'}</div>
          </div>
        </div>
      </header>

      {/* ── MAIN LAYOUT ── */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0, minWidth: 1010, overflow: 'hidden' }}>
        {/* LEFT: the club */}
        <section style={{ flex: 1, minWidth: 0, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 13, minHeight: 0 }}>
          <ClubScene
            h={h}
            roomPlaying={roomPlaying}
            energy={game.energy}
            hot={game.hot}
            dj={dj}
            myVote={state.myVote}
            myMove={game.myMove}
            myLevel={game.level}
            emotes={game.emotes}
            combo={game.combo}
            wild={game.wild}
            audience={audience}
            floorCount={state.members.size}
            video={
              <PlayerErrorBoundary>
                <VideoPlayer
                  fill
                  nowPlaying={state.nowPlaying}
                  serverTimeOffset={state.serverTimeOffset}
                  onEnded={handleTrackEnded}
                />
              </PlayerErrorBoundary>
            }
            style={{ flex: 1, minHeight: 360 }}
          />

          <EmoteBar
            h={h}
            username={username}
            level={game.level}
            xp={game.xp}
            roomPlaying={roomPlaying}
            onEmote={game.reactEmote}
            onShuffle={game.shuffleMove}
          />

          <NowPlaying
            nowPlaying={state.nowPlaying}
            votes={state.votes}
            myVote={state.myVote}
            isDj={isDj}
            h={h}
            onVote={handleVote}
          />
        </section>

        {/* RIGHT: sidebar */}
        <aside style={{
          width: 300, flexShrink: 0, borderLeft: '1px solid var(--hairline)',
          display: 'flex', flexDirection: 'column', minHeight: 0,
          background: 'rgba(12,12,24,0.5)', backdropFilter: 'blur(var(--glass))',
        }}>
          <DJQueue
            djQueue={state.djQueue}
            members={state.members}
            nowPlayingDjId={state.nowPlaying?.djUserId ?? null}
            userId={userId}
            canModerate={canModerate}
            inQueue={inQueue}
            h={h}
            onJoin={handleJoinQueue}
            onLeave={handleLeaveQueue}
            onAddTrack={() => setShowSearch(true)}
            onRemoveFromQueue={handleRemoveFromQueue}
          />
          <ChatPanel
            messages={state.messages}
            onSend={handleSendChat}
            welcome={room.welcome_message}
            h={h}
          />
        </aside>
      </div>

      {showSearch && (
        <TrackSearch
          onSelect={handleTrackSelected}
          onClose={() => setShowSearch(false)}
          h={h}
        />
      )}
    </div>
  )
}
