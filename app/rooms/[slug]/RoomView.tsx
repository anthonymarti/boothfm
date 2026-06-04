'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRoom } from '@/hooks/useRoom'
import { VideoPlayer } from '@/components/room/VideoPlayer'
import { NowPlaying } from '@/components/room/NowPlaying'
import { VoteBar } from '@/components/room/VoteBar'
import { DJQueue } from '@/components/room/DJQueue'
import { ChatPanel } from '@/components/room/ChatPanel'
import { TrackSearch } from '@/components/room/TrackSearch'
import { PlayerErrorBoundary } from '@/components/room/PlayerErrorBoundary'
import { Badge } from '@/components/ui/badge'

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

  const inQueue = state.djQueue.includes(userId)
  const isDj = state.nowPlaying?.djUserId === userId
  const myMember = state.members.get(userId)
  const canModerate = ['host', 'co-host', 'bouncer'].includes(myMember?.role ?? '')

  function handleSendChat(content: string) {
    send({ type: 'CHAT', content })
  }

  function handleVote(vote: 'woot' | 'meh' | 'grab') {
    send({ type: 'VOTE', vote })
  }

  function handleJoinQueue() {
    send({ type: 'QUEUE_JOIN' })
  }

  function handleLeaveQueue() {
    send({ type: 'QUEUE_LEAVE' })
  }

  function handleTrackSelected(result: { videoId: string; title: string; duration: number }) {
    send({ type: 'QUEUE_ADD', videoId: result.videoId, title: result.title, duration: result.duration })
    setShowSearch(false)
  }

  function handleTrackEnded() {
    send({ type: 'REQUEST_ADVANCE' })
  }

  function handleSkip() {
    send({ type: 'SKIP' })
  }

  function handleRemoveFromQueue(targetUserId: string) {
    send({ type: 'QUEUE_REMOVE', targetUserId })
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Header */}
      <header className="border-b px-4 py-2 flex items-center gap-3 flex-shrink-0">
        <Link href="/rooms" className="text-lg font-bold">Booth</Link>
        <span className="text-muted-foreground">/</span>
        <span className="font-medium truncate">{room.name}</span>
        <div className="ml-auto flex items-center gap-2">
          {!state.connected && (
            <Badge variant="destructive" className="text-xs">Reconnecting…</Badge>
          )}
          <span className="text-xs text-muted-foreground">
            {state.members.size} online
          </span>
          {canModerate && state.nowPlaying && (
            <button
              onClick={handleSkip}
              className="text-xs text-destructive hover:underline"
            >
              Skip
            </button>
          )}
          <span className="text-sm font-medium">{username}</span>
        </div>
      </header>

      {/* Welcome message */}
      {room.welcome_message && (
        <div className="px-4 py-1.5 bg-muted/30 text-xs text-muted-foreground border-b">
          {room.welcome_message}
        </div>
      )}

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: video + controls */}
        <div className="flex flex-col flex-1 min-w-0">
          <PlayerErrorBoundary>
            <VideoPlayer
              nowPlaying={state.nowPlaying}
              serverTimeOffset={state.serverTimeOffset}
              onEnded={handleTrackEnded}
            />
          </PlayerErrorBoundary>
          <NowPlaying nowPlaying={state.nowPlaying} />
          <VoteBar
            votes={state.votes}
            myVote={state.myVote}
            isPlaying={!!state.nowPlaying}
            isDj={isDj}
            onVote={handleVote}
          />
          {/* User list */}
          <div className="flex-1 overflow-y-auto px-4 py-2 border-t">
            <p className="text-xs text-muted-foreground mb-1">Audience ({state.members.size})</p>
            <div className="flex flex-wrap gap-2">
              {Array.from(state.members.values()).map(m => (
                <span key={m.userId} className="text-xs bg-muted rounded px-1.5 py-0.5">
                  {m.username}
                  {m.role !== 'audience' && (
                    <span className="ml-1 text-muted-foreground">({m.role})</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right sidebar: DJ Queue + Chat */}
        <div className="w-72 flex-shrink-0 border-l flex flex-col">
          <div className="h-56 border-b flex-shrink-0">
            <DJQueue
              djQueue={state.djQueue}
              members={state.members}
              nowPlayingDjId={state.nowPlaying?.djUserId ?? null}
              userId={userId}
              canModerate={canModerate}
              inQueue={inQueue}
              onJoin={handleJoinQueue}
              onLeave={handleLeaveQueue}
              onAddTrack={() => setShowSearch(true)}
              onRemoveFromQueue={handleRemoveFromQueue}
            />
          </div>
          <div className="flex-1 overflow-hidden">
            <ChatPanel messages={state.messages} onSend={handleSendChat} />
          </div>
        </div>
      </div>

      {showSearch && (
        <TrackSearch
          onSelect={handleTrackSelected}
          onClose={() => setShowSearch(false)}
        />
      )}
    </div>
  )
}
