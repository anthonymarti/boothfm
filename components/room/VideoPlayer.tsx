'use client'

import { useEffect, useRef } from 'react'
import type { NowPlaying } from '@/lib/partykit/types'

interface VideoPlayerProps {
  nowPlaying: NowPlaying | null
  serverTimeOffset: number
  onEnded: () => void
}


export function VideoPlayer({ nowPlaying, serverTimeOffset, onEnded }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YT.Player | null>(null)
  const nowPlayingRef = useRef(nowPlaying)
  const serverTimeOffsetRef = useRef(serverTimeOffset)

  useEffect(() => { nowPlayingRef.current = nowPlaying }, [nowPlaying])
  useEffect(() => { serverTimeOffsetRef.current = serverTimeOffset }, [serverTimeOffset])

  useEffect(() => {
    // Load YouTube IFrame API script once
    if (!document.getElementById('yt-iframe-api')) {
      const script = document.createElement('script')
      script.id = 'yt-iframe-api'
      script.src = 'https://www.youtube.com/iframe_api'
      document.body.appendChild(script)
    }

    function initPlayer() {
      if (!containerRef.current) return
      playerRef.current = new window.YT.Player(containerRef.current, {
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          modestbranding: 1,
          rel: 0,
        },
        events: {
          onReady: () => {
            if (nowPlayingRef.current) {
              seekAndPlay(nowPlayingRef.current)
            }
          },
          onStateChange: (event: YT.OnStateChangeEvent) => {
            // YT.PlayerState.ENDED = 0
            if (event.data === 0) onEnded()
          },
        },
      })
    }

    if (window.YT?.Player) {
      initPlayer()
    } else {
      ;(window as Window & { onYouTubeIframeAPIReady?: () => void }).onYouTubeIframeAPIReady = initPlayer
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // When nowPlaying changes, load new video
  useEffect(() => {
    if (!playerRef.current) return
    if (!nowPlaying) {
      playerRef.current.stopVideo?.()
      return
    }
    seekAndPlay(nowPlaying)
  }, [nowPlaying?.videoId, nowPlaying?.startedAt]) // eslint-disable-line react-hooks/exhaustive-deps

  function seekAndPlay(np: NowPlaying) {
    if (!playerRef.current) return
    const offset = (Date.now() - serverTimeOffsetRef.current - np.startedAt) / 1000
    playerRef.current.loadVideoById({
      videoId: np.videoId,
      startSeconds: Math.max(0, offset),
    })
  }

  return (
    <div className="relative w-full aspect-video bg-black">
      {!nowPlaying && (
        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
          No track playing
        </div>
      )}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  )
}
