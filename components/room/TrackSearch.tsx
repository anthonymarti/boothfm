'use client'

import { useEffect, useRef, useState } from 'react'
import { hexA } from '@/lib/booth'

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
  h: { a: string; a2: string }
}

function formatDuration(secs: number) {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function TrackSearch({ onSelect, onClose, h }: TrackSearchProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [focus, setFocus] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus() }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setSearched(true)
    const res = await fetch(`/api/youtube?q=${encodeURIComponent(query)}`)
    const data = await res.json()
    setResults(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 100, display: 'grid', placeItems: 'start center',
        paddingTop: '8vh', background: 'rgba(4,4,10,0.7)', backdropFilter: 'blur(6px)',
        animation: 'fadeIn .18s ease',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="scale-in"
        style={{
          width: 'min(620px, 92vw)', maxHeight: '82vh', display: 'flex', flexDirection: 'column',
          background: 'rgba(16,16,32,0.92)', backdropFilter: 'blur(20px)',
          border: `1px solid ${hexA(h.a, 0.3)}`, borderRadius: 'var(--r-xl)',
          boxShadow: `0 0 60px ${hexA(h.a, 0.25)}, 0 30px 80px rgba(0,0,0,0.6)`, overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid var(--hairline)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={h.a} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="7" cy="18" r="2.4"/><circle cx="18" cy="16" r="2.4"/><path d="M9.4 18V6l10.6-2v12"/></svg>
              <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>Add a track</h2>
            </div>
            <button
              onClick={onClose}
              style={{
                width: 30, height: 30, borderRadius: '50%', display: 'grid', placeItems: 'center',
                color: 'var(--text-3)', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--hairline)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          </div>

          <form onSubmit={handleSearch}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: 'rgba(8,8,18,0.6)', borderRadius: 'var(--r)',
              border: `1px solid ${focus ? 'var(--accent)' : 'var(--hairline-2)'}`,
              boxShadow: focus ? '0 0 0 3px rgba(168,85,247,0.14)' : 'none',
              padding: '0 13px', transition: 'all .16s ease',
            }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={focus ? 'var(--accent)' : 'var(--text-3)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onFocus={() => setFocus(true)}
                onBlur={() => setFocus(false)}
                placeholder="Search YouTube for a track…"
                style={{
                  flex: 1, background: 'none', border: 'none', outline: 'none',
                  color: 'var(--text)', fontSize: 15, padding: '13px 0', letterSpacing: '-0.01em', minWidth: 0,
                }}
              />
              {loading && (
                <span style={{
                  width: 15, height: 15, borderRadius: '50%',
                  border: `2px solid ${hexA(h.a, 0.2)}`, borderTopColor: h.a,
                  animation: 'spin .7s linear infinite', display: 'inline-block', flexShrink: 0,
                }} />
              )}
            </div>
          </form>
        </div>

        {/* Results */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 10 }}>
          {loading && Array.from({ length: 5 }).map((_, i) => <ResultSkeleton key={i} />)}

          {!loading && searched && results.length === 0 && (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-2)' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ marginBottom: 12 }}><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
              <div style={{ fontSize: 15, fontWeight: 600 }}>No results for “{query}”</div>
              <div style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 4 }}>Try a different artist or track name.</div>
            </div>
          )}

          {!loading && !searched && (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-2)' }}>
              <div style={{ fontSize: 15, fontWeight: 600 }}>Search for a track to add</div>
              <div style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 4 }}>Type an artist or song name above.</div>
            </div>
          )}

          {!loading && results.map((r, i) => (
            <ResultRow key={r.videoId} r={r} h={h} onAdd={() => onSelect(r)} delay={i * 35} formatDuration={formatDuration} />
          ))}
        </div>

        {/* Footer */}
        <div style={{
          padding: '10px 16px', borderTop: '1px solid var(--hairline)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ fontSize: 11.5, color: 'var(--text-3)', fontFamily: 'var(--font-mono-space, "Space Mono", monospace)' }}>
            ↑↓ to browse · esc to close
          </span>
          <span style={{ fontSize: 11.5, color: 'var(--text-3)' }}>{results.length} results</span>
        </div>
      </div>
    </div>
  )
}

function ResultRow({ r, h, onAdd, delay, formatDuration }: {
  r: SearchResult; h: { a: string; a2: string }; onAdd: () => void; delay: number
  formatDuration: (s: number) => string
}) {
  const [hover, setHover] = useState(false)
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onAdd}
      className="fade-up"
      style={{
        display: 'flex', alignItems: 'center', gap: 13, padding: 10, borderRadius: 13, cursor: 'pointer',
        animationDelay: `${delay}ms`,
        background: hover ? hexA(h.a, 0.08) : 'transparent',
        border: `1px solid ${hover ? hexA(h.a, 0.3) : 'transparent'}`,
        transition: 'all .14s ease',
      }}
    >
      <div style={{
        width: 96, height: 54, borderRadius: 8, flexShrink: 0, position: 'relative', overflow: 'hidden',
        background: `repeating-linear-gradient(135deg, rgba(168,134,255,0.05) 0 12px, rgba(8,8,18,0) 12px 24px), #0a0a16`,
      }}>
        {r.thumbnail
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={r.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill={hexA(h.a2, 0.9)} stroke="none" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>
            </div>}
        <span style={{
          position: 'absolute', bottom: 4, right: 4,
          fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 10,
          padding: '1px 5px', borderRadius: 4, background: 'rgba(0,0,0,0.7)', color: '#fff',
        }}>{formatDuration(r.duration)}</span>
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 14, fontWeight: 600, color: 'var(--text)', lineHeight: 1.35, marginBottom: 4,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>{r.title}</div>
        <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{r.channel}</div>
      </div>

      <span style={{
        flexShrink: 0, width: 34, height: 34, borderRadius: '50%', display: 'grid', placeItems: 'center',
        color: hover ? '#0a0812' : h.a,
        background: hover ? h.a : hexA(h.a, 0.12),
        border: `1px solid ${hexA(h.a, 0.35)}`,
        boxShadow: hover ? `0 0 16px ${hexA(h.a, 0.5)}` : 'none',
        transition: 'all .14s ease',
      }}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
      </span>
    </div>
  )
}

function ResultSkeleton() {
  return (
    <div style={{ display: 'flex', gap: 13, padding: 10, alignItems: 'center' }}>
      <div className="skeleton" style={{ width: 96, height: 54, borderRadius: 8, flexShrink: 0 }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="skeleton" style={{ height: 12, width: '85%' }} />
        <div className="skeleton" style={{ height: 10, width: '45%' }} />
      </div>
    </div>
  )
}
