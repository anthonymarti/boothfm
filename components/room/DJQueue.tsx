'use client'

import type { Member } from '@/lib/partykit/types'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'

interface DJQueueProps {
  djQueue: string[]
  members: Map<string, Member>
  nowPlayingDjId: string | null
  userId: string
  inQueue: boolean
  onJoin: () => void
  onLeave: () => void
  onAddTrack: () => void
}

export function DJQueue({
  djQueue,
  members,
  nowPlayingDjId,
  userId,
  inQueue,
  onJoin,
  onLeave,
  onAddTrack,
}: DJQueueProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b flex items-center justify-between">
        <span className="text-sm font-semibold">DJ Queue</span>
        <span className="text-xs text-muted-foreground">{djQueue.length} DJ{djQueue.length !== 1 ? 's' : ''}</span>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {djQueue.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">
              No DJs in queue. Join up!
            </p>
          )}
          {djQueue.map((uid, i) => {
            const m = members.get(uid)
            const isPlaying = uid === nowPlayingDjId
            const isMe = uid === userId
            return (
              <div
                key={uid}
                className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-sm ${isPlaying ? 'bg-primary/10' : ''}`}
              >
                <span className="text-xs text-muted-foreground w-4">{i + 1}</span>
                <span className="flex-1 truncate font-medium">{m?.username ?? uid}</span>
                {isPlaying && <Badge variant="secondary" className="text-xs">playing</Badge>}
                {isMe && !isPlaying && <Badge variant="outline" className="text-xs">you</Badge>}
              </div>
            )
          })}
        </div>
      </ScrollArea>

      <div className="p-3 border-t space-y-2">
        {inQueue ? (
          <>
            <Button size="sm" className="w-full" onClick={onAddTrack}>
              + Add Track
            </Button>
            <Button size="sm" variant="outline" className="w-full" onClick={onLeave}>
              Leave Queue
            </Button>
          </>
        ) : (
          <Button size="sm" className="w-full" onClick={onJoin}>
            Join Queue
          </Button>
        )}
      </div>
    </div>
  )
}
