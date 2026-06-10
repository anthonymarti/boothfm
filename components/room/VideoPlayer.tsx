'use client'

import { useEffect, useRef } from 'react'
import type { NowPlaying } from '@/lib/partykit/types'

interface VideoPlayerProps {
  nowPlaying: NowPlaying | null
  serverTimeOffset: number
  onEnded: () => void
  /** Fill the parent box (no forced 16:9, no placeholder) — used inside the club LED wall */
  fill?: boolean
}

function callPlayer(player: YT.Player | null, fn: (p: YT.Player) => void) {
  try {
    if (player && typeof player.getPlayerState === 'function') fn(player)
  } catch {}
}

export function VideoPlayer({ nowPlaying, serverTimeOffset, onEnded, fill }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YT.Player | null>(null)
  const nowPlayingRef = useRef(nowPlaying)
  const serverTimeOffsetRef = useRef(serverTimeOffset)
  const onEndedRef = useRef(onEnded)

  useEffect(() => { nowPlayingRef.current = nowPlaying }, [nowPlaying])
  useEffect(() => { serverTimeOffsetRef.current = serverTimeOffset }, [serverTimeOffset])
  useEffect(() => { onEndedRef.current = onEnded }, [onEnded])

  useEffect(() => {
    if (!document.getElementById('yt-iframe-api')) {
      const script = document.createElement('script')
      script.id = 'yt-iframe-api'
      script.src = 'https://www.youtube.com/iframe_api'
      document.body.appendChild(script)
    }

    function initPlayer() {
      if (!containerRef.current) return
      const div = document.createElement('div')
      containerRef.current.appendChild(div)
      playerRef.current = new window.YT.Player(div, {
        width: '100%',
        height: '100%',
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, modestbranding: 1, rel: 0 },
        events: {
          onReady: () => {
            if (nowPlayingRef.current) seekAndPlay(nowPlayingRef.current)
          },
          onStateChange: (event: YT.OnStateChangeEvent) => {
            if (event.data === 0) onEndedRef.current()
          },
        },
      })
    }

    if (window.YT?.Player) {
      initPlayer()
    } else {
      ;(window as Window & { onYouTubeIframeAPIReady?: () => void }).onYouTubeIframeAPIReady = initPlayer
    }

    return () => {
      callPlayer(playerRef.current, p => p.destroy())
      playerRef.current = null
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!nowPlaying) {
      callPlayer(playerRef.current, p => p.stopVideo())
      return
    }
    seekAndPlay(nowPlaying)
  }, [nowPlaying?.videoId, nowPlaying?.startedAt]) // eslint-disable-line react-hooks/exhaustive-deps

  function seekAndPlay(np: NowPlaying) {
    const offset = (Date.now() - serverTimeOffsetRef.current - np.startedAt) / 1000
    callPlayer(playerRef.current, p =>
      p.loadVideoById({ videoId: np.videoId, startSeconds: Math.max(0, offset) })
    )
  }

  return (
    <div className={fill ? 'relative w-full h-full bg-black' : 'relative w-full aspect-video bg-black'}>
      {!fill && !nowPlaying && (
        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
          No track playing
        </div>
      )}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  )
}
