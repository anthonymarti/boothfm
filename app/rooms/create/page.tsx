'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export default function CreateRoomPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [welcomeMessage, setWelcomeMessage] = useState('')
  const [maxDjs, setMaxDjs] = useState(5)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function handleNameChange(v: string) {
    setName(v)
    setSlug(v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const res = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, slug, description, welcome_message: welcomeMessage, max_djs: maxDjs }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error ?? 'Failed to create room')
      setLoading(false)
    } else {
      router.push(`/rooms/${data.slug}`)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b px-6 py-4">
        <Link href="/rooms" className="text-2xl font-bold">Booth</Link>
      </header>
      <main className="max-w-lg mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Create a Room</CardTitle>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="space-y-2">
                <Label htmlFor="name">Room Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={e => handleNameChange(e.target.value)}
                  placeholder="Chill Lounge"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">URL Slug</Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  placeholder="chill-lounge"
                  required
                />
                <p className="text-xs text-muted-foreground">booth.fm/rooms/{slug || '…'}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="What kind of music do you play here?"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="welcome">Welcome Message</Label>
                <Input
                  id="welcome"
                  value={welcomeMessage}
                  onChange={e => setWelcomeMessage(e.target.value)}
                  placeholder="Welcome! Please keep it chill."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxDjs">Max DJs in Queue</Label>
                <Input
                  id="maxDjs"
                  type="number"
                  min={1}
                  max={10}
                  value={maxDjs}
                  onChange={e => setMaxDjs(Number(e.target.value))}
                />
              </div>
            </CardContent>
            <CardFooter className="flex gap-3">
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating…' : 'Create Room'}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
            </CardFooter>
          </form>
        </Card>
      </main>
    </div>
  )
}
