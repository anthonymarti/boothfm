'use client'

import type { VoteCounts } from '@/lib/partykit/types'
import { Button } from '@/components/ui/button'

interface VoteBarProps {
  votes: VoteCounts
  myVote: 'woot' | 'meh' | 'grab' | null
  isPlaying: boolean
  isDj: boolean
  onVote: (vote: 'woot' | 'meh' | 'grab') => void
}

export function VoteBar({ votes, myVote, isPlaying, isDj, onVote }: VoteBarProps) {
  const disabled = !isPlaying || isDj

  return (
    <div className="flex items-center gap-2 px-4 py-2 border-t">
      <Button
        size="sm"
        variant={myVote === 'woot' ? 'default' : 'outline'}
        disabled={disabled}
        onClick={() => onVote('woot')}
        className="gap-1"
      >
        👍 {votes.woots}
      </Button>
      <Button
        size="sm"
        variant={myVote === 'grab' ? 'default' : 'outline'}
        disabled={disabled}
        onClick={() => onVote('grab')}
        className="gap-1"
      >
        ⭐ {votes.grabs}
      </Button>
      <Button
        size="sm"
        variant={myVote === 'meh' ? 'destructive' : 'outline'}
        disabled={disabled}
        onClick={() => onVote('meh')}
        className="gap-1"
      >
        👎 {votes.mehs}
      </Button>
    </div>
  )
}
