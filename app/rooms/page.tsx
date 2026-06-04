import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { RoomRow } from '@/lib/supabase/types'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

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
    <div className="min-h-screen bg-background">
      <header className="border-b px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold">Booth</Link>
        <Button asChild>
          <Link href="/rooms/create">+ Create Room</Link>
        </Button>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-4">
        <h2 className="text-lg font-semibold text-muted-foreground">Public Rooms</h2>
        {!rooms?.length && (
          <p className="text-muted-foreground">No rooms yet. Create one!</p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {rooms?.map(room => (
            <Link key={room.id} href={`/rooms/${room.slug}`}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{room.name}</CardTitle>
                    {room.is_private && <Badge variant="secondary">Private</Badge>}
                  </div>
                  {room.description && (
                    <CardDescription className="line-clamp-2">{room.description}</CardDescription>
                  )}
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
