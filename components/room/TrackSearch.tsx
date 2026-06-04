'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'

interface SearchResult {
  videoId: string
  title: string
  channel: string
  thumbnail: string
  duration: number
}

interface TrackSearchProps {
  onSelect: (result: SearchResult) => void
  onClose: () => void
}

function formatDuration(secs: number) {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function TrackSearch({ onSelect, onClose }: TrackSearchProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    const res = await fetch(`/api/youtube?q=${encodeURIComponent(query)}`)
    const data = await res.json()
    setResults(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-background border rounded-lg w-full max-w-md shadow-xl flex flex-col max-h-[80vh]">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h2 className="font-semibold">Search for a track</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>✕</Button>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2 p-3 border-b">
          <Input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search YouTube…"
            autoFocus
            className="flex-1"
          />
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? '…' : 'Search'}
          </Button>
        </form>
        <ScrollArea className="flex-1">
          <div className="divide-y">
            {results.map(r => (
              <button
                key={r.videoId}
                className="w-full text-left flex gap-3 p-3 hover:bg-muted/50 transition-colors"
                onClick={() => onSelect(r)}
              >
                <img src={r.thumbnail} alt="" className="w-16 h-12 object-cover rounded flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-2">{r.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {r.channel} · {formatDuration(r.duration)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
