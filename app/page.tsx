import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground gap-6 p-8">
      <div className="text-center space-y-3">
        <h1 className="text-6xl font-bold tracking-tight">Booth</h1>
        <p className="text-xl text-muted-foreground max-w-md">
          Take turns DJing. Listen together. Chat in real time.
        </p>
      </div>
      <div className="flex gap-3">
        <Button asChild size="lg">
          <Link href="/rooms">Browse Rooms</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/register">Get Started</Link>
        </Button>
      </div>
    </div>
  )
}
