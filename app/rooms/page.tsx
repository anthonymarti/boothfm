import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { RoomRow } from '@/lib/supabase/types'
import { Wordmark } from '@/components/booth/Wordmark'
import { slugHue, hexA, HUES } from '@/lib/booth'

export const revalidate = 30

export default async function RoomsPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('rooms')
    .select('id, slug, name, description, is_private')
    .eq('is_private', false)
    .order('created_at', { ascending: false })
    .limit(50)
  const rooms = data as Pick<RoomRow, 'id' | 'slug' | 'name' | 'description' | 'is_private'>[] | null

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
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link href="/rooms/create" style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            fontWeight: 600, fontSize: 13, letterSpacing: '-0.01em',
            padding: '8px 14px', borderRadius: 999,
            color: '#0a0812',
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            boxShadow: '0 0 calc(12px * var(--glow)) rgba(168,85,247,0.5)',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            Create Room
          </Link>
        </div>
      </header>

      <main style={{ maxWidth: 1180, margin: '0 auto', padding: '34px 24px 80px' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'flex-end', gap: 20, flexWrap: 'wrap', marginBottom: 26,
        }}>
          <div>
            <h1 style={{ fontSize: 34, fontWeight: 700, letterSpacing: '-0.03em', margin: '0 0 6px' }}>
              Live rooms
            </h1>
            <p style={{ color: 'var(--text-2)', fontSize: 15, margin: 0 }}>
              Drop into a room and feel the floor.
            </p>
          </div>
        </div>

        {!rooms?.length && (
          <div style={{ textAlign: 'center', padding: '80px 20px' }} className="fade-in">
            <div style={{
              width: 72, height: 72, borderRadius: '50%', margin: '0 auto 22px',
              display: 'grid', placeItems: 'center',
              background: 'rgba(168,134,255,0.08)', border: '1px solid var(--hairline-2)',
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0111 0"/>
                <path d="M16 5.2a3.2 3.2 0 010 5.6M16.5 19a5.5 5.5 0 00-2.2-4.4"/>
              </svg>
            </div>
            <h3 style={{ fontSize: 21, fontWeight: 600, margin: '0 0 8px' }}>No rooms yet</h3>
            <p style={{ color: 'var(--text-2)', margin: '0 0 22px' }}>Be the first to set up a booth.</p>
            <Link href="/rooms/create" style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              fontWeight: 600, fontSize: 14.5, letterSpacing: '-0.01em',
              padding: '11px 20px', borderRadius: 999,
              color: '#0a0812',
              background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
              boxShadow: '0 0 calc(12px * var(--glow)) rgba(168,85,247,0.5)',
            }}>Create a room</Link>
          </div>
        )}

        {rooms && rooms.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
            gap: 18,
          }}>
            {rooms.map((room, i) => {
              const hueName = slugHue(room.slug)
              const h = HUES[hueName]
              return <RoomCard key={room.id} room={room} h={h} delay={i * 55} />
            })}
          </div>
        )}
      </main>
    </div>
  )
}

function RoomCard({
  room,
  h,
  delay,
}: {
  room: Pick<RoomRow, 'id' | 'slug' | 'name' | 'description' | 'is_private'>
  h: { a: string; a2: string; glow: string }
  delay: number
}) {
  return (
    <Link
      href={`/rooms/${room.slug}`}
      className="fade-up"
      style={{
        display: 'block', textAlign: 'left', animationDelay: `${delay}ms`,
        background: 'rgba(16,16,32,var(--panel-alpha))',
        backdropFilter: 'blur(var(--glass))',
        border: '1px solid var(--hairline)',
        borderRadius: 'var(--r-lg)', overflow: 'hidden',
        transition: 'all .22s cubic-bezier(.2,.7,.2,1)',
        boxShadow: '0 6px 20px rgba(0,0,0,0.25)',
      }}
    >
      {/* Art band */}
      <div style={{
        position: 'relative', height: 124, overflow: 'hidden',
        background: `radial-gradient(120% 120% at 80% 0%, ${hexA(h.a, 0.4)}, transparent 60%), linear-gradient(135deg, ${hexA(h.a, 0.16)}, rgba(8,8,18,0.2))`,
      }}>
        {/* EQ bars */}
        <div aria-hidden="true" style={{
          position: 'absolute', inset: 0, display: 'flex',
          alignItems: 'flex-end', gap: 5, padding: 16, opacity: 0.5,
        }}>
          {Array.from({ length: 22 }).map((_, i) => (
            <div key={i} style={{
              flex: 1, borderRadius: 3, transformOrigin: 'bottom',
              background: i % 3 ? hexA(h.a2, 0.55) : hexA(h.a, 0.8),
              maxHeight: `${30 + (i * 37 % 70)}%`,
              height: '100%',
            }} />
          ))}
        </div>
        {/* Badges */}
        <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 7 }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
            fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
            padding: '4px 9px', borderRadius: 999,
            color: '#0a0812', background: h.a,
          }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#0a0812', animation: 'dotPulse 1.4s infinite' }} />
            Live
          </span>
          {room.is_private && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
              fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
              padding: '4px 9px', borderRadius: 999,
              color: 'var(--amber)',
              background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.32)',
            }}>
              Private
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '16px 18px 18px' }}>
        <h3 style={{
          fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em',
          margin: '0 0 10px', color: 'var(--text)',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>{room.name}</h3>
        {room.description && (
          <p style={{
            fontSize: 13.5, color: 'var(--text-2)', lineHeight: 1.5,
            margin: '0 0 14px', minHeight: 40,
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>{room.description}</p>
        )}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          paddingTop: 12, borderTop: '1px solid var(--hairline)',
        }}>
          <span style={{ fontSize: 12.5, color: 'var(--text-3)' }}>
            <span style={{ color: h.a2 }}>♪</span> {room.slug}
          </span>
          <span style={{
            color: h.a, display: 'flex', alignItems: 'center', gap: 3,
            fontSize: 12.5, fontWeight: 600,
          }}>
            Enter →
          </span>
        </div>
      </div>
    </Link>
  )
}
