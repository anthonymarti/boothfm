'use client'

import type { NowPlaying as NowPlayingType } from '@/lib/partykit/types'

interface NowPlayingProps {
  nowPlaying: NowPlayingType | null
}

export function NowPlaying({ nowPlaying }: NowPlayingProps) {
  if (!nowPlaying) {
    return (
      <div className="px-4 py-2 text-sm text-muted-foreground">
        Waiting for a DJ…
      </div>
    )
  }

  return (
    <div className="px-4 py-2 space-y-0.5">
      <p className="text-sm font-medium truncate">{nowPlaying.title}</p>
      <p className="text-xs text-muted-foreground">DJ: {nowPlaying.djUsername}</p>
    </div>
  )
}
