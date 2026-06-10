import Link from 'next/link'
import { Wordmark } from '@/components/booth/Wordmark'

export default function HomePage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Nav */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 28px', position: 'relative', zIndex: 5,
      }}>
        <Wordmark size={25} />
        <nav style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <Link href="/rooms" style={{
            display: 'inline-flex', alignItems: 'center', gap: 9,
            fontWeight: 600, fontSize: 13, letterSpacing: '-0.01em',
            padding: '8px 14px', borderRadius: 999,
            color: 'var(--text-2)', background: 'transparent',
            border: '1px solid var(--hairline-2)',
            transition: 'all .18s cubic-bezier(.2,.7,.2,1)',
          }}>Browse</Link>
          <Link href="/login" style={{
            display: 'inline-flex', alignItems: 'center',
            fontWeight: 600, fontSize: 13, letterSpacing: '-0.01em',
            padding: '8px 14px', borderRadius: 999,
            color: 'var(--text-2)', background: 'transparent',
            border: '1px solid var(--hairline-2)',
            transition: 'all .18s cubic-bezier(.2,.7,.2,1)',
          }}>Log in</Link>
          <Link href="/register" style={{
            display: 'inline-flex', alignItems: 'center',
            fontWeight: 600, fontSize: 13, letterSpacing: '-0.01em',
            padding: '8px 14px', borderRadius: 999,
            color: '#0a0812',
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            boxShadow: '0 0 calc(12px * var(--glow)) rgba(168,85,247,0.55)',
            transition: 'all .18s cubic-bezier(.2,.7,.2,1)',
          }}>Get Started</Link>
        </nav>
      </header>

      <main style={{
        flex: 1, display: 'grid', placeItems: 'center',
        padding: '40px 24px 80px', position: 'relative',
      }}>
        {/* Ambient EQ bars */}
        <div aria-hidden="true" style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
          gap: 10, opacity: 0.12, pointerEvents: 'none', paddingBottom: 60,
          maskImage: 'linear-gradient(to top, #000, transparent 70%)',
          WebkitMaskImage: 'linear-gradient(to top, #000, transparent 70%)',
        }}>
          {Array.from({ length: 28 }).map((_, i) => (
            <div key={i} style={{
              width: 12, height: 220, borderRadius: 6,
              transformOrigin: 'bottom',
              background: i % 2 ? 'var(--accent-2)' : 'var(--accent)',
              animation: `barPulse ${1.1 + (i % 5) * 0.32}s ease-in-out ${i * 0.07}s infinite`,
            }} />
          ))}
        </div>

        <div className="fade-up" style={{
          textAlign: 'center', maxWidth: 760, position: 'relative', zIndex: 1,
        }}>
          {/* Live badge */}
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 7, marginBottom: 26,
            fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
            fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
            padding: '4px 12px', borderRadius: 999,
            color: 'var(--accent)',
            background: 'rgba(168,85,247,0.12)',
            border: '1px solid rgba(168,85,247,0.32)',
            boxShadow: '0 0 calc(14px * var(--glow)) rgba(168,85,247,0.5)',
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: '50%',
              background: 'var(--green)', boxShadow: '0 0 8px var(--green)',
              animation: 'dotPulse 1.6s infinite',
            }} />
            Rooms live now
          </span>

          {/* Hero headline */}
          <h1 style={{
            fontSize: 'clamp(52px, 9vw, 104px)',
            fontWeight: 700, letterSpacing: '-0.05em',
            lineHeight: 0.94, margin: '0 0 22px',
          }}>
            <span style={{ color: 'var(--text)' }}>Take the </span>
            <span style={{
              backgroundImage: 'linear-gradient(120deg, var(--accent), var(--accent-2))',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              textShadow: 'none',
              filter: 'drop-shadow(0 0 40px rgba(168,85,247,0.5))',
            }}>booth</span>
            <span style={{ color: 'var(--text)' }}>.</span>
          </h1>

          <p style={{
            fontSize: 'clamp(17px, 2.4vw, 21px)', color: 'var(--text-2)',
            lineHeight: 1.5, maxWidth: 560, margin: '0 auto 38px', letterSpacing: '-0.01em',
          }}>
            Queue up, take turns DJing, and feel the room react in real time.
            Shared rooms where everyone hears the same track at the same second.
          </p>

          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/rooms" style={{
              display: 'inline-flex', alignItems: 'center', gap: 9,
              fontWeight: 600, fontSize: 16, letterSpacing: '-0.01em',
              padding: '15px 26px', borderRadius: 999,
              color: '#0a0812',
              background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
              boxShadow: '0 0 calc(12px * var(--glow)) rgba(168,85,247,0.6)',
              transition: 'all .18s cubic-bezier(.2,.7,.2,1)',
            }}>
              Browse Rooms
            </Link>
            <Link href="/register" style={{
              display: 'inline-flex', alignItems: 'center', gap: 9,
              fontWeight: 600, fontSize: 16, letterSpacing: '-0.01em',
              padding: '15px 26px', borderRadius: 999,
              color: 'var(--accent)',
              background: 'transparent',
              border: '1px solid var(--accent)',
              transition: 'all .18s cubic-bezier(.2,.7,.2,1)',
            }}>
              Get Started
            </Link>
          </div>

          {/* Stats */}
          <div style={{
            display: 'flex', gap: 28, justifyContent: 'center',
            marginTop: 56, flexWrap: 'wrap',
          }}>
            {[['Live rooms', '240+'], ['Tracks spun today', '18.4k'], ['Avg. wait to DJ', '4 min']].map(([k, v]) => (
              <div key={k} style={{ textAlign: 'center' }}>
                <div style={{
                  fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
                  fontSize: 26, fontWeight: 700, color: 'var(--text)',
                }}>{v}</div>
                <div style={{
                  fontSize: 12.5, color: 'var(--text-3)',
                  letterSpacing: '0.04em', textTransform: 'uppercase', marginTop: 3,
                }}>{k}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
