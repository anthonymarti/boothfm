'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Wordmark } from '@/components/booth/Wordmark'

export default function CreateRoomPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [description, setDescription] = useState('')
  const [welcomeMessage, setWelcomeMessage] = useState('')
  const [maxDjs, setMaxDjs] = useState(5)
  const [isPrivate, setIsPrivate] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const [focusSlug, setFocusSlug] = useState(false)
  const [focusDesc, setFocusDesc] = useState(false)
  const [focusWelcome, setFocusWelcome] = useState(false)

  function slugify(s: string) {
    return s.toLowerCase().trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 32)
  }

  function handleNameChange(v: string) {
    setName(v)
    if (!slugTouched) setSlug(slugify(v))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setError(null)
    setLoading(true)
    const res = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name, slug, description,
        welcome_message: welcomeMessage,
        max_djs: maxDjs,
        is_private: isPrivate,
      }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error ?? 'Failed to create room')
      setLoading(false)
    } else {
      router.push(`/rooms/${data.slug}`)
    }
  }

  const inputStyle: React.CSSProperties = {
    flex: 1, background: 'none', border: 'none', outline: 'none',
    color: 'var(--text)', fontSize: 15, padding: '13px 0', letterSpacing: '-0.01em', minWidth: 0,
  }

  const inputBox = (focused: boolean): React.CSSProperties => ({
    display: 'flex', alignItems: 'center', gap: 10,
    background: 'rgba(8,8,18,0.6)', borderRadius: 'var(--r)',
    border: `1px solid ${focused ? 'var(--accent)' : 'var(--hairline-2)'}`,
    boxShadow: focused ? '0 0 0 3px rgba(168,85,247,0.14)' : 'none',
    padding: '0 13px', transition: 'all .16s ease',
  })

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 24px', borderBottom: '1px solid var(--hairline)',
        position: 'sticky', top: 0, zIndex: 20,
        background: 'rgba(8,8,16,0.8)', backdropFilter: 'blur(14px)',
      }}>
        <Link href="/" style={{ display: 'flex' }}><Wordmark size={23} /></Link>
        <Link href="/rooms" style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          fontWeight: 600, fontSize: 13, letterSpacing: '-0.01em',
          padding: '8px 14px', borderRadius: 999,
          color: 'var(--text-2)', background: 'transparent',
          border: '1px solid var(--hairline-2)',
        }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
          Back
        </Link>
      </header>

      <main style={{ maxWidth: 600, margin: '0 auto', padding: '34px 24px 80px' }}>
        <div className="fade-up">
          <div style={{ marginBottom: 26 }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5, marginBottom: 14,
              fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
              fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
              padding: '4px 9px', borderRadius: 999,
              color: 'var(--accent)',
              background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.32)',
              boxShadow: '0 0 calc(14px * var(--glow)) rgba(168,85,247,0.5)',
            }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
              New room
            </span>
            <h1 style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.03em', margin: '0 0 7px' }}>
              Set up your booth
            </h1>
            <p style={{ color: 'var(--text-2)', fontSize: 15, margin: 0 }}>
              You&apos;ll be the host. You can change all of this later.
            </p>
          </div>

          <div style={{
            background: 'rgba(16,16,32,var(--panel-alpha))',
            backdropFilter: 'blur(var(--glass))',
            border: '1px solid var(--hairline)',
            borderRadius: 'var(--r-lg)', padding: 28,
          }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {error && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 9,
                  padding: '11px 14px',
                  background: 'rgba(251,113,133,0.1)', border: '1px solid rgba(251,113,133,0.4)',
                  borderRadius: 'var(--r)', color: 'var(--rose)', fontSize: 13.5,
                }}>
                  {error}
                </div>
              )}

              {/* Room name */}
              <label style={{ display: 'block' }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-2)', letterSpacing: '0.01em', marginBottom: 7 }}>Room name</div>
                <div style={inputBox(false)}>
                  <input
                    type="text"
                    value={name}
                    onChange={e => handleNameChange(e.target.value)}
                    placeholder="e.g. Midnight Frequencies"
                    required
                    autoFocus
                    maxLength={40}
                    style={inputStyle}
                  />
                  <span style={{
                    fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
                    fontSize: 11, color: 'var(--text-3)', flexShrink: 0,
                  }}>{name.length}/40</span>
                </div>
              </label>

              {/* URL slug */}
              <label style={{ display: 'block' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 7 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-2)', letterSpacing: '0.01em' }}>URL slug</span>
                  <span style={{ fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 11, color: 'var(--text-3)' }}>booth.fm/r/</span>
                </div>
                <div style={inputBox(focusSlug)}>
                  <span style={{ fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 13, color: 'var(--text-3)', flexShrink: 0 }}>/r/</span>
                  <input
                    type="text"
                    value={slug}
                    onChange={e => { setSlugTouched(true); setSlug(slugify(e.target.value)) }}
                    onFocus={() => setFocusSlug(true)}
                    onBlur={() => setFocusSlug(false)}
                    placeholder="midnight-frequencies"
                    required
                    style={inputStyle}
                  />
                </div>
                <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-3)' }}>
                  Auto-fills from the name — edit if you like
                </div>
              </label>

              {/* Description */}
              <label style={{ display: 'block' }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-2)', letterSpacing: '0.01em', marginBottom: 7 }}>Description</div>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  onFocus={() => setFocusDesc(true)}
                  onBlur={() => setFocusDesc(false)}
                  rows={3}
                  placeholder="What's the vibe? Who's it for?"
                  style={{
                    width: '100%', resize: 'vertical',
                    background: 'rgba(8,8,18,0.6)',
                    border: `1px solid ${focusDesc ? 'var(--accent)' : 'var(--hairline-2)'}`,
                    boxShadow: focusDesc ? '0 0 0 3px rgba(168,85,247,0.14)' : 'none',
                    borderRadius: 'var(--r)', color: 'var(--text)',
                    fontSize: 15, padding: '13px', outline: 'none', lineHeight: 1.5,
                    transition: 'all .16s ease',
                  }}
                />
                <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-3)' }}>
                  Shown on the room card in the browser
                </div>
              </label>

              {/* Welcome message */}
              <label style={{ display: 'block' }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-2)', letterSpacing: '0.01em', marginBottom: 7 }}>Welcome message</div>
                <div style={inputBox(focusWelcome)}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={focusWelcome ? 'var(--accent)' : 'var(--text-3)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}><path d="M5 12l15-7-7 15-2-6-6-2z"/></svg>
                  <input
                    type="text"
                    value={welcomeMessage}
                    onChange={e => setWelcomeMessage(e.target.value)}
                    onFocus={() => setFocusWelcome(true)}
                    onBlur={() => setFocusWelcome(false)}
                    placeholder="Welcome — keep it deep 🎧"
                    style={inputStyle}
                  />
                </div>
                <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-3)' }}>
                  Greets people as they enter the chat
                </div>
              </label>

              {/* Max DJs */}
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-2)', letterSpacing: '0.01em', marginBottom: 7 }}>
                  Max DJs in queue
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={maxDjs}
                    onChange={e => setMaxDjs(Number(e.target.value))}
                    style={{ flex: 1, accentColor: 'var(--accent)' }}
                  />
                  <span style={{
                    fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
                    fontSize: 20, fontWeight: 700, color: 'var(--accent)', width: 32, textAlign: 'right',
                  }}>{maxDjs}</span>
                </div>
              </div>

              {/* Private toggle */}
              <button
                type="button"
                onClick={() => setIsPrivate(p => !p)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 13,
                  padding: '14px 16px', textAlign: 'left', cursor: 'pointer',
                  background: isPrivate ? 'rgba(168,85,247,0.08)' : 'rgba(8,8,18,0.4)',
                  border: `1px solid ${isPrivate ? 'var(--accent)' : 'var(--hairline-2)'}`,
                  borderRadius: 'var(--r)', transition: 'all .16s ease',
                }}
              >
                <span style={{
                  width: 42, height: 24, borderRadius: 999, position: 'relative', flexShrink: 0,
                  background: isPrivate ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
                  boxShadow: isPrivate ? '0 0 14px var(--accent)' : 'none',
                  transition: 'background .16s, box-shadow .16s',
                }}>
                  <span style={{
                    position: 'absolute', top: 3, left: isPrivate ? 21 : 3,
                    width: 18, height: 18, borderRadius: '50%', background: '#fff',
                    transition: 'left .16s cubic-bezier(.2,.7,.2,1)',
                  }} />
                </span>
                <span style={{ flex: 1 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600, fontSize: 14.5 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>
                    Private room
                  </span>
                  <span style={{ fontSize: 12.5, color: 'var(--text-3)' }}>Only people with the link can join</span>
                </span>
              </button>

              <button
                type="submit"
                disabled={loading || !name.trim()}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9,
                  fontWeight: 600, fontSize: 16, letterSpacing: '-0.01em',
                  padding: '15px 26px', borderRadius: 999, width: '100%',
                  marginTop: 4,
                  cursor: loading || !name.trim() ? 'not-allowed' : 'pointer',
                  opacity: loading || !name.trim() ? 0.6 : 1,
                  color: '#0a0812',
                  background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                  boxShadow: '0 0 calc(12px * var(--glow)) rgba(168,85,247,0.55)',
                  transition: 'all .18s cubic-bezier(.2,.7,.2,1)',
                  border: 'none',
                }}
              >
                {loading && (
                  <span style={{
                    width: 16, height: 16, borderRadius: '50%',
                    border: '2px solid rgba(10,8,18,0.33)', borderTopColor: '#0a0812',
                    animation: 'spin .7s linear infinite', display: 'inline-block',
                  }} />
                )}
                {loading ? 'Spinning up your room…' : 'Create room & enter'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
