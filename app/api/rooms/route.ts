import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { RoomRow } from '@/lib/supabase/types'

export async function GET() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('rooms')
    .select('id, slug, name, description, is_private, created_at, owner_id')
    .eq('is_private', false)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { name, description, slug, is_private, welcome_message, max_djs } = body

  if (!name || !slug) return NextResponse.json({ error: 'name and slug required' }, { status: 400 })
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: 'slug may only contain lowercase letters, numbers, and hyphens' }, { status: 400 })
  }

  const { data: roomData, error } = await supabase
    .from('rooms')
    .insert([{
      name,
      slug,
      description: description ?? null,
      owner_id: user.id,
      welcome_message: welcome_message ?? null,
      is_private: is_private ?? false,
      max_djs: max_djs ?? 5,
    }])
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const room = roomData as RoomRow

  await supabase.from('room_members').insert([{
    room_id: room.id,
    user_id: user.id,
    role: 'host' as const,
  }])

  return NextResponse.json(room, { status: 201 })
}
