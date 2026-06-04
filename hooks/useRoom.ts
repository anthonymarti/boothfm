'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import PartySocket from 'partysocket'
import type {
  ChatMessage,
  ClientMessage,
  Member,
  NowPlaying,
  ServerMessage,
  VoteCounts,
} from '@/lib/partykit/types'

interface UseRoomOptions {
  slug: string
  userId: string
}

export interface RoomState {
  connected: boolean
  members: Map<string, Member>
  djQueue: string[]
  nowPlaying: NowPlaying | null
  votes: VoteCounts
  myVote: 'woot' | 'meh' | 'grab' | null
  messages: ChatMessage[]
  serverTimeOffset: number
}

export function useRoom({ slug, userId }: UseRoomOptions) {
  const socketRef = useRef<PartySocket | null>(null)
  const [state, setState] = useState<RoomState>({
    connected: false,
    members: new Map(),
    djQueue: [],
    nowPlaying: null,
    votes: { woots: 0, mehs: 0, grabs: 0 },
    myVote: null,
    messages: [],
    serverTimeOffset: 0,
  })

  useEffect(() => {
    let socket: PartySocket

    async function connect() {
      const res = await fetch(`/api/rooms/${slug}/party-token`)
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        console.error('[booth] party-token fetch failed', res.status, body)
        setState(s => ({
          ...s,
          messages: [...s.messages, {
            id: crypto.randomUUID(),
            userId: 'system', username: 'system', avatarId: '',
            content: `Connection error: ${body?.error ?? res.statusText}`,
            msgType: 'system', sentAt: Date.now(),
          }],
        }))
        return
      }
      const { token } = await res.json()

      socket = new PartySocket({
        host: process.env.NEXT_PUBLIC_PARTYKIT_HOST!,
        room: slug,
        query: { token },
      })
      socketRef.current = socket

      socket.addEventListener('open', () => {
        setState(s => ({ ...s, connected: true }))
      })

      socket.addEventListener('close', () => {
        setState(s => ({ ...s, connected: false }))
      })

      socket.addEventListener('message', (event) => {
        const msg: ServerMessage = JSON.parse(event.data)
        handleMessage(msg)
      })
    }

    function handleMessage(msg: ServerMessage) {
      setState(prev => {
        switch (msg.type) {
          case 'SYNC': {
            const members = new Map(msg.members.map(m => [m.userId, m]))
            const myVoteEntry = msg.votes[userId] ?? null
            return {
              ...prev,
              members,
              djQueue: msg.djQueue,
              nowPlaying: msg.nowPlaying,
              serverTimeOffset: Date.now() - msg.serverTime,
              myVote: myVoteEntry as typeof prev.myVote,
              votes: computeVoteCounts(msg.votes),
            }
          }
          case 'MEMBER_JOIN': {
            const members = new Map(prev.members)
            members.set(msg.member.userId, msg.member)
            const joinMsg: ChatMessage = {
              id: crypto.randomUUID(),
              userId: 'system',
              username: 'system',
              avatarId: '',
              content: `${msg.member.username} joined`,
              msgType: 'system',
              sentAt: Date.now(),
            }
            return { ...prev, members, messages: [...prev.messages.slice(-199), joinMsg] }
          }
          case 'MEMBER_LEAVE': {
            const members = new Map(prev.members)
            const left = members.get(msg.userId)
            members.delete(msg.userId)
            const leaveMsg: ChatMessage = {
              id: crypto.randomUUID(),
              userId: 'system',
              username: 'system',
              avatarId: '',
              content: `${left?.username ?? 'Someone'} left`,
              msgType: 'system',
              sentAt: Date.now(),
            }
            return { ...prev, members, messages: [...prev.messages.slice(-199), leaveMsg] }
          }
          case 'ROLE_UPDATE': {
            const members = new Map(prev.members)
            const m = members.get(msg.userId)
            if (m) members.set(msg.userId, { ...m, role: msg.role })
            return { ...prev, members }
          }
          case 'QUEUE_UPDATE': {
            // Merge incoming member sketches into existing members
            const members = new Map(prev.members)
            for (const [uid, sketch] of Object.entries(msg.members)) {
              const existing = members.get(uid)
              if (existing) members.set(uid, { ...existing, ...sketch })
            }
            return { ...prev, djQueue: msg.djQueue, members }
          }
          case 'NOW_PLAYING':
            return { ...prev, nowPlaying: msg.nowPlaying, votes: { woots: 0, mehs: 0, grabs: 0 }, myVote: null }
          case 'VOTE_UPDATE':
            return { ...prev, votes: { woots: msg.woots, mehs: msg.mehs, grabs: msg.grabs } }
          case 'CHAT': {
            const chatMsg: ChatMessage = {
              id: msg.id,
              userId: msg.userId,
              username: msg.username,
              avatarId: msg.avatarId,
              content: msg.content,
              msgType: msg.msgType,
              sentAt: msg.sentAt,
            }
            return { ...prev, messages: [...prev.messages.slice(-199), chatMsg] }
          }
          case 'KICK':
            if (msg.userId === userId) window.location.href = '/rooms'
            return prev
          default:
            return prev
        }
      })
    }

    connect()
    return () => { socket?.close() }
  }, [slug, userId])

  const send = useCallback((msg: ClientMessage) => {
    socketRef.current?.send(JSON.stringify(msg))
  }, [])

  return { state, send }
}

function computeVoteCounts(votes: Record<string, 'woot' | 'meh' | 'grab'>): VoteCounts {
  let woots = 0, mehs = 0, grabs = 0
  for (const v of Object.values(votes)) {
    if (v === 'woot') woots++
    else if (v === 'meh') mehs++
    else grabs++
  }
  return { woots, mehs, grabs }
}
