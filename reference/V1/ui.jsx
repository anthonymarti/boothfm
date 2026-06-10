// ui.jsx — shared primitives + icons for Booth

const { useState, useEffect, useRef, useCallback } = React;

/* ---------- icons (simple stroke set) ---------- */
function Ic({ d, size = 18, fill = "none", sw = 1.8, children, vb = "0 0 24 24", style }) {
  return (
    <svg width={size} height={size} viewBox={vb} fill={fill} stroke="currentColor"
      strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={style} aria-hidden="true">
      {d ? <path d={d} /> : children}
    </svg>
  );
}
const Icons = {
  play:    (p) => <Ic {...p} fill="currentColor" sw={0}><path d="M8 5.5v13l11-6.5z" /></Ic>,
  search:  (p) => <Ic {...p}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></Ic>,
  plus:    (p) => <Ic {...p} d="M12 5v14M5 12h14" />,
  x:       (p) => <Ic {...p} d="M6 6l12 12M18 6L6 18" />,
  chevR:   (p) => <Ic {...p} d="M9 6l6 6-6 6" />,
  arrowR:  (p) => <Ic {...p} d="M5 12h14M13 6l6 6-6 6" />,
  lock:    (p) => <Ic {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></Ic>,
  users:   (p) => <Ic {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19a5.5 5.5 0 0111 0" /><path d="M16 5.2a3.2 3.2 0 010 5.6M16.5 19a5.5 5.5 0 00-2.2-4.4" /></Ic>,
  send:    (p) => <Ic {...p} d="M5 12l15-7-7 15-2-6-6-2z" />,
  skip:    (p) => <Ic {...p}><path d="M5 5v14l9-7z" /><path d="M16 5v14" /></Ic>,
  music:   (p) => <Ic {...p}><circle cx="7" cy="18" r="2.4" /><circle cx="18" cy="16" r="2.4" /><path d="M9.4 18V6l10.6-2v12" /></Ic>,
  star:    (p) => <Ic {...p}><path d="M12 4l2.3 4.9 5.2.7-3.8 3.7.9 5.2-4.6-2.5-4.6 2.5.9-5.2L4.5 9.6l5.2-.7z" /></Ic>,
  thumbUp: (p) => <Ic {...p}><path d="M7 11v9H4a1 1 0 01-1-1v-7a1 1 0 011-1h3z" /><path d="M7 11l4-7a2 2 0 012 1.5V9h5.5a2 2 0 012 2.4l-1.3 6A2 2 0 0118.2 19H7" /></Ic>,
  thumbDn: (p) => <Ic {...p}><path d="M17 13V4h3a1 1 0 011 1v7a1 1 0 01-1 1h-3z" /><path d="M17 13l-4 7a2 2 0 01-2-1.5V15H5.5a2 2 0 01-2-2.4l1.3-6A2 2 0 015.8 5H17" /></Ic>,
  bolt:    (p) => <Ic {...p} fill="currentColor" sw={0}><path d="M13 2L4 14h6l-1 8 9-12h-6z" /></Ic>,
  logout:  (p) => <Ic {...p}><path d="M14 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2v-2" /><path d="M18 12H9M15 9l3 3-3 3" /></Ic>,
  back:    (p) => <Ic {...p} d="M15 6l-6 6 6 6" />,
  eye:     (p) => <Ic {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="2.6" /></Ic>,
  check:   (p) => <Ic {...p} d="M5 12.5l4.5 4.5L19 7" />,
};

/* ---------- wordmark ---------- */
function Wordmark({ size = 26, glow = true }) {
  return (
    <span style={{
      fontFamily: "var(--font)", fontWeight: 700, fontSize: size, letterSpacing: "-0.04em",
      lineHeight: 1, display: "inline-flex", alignItems: "center", gap: size * 0.34,
    }}>
      <span style={{
        width: size * 0.82, height: size * 0.82, borderRadius: 6, position: "relative",
        display: "inline-grid", placeItems: "center", flex: "none",
        background: "linear-gradient(140deg, var(--accent), var(--accent-2))",
        boxShadow: glow ? "0 0 calc(18px * var(--glow)) rgba(168,85,247,calc(0.5 * var(--glow)))" : "none",
      }}>
        <span style={{ width: size * 0.26, height: size * 0.26, borderRadius: "50%", background: "#0b0a16" }} />
      </span>
      <span style={{
        color: "var(--text)",
        textShadow: glow ? "0 0 calc(22px * var(--glow)) rgba(168,85,247,calc(0.35 * var(--glow)))" : "none",
      }}>Booth</span>
    </span>
  );
}

/* ---------- button ---------- */
function Btn({ children, variant = "primary", size = "md", accent, glow, loading, disabled, full, icon, style, ...rest }) {
  const [hover, setHover] = useState(false);
  const a = accent || "var(--accent)";
  const pads = { sm: "8px 14px", md: "11px 20px", lg: "15px 26px" }[size];
  const fs = { sm: 13, md: 14.5, lg: 16 }[size];
  const base = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 9,
    fontFamily: "var(--font)", fontWeight: 600, fontSize: fs, letterSpacing: "-0.01em",
    padding: pads, borderRadius: 999, width: full ? "100%" : "auto",
    transition: "all .18s cubic-bezier(.2,.7,.2,1)", whiteSpace: "nowrap",
    opacity: disabled ? 0.5 : 1, pointerEvents: disabled || loading ? "none" : "auto",
    position: "relative", overflow: "hidden",
  };
  const variants = {
    primary: {
      color: "#0a0812",
      background: `linear-gradient(135deg, ${a}, var(--accent-2))`,
      boxShadow: hover
        ? `0 0 calc(26px * var(--glow)) ${a}, 0 6px 22px rgba(0,0,0,0.4)`
        : `0 0 calc(12px * var(--glow)) ${a}88, 0 3px 14px rgba(0,0,0,0.35)`,
      transform: hover ? "translateY(-1px)" : "none",
    },
    ghost: {
      color: hover ? "var(--text)" : "var(--text-2)",
      background: hover ? "rgba(168,134,255,0.08)" : "transparent",
      border: "1px solid var(--hairline-2)",
    },
    outline: {
      color: hover ? "#0a0812" : a,
      background: hover ? a : "transparent",
      border: `1px solid ${a}`,
      boxShadow: hover ? `0 0 calc(20px * var(--glow)) ${a}aa` : "none",
    },
    soft: {
      color: "var(--text)",
      background: hover ? "rgba(168,134,255,0.14)" : "rgba(168,134,255,0.08)",
      border: "1px solid var(--hairline)",
    },
    danger: {
      color: hover ? "#0a0812" : "var(--rose)",
      background: hover ? "var(--rose)" : "transparent",
      border: "1px solid rgba(251,113,133,0.5)",
    },
  };
  return (
    <button {...rest} disabled={disabled || loading}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ ...base, ...variants[variant], ...style }}>
      {loading && <Spinner size={fs} color={variant === "primary" ? "#0a0812" : a} />}
      {!loading && icon}
      {!loading && children}
    </button>
  );
}

function Spinner({ size = 16, color = "currentColor" }) {
  return (
    <span style={{
      width: size, height: size, borderRadius: "50%", flex: "none",
      border: `2px solid ${color}33`, borderTopColor: color,
      animation: "spin .7s linear infinite", display: "inline-block",
    }} />
  );
}

/* ---------- field ---------- */
function Field({ label, hint, error, prefix, children }) {
  return (
    <label style={{ display: "block" }}>
      {label && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 7 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text-2)", letterSpacing: "0.01em" }}>{label}</span>
          {prefix && <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text-3)" }}>{prefix}</span>}
        </div>
      )}
      {children}
      {(hint || error) && (
        <div style={{ marginTop: 6, fontSize: 12, color: error ? "var(--rose)" : "var(--text-3)", display: "flex", alignItems: "center", gap: 5 }}>
          {error && <Icons.x size={12} />}
          {error || hint}
        </div>
      )}
    </label>
  );
}

function Input({ error, icon, suffix, style, ...rest }) {
  const [focus, setFocus] = useState(false);
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      background: "rgba(8,8,18,0.6)", borderRadius: "var(--r)",
      border: `1px solid ${error ? "rgba(251,113,133,0.6)" : focus ? "var(--accent)" : "var(--hairline-2)"}`,
      boxShadow: focus ? `0 0 0 3px ${error ? "rgba(251,113,133,0.12)" : "rgba(168,85,247,0.14)"}` : "none",
      padding: "0 13px", transition: "all .16s ease",
    }}>
      {icon && <span style={{ color: focus ? "var(--accent)" : "var(--text-3)", display: "flex" }}>{icon}</span>}
      <input {...rest} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={{
          flex: 1, background: "none", border: "none", outline: "none", color: "var(--text)",
          fontSize: 15, padding: "13px 0", letterSpacing: "-0.01em", minWidth: 0, ...style,
        }} />
      {suffix}
    </div>
  );
}

/* ---------- badge / pill ---------- */
function Badge({ children, color = "var(--accent)", glow, solid, style }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      fontFamily: "var(--mono)", fontSize: 10.5, fontWeight: 700, letterSpacing: "0.06em",
      textTransform: "uppercase", padding: "4px 9px", borderRadius: 999,
      color: solid ? "#0a0812" : color,
      background: solid ? color : `${hexA(color, 0.12)}`,
      border: solid ? "none" : `1px solid ${hexA(color, 0.32)}`,
      boxShadow: glow ? `0 0 calc(14px * var(--glow)) ${hexA(color, 0.5)}` : "none",
      ...style,
    }}>{children}</span>
  );
}

/* ---------- avatar (monogram) ---------- */
function Avatar({ name, color = "var(--accent)", size = 28, ring }) {
  const ch = (name || "?").replace(/[^a-z0-9]/gi, "").slice(0, 1).toUpperCase() || "?";
  return (
    <span style={{
      width: size, height: size, borderRadius: "32%", flex: "none",
      display: "grid", placeItems: "center", fontWeight: 700, fontSize: size * 0.42,
      color: "#0a0812", background: `linear-gradient(140deg, ${color}, ${hexA(color, 0.55)})`,
      boxShadow: ring ? `0 0 0 2px var(--bg), 0 0 0 3px ${color}` : "none",
      fontFamily: "var(--font)",
    }}>{ch}</span>
  );
}

/* ---------- glass panel ---------- */
function Panel({ children, style, glowColor, pad = 0, hover, ...rest }) {
  return (
    <div {...rest} style={{
      background: `rgba(16,16,32,var(--panel-alpha))`,
      backdropFilter: "blur(var(--glass))", WebkitBackdropFilter: "blur(var(--glass))",
      border: "1px solid var(--hairline)", borderRadius: "var(--r-lg)",
      padding: pad, position: "relative", ...style,
    }}>{children}</div>
  );
}

/* ---------- helpers ---------- */
function hexA(hex, a) {
  if (!hex || hex.startsWith("var")) return `rgba(168,85,247,${a})`;
  const h = hex.replace("#", "");
  const n = h.length === 3 ? h.split("").map(c => c + c).join("") : h;
  const r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

/* ---------- striped image placeholder (for video / thumbs) ---------- */
function Placeholder({ label, style, color = "rgba(168,134,255,0.5)", children }) {
  return (
    <div style={{
      position: "relative", display: "grid", placeItems: "center", overflow: "hidden",
      background: `repeating-linear-gradient(135deg, rgba(168,134,255,0.05) 0 12px, rgba(8,8,18,0) 12px 24px), #0a0a16`,
      ...style,
    }}>
      {children || (
        <span style={{ fontFamily: "var(--mono)", fontSize: 11, color, letterSpacing: "0.08em", textTransform: "uppercase" }}>{label}</span>
      )}
    </div>
  );
}

Object.assign(window, { Icons, Wordmark, Btn, Spinner, Field, Input, Badge, Avatar, Panel, Placeholder, hexA });
