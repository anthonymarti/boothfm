'use client'

import { useMemo, useState } from 'react'
import { hexA } from '@/lib/booth'
import { Avatar } from '@/components/booth/Avatar'

export interface Hue { a: string; a2: string; glow?: string }
export interface FloorEmote { id: string; emoji: string; color: string; x: number; bottom: number; size?: number }
export interface Combo { n: number; t: number }
export interface AudienceMember { name: string; color: string }

const DANCE_VARIANTS = ['danceA', 'danceB', 'danceC', 'danceD']
const ROWS = [{ d: 0.16, n: 3 }, { d: 0.38, n: 4 }, { d: 0.6, n: 4 }, { d: 0.86, n: 3 }]

interface Slot { x: number; d: number; scale: number; feetBottom: number; z: number }

function buildSlots(): Slot[] {
  const slots: Slot[] = []
  ROWS.forEach(row => {
    for (let i = 0; i < row.n; i++) {
      const d = row.d + (i % 2 ? 0.02 : -0.012)
      const halfW = 14 + d * 33
      const frac = row.n === 1 ? 0.5 : i / (row.n - 1)
      let x = 50 + (frac - 0.5) * 2 * halfW
      x += (((slots.length * 37) % 7) - 3) * 0.55
      slots.push({ x, d, scale: 0.5 + d * 0.64, feetBottom: 2 + (1 - d) * 43, z: Math.round(d * 100) + 2 })
    }
  })
  return slots
}

// front-center slot index → "you"
const ME_SLOT = (() => {
  let s = 0
  for (let i = 0; i < ROWS.length - 1; i++) s += ROWS[i].n
  return s + Math.floor((ROWS[ROWS.length - 1].n - 1) / 2)
})()

function hashName(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

interface Tier { label: string; color: string | null; kind: 'crown' | 'star' | null }
function tierOf(level: number): Tier {
  if (level >= 28) return { label: 'Resident', color: '#fbbf24', kind: 'crown' }
  if (level >= 18) return { label: 'VIP', color: '#e879f9', kind: 'star' }
  if (level >= 10) return { label: 'Regular', color: null, kind: null }
  return { label: 'Rookie', color: null, kind: null }
}

function TierBadge({ tier, size = 12 }: { tier: Tier; size?: number }) {
  if (!tier || !tier.color) return null
  const col = tier.color === 'var(--accent)' ? '#a855f7' : tier.color
  return (
    <span style={{
      width: size, height: size, borderRadius: '50%', display: 'grid', placeItems: 'center',
      background: tier.color, boxShadow: `0 0 7px ${hexA(col, 0.9)}`, color: '#0a0812', flexShrink: 0,
    }}>
      <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        {tier.kind === 'crown'
          ? <path d="M3 7l4.5 3.5L12 3l4.5 7.5L21 7l-2 12H5z" />
          : <path d="M12 3.5l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.2l5.4-.8z" />}
      </svg>
    </span>
  )
}

/* ── celebration ── */
const CONFETTI_COLORS = ['#a855f7', '#22d3ee', '#e879f9', '#4ade80', '#fbbf24', '#fb7185', '#c084fc']
const CONFETTI = Array.from({ length: 52 }).map((_, i) => ({
  left: (i * 53) % 100, delay: (i % 12) * 0.1, dur: 2.3 + (i % 6) * 0.45,
  size: 5 + (i % 4) * 2, color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  round: i % 3 === 0, rot: (i * 41) % 360,
}))

function Confetti() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 300 }}>
      {CONFETTI.map((c, i) => (
        <span key={i} style={{
          position: 'absolute', top: '-6%', left: `${c.left}%`, width: c.size, height: c.size * (c.round ? 1 : 1.7),
          background: c.color, borderRadius: c.round ? '50%' : 2, transform: `rotate(${c.rot}deg)`,
          boxShadow: `0 0 6px ${c.color}`, animation: `confettiFall ${c.dur}s linear ${c.delay}s infinite`,
        }} />
      ))}
    </div>
  )
}

function WildBanner({ h }: { h: Hue }) {
  return (
    <>
      <div aria-hidden="true" style={{
        position: 'absolute', top: '45%', left: '50%', zIndex: 315, width: 130, height: 130,
        borderRadius: '50%', border: `2px solid ${h.a2}`, pointerEvents: 'none', animation: 'wildRing 1.1s ease-out infinite',
      }} />
      <div style={{
        position: 'absolute', top: '45%', left: '50%', zIndex: 320, textAlign: 'center', pointerEvents: 'none',
        animation: 'wildPop .5s cubic-bezier(.2,.7,.2,1) both', filter: `drop-shadow(0 0 20px ${hexA(h.a, 0.85)})`,
      }}>
        <div style={{
          fontFamily: 'var(--font-grotesk, "Space Grotesk", sans-serif)', fontWeight: 700,
          fontSize: 'clamp(26px, 4.4vw, 44px)', letterSpacing: '-0.03em', lineHeight: 1,
          backgroundImage: `linear-gradient(100deg, ${h.a}, ${h.a2} 55%, #fff)`,
          WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
        }}>FLOOR WENT WILD</div>
        <div style={{
          marginTop: 8, fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 11.5,
          letterSpacing: '0.22em', textTransform: 'uppercase', color: h.a2,
        }}>+50 xp · hands up</div>
      </div>
    </>
  )
}

interface DancerData extends Slot {
  id: string; name: string; color: string; me: boolean; level: number; tier: Tier; variant: string; dur: number; delay: number
}

function useFloorDancers(audience: AudienceMember[], djName: string, myMove: number, myLevel: number): DancerData[] {
  return useMemo(() => {
    const slots = buildSlots()
    const pool = audience.filter(u => u.name !== djName)
    let pi = 0
    return slots.map((s, k) => {
      const me = k === ME_SLOT
      const person = me
        ? { name: 'you', color: 'var(--accent)' }
        : (pool.length ? pool[pi++ % pool.length] : { name: `guest${k}`, color: '#a855f7' })
      const level = me ? myLevel : 3 + (hashName(person.name) % 32)
      return {
        ...s, id: me ? 'me' : `${person.name}-${k}`, name: person.name, color: person.color,
        me, level, tier: tierOf(level),
        variant: me ? DANCE_VARIANTS[myMove % 4] : DANCE_VARIANTS[k % 4],
        dur: 1.9 + ((k * 3) % 5) * 0.24,
        delay: (k * 0.21) % 1.8,
      }
    })
  }, [audience, djName, myMove, myLevel])
}

interface ClubSceneProps {
  h: Hue
  roomPlaying: boolean
  energy: number
  hot: boolean
  dj: { name: string; color: string }
  myVote: 'woot' | 'meh' | 'grab' | null
  myMove: number
  myLevel: number
  emotes: FloorEmote[]
  combo: Combo
  wild: boolean
  audience: AudienceMember[]
  floorCount: number
  /** Live video node rendered inside the LED wall (the screen behind the DJ) */
  video?: React.ReactNode
  style?: React.CSSProperties
}

export function ClubScene({ h, roomPlaying, energy, hot, dj, myVote, myMove, myLevel, emotes, combo, wild, audience, floorCount, video, style }: ClubSceneProps) {
  const dancers = useFloorDancers(audience, dj.name, myMove, myLevel)
  const peak = hot || wild
  return (
    <div style={{
      position: 'relative', width: '100%', borderRadius: 'var(--r-lg)', overflow: 'hidden',
      border: `1px solid ${roomPlaying ? hexA(h.a, 0.32) : 'var(--hairline)'}`,
      background: 'linear-gradient(180deg, #0a0816 0%, #07060f 52%, #050409 100%)',
      boxShadow: roomPlaying
        ? `0 0 calc(50px * var(--glow)) ${hexA(h.a, peak ? 0.3 : 0.16)}, inset 0 0 120px rgba(0,0,0,0.6)`
        : 'inset 0 0 120px rgba(0,0,0,0.6)',
      transition: 'box-shadow .8s ease', ...style,
    }}>
      <Skyline h={h} />
      <Truss h={h} hot={peak} roomPlaying={roomPlaying} />
      <LightBeams h={h} hot={peak} roomPlaying={roomPlaying} />
      <LEDWall h={h} roomPlaying={roomPlaying} video={video} />
      <DJBooth h={h} dj={dj} roomPlaying={roomPlaying} />
      <DanceFloor h={h} hot={peak} roomPlaying={roomPlaying} />

      {/* haze */}
      <div aria-hidden="true" style={{
        position: 'absolute', left: '-8%', right: '-8%', bottom: 0, height: '46%', pointerEvents: 'none',
        background: `radial-gradient(60% 90% at 50% 100%, ${hexA(h.a, peak ? 0.24 : 0.12)}, transparent 70%)`,
        animation: 'hazeDrift 9s ease-in-out infinite alternate', mixBlendMode: 'screen', transition: 'background .8s ease',
      }} />

      {/* dancers */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 7 }}>
        {dancers.map(p => <Dancer key={p.id} p={p} hot={peak} myVote={myVote} roomPlaying={roomPlaying} />)}
      </div>

      {/* emotes rising */}
      {emotes.map(e => (
        <span key={e.id} style={{
          position: 'absolute', left: `${e.x}%`, bottom: `${e.bottom}%`, fontSize: e.size || 26,
          pointerEvents: 'none', zIndex: 200, filter: `drop-shadow(0 0 8px ${e.color})`,
          animation: 'floatEmote 1.7s ease-out forwards',
        }}>{e.emoji}</span>
      ))}

      {/* celebration */}
      {wild && <Confetti />}
      {wild && <WildBanner h={h} />}

      {/* HUD */}
      <VibeMeter h={h} energy={energy} hot={hot} wild={wild} count={floorCount} />
      {combo.n > 1 && (
        <div key={combo.t} style={{
          position: 'absolute', top: '21%', left: '50%', zIndex: 210, textAlign: 'center',
          animation: 'comboPop .4s cubic-bezier(.2,.7,.2,1) both', pointerEvents: 'none',
        }}>
          <div style={{
            fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontWeight: 700, fontSize: 30,
            color: h.a2, letterSpacing: '-0.02em', textShadow: `0 0 22px ${hexA(h.a, 0.9)}`,
          }}>×{combo.n}</div>
          <div style={{
            fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 10,
            letterSpacing: '0.22em', color: h.a, textTransform: 'uppercase',
          }}>combo</div>
        </div>
      )}

      {/* vignette */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', boxShadow: 'inset 0 0 90px 30px rgba(0,0,0,0.55)' }} />
    </div>
  )
}

/* ── skyline ── */
const BUILDINGS = (() => {
  const out: { x: number; w: number; h: number }[] = []
  let x = -2
  const ws = [9, 6, 11, 7, 13, 8, 6, 10, 7, 12, 8, 9, 6, 11]
  const hs = [52, 70, 40, 88, 34, 62, 78, 46, 92, 54, 68, 38, 80, 50]
  for (let i = 0; i < ws.length && x < 104; i++) { out.push({ x, w: ws[i], h: hs[i] }); x += ws[i] - 1 }
  return out
})()

function Skyline({ h }: { h: Hue }) {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '46%', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0b0a1f 0%, #120c2a 40%, #1a0f33 78%, #0a0816 100%)' }} />
      <div style={{ position: 'absolute', top: '10%', right: '14%', width: 70, height: 70, borderRadius: '50%', background: 'radial-gradient(circle, rgba(232,225,255,0.5), rgba(168,134,255,0.12) 55%, transparent 72%)', filter: 'blur(2px)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '62%' }}>
        {BUILDINGS.map((b, i) => (
          <div key={i} style={{
            position: 'absolute', bottom: 0, left: `${b.x}%`, width: `${b.w}%`, height: `${b.h}%`,
            background: `linear-gradient(180deg, ${hexA(h.a, 0.10)}, #08071a 80%)`,
            borderTop: `1px solid ${hexA(h.a2, 0.18)}`, borderLeft: '1px solid rgba(0,0,0,0.4)',
          }}>
            {Array.from({ length: 10 }).map((_, w) => {
              const lit = (i * 7 + w * 3) % 5 < 2
              if (!lit) return null
              const col = (i + w) % 4 === 0 ? '#fbbf24' : (i + w) % 3 === 0 ? h.a2 : '#cbd5ff'
              return <span key={w} style={{
                position: 'absolute', width: 3, height: 3, borderRadius: 1,
                left: `${18 + (w % 3) * 30}%`, bottom: `${10 + Math.floor(w / 3) * 22}%`,
                background: col, boxShadow: `0 0 4px ${col}`,
                animation: `twinkle ${2.5 + (w % 4)}s ease-in-out ${((i + w) % 5) * 0.4}s infinite`,
              }} />
            })}
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: `linear-gradient(90deg, ${hexA(h.a2, 0.14)} 1.5px, transparent 1.5px)`, backgroundSize: '12.5% 100%' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: '46%', height: 2, background: hexA(h.a2, 0.18) }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '34%', background: 'linear-gradient(180deg, transparent, #07060f)' }} />
    </div>
  )
}

/* ── lighting truss ── */
function Truss({ h, hot, roomPlaying }: { h: Hue; hot: boolean; roomPlaying: boolean }) {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', top: '3.5%', left: '50%', transform: 'translateX(-50%)', width: '62%', height: 10, zIndex: 4 }}>
      <div style={{ position: 'absolute', inset: 0, top: 4, height: 3, borderRadius: 2, background: 'linear-gradient(90deg, transparent, rgba(120,110,160,0.5), transparent)' }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'space-between' }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const on = roomPlaying
          const col = i % 2 ? h.a2 : h.a
          return <span key={i} style={{
            width: 7, height: 7, borderRadius: '50%', marginTop: 1,
            background: on ? col : '#23203a',
            boxShadow: on ? `0 0 ${hot ? 12 : 7}px ${col}, 0 6px ${hot ? 16 : 9}px ${hexA(col, 0.6)}` : 'none',
            animation: on && hot ? `twinkle ${0.5 + (i % 3) * 0.2}s ease-in-out infinite` : 'none',
          }} />
        })}
      </div>
    </div>
  )
}

/* ── light beams ── */
function LightBeams({ h, hot, roomPlaying }: { h: Hue; hot: boolean; roomPlaying: boolean }) {
  if (!roomPlaying) return null
  const beams = [{ x: 30, c: h.a, dur: 6.5 }, { x: 50, c: h.a2, dur: 8 }, { x: 70, c: h.a, dur: 7.2 }]
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', mixBlendMode: 'screen', opacity: hot ? 0.9 : 0.55, transition: 'opacity .6s ease' }}>
      {beams.map((b, i) => (
        <div key={i} style={{
          position: 'absolute', top: '4.5%', left: `${b.x}%`, width: '26%', height: '78%',
          transformOrigin: 'top center', clipPath: 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)',
          background: `linear-gradient(180deg, ${hexA(b.c, 0.5)}, ${hexA(b.c, 0.04)} 70%, transparent)`,
          animation: `beamSwing ${b.dur}s ease-in-out ${i * 0.7}s infinite alternate`, filter: 'blur(2px)',
        }} />
      ))}
    </div>
  )
}

/* ── LED wall (hosts the live synced video) ── */
function LEDWall({ h, roomPlaying, video }: { h: Hue; roomPlaying: boolean; video?: React.ReactNode }) {
  return (
    <div style={{
      position: 'absolute', top: '7%', left: '50%', transform: 'translateX(-50%)', width: '42%', height: '25%', zIndex: 3,
      borderRadius: 10, overflow: 'hidden', border: `1px solid ${hexA(h.a, 0.4)}`,
      boxShadow: roomPlaying ? `0 0 calc(34px * var(--glow)) ${hexA(h.a, 0.4)}` : 'none', background: '#05040c',
    }}>
      {/* live video fills the screen — pointer-events disabled so clicks can't pause the synced stream */}
      {video && <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>{video}</div>}

      {roomPlaying ? (
        <div style={{
          position: 'absolute', top: 6, left: 8, zIndex: 2, padding: '2px 6px', borderRadius: 4,
          background: 'rgba(0,0,0,0.45)', fontFamily: 'var(--font-mono-space, "Space Mono", monospace)',
          fontSize: 8.5, letterSpacing: '0.12em', textTransform: 'uppercase', color: hexA(h.a2, 0.95),
        }}>▶ live · synced</div>
      ) : (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 2, display: 'grid', placeItems: 'center',
          background: 'repeating-linear-gradient(135deg, rgba(168,134,255,0.05) 0 12px, rgba(8,8,18,0) 12px 24px), #05040c',
        }}>
          <span style={{ fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-3)' }}>screen idle</span>
        </div>
      )}
    </div>
  )
}

/* ── DJ booth ── */
function DJBooth({ h, dj, roomPlaying }: { h: Hue; dj: { name: string; color: string }; roomPlaying: boolean }) {
  return (
    <div style={{ position: 'absolute', top: '31.5%', left: '50%', transform: 'translateX(-50%)', width: '30%', zIndex: 5, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ position: 'relative', marginBottom: -6, zIndex: 2, animation: roomPlaying ? 'danceC 1.6s ease-in-out infinite' : 'none' }}>
        <Avatar name={dj.name} color={dj.color} size={30} ring />
      </div>
      <div style={{
        position: 'relative', width: '100%', height: 40, borderRadius: '8px 8px 4px 4px',
        background: `linear-gradient(180deg, ${hexA(h.a, 0.18)}, #0a0916)`, border: `1px solid ${hexA(h.a, 0.45)}`,
        boxShadow: roomPlaying ? `0 0 calc(20px * var(--glow)) ${hexA(h.a, 0.3)}` : 'none',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '22%',
      }}>
        {[0, 1].map(i => (
          <span key={i} style={{
            width: 16, height: 16, borderRadius: '50%', border: `1.5px solid ${hexA(h.a2, 0.7)}`, position: 'relative',
            background: 'radial-gradient(circle, #0a0916, #07060f)', animation: roomPlaying ? `spin ${i ? 1.4 : 1.8}s linear infinite` : 'none',
          }}>
            <span style={{ position: 'absolute', top: '50%', left: '50%', width: 2, height: 2, borderRadius: '50%', background: h.a2, transform: 'translate(-50%,-50%)' }} />
            <span style={{ position: 'absolute', top: 1.5, left: '50%', width: 1.5, height: 6, background: hexA(h.a2, 0.8), transform: 'translateX(-50%)' }} />
          </span>
        ))}
        <span style={{ position: 'absolute', bottom: 4, fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 7, letterSpacing: '0.16em', textTransform: 'uppercase', color: hexA(h.a2, 0.9) }}>booth</span>
      </div>
      <div style={{ marginTop: 4, fontSize: 10.5, fontWeight: 700, color: dj.color, textShadow: `0 0 10px ${hexA(dj.color, 0.6)}` }}>{dj.name}</div>
    </div>
  )
}

/* ── dance floor ── */
const FLOOR_TILES = (() => {
  const out: { top: number; left: number; dur: number; delay: number }[] = []
  for (let i = 0; i < 13; i++) {
    out.push({ top: ((i * 31) % 80) + 6, left: ((i * 47) % 88) + 4, dur: 0.7 + (i % 5) * 0.3, delay: (i * 0.27) % 2.4 })
  }
  return out
})()

function DanceFloor({ h, hot, roomPlaying }: { h: Hue; hot: boolean; roomPlaying: boolean }) {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-12%', right: '-12%', bottom: 0, height: '60%', overflow: 'hidden', zIndex: 1 }}>
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: '-30%', height: '150%',
        transformOrigin: 'bottom center', transform: 'perspective(640px) rotateX(66deg)',
        backgroundColor: '#06050e',
        backgroundImage: `linear-gradient(${hexA(h.a, 0.42)} 1px, transparent 1px), linear-gradient(90deg, ${hexA(h.a2, 0.32)} 1px, transparent 1px)`,
        backgroundSize: '8% 9%',
        boxShadow: `inset 0 0 90px ${hexA(h.a, hot ? 0.4 : 0.22)}`,
        WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 38%, #000 100%)',
        maskImage: 'linear-gradient(180deg, transparent 0%, #000 38%, #000 100%)',
        transition: 'box-shadow .8s ease',
      }}>
        {roomPlaying && FLOOR_TILES.map((t, i) => (
          <span key={i} style={{
            position: 'absolute', top: `${t.top}%`, left: `${t.left}%`, width: '8%', height: '9%',
            background: i % 2 ? hexA(h.a2, 0.85) : hexA(h.a, 0.85), borderRadius: 1,
            animation: `tileGlow ${t.dur * (hot ? 0.55 : 1)}s ease-in-out ${t.delay}s infinite`,
          }} />
        ))}
      </div>
    </div>
  )
}

/* ── a dancer ── */
function Dancer({ p, hot, myVote, roomPlaying }: { p: DancerData; hot: boolean; myVote: 'woot' | 'meh' | 'grab' | null; roomPlaying: boolean }) {
  const [hover, setHover] = useState(false)
  const armsUp = roomPlaying && (hot || (p.me && myVote === 'woot'))
  const col = p.me ? 'var(--accent)' : p.color
  const dur = p.dur * (hot ? 0.62 : 1)
  const armDown = { L: 'rotate(20deg)', R: 'rotate(-20deg)' }
  const armUp = { L: 'rotate(-152deg)', R: 'rotate(152deg)' }
  const fillCol = p.me ? '#a855f7' : p.color

  return (
    <div
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        position: 'absolute', left: `${p.x}%`, bottom: `${p.feetBottom}%`,
        transform: `translateX(-50%) scale(${p.scale})`, transformOrigin: 'bottom center',
        zIndex: hover ? 150 : p.z, width: 46, height: 84, pointerEvents: 'auto', cursor: 'default',
      }}
    >
      {/* floor pool of light */}
      <div style={{
        position: 'absolute', bottom: 0, left: '50%', width: 40, height: 11, borderRadius: '50%',
        transform: 'translateX(-50%)', background: `radial-gradient(circle, ${hexA(fillCol, 0.5)}, transparent 70%)`,
        filter: 'blur(1px)', animation: roomPlaying ? `shadowPulse ${dur}s ease-in-out ${p.delay}s infinite` : 'none',
      }} />

      {/* name tag */}
      {(hover || p.me) && (
        <div style={{
          position: 'absolute', bottom: 80, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap',
          display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 999,
          fontSize: 9, fontWeight: 700, color: p.me ? '#0a0812' : 'var(--text)',
          background: p.me ? 'var(--accent)' : 'rgba(10,9,20,0.92)',
          border: `1px solid ${hexA(fillCol, 0.6)}`, boxShadow: `0 0 10px ${hexA(fillCol, 0.5)}`,
        }}>
          <span>{p.name}</span>
          <span style={{ fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontWeight: 700, color: p.me ? '#0a0812' : (p.tier.color || 'var(--text-3)') }}>Lv{p.level}</span>
        </div>
      )}

      {/* body */}
      <div style={{
        position: 'absolute', bottom: 6, left: '50%', width: 30, height: 70, marginLeft: -15,
        transformOrigin: 'bottom center', animation: roomPlaying ? `${p.variant} ${dur}s ease-in-out ${p.delay}s infinite` : 'none',
      }}>
        {/* arms */}
        <span style={{
          position: 'absolute', top: 26, left: 2, width: 5, height: 24, borderRadius: 3, transformOrigin: 'top center',
          background: `linear-gradient(180deg, ${hexA(fillCol, 0.95)}, ${hexA(fillCol, 0.5)})`,
          transform: armsUp ? armUp.L : armDown.L, transition: 'transform .4s cubic-bezier(.2,.7,.2,1)',
        }} />
        <span style={{
          position: 'absolute', top: 26, right: 2, width: 5, height: 24, borderRadius: 3, transformOrigin: 'top center',
          background: `linear-gradient(180deg, ${hexA(fillCol, 0.95)}, ${hexA(fillCol, 0.5)})`,
          transform: armsUp ? armUp.R : armDown.R, transition: 'transform .4s cubic-bezier(.2,.7,.2,1)',
        }} />

        {/* legs */}
        <span style={{ position: 'absolute', bottom: 0, left: 8, width: 5, height: 16, borderRadius: 3, background: hexA(fillCol, 0.6) }} />
        <span style={{ position: 'absolute', bottom: 0, right: 8, width: 5, height: 16, borderRadius: 3, background: hexA(fillCol, 0.6) }} />

        {/* torso */}
        <div style={{
          position: 'absolute', top: 22, left: '50%', marginLeft: -11, width: 22, height: 34, borderRadius: '9px 9px 6px 6px',
          background: `linear-gradient(160deg, ${col === 'var(--accent)' ? 'var(--accent)' : p.color}, ${hexA(fillCol, 0.45)})`,
          boxShadow: p.me ? '0 0 0 1.5px rgba(255,255,255,0.5)' : 'none', overflow: 'hidden',
        }}>
          {hot && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.55) 50%, transparent 60%)', backgroundSize: '260% 100%', animation: 'hipShine 1.2s linear infinite' }} />}
        </div>

        {/* head + tier */}
        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)' }}>
          {p.tier.color && (
            <div style={{ position: 'absolute', top: -11, left: '50%', transform: 'translateX(-50%)', zIndex: 3 }}>
              <TierBadge tier={p.tier} />
            </div>
          )}
          <div style={{ borderRadius: '34%', boxShadow: (p.me || p.tier.color) ? `0 0 0 1.5px ${p.me ? '#fff' : p.tier.color}, 0 0 8px ${hexA(p.me ? '#a855f7' : (p.tier.color || '#a855f7'), 0.7)}` : 'none' }}>
            <Avatar name={p.name} color={p.me ? '#a855f7' : p.color} size={20} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── gamification HUD ── */
function VibeMeter({ h, energy, hot, wild, count }: { h: Hue; energy: number; hot: boolean; wild: boolean; count: number }) {
  return (
    <div style={{
      position: 'absolute', top: 12, left: 12, zIndex: 220, width: 192, padding: '10px 12px', borderRadius: 13,
      background: 'rgba(7,6,14,0.86)', backdropFilter: 'blur(10px)',
      border: `1px solid ${hexA(h.a, (hot || wild) ? 0.6 : 0.4)}`,
      boxShadow: (hot || wild) ? `0 0 calc(22px * var(--glow)) ${hexA(h.a, 0.5)}` : '0 6px 20px rgba(0,0,0,0.5)',
      transition: 'all .5s ease',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 }}>
        <span style={{ fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-2)' }}>Floor Energy</span>
        {wild
          ? <span style={{ fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 8.5, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#0a0812', background: h.a2, padding: '2px 6px', borderRadius: 999, animation: 'dotPulse 0.5s infinite' }}>🔥 Wild</span>
          : hot
          ? <span style={{ fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 8.5, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#0a0812', background: h.a, padding: '2px 6px', borderRadius: 999, animation: 'dotPulse 0.7s infinite' }}>🔥 Peak</span>
          : <span style={{ fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 11, fontWeight: 700, color: h.a2 }}>{Math.round(energy)}%</span>}
      </div>
      <div style={{ height: 7, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${energy}%`, borderRadius: 999, background: `linear-gradient(90deg, ${h.a}, ${h.a2})`, boxShadow: `0 0 10px ${hexA(h.a, 0.8)}`, transition: 'width .5s cubic-bezier(.2,.7,.2,1)' }} />
      </div>
      <div style={{ marginTop: 7, display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'var(--font-mono-space, "Space Mono", monospace)', fontSize: 9, color: 'var(--text-3)' }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--green)', boxShadow: '0 0 6px var(--green)', animation: 'dotPulse 1.8s infinite' }} />
        {count} on the floor
      </div>
    </div>
  )
}
