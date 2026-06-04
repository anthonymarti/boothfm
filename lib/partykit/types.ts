// Re-export shared types for the Next.js app
export type Role = 'host' | 'co-host' | 'bouncer' | 'dj' | 'audience'

export interface Member {
  userId: string
  username: string
  avatarId: string
  role: Role
  connectionId: string
}

export interface NowPlaying {
  videoId: string
  title: string
  djUserId: string
  djUsername: string
  startedAt: number
  duration: number
  entryId: string
}

export type ServerMessage =
  | { type: 'SYNC'; members: Member[]; djQueue: string[]; nowPlaying: NowPlaying | null; votes: Record<string, 'woot' | 'meh' | 'grab'>; serverTime: number }
  | { type: 'MEMBER_JOIN'; member: Member }
  | { type: 'MEMBER_LEAVE'; userId: string }
  | { type: 'ROLE_UPDATE'; userId: string; role: Role }
  | { type: 'QUEUE_UPDATE'; djQueue: string[]; members: Record<string, Pick<Member, 'username' | 'avatarId'>> }
  | { type: 'NOW_PLAYING'; nowPlaying: NowPlaying | null }
  | { type: 'VOTE_UPDATE'; woots: number; mehs: number; grabs: number }
  | { type: 'CHAT'; id: string; userId: string; username: string; avatarId: string; content: string; msgType: 'chat' | 'emote' | 'system'; sentAt: number }
  | { type: 'ERROR'; message: string }
  | { type: 'KICK'; userId: string }

export type ClientMessage =
  | { type: 'QUEUE_JOIN' }
  | { type: 'QUEUE_LEAVE' }
  | { type: 'QUEUE_ADD'; videoId: string; title: string; duration: number }
  | { type: 'VOTE'; vote: 'woot' | 'meh' | 'grab' }
  | { type: 'CHAT'; content: string; msgType?: 'chat' | 'emote' }
  | { type: 'SKIP' }
  | { type: 'KICK'; targetUserId: string }
  | { type: 'QUEUE_REMOVE'; targetUserId: string }
  | { type: 'ROLE_SET'; targetUserId: string; role: Role }
  | { type: 'REQUEST_ADVANCE' }

export interface ChatMessage {
  id: string
  userId: string
  username: string
  avatarId: string
  content: string
  msgType: 'chat' | 'emote' | 'system'
  sentAt: number
}

export interface VoteCounts {
  woots: number
  mehs: number
  grabs: number
}
