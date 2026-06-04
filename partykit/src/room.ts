import type * as Party from 'partykit/server'
import { jwtVerify } from 'jose'
import type { ClientMessage, Member, NowPlaying, Role, ServerMessage } from './types'

interface QueueEntry {
  videoId: string
  title: string
  duration: number
  entryId: string
}

interface RoomState {
  members: Map<string, Member>
  // connectionId -> userId
  connToUser: Map<string, string>
  // userId -> pending queue entry (the track they'll play when it's their turn)
  djQueue: string[]
  pendingTracks: Map<string, QueueEntry>
  nowPlaying: NowPlaying | null
  votes: Map<string, 'woot' | 'meh' | 'grab'>
  advanceTimer: ReturnType<typeof setTimeout> | null
}

export default class BoothRoom implements Party.Server {
  private state: RoomState = {
    members: new Map(),
    connToUser: new Map(),
    djQueue: [],
    pendingTracks: new Map(),
    nowPlaying: null,
    votes: new Map(),
    advanceTimer: null,
  }

  constructor(readonly room: Party.Room) {}

  async onConnect(conn: Party.Connection, ctx: Party.ConnectionContext) {
    const url = new URL(ctx.request.url)
    const token = url.searchParams.get('token')

    if (!token) {
      conn.send(JSON.stringify({ type: 'ERROR', message: 'No token provided' }))
      conn.close()
      return
    }

    try {
      const secret = new TextEncoder().encode(this.room.env.PARTYKIT_TOKEN_SECRET as string)
      const { payload } = await jwtVerify(token, secret)
      const userId = payload.sub as string
      const username = payload.username as string
      const avatarId = payload.avatarId as string
      const role = (payload.role as Role) ?? 'audience'

      const member: Member = { userId, username, avatarId, role, connectionId: conn.id }
      this.state.members.set(userId, member)
      this.state.connToUser.set(conn.id, userId)

      // Send full state sync to the new connection
      const syncMsg: ServerMessage = {
        type: 'SYNC',
        members: Array.from(this.state.members.values()),
        djQueue: this.state.djQueue,
        nowPlaying: this.state.nowPlaying,
        votes: Object.fromEntries(this.state.votes),
        serverTime: Date.now(),
      }
      conn.send(JSON.stringify(syncMsg))

      // Broadcast join to others
      this.broadcast(conn.id, { type: 'MEMBER_JOIN', member })
    } catch {
      conn.send(JSON.stringify({ type: 'ERROR', message: 'Invalid token' }))
      conn.close()
    }
  }

  onClose(conn: Party.Connection) {
    const userId = this.state.connToUser.get(conn.id)
    if (!userId) return
    this.state.connToUser.delete(conn.id)
    this.state.members.delete(userId)
    // Remove from DJ queue on disconnect
    if (this.state.djQueue.includes(userId)) {
      this.state.djQueue = this.state.djQueue.filter(id => id !== userId)
      this.broadcastQueueUpdate()
    }
    this.broadcastAll({ type: 'MEMBER_LEAVE', userId })
  }

  onMessage(message: string, sender: Party.Connection) {
    const userId = this.state.connToUser.get(sender.id)
    if (!userId) return
    const member = this.state.members.get(userId)
    if (!member) return

    let msg: ClientMessage
    try {
      msg = JSON.parse(message)
    } catch {
      return
    }

    switch (msg.type) {
      case 'CHAT':
        this.handleChat(member, msg.content, msg.msgType ?? 'chat')
        break
      case 'QUEUE_JOIN':
        this.handleQueueJoin(member)
        break
      case 'QUEUE_LEAVE':
        this.handleQueueLeave(userId)
        break
      case 'QUEUE_ADD':
        this.handleQueueAdd(userId, msg.videoId, msg.title, msg.duration)
        break
      case 'VOTE':
        this.handleVote(userId, msg.vote)
        break
      case 'SKIP':
        if (this.canModerate(member)) this.advance()
        break
      case 'KICK':
        if (this.canModerate(member)) this.handleKick(msg.targetUserId)
        break
      case 'QUEUE_REMOVE':
        if (this.canModerate(member)) this.handleQueueLeave(msg.targetUserId)
        break
      case 'ROLE_SET':
        if (this.canModerate(member)) this.handleRoleSet(msg.targetUserId, msg.role)
        break
      case 'REQUEST_ADVANCE':
        this.handleRequestAdvance()
        break
    }
  }

  private handleChat(member: Member, content: string, msgType: 'chat' | 'emote') {
    if (!content.trim() || content.length > 300) return
    this.broadcastAll({
      type: 'CHAT',
      id: crypto.randomUUID(),
      userId: member.userId,
      username: member.username,
      avatarId: member.avatarId,
      content: content.trim(),
      msgType,
      sentAt: Date.now(),
    })
  }

  private handleQueueJoin(member: Member) {
    if (this.state.djQueue.includes(member.userId)) return
    if (this.state.djQueue.length >= 20) return
    this.state.djQueue.push(member.userId)
    this.broadcastQueueUpdate()

    // If nothing is playing and they have a pending track, start now
    if (!this.state.nowPlaying) this.tryAdvance()
  }

  private handleQueueLeave(userId: string) {
    this.state.djQueue = this.state.djQueue.filter(id => id !== userId)
    this.broadcastQueueUpdate()
  }

  private handleQueueAdd(userId: string, videoId: string, title: string, duration: number) {
    if (!videoId || !title || duration <= 0) return
    this.state.pendingTracks.set(userId, {
      videoId,
      title,
      duration: Math.min(duration, 600), // cap at 10 min
      entryId: crypto.randomUUID(),
    })
    // If they're already up next (first in queue) and nothing is playing, start
    if (!this.state.nowPlaying && this.state.djQueue[0] === userId) {
      this.tryAdvance()
    }
  }

  private handleVote(userId: string, vote: 'woot' | 'meh' | 'grab') {
    if (!this.state.nowPlaying) return
    if (this.state.nowPlaying.djUserId === userId) return // can't vote own track
    this.state.votes.set(userId, vote)
    this.broadcastVoteCounts()
  }

  private handleKick(targetUserId: string) {
    const conn = this.findConnection(targetUserId)
    if (conn) {
      conn.send(JSON.stringify({ type: 'KICK', userId: targetUserId }))
      conn.close()
    }
    this.handleQueueLeave(targetUserId)
    this.state.members.delete(targetUserId)
    this.broadcastAll({ type: 'MEMBER_LEAVE', userId: targetUserId })
  }

  private handleRoleSet(targetUserId: string, role: Role) {
    const member = this.state.members.get(targetUserId)
    if (!member) return
    member.role = role
    this.broadcastAll({ type: 'ROLE_UPDATE', userId: targetUserId, role })
  }

  private handleRequestAdvance() {
    if (!this.state.nowPlaying) return
    const { startedAt, duration } = this.state.nowPlaying
    // Only advance if the track should have ended (with 3s grace period)
    if (Date.now() >= startedAt + duration * 1000 - 3000) {
      this.advance()
    }
  }

  private tryAdvance() {
    const nextUserId = this.state.djQueue[0]
    if (!nextUserId) return
    const track = this.state.pendingTracks.get(nextUserId)
    if (!track) return // DJ hasn't submitted a track yet
    this.playTrack(nextUserId, track)
  }

  private advance() {
    if (this.state.advanceTimer) {
      clearTimeout(this.state.advanceTimer)
      this.state.advanceTimer = null
    }
    // Rotate queue: move current DJ to back
    if (this.state.djQueue.length > 0) {
      const current = this.state.djQueue.shift()!
      this.state.djQueue.push(current)
    }
    this.state.nowPlaying = null
    this.state.votes.clear()
    this.broadcastAll({ type: 'NOW_PLAYING', nowPlaying: null })
    this.tryAdvance()
  }

  private playTrack(userId: string, track: QueueEntry) {
    const member = this.state.members.get(userId)
    if (!member) return
    this.state.pendingTracks.delete(userId)
    this.state.votes.clear()

    const nowPlaying: NowPlaying = {
      videoId: track.videoId,
      title: track.title,
      djUserId: userId,
      djUsername: member.username,
      startedAt: Date.now(),
      duration: track.duration,
      entryId: track.entryId,
    }
    this.state.nowPlaying = nowPlaying
    this.broadcastAll({ type: 'NOW_PLAYING', nowPlaying })
    this.broadcastQueueUpdate()

    // Schedule auto-advance
    this.state.advanceTimer = setTimeout(() => this.advance(), track.duration * 1000)
  }

  private canModerate(member: Member): boolean {
    return ['host', 'co-host', 'bouncer'].includes(member.role)
  }

  private broadcastQueueUpdate() {
    const memberMap: Record<string, { username: string; avatarId: string }> = {}
    for (const [id, m] of this.state.members) {
      memberMap[id] = { username: m.username, avatarId: m.avatarId }
    }
    this.broadcastAll({
      type: 'QUEUE_UPDATE',
      djQueue: this.state.djQueue,
      members: memberMap,
    })
  }

  private broadcastVoteCounts() {
    let woots = 0, mehs = 0, grabs = 0
    for (const v of this.state.votes.values()) {
      if (v === 'woot') woots++
      else if (v === 'meh') mehs++
      else grabs++
    }
    this.broadcastAll({ type: 'VOTE_UPDATE', woots, mehs, grabs })
  }

  private broadcastAll(msg: ServerMessage) {
    this.room.broadcast(JSON.stringify(msg))
  }

  private broadcast(excludeConnId: string, msg: ServerMessage) {
    this.room.broadcast(JSON.stringify(msg), [excludeConnId])
  }

  private findConnection(userId: string): Party.Connection | null {
    for (const [connId, uid] of this.state.connToUser) {
      if (uid === userId) {
        return this.room.getConnection(connId) ?? null
      }
    }
    return null
  }
}

BoothRoom satisfies Party.Worker
