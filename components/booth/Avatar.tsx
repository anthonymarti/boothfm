import { hexA } from '@/lib/booth'

interface AvatarProps {
  name: string
  color?: string
  size?: number
  ring?: boolean
}

/** Booth monogram avatar — rounded square with gradient fill + dark initial */
export function Avatar({ name, color = 'var(--accent)', size = 28, ring }: AvatarProps) {
  const ch = (name || '?').replace(/[^a-z0-9]/gi, '').slice(0, 1).toUpperCase() || '?'
  // hexA handles non-hex (var(--accent)) by falling back to a purple tint
  return (
    <span style={{
      width: size, height: size, borderRadius: '32%', flexShrink: 0,
      display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: size * 0.42,
      color: '#0a0812',
      background: `linear-gradient(140deg, ${color}, ${hexA(color, 0.55)})`,
      boxShadow: ring ? `0 0 0 2px var(--bg), 0 0 0 3px ${color}` : 'none',
      fontFamily: 'var(--font-grotesk, "Space Grotesk", sans-serif)',
    }}>{ch}</span>
  )
}
