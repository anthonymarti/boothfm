import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')
  if (!q) return NextResponse.json({ error: 'query required' }, { status: 400 })

  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'YouTube API not configured' }, { status: 500 })

  const url = new URL('https://www.googleapis.com/youtube/v3/search')
  url.searchParams.set('part', 'snippet')
  url.searchParams.set('type', 'video')
  url.searchParams.set('videoCategoryId', '10') // Music
  url.searchParams.set('maxResults', '10')
  url.searchParams.set('q', q)
  url.searchParams.set('key', apiKey)

  const res = await fetch(url.toString())
  if (!res.ok) return NextResponse.json({ error: 'YouTube API error' }, { status: 502 })

  const json = await res.json()

  // Also fetch durations via videos endpoint
  const ids = json.items.map((i: { id: { videoId: string } }) => i.id.videoId).join(',')
  const detailUrl = new URL('https://www.googleapis.com/youtube/v3/videos')
  detailUrl.searchParams.set('part', 'contentDetails,snippet')
  detailUrl.searchParams.set('id', ids)
  detailUrl.searchParams.set('key', apiKey)

  const detailRes = await fetch(detailUrl.toString())
  const detailJson = await detailRes.json()

  const durationMap: Record<string, number> = {}
  for (const item of detailJson.items ?? []) {
    durationMap[item.id] = parseISO8601Duration(item.contentDetails.duration)
  }

  const results = json.items.map((item: {
    id: { videoId: string }
    snippet: { title: string; channelTitle: string; thumbnails: { default: { url: string } } }
  }) => ({
    videoId: item.id.videoId,
    title: item.snippet.title,
    channel: item.snippet.channelTitle,
    thumbnail: item.snippet.thumbnails.default.url,
    duration: durationMap[item.id.videoId] ?? 0,
  }))

  return NextResponse.json(results)
}

function parseISO8601Duration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return 0
  const h = parseInt(match[1] ?? '0')
  const m = parseInt(match[2] ?? '0')
  const s = parseInt(match[3] ?? '0')
  return h * 3600 + m * 60 + s
}
