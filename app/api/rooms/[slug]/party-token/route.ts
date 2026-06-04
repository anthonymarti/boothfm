import { NextResponse } from 'next/server'
import { SignJWT } from 'jose'
import { createClient } from '@/lib/supabase/server'
import type { RoomRow, RoomMemberRow, BanRow, UserRow } from '@/lib/supabase/types'

const secret = new TextEncoder().encode(process.env.PARTYKIT_TOKEN_SECRET!)

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profileData } = await supabase
    .from('users')
    .select('username, avatar_id')
    .eq('id', user.id)
    .single()
  const profile = profileData as Pick<UserRow, 'username' | 'avatar_id'> | null

  const { data: roomData } = await supabase
    .from('rooms')
    .select('id')
    .eq('slug', slug)
    .single()
  const room = roomData as Pick<RoomRow, 'id'> | null

  if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 })

  const { data: banData } = await supabase
    .from('bans')
    .select('expires_at')
    .eq('room_id', room.id)
    .eq('user_id', user.id)
    .maybeSingle()
  const ban = banData as Pick<BanRow, 'expires_at'> | null

  if (ban) {
    const expired = ban.expires_at && new Date(ban.expires_at) < new Date()
    if (!expired) return NextResponse.json({ error: 'You are banned from this room' }, { status: 403 })
  }

  const { data: memberData } = await supabase
    .from('room_members')
    .select('role')
    .eq('room_id', room.id)
    .eq('user_id', user.id)
    .maybeSingle()
  const member = memberData as Pick<RoomMemberRow, 'role'> | null

  const role = member?.role ?? 'audience'

  const token = await new SignJWT({
    sub: user.id,
    username: profile?.username ?? user.email?.split('@')[0],
    avatarId: profile?.avatar_id ?? 'default',
    roomId: room.id,
    role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('1h')
    .sign(secret)

  return NextResponse.json({ token })
}
