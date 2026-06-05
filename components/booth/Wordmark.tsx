interface WordmarkProps {
  size?: number
  glow?: boolean
}

export function Wordmark({ size = 26, glow = true }: WordmarkProps) {
  return (
    <span style={{
      fontFamily: 'var(--font-grotesk, "Space Grotesk", sans-serif)',
      fontWeight: 700,
      fontSize: size,
      letterSpacing: '-0.04em',
      lineHeight: 1,
      display: 'inline-flex',
      alignItems: 'center',
      gap: size * 0.34,
    }}>
      <span style={{
        width: size * 0.82,
        height: size * 0.82,
        borderRadius: 6,
        position: 'relative',
        display: 'inline-grid',
        placeItems: 'center',
        flexShrink: 0,
        background: 'linear-gradient(140deg, var(--accent), var(--accent-2))',
        boxShadow: glow ? '0 0 calc(18px * var(--glow)) rgba(168,85,247,calc(0.5 * var(--glow)))' : 'none',
      }}>
        <span style={{
          width: size * 0.26,
          height: size * 0.26,
          borderRadius: '50%',
          background: '#0b0a16',
        }} />
      </span>
      <span style={{
        color: 'var(--text)',
        textShadow: glow ? '0 0 calc(22px * var(--glow)) rgba(168,85,247,calc(0.35 * var(--glow)))' : 'none',
      }}>
        Booth
      </span>
    </span>
  )
}
