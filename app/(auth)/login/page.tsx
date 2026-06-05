'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Wordmark } from '@/components/booth/Wordmark'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [focusEmail, setFocusEmail] = useState(false)
  const [focusPw, setFocusPw] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push('/rooms')
      router.refresh()
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '22px 28px' }}>
        <Link href="/" style={{ display: 'flex' }}><Wordmark size={24} /></Link>
      </header>

      <main style={{
        flex: 1, display: 'grid', placeItems: 'center', padding: '20px 24px 70px',
      }}>
        <div className="fade-up" style={{ width: '100%', maxWidth: 420 }}>
          <div style={{ position: 'relative' }}>
            {/* Glow halo */}
            <div aria-hidden="true" style={{
              position: 'absolute', inset: '-40px -40px auto', height: 120,
              background: 'radial-gradient(60% 80% at 50% 0, rgba(168,85,247,0.22), transparent 70%)',
              filter: 'blur(8px)', pointerEvents: 'none',
            }} />

            {/* Card */}
            <div style={{
              background: 'rgba(16,16,32,var(--panel-alpha))',
              backdropFilter: 'blur(var(--glass))',
              border: '1px solid var(--hairline)',
              borderRadius: 'var(--r-xl)', padding: 32, position: 'relative',
            }}>
              <div style={{ marginBottom: 26 }}>
                <h1 style={{ fontSize: 27, fontWeight: 700, letterSpacing: '-0.03em', margin: '0 0 7px' }}>
                  Welcome back
                </h1>
                <p style={{ color: 'var(--text-2)', fontSize: 14.5, margin: 0 }}>
                  Log in to rejoin the rooms.
                </p>
              </div>

              {error && (
                <div className="fade-in" style={{
                  display: 'flex', alignItems: 'center', gap: 9,
                  padding: '11px 14px', marginBottom: 18,
                  background: 'rgba(251,113,133,0.1)', border: '1px solid rgba(251,113,133,0.4)',
                  borderRadius: 'var(--r)', color: 'var(--rose)', fontSize: 13.5,
                }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 17 }}>
                {/* Email */}
                <label style={{ display: 'block' }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-2)', letterSpacing: '0.01em', marginBottom: 7 }}>
                    Email
                  </div>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    background: 'rgba(8,8,18,0.6)', borderRadius: 'var(--r)',
                    border: `1px solid ${focusEmail ? 'var(--accent)' : 'var(--hairline-2)'}`,
                    boxShadow: focusEmail ? '0 0 0 3px rgba(168,85,247,0.14)' : 'none',
                    padding: '0 13px', transition: 'all .16s ease',
                  }}>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      onFocus={() => setFocusEmail(true)}
                      onBlur={() => setFocusEmail(false)}
                      placeholder="you@email.com"
                      required
                      style={{
                        flex: 1, background: 'none', border: 'none', outline: 'none',
                        color: 'var(--text)', fontSize: 15, padding: '13px 0',
                        letterSpacing: '-0.01em',
                      }}
                    />
                  </div>
                </label>

                {/* Password */}
                <label style={{ display: 'block' }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-2)', letterSpacing: '0.01em', marginBottom: 7 }}>
                    Password
                  </div>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    background: 'rgba(8,8,18,0.6)', borderRadius: 'var(--r)',
                    border: `1px solid ${focusPw ? 'var(--accent)' : 'var(--hairline-2)'}`,
                    boxShadow: focusPw ? '0 0 0 3px rgba(168,85,247,0.14)' : 'none',
                    padding: '0 13px', transition: 'all .16s ease',
                  }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={focusPw ? 'var(--accent)' : 'var(--text-3)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      onFocus={() => setFocusPw(true)}
                      onBlur={() => setFocusPw(false)}
                      placeholder="••••••••"
                      required
                      style={{
                        flex: 1, background: 'none', border: 'none', outline: 'none',
                        color: 'var(--text)', fontSize: 15, padding: '13px 0',
                        letterSpacing: '-0.01em',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(s => !s)}
                      style={{ display: 'flex', padding: 4, color: showPw ? 'var(--accent)' : 'var(--text-3)' }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="2.6"/></svg>
                    </button>
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9,
                    fontWeight: 600, fontSize: 16, letterSpacing: '-0.01em',
                    padding: '15px 26px', borderRadius: 999, width: '100%',
                    marginTop: 4, cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.7 : 1,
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
                  {loading ? 'Logging in…' : 'Log in'}
                </button>
              </form>

              <div style={{ marginTop: 22, textAlign: 'center', fontSize: 14, color: 'var(--text-2)' }}>
                New to Booth?{' '}
                <Link href="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                  Create one
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
