'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { hexA } from '@/lib/booth'
import type { FloorEmote, Combo, Hue } from '@/components/room/ClubScene'
import type { EmoteDef } from '@/components/room/EmoteBar'

interface UseFloorGameOptions {
  roomPlaying: boolean
  h: Hue
  /** Called when the floor goes wild — e.g. to post a system chat line */
  onWild?: () => void
}

/**
 * Client-side gamified "floor" state: energy, combos, XP/level, floating emotes,
 * your current dance move, and the wild celebration.
 *
 * NOTE: this state is currently local to each client (visual layer only). Sharing
 * it across the room would require new PartyKit message types.
 */
export function useFloorGame({ roomPlaying, h, onWild }: UseFloorGameOptions) {
  const [energy, setEnergy] = useState(roomPlaying ? 52 : 0)
  const [combo, setCombo] = useState<Combo>({ n: 0, t: 0 })
  const [xp, setXp] = useState(340)
  const [emotes, setEmotes] = useState<FloorEmote[]>([])
  const [myMove, setMyMove] = useState(0)
  const [wild, setWild] = useState(false)

  const comboTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wildRef = useRef(false)
  const onWildRef = useRef(onWild)
  useEffect(() => { onWildRef.current = onWild }, [onWild])

  const hot = energy >= 70
  const level = Math.floor(xp / 100) + 1

  const spawnEmote = useCallback((emoji: string, color: string, opts: { x?: number; size?: number } = {}) => {
    const id = 'e' + Date.now() + Math.random()
    const x = opts.x != null ? opts.x : 50 + (Math.random() * 14 - 7)
    setEmotes(es => [...es, { id, emoji, color, x, bottom: 12 + Math.random() * 22, size: opts.size }])
    setTimeout(() => setEmotes(es => es.filter(e => e.id !== id)), 1700)
  }, [])

  const bumpEnergy = useCallback((amt: number) => setEnergy(e => Math.min(100, e + amt)), [])

  const bumpCombo = useCallback(() => {
    setCombo(c => ({ n: c.n + 1, t: Date.now() }))
    if (comboTimer.current) clearTimeout(comboTimer.current)
    comboTimer.current = setTimeout(() => setCombo({ n: 0, t: Date.now() }), 3600)
  }, [])

  const celebrate = useCallback(() => {
    if (wildRef.current || !roomPlaying) return
    wildRef.current = true
    setWild(true)
    setEnergy(62)
    setXp(x => x + 50)
    onWildRef.current?.()
    setTimeout(() => {
      wildRef.current = false
      setWild(false)
      setEnergy(e => Math.min(e, 58))
    }, 4200)
  }, [roomPlaying])

  const reactEmote = useCallback((em: EmoteDef) => {
    if (!roomPlaying) return
    spawnEmote(em.e, hexA(h.a, 1))
    bumpEnergy(em.energy)
    bumpCombo()
    setXp(x => x + 6)
  }, [roomPlaying, h.a, spawnEmote, bumpEnergy, bumpCombo])

  /** Hook into voting — gives energy/xp for woot & grab */
  const registerVote = useCallback((kind: 'woot' | 'meh' | 'grab', turningOn: boolean) => {
    if (!turningOn || !roomPlaying) return
    if (kind === 'woot') { bumpEnergy(15); bumpCombo(); setXp(x => x + 12); spawnEmote('🔥', hexA('#4ade80', 1), { size: 30 }) }
    else if (kind === 'grab') { bumpEnergy(8); setXp(x => x + 9); spawnEmote('⭐', hexA(h.a, 1)) }
  }, [roomPlaying, h.a, bumpEnergy, bumpCombo, spawnEmote])

  const shuffleMove = useCallback(() => setMyMove(m => m + 1), [])

  // energy decay + ambient crowd life
  useEffect(() => {
    if (!roomPlaying) { setEnergy(0); return }
    setEnergy(e => (e === 0 ? 52 : e))
    const decay = setInterval(() => setEnergy(e => Math.max(40, e - 2.5)), 1300)
    const ambient = setInterval(() => setEnergy(e => Math.min(100, e + (Math.random() < 0.5 ? 4 : 1))), 4200)
    const crowd = setInterval(() => {
      const pool = ['🔥', '🙌', '💜', '⚡', '🪩']
      spawnEmote(pool[Math.floor(Math.random() * pool.length)], hexA(h.a, 1), { size: 18, x: 20 + Math.random() * 60 })
    }, 2600)
    return () => { clearInterval(decay); clearInterval(ambient); clearInterval(crowd) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomPlaying])

  // max the floor -> it goes wild
  useEffect(() => {
    if (roomPlaying && energy >= 100) celebrate()
  }, [energy, roomPlaying, celebrate])

  return {
    energy, combo, xp, level, emotes, myMove, wild, hot,
    reactEmote, registerVote, shuffleMove, celebrate,
  }
}
