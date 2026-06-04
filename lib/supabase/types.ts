export type Role = 'host' | 'co-host' | 'bouncer' | 'dj' | 'audience'
export type MessageType = 'chat' | 'emote' | 'system'

export interface UserRow {
  id: string
  username: string
  avatar_id: string
  level: number
  points: number
  created_at: string
}

export interface RoomRow {
  id: string
  slug: string
  name: string
  description: string | null
  owner_id: string
  welcome_message: string | null
  max_djs: number
  is_private: boolean
  created_at: string
}

export interface RoomMemberRow {
  room_id: string
  user_id: string
  role: Role
  joined_at: string
}

export interface QueueEntryRow {
  id: string
  room_id: string
  user_id: string
  video_id: string
  title: string
  duration: number
  woots: number
  mehs: number
  grabs: number
  played_at: string
}

export interface ChatMessageRow {
  id: string
  room_id: string
  user_id: string
  content: string
  type: MessageType
  sent_at: string
}

export interface BanRow {
  room_id: string
  user_id: string
  banned_by: string
  reason: string | null
  expires_at: string | null
  created_at: string
}

export type Database = {
  public: {
    Tables: {
      users: {
        Row: UserRow
        Insert: { id: string; username: string; avatar_id?: string; level?: number; points?: number }
        Update: Partial<{ username: string; avatar_id: string; level: number; points: number }>
      }
      rooms: {
        Row: RoomRow
        Insert: {
          id?: string
          slug: string
          name: string
          description?: string | null
          owner_id: string
          welcome_message?: string | null
          max_djs?: number
          is_private?: boolean
        }
        Update: Partial<{
          slug: string
          name: string
          description: string | null
          welcome_message: string | null
          max_djs: number
          is_private: boolean
        }>
      }
      room_members: {
        Row: RoomMemberRow
        Insert: { room_id: string; user_id: string; role: Role }
        Update: { role?: Role }
      }
      queue_entries: {
        Row: QueueEntryRow
        Insert: {
          id?: string
          room_id: string
          user_id: string
          video_id: string
          title: string
          duration: number
          woots?: number
          mehs?: number
          grabs?: number
          played_at?: string
        }
        Update: Partial<{ woots: number; mehs: number; grabs: number }>
      }
      chat_messages: {
        Row: ChatMessageRow
        Insert: { id?: string; room_id: string; user_id: string; content: string; type?: MessageType }
        Update: never
      }
      bans: {
        Row: BanRow
        Insert: { room_id: string; user_id: string; banned_by: string; reason?: string | null; expires_at?: string | null }
        Update: never
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
