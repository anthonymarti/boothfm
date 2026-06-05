'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRoom } from '@/hooks/useRoom'
import { VideoPlayer } from '@/components/room/VideoPlayer'
import { NowPlaying } from '@/components/room/NowPlaying'
import { DJQueue } from '@/components/room/DJQueue'
import { ChatPanel } from '@/components/room/ChatPanel'
import { TrackSearch } from '@/components/room/TrackSearch'
import { PlayerErrorBoundary } from '@/components/room/PlayerErrorBoundary'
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

  const inQueue = state.djQueue.includes(userId)
  const isDj = state.nowPlaying?.djUserId === userId
  const myMember = state.members.get(userId)
  const canModerate = ['host', 'co-host', 'bouncer'].includes(myMember?.role ?? '')

  function handleSendChat(content: string) { send({ type: 'CHAT', content }) }
  function handleVote(vote: 'woot' | 'meh' | 'grab') { send({ type: 'VOTE', vote }) }
  function handleJoinQueue() { send({ type: 'QUEUE_JOIN' }) }
  function handleLeaveQueue() { send({ type: 'QUEUE_LEAVE' }) }
  function handleTrackSelected(result: { videoId: string; title: string; duration: number }) {
    send({ type: 'QUEUE_ADD', videoId: result.videoId, title: result.title, duration: result.duration })
    setShowSearch(false)
  }
  function handleTrackEnded() { send({ type: 'REQUEST_ADVANCE' }) }
  function handleSkip() { send({ type: 'SKIP' }) }
  function handleRemoveFromQueue(targetUserId: string) { send({ type: 'QUEUE_REMOVE', targetUserId }) }

  const userCol = userColor(username)
  const userInitial = username.replace(/[^a-z0-9]/gi, '').slice(0, 1).toUpperCase() || '?'

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', '--accent': h.a, '--accent-2': h.a2 } as React.CSSProperties}>
      {/* ── HEADER ── */}
      <header style={{
        display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px',
        borderBottom: '1px solid var(--hairline)',
        background: 'rgba(8,8,16,0.8)', backdropFilter: 'blur(14px)', zIndex: 20,
        flexShrink: 0,
      }}>
        <Link href="/rooms" style={{ display: 'flex', alignItems: 'center', gap: 9, color: 'var(--text-3)' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
        </Link>
        <Link href="/" style={{ display: 'flex' }}><Wordmark size={21} /></Link>

        <div style={{ width: 1, height: 24, background: 'var(--hairline-2)' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{
            width: 9, height: 9, borderRadius: '50%', flexShrink: 0,
            background: h.a, boxShadow: `0 0 10px ${h.a}`,
            animation: 'dotPulse 1.6s infinite',
          }} />
          <h1 style={{
            fontSize: 16.5, fontWeight: 700, letterSpacing: '-0.02em',
            margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            color: 'var(--text)',
          }}>{room.name}</h1>
        </div>

        {!state.connected && (
          <span className="fade-in" style={{
            display: 'flex', alignItems: 'center', gap: 7, padding: '6px 12px', borderRadius: 999,
            background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.4)',
            color: 'var(--amber)', fontSize: 12.5, fontWeight: 600, flexShrink: 0,
          }}>
            <span style={{
              width: 12, height: 12, borderRadius: '50%',
              border: '2px solid rgba(251,191,36,0.33)', borderTopColor: 'var(--amber)',
              animation: 'spin .7s linear infinite', display: 'inline-block',
            }} />
            Reconnecting…
          </span>
        )}

        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 5, flexShrink: 0,
          fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
          fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
          padding: '4px 9px', borderRadius: 999,
          color: h.a,
          background: hexA(h.a, 0.12), border: `1px solid ${hexA(h.a, 0.32)}`,
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0111 0"/>
            <path d="M16 5.2a3.2 3.2 0 010 5.6M16.5 19a5.5 5.5 0 00-2.2-4.4"/>
          </svg>
          {state.members.size} online
        </span>

        {canModerate && state.nowPlaying && (
          <button
            onClick={handleSkip}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              fontWeight: 600, fontSize: 13, letterSpacing: '-0.01em',
              padding: '8px 14px', borderRadius: 999, flexShrink: 0,
              color: h.a, background: 'transparent',
              border: `1px solid ${h.a}`,
              transition: 'all .18s cubic-bezier(.2,.7,.2,1)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 5v14l9-7z"/><path d="M16 5v14"/></svg>
            Skip
          </button>
        )}

        {/* Current user chip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, paddingLeft: 4, flexShrink: 0 }}>
          <span style={{
            width: 30, height: 30, borderRadius: '32%', display: 'grid', placeItems: 'center',
            fontWeight: 700, fontSize: 12, color: '#0a0812',
            background: `linear-gradient(140deg, ${userCol}, ${hexA(userCol, 0.55)})`,
            boxShadow: `0 0 0 2px var(--bg), 0 0 0 3px ${userCol}`,
          }}>{userInitial}</span>
          <div style={{ lineHeight: 1.1 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{username}</div>
            <div style={{
              fontSize: 10.5, color: canModerate ? h.a : 'var(--text-3)',
              fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
              textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>{myMember?.role ?? 'listener'}</div>
          </div>
        </div>
      </header>

      {/* ── MAIN LAYOUT ── */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0, minWidth: 1010, overflow: 'hidden' }}>
        {/* LEFT: stage */}
        <section style={{
          flex: 1, minWidth: 0, padding: '20px 22px',
          display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto',
        }}>
          {/* Video stage */}
          <PlayerErrorBoundary>
            <div style={{
              position: 'relative', width: '100%', aspectRatio: '16/9',
              borderRadius: 'var(--r-lg)', overflow: 'hidden',
              border: state.nowPlaying ? `1px solid ${hexA(h.a, 0.3)}` : '1px solid var(--hairline)',
              boxShadow: state.nowPlaying ? `0 0 calc(40px * var(--glow)) ${hexA(h.a, 0.18)}` : 'none',
              background: '#06060e',
            }}>
              {!state.nowPlaying ? (
                <div style={{
                  position: 'absolute', inset: 0, display: 'grid', placeItems: 'center',
                  background: `repeating-linear-gradient(135deg, rgba(168,134,255,0.05) 0 12px, rgba(8,8,18,0) 12px 24px), #0a0a16`,
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{
                      width: 64, height: 64, borderRadius: '50%', margin: '0 auto 16px',
                      display: 'grid', placeItems: 'center',
                      background: 'rgba(168,134,255,0.06)', border: '1px solid var(--hairline-2)',
                    }}>
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="7" cy="18" r="2.4"/><circle cx="18" cy="16" r="2.4"/>
                        <path d="M9.4 18V6l10.6-2v12"/>
                      </svg>
                    </div>
                    <div style={{ fontSize: 17, fontWeight: 600, color: 'var(--text-2)', marginBottom: 5 }}>
                      No track playing
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-3)' }}>
                      Join the queue and add a track to get the floor moving.
                    </div>
                  </div>
                </div>
              ) : (
                <VideoPlayer
                  nowPlaying={state.nowPlaying}
                  serverTimeOffset={state.serverTimeOffset}
                  onEnded={handleTrackEnded}
                />
              )}
            </div>
          </PlayerErrorBoundary>

          {/* Now playing + votes */}
          <NowPlaying
            nowPlaying={state.nowPlaying}
            votes={state.votes}
            myVote={state.myVote}
            isDj={isDj}
            h={h}
            onVote={handleVote}
          />

          {/* Audience strip */}
          <div style={{ marginTop: 'auto', paddingTop: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 11 }}>
              <span style={{
                fontSize: 11,
                fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
                letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-3)',
              }}>In the room</span>
              <span style={{ flex: 1, height: 1, background: 'var(--hairline)' }} />
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
                fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
                padding: '4px 9px', borderRadius: 999,
                color: h.a, background: hexA(h.a, 0.12), border: `1px solid ${hexA(h.a, 0.32)}`,
              }}>{state.members.size}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {Array.from(state.members.values()).map(m => {
                const col = userColor(m.username)
                const initial = m.username.replace(/[^a-z0-9]/gi, '').slice(0, 1).toUpperCase() || '?'
                const isMe = m.userId === userId
                return (
                  <span key={m.userId} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 7,
                    padding: '5px 11px 5px 5px', borderRadius: 999,
                    background: isMe ? hexA('#a855f7', 0.14) : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${isMe ? 'var(--accent)' : 'var(--hairline)'}`,
                    fontSize: 12.5,
                  }}>
                    <span style={{
                      width: 20, height: 20, borderRadius: '32%', display: 'grid', placeItems: 'center',
                      fontWeight: 700, fontSize: 8, color: '#0a0812',
                      background: `linear-gradient(140deg, ${col}, ${hexA(col, 0.55)})`,
                    }}>{initial}</span>
                    <span style={{ fontWeight: isMe ? 700 : 500, color: isMe ? 'var(--text)' : 'var(--text-2)' }}>
                      {m.username}
                    </span>
                    {m.role !== 'audience' && (
                      <span style={{
                        fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
                        fontSize: 9.5, color: 'var(--text-3)', textTransform: 'uppercase',
                      }}>({m.role})</span>
                    )}
                  </span>
                )
              })}
            </div>
          </div>
        </section>

        {/* RIGHT: sidebar */}
        <aside style={{
          width: 300, flexShrink: 0,
          borderLeft: '1px solid var(--hairline)',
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
