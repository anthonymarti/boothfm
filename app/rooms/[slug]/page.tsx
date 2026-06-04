import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { RoomRow, UserRow } from '@/lib/supabase/types'
import { RoomView } from './RoomView'

export default async function RoomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: roomData } = await supabase
    .from('rooms')
    .select('*')
    .eq('slug', slug)
    .single()
  const room = roomData as RoomRow | null

  if (!room) redirect('/rooms')

  const { data: profileData } = await supabase
    .from('users')
    .select('username, avatar_id')
    .eq('id', user.id)
    .single()
  const profile = profileData as Pick<UserRow, 'username' | 'avatar_id'> | null

  return (
    <RoomView
      room={room}
      userId={user.id}
      username={profile?.username ?? user.email?.split('@')[0] ?? 'Guest'}
    />
  )
}
