// club.jsx — the high-rise club: dance floor, dancing characters, gamified energy

const { AUDIENCE: CB_AUD } = window.BoothData;

const DANCE_VARIANTS = ["danceA", "danceB", "danceC", "danceD"];
const ROWS = [{ d: 0.16, n: 3 }, { d: 0.38, n: 4 }, { d: 0.6, n: 4 }, { d: 0.86, n: 3 }];

/* ===================== floor-dancer layout ===================== */
function buildSlots() {
  const slots = [];
  ROWS.forEach((row) => {
    for (let i = 0; i < row.n; i++) {
      const d = row.d + (i % 2 ? 0.02 : -0.012);
      const halfW = 14 + d * 33;
      const frac = row.n === 1 ? 0.5 : i / (row.n - 1);
      let x = 50 + (frac - 0.5) * 2 * halfW;
      x += (((slots.length * 37) % 7) - 3) * 0.55;
      slots.push({
        x, d,
        scale: 0.5 + d * 0.64,
        feetBottom: 2 + (1 - d) * 43,
        z: Math.round(d * 100) + 2,
      });
    }
  });
  return slots;
}
// front-center slot index → "you"
const ME_SLOT = (() => { let s = 0; for (let i = 0; i < ROWS.length - 1; i++) s += ROWS[i].n; return s + Math.floor((ROWS[ROWS.length - 1].n - 1) / 2); })();

/* ----- levels & tiers ----- */
function hashName(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function tierOf(level) {
  if (level >= 28) return { label: "Resident", color: "#fbbf24", kind: "crown" };
  if (level >= 18) return { label: "VIP", color: "#e879f9", kind: "star" };
  if (level >= 10) return { label: "Regular", color: null, kind: null };
  return { label: "Rookie", color: null, kind: null };
}
function TierBadge({ tier, size = 12 }) {
  if (!tier || !tier.color) return null;
  const col = tier.color === "var(--accent)" ? "#a855f7" : tier.color;
  return (
    <span style={{ width: size, height: size, borderRadius: "50%", display: "grid", placeItems: "center",
      background: tier.color, boxShadow: `0 0 7px ${hexA(col, 0.9)}`, color: "#0a0812", flex: "none" }}>
      <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        {tier.kind === "crown"
          ? <path d="M3 7l4.5 3.5L12 3l4.5 7.5L21 7l-2 12H5z" />
          : <path d="M12 3.5l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.2l5.4-.8z" />}
      </svg>
    </span>
  );
}

/* ----- celebration ----- */
const CONFETTI_COLORS = ["#a855f7", "#22d3ee", "#e879f9", "#4ade80", "#fbbf24", "#fb7185", "#c084fc"];
const CONFETTI = Array.from({ length: 52 }).map((_, i) => ({
  left: (i * 53) % 100, delay: (i % 12) * 0.1, dur: 2.3 + (i % 6) * 0.45,
  size: 5 + (i % 4) * 2, color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  round: i % 3 === 0, rot: (i * 41) % 360,
}));
function Confetti() {
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 300 }}>
      {CONFETTI.map((c, i) => (
        <span key={i} style={{ position: "absolute", top: "-6%", left: `${c.left}%`, width: c.size, height: c.size * (c.round ? 1 : 1.7),
          background: c.color, borderRadius: c.round ? "50%" : 2, transform: `rotate(${c.rot}deg)`,
          boxShadow: `0 0 6px ${c.color}`, animation: `confettiFall ${c.dur}s linear ${c.delay}s infinite` }} />
      ))}
    </div>
  );
}
function WildBanner({ h }) {
  return (
    <React.Fragment>
      <div aria-hidden="true" style={{ position: "absolute", top: "45%", left: "50%", zIndex: 315, width: 130, height: 130,
        borderRadius: "50%", border: `2px solid ${h.a2}`, pointerEvents: "none", animation: "wildRing 1.1s ease-out infinite" }} />
      <div style={{ position: "absolute", top: "45%", left: "50%", zIndex: 320, textAlign: "center", pointerEvents: "none",
        animation: "wildPop .5s cubic-bezier(.2,.7,.2,1) both", filter: `drop-shadow(0 0 20px ${hexA(h.a, 0.85)})` }}>
        <div style={{ fontFamily: "var(--font)", fontWeight: 700, fontSize: "clamp(26px, 4.4vw, 44px)", letterSpacing: "-0.03em", lineHeight: 1,
          background: `linear-gradient(100deg, ${h.a}, ${h.a2} 55%, #fff)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
          FLOOR WENT WILD
        </div>
        <div style={{ marginTop: 8, fontFamily: "var(--mono)", fontSize: 11.5, letterSpacing: "0.22em", textTransform: "uppercase", color: h.a2 }}>+50 xp · hands up</div>
      </div>
    </React.Fragment>
  );
}

function useFloorDancers(djName, myMove, myLevel) {
  return React.useMemo(() => {
    const slots = buildSlots();
    const pool = CB_AUD.filter((u) => u.name !== djName);
    let pi = 0;
    return slots.map((s, k) => {
      const me = k === ME_SLOT;
      const person = me ? { id: "me", name: "you", color: "var(--accent)" } : pool[pi++ % pool.length];
      const level = me ? myLevel : 3 + (hashName(person.name) % 32);
      return {
        ...s, ...person, me, level, tier: tierOf(level),
        variant: me ? DANCE_VARIANTS[myMove % 4] : DANCE_VARIANTS[k % 4],
        dur: 1.9 + ((k * 3) % 5) * 0.24,
        delay: ((k * 0.21) % 1.8),
      };
    });
  }, [djName, myMove, myLevel]);
}

/* ===================== the scene ===================== */
function ClubScene({ h, roomPlaying, energy, hot, dj, myVote, myMove, myLevel, emotes, combo, wild, style }) {
  const dancers = useFloorDancers(dj.name, myMove, myLevel);
  const peak = hot || wild;
  return (
    <div style={{
      position: "relative", width: "100%", borderRadius: "var(--r-lg)", overflow: "hidden",
      border: `1px solid ${roomPlaying ? hexA(h.a, 0.32) : "var(--hairline)"}`,
      background: "linear-gradient(180deg, #0a0816 0%, #07060f 52%, #050409 100%)",
      boxShadow: roomPlaying ? `0 0 calc(50px * var(--glow)) ${hexA(h.a, peak ? 0.3 : 0.16)}, inset 0 0 120px rgba(0,0,0,0.6)` : "inset 0 0 120px rgba(0,0,0,0.6)",
      transition: "box-shadow .8s ease", ...style,
    }}>
      <Skyline h={h} />
      <Truss h={h} hot={peak} roomPlaying={roomPlaying} />
      <LightBeams h={h} hot={peak} roomPlaying={roomPlaying} />
      <LEDWall h={h} roomPlaying={roomPlaying} />
      <DJBooth h={h} dj={dj} roomPlaying={roomPlaying} />
      <DanceFloor h={h} hot={peak} roomPlaying={roomPlaying} />

      {/* haze */}
      <div aria-hidden="true" style={{
        position: "absolute", left: "-8%", right: "-8%", bottom: 0, height: "46%", pointerEvents: "none",
        background: `radial-gradient(60% 90% at 50% 100%, ${hexA(h.a, peak ? 0.24 : 0.12)}, transparent 70%)`,
        animation: "hazeDrift 9s ease-in-out infinite alternate", mixBlendMode: "screen",
        transition: "background .8s ease",
      }} />

      {/* dancers */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7 }}>
        {dancers.map((p) => (
          <Dancer key={p.id} p={p} hot={peak} myVote={myVote} roomPlaying={roomPlaying} />
        ))}
      </div>

      {/* emotes rising */}
      {emotes.map((e) => (
        <span key={e.id} style={{
          position: "absolute", left: `${e.x}%`, bottom: `${e.bottom}%`, fontSize: e.size || 26,
          pointerEvents: "none", zIndex: 200, filter: `drop-shadow(0 0 8px ${e.color})`,
          animation: "floatEmote 1.7s ease-out forwards",
        }}>{e.emoji}</span>
      ))}

      {/* celebration */}
      {wild && <Confetti />}
      {wild && <WildBanner h={h} />}

      {/* HUD */}
      <VibeMeter h={h} energy={energy} hot={hot} wild={wild} count={CB_AUD.length + 1} />
      {combo.n > 1 && (
        <div key={combo.t} style={{
          position: "absolute", top: "21%", left: "50%", zIndex: 210, textAlign: "center",
          animation: "comboPop .4s cubic-bezier(.2,.7,.2,1) both", pointerEvents: "none",
        }}>
          <div style={{ fontFamily: "var(--mono)", fontWeight: 700, fontSize: 30, color: h.a2, letterSpacing: "-0.02em", textShadow: `0 0 22px ${hexA(h.a, 0.9)}` }}>×{combo.n}</div>
          <div style={{ fontFamily: "var(--mono)", fontSize: 10, letterSpacing: "0.22em", color: h.a, textTransform: "uppercase" }}>combo</div>
        </div>
      )}

      {/* vignette */}
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", boxShadow: "inset 0 0 90px 30px rgba(0,0,0,0.55)" }} />
    </div>
  );
}

/* ===================== skyline (high-rise) ===================== */
const BUILDINGS = (() => {
  const out = []; let x = -2;
  const ws = [9, 6, 11, 7, 13, 8, 6, 10, 7, 12, 8, 9, 6, 11];
  const hs = [52, 70, 40, 88, 34, 62, 78, 46, 92, 54, 68, 38, 80, 50];
  for (let i = 0; i < ws.length && x < 104; i++) { out.push({ x, w: ws[i], h: hs[i] }); x += ws[i] - 1; }
  return out;
})();
function Skyline({ h }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", top: 0, left: 0, right: 0, height: "46%", overflow: "hidden" }}>
      {/* sky gradient seen through the glass */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0b0a1f 0%, #120c2a 40%, #1a0f33 78%, #0a0816 100%)" }} />
      <div style={{ position: "absolute", top: "10%", right: "14%", width: 70, height: 70, borderRadius: "50%", background: "radial-gradient(circle, rgba(232,225,255,0.5), rgba(168,134,255,0.12) 55%, transparent 72%)", filter: "blur(2px)" }} />
      {/* distant city */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "62%" }}>
        {BUILDINGS.map((b, i) => (
          <div key={i} style={{
            position: "absolute", bottom: 0, left: `${b.x}%`, width: `${b.w}%`, height: `${b.h}%`,
            background: `linear-gradient(180deg, ${hexA(h.a, 0.10)}, #08071a 80%)`,
            borderTop: `1px solid ${hexA(h.a2, 0.18)}`, borderLeft: "1px solid rgba(0,0,0,0.4)",
          }}>
            {/* lit windows */}
            {Array.from({ length: 10 }).map((_, w) => {
              const lit = (i * 7 + w * 3) % 5 < 2;
              if (!lit) return null;
              const col = (i + w) % 4 === 0 ? "#fbbf24" : (i + w) % 3 === 0 ? h.a2 : "#cbd5ff";
              return <span key={w} style={{
                position: "absolute", width: 3, height: 3, borderRadius: 1,
                left: `${18 + (w % 3) * 30}%`, bottom: `${10 + Math.floor(w / 3) * 22}%`,
                background: col, boxShadow: `0 0 4px ${col}`,
                animation: `twinkle ${2.5 + (w % 4)}s ease-in-out ${(i + w) % 5 * 0.4}s infinite`,
              }} />;
            })}
          </div>
        ))}
      </div>
      {/* window mullions — the floor-to-ceiling glass */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: `linear-gradient(90deg, ${hexA(h.a2, 0.14)} 1.5px, transparent 1.5px)`,
        backgroundSize: "12.5% 100%" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: "46%", height: 2, background: hexA(h.a2, 0.18) }} />
      {/* horizon fade into the room */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "34%", background: "linear-gradient(180deg, transparent, #07060f)" }} />
    </div>
  );
}

/* ===================== lighting truss ===================== */
function Truss({ h, hot, roomPlaying }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", top: "3.5%", left: "50%", transform: "translateX(-50%)", width: "62%", height: 10, zIndex: 4 }}>
      <div style={{ position: "absolute", inset: 0, top: 4, height: 3, borderRadius: 2, background: "linear-gradient(90deg, transparent, rgba(120,110,160,0.5), transparent)" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "space-between" }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const on = roomPlaying;
          const col = i % 2 ? h.a2 : h.a;
          return <span key={i} style={{
            width: 7, height: 7, borderRadius: "50%", marginTop: 1,
            background: on ? col : "#23203a",
            boxShadow: on ? `0 0 ${hot ? 12 : 7}px ${col}, 0 6px ${hot ? 16 : 9}px ${hexA(col, 0.6)}` : "none",
            animation: on && hot ? `twinkle ${0.5 + (i % 3) * 0.2}s ease-in-out infinite` : "none",
          }} />;
        })}
      </div>
    </div>
  );
}

/* ===================== light beams ===================== */
function LightBeams({ h, hot, roomPlaying }) {
  if (!roomPlaying) return null;
  const beams = [{ x: 30, c: h.a, dur: 6.5 }, { x: 50, c: h.a2, dur: 8 }, { x: 70, c: h.a, dur: 7.2 }];
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", mixBlendMode: "screen", opacity: hot ? 0.9 : 0.55, transition: "opacity .6s ease" }}>
      {beams.map((b, i) => (
        <div key={i} style={{
          position: "absolute", top: "4.5%", left: `${b.x}%`, width: "26%", height: "78%",
          transformOrigin: "top center",
          clipPath: "polygon(46% 0, 54% 0, 100% 100%, 0 100%)",
          background: `linear-gradient(180deg, ${hexA(b.c, 0.5)}, ${hexA(b.c, 0.04)} 70%, transparent)`,
          animation: `beamSwing ${b.dur}s ease-in-out ${i * 0.7}s infinite alternate`,
          filter: "blur(2px)",
        }} />
      ))}
    </div>
  );
}

/* ===================== LED wall (the DJ screen) ===================== */
function LEDWall({ h, roomPlaying }) {
  return (
    <div style={{
      position: "absolute", top: "7%", left: "50%", transform: "translateX(-50%)", width: "42%", height: "25%", zIndex: 3,
      borderRadius: 10, overflow: "hidden", border: `1px solid ${hexA(h.a, 0.4)}`,
      boxShadow: roomPlaying ? `0 0 calc(34px * var(--glow)) ${hexA(h.a, 0.4)}` : "none",
      background: "#05040c",
    }}>
      {roomPlaying ? (
        <>
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(80% 90% at 30% 20%, ${hexA(h.a, 0.45)}, transparent 55%), radial-gradient(90% 90% at 80% 90%, ${hexA(h.a2, 0.4)}, transparent 55%)` }} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 3, padding: "0 8px", opacity: 0.6 }}>
            {Array.from({ length: 34 }).map((_, i) => (
              <div key={i} style={{ flex: 1, height: "60%", borderRadius: 2, transformOrigin: "center",
                background: i % 2 ? hexA(h.a2, 0.85) : hexA(h.a, 0.85),
                animation: `barPulse ${0.6 + (i % 6) * 0.2}s ease-in-out ${i * 0.03}s infinite` }} />
            ))}
          </div>
          <div style={{ position: "absolute", top: 6, left: 8, fontFamily: "var(--mono)", fontSize: 8.5, letterSpacing: "0.12em", textTransform: "uppercase", color: hexA(h.a2, 0.95) }}>▶ live · synced</div>
        </>
      ) : (
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
          <span style={{ fontFamily: "var(--mono)", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--text-3)" }}>screen idle</span>
        </div>
      )}
    </div>
  );
}

/* ===================== DJ booth ===================== */
function DJBooth({ h, dj, roomPlaying }) {
  return (
    <div style={{ position: "absolute", top: "31.5%", left: "50%", transform: "translateX(-50%)", width: "30%", zIndex: 5, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {/* the DJ */}
      <div style={{ position: "relative", marginBottom: -6, zIndex: 2, animation: roomPlaying ? "danceC 1.6s ease-in-out infinite" : "none" }}>
        <Avatar name={dj.name} color={dj.color} size={30} ring />
      </div>
      {/* console */}
      <div style={{ position: "relative", width: "100%", height: 40, borderRadius: "8px 8px 4px 4px",
        background: `linear-gradient(180deg, ${hexA(h.a, 0.18)}, #0a0916)`,
        border: `1px solid ${hexA(h.a, 0.45)}`,
        boxShadow: roomPlaying ? `0 0 calc(20px * var(--glow)) ${hexA(h.a, 0.3)}` : "none",
        display: "flex", alignItems: "center", justifyContent: "center", gap: "22%" }}>
        {/* decks */}
        {[0, 1].map((i) => (
          <span key={i} style={{ width: 16, height: 16, borderRadius: "50%", border: `1.5px solid ${hexA(h.a2, 0.7)}`, position: "relative",
            background: "radial-gradient(circle, #0a0916, #07060f)", animation: roomPlaying ? `spin ${i ? 1.4 : 1.8}s linear infinite` : "none" }}>
            <span style={{ position: "absolute", top: "50%", left: "50%", width: 2, height: 2, borderRadius: "50%", background: h.a2, transform: "translate(-50%,-50%)" }} />
            <span style={{ position: "absolute", top: 1.5, left: "50%", width: 1.5, height: 6, background: hexA(h.a2, 0.8), transform: "translateX(-50%)" }} />
          </span>
        ))}
        <span style={{ position: "absolute", bottom: 4, fontFamily: "var(--mono)", fontSize: 7, letterSpacing: "0.16em", textTransform: "uppercase", color: hexA(h.a2, 0.9) }}>booth</span>
      </div>
      <div style={{ marginTop: 4, fontSize: 10.5, fontWeight: 700, color: dj.color, textShadow: `0 0 10px ${hexA(dj.color, 0.6)}` }}>{dj.name}</div>
    </div>
  );
}

/* ===================== dance floor (lit tiles) ===================== */
const FLOOR_TILES = (() => {
  const out = [];
  for (let i = 0; i < 13; i++) {
    out.push({ top: ((i * 31) % 80) + 6, left: ((i * 47) % 88) + 4, dur: 0.7 + (i % 5) * 0.3, delay: (i * 0.27) % 2.4 });
  }
  return out;
})();
function DanceFloor({ h, hot, roomPlaying }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-12%", right: "-12%", bottom: 0, height: "60%", overflow: "hidden", zIndex: 1 }}>
      <div style={{
        position: "absolute", left: 0, right: 0, bottom: "-30%", height: "150%",
        transformOrigin: "bottom center", transform: "perspective(640px) rotateX(66deg)",
        backgroundColor: "#06050e",
        backgroundImage: `linear-gradient(${hexA(h.a, 0.42)} 1px, transparent 1px), linear-gradient(90deg, ${hexA(h.a2, 0.32)} 1px, transparent 1px)`,
        backgroundSize: "8% 9%",
        boxShadow: `inset 0 0 90px ${hexA(h.a, hot ? 0.4 : 0.22)}`,
        WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 38%, #000 100%)",
        maskImage: "linear-gradient(180deg, transparent 0%, #000 38%, #000 100%)",
        transition: "box-shadow .8s ease",
      }}>
        {roomPlaying && FLOOR_TILES.map((t, i) => (
          <span key={i} style={{
            position: "absolute", top: `${t.top}%`, left: `${t.left}%`, width: "8%", height: "9%",
            background: i % 2 ? hexA(h.a2, 0.85) : hexA(h.a, 0.85), borderRadius: 1,
            animation: `tileGlow ${t.dur * (hot ? 0.55 : 1)}s ease-in-out ${t.delay}s infinite`,
          }} />
        ))}
      </div>
    </div>
  );
}

/* ===================== a dancer ===================== */
function Dancer({ p, hot, myVote, roomPlaying }) {
  const [hover, setHover] = useState(false);
  const armsUp = roomPlaying && (hot || (p.me && myVote === "woot"));
  const col = p.me ? "var(--accent)" : p.color;
  const dur = p.dur * (hot ? 0.62 : 1);
  const armDown = { L: "rotate(20deg)", R: "rotate(-20deg)" };
  const armUp = { L: "rotate(-152deg)", R: "rotate(152deg)" };

  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ position: "absolute", left: `${p.x}%`, bottom: `${p.feetBottom}%`,
        transform: `translateX(-50%) scale(${p.scale})`, transformOrigin: "bottom center",
        zIndex: hover ? 150 : p.z, width: 46, height: 84, pointerEvents: "auto", cursor: "default" }}>

      {/* floor pool of light */}
      <div style={{ position: "absolute", bottom: 0, left: "50%", width: 40, height: 11, borderRadius: "50%",
        transform: "translateX(-50%)", background: `radial-gradient(circle, ${hexA(p.me ? "#a855f7" : p.color, 0.5)}, transparent 70%)`,
        filter: "blur(1px)", animation: roomPlaying ? `shadowPulse ${dur}s ease-in-out ${p.delay}s infinite` : "none" }} />

      {/* name tag */}
      {(hover || p.me) && (
        <div style={{ position: "absolute", bottom: 80, left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap",
          display: "inline-flex", alignItems: "center", gap: 4,
          padding: "2px 8px", borderRadius: 999, fontSize: 9, fontWeight: 700,
          color: p.me ? "#0a0812" : "var(--text)", background: p.me ? "var(--accent)" : "rgba(10,9,20,0.92)",
          border: `1px solid ${hexA(p.me ? "#a855f7" : p.color, 0.6)}`, boxShadow: `0 0 10px ${hexA(p.me ? "#a855f7" : p.color, 0.5)}` }}>
          <span>{p.name}</span>
          <span style={{ fontFamily: "var(--mono)", fontWeight: 700, color: p.me ? "#0a0812" : (p.tier.color || "var(--text-3)") }}>Lv{p.level}</span>
        </div>
      )}

      {/* the body (bobs) */}
      <div style={{ position: "absolute", bottom: 6, left: "50%", width: 30, height: 70, marginLeft: -15,
        transformOrigin: "bottom center",
        animation: roomPlaying ? `${p.variant} ${dur}s ease-in-out ${p.delay}s infinite` : "none" }}>
        {/* arms */}
        <span style={{ position: "absolute", top: 26, left: 2, width: 5, height: 24, borderRadius: 3, transformOrigin: "top center",
          background: `linear-gradient(180deg, ${hexA(p.me ? "#a855f7" : p.color, 0.95)}, ${hexA(p.me ? "#a855f7" : p.color, 0.5)})`,
          transform: armsUp ? armUp.L : armDown.L, transition: "transform .4s cubic-bezier(.2,.7,.2,1)" }} />
        <span style={{ position: "absolute", top: 26, right: 2, width: 5, height: 24, borderRadius: 3, transformOrigin: "top center",
          background: `linear-gradient(180deg, ${hexA(p.me ? "#a855f7" : p.color, 0.95)}, ${hexA(p.me ? "#a855f7" : p.color, 0.5)})`,
          transform: armsUp ? armUp.R : armDown.R, transition: "transform .4s cubic-bezier(.2,.7,.2,1)" }} />

        {/* legs */}
        <span style={{ position: "absolute", bottom: 0, left: 8, width: 5, height: 16, borderRadius: 3, background: hexA(p.me ? "#a855f7" : p.color, 0.6) }} />
        <span style={{ position: "absolute", bottom: 0, right: 8, width: 5, height: 16, borderRadius: 3, background: hexA(p.me ? "#a855f7" : p.color, 0.6) }} />

        {/* torso */}
        <div style={{ position: "absolute", top: 22, left: "50%", marginLeft: -11, width: 22, height: 34, borderRadius: "9px 9px 6px 6px",
          background: `linear-gradient(160deg, ${col === "var(--accent)" ? "var(--accent)" : p.color}, ${hexA(p.me ? "#a855f7" : p.color, 0.45)})`,
          boxShadow: p.me ? "0 0 0 1.5px rgba(255,255,255,0.5)" : "none", overflow: "hidden" }}>
          {hot && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.55) 50%, transparent 60%)", backgroundSize: "260% 100%", animation: "hipShine 1.2s linear infinite" }} />}
        </div>

        {/* head + tier */}
        <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)" }}>
          {p.tier.color && (
            <div style={{ position: "absolute", top: -11, left: "50%", transform: "translateX(-50%)", zIndex: 3 }}>
              <TierBadge tier={p.tier} />
            </div>
          )}
          <div style={{ borderRadius: "34%", boxShadow: (p.me || p.tier.color)
            ? `0 0 0 1.5px ${p.me ? "#fff" : p.tier.color}, 0 0 8px ${hexA(p.me ? "#a855f7" : p.tier.color, 0.7)}` : "none" }}>
            <Avatar name={p.name} color={p.me ? "#a855f7" : p.color} size={20} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================== gamification HUD ===================== */
function VibeMeter({ h, energy, hot, wild, count }) {
  return (
    <div style={{ position: "absolute", top: 12, left: 12, zIndex: 220, width: 192,
      padding: "10px 12px", borderRadius: 13, background: "rgba(7,6,14,0.86)", backdropFilter: "blur(10px)",
      border: `1px solid ${hexA(h.a, (hot || wild) ? 0.6 : 0.4)}`, boxShadow: (hot || wild) ? `0 0 calc(22px * var(--glow)) ${hexA(h.a, 0.5)}` : `0 6px 20px rgba(0,0,0,0.5)`,
      transition: "all .5s ease" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 7 }}>
        <span style={{ fontFamily: "var(--mono)", fontSize: 9, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--text-2)" }}>Floor Energy</span>
        {wild
          ? <span style={{ fontFamily: "var(--mono)", fontSize: 8.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#0a0812", background: h.a2, padding: "2px 6px", borderRadius: 999, animation: "dotPulse 0.5s infinite" }}>🔥 Wild</span>
          : hot
          ? <span style={{ fontFamily: "var(--mono)", fontSize: 8.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#0a0812", background: h.a, padding: "2px 6px", borderRadius: 999, animation: "dotPulse 0.7s infinite" }}>🔥 Peak</span>
          : <span style={{ fontFamily: "var(--mono)", fontSize: 11, fontWeight: 700, color: h.a2 }}>{Math.round(energy)}%</span>}
      </div>
      <div style={{ height: 7, borderRadius: 999, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${energy}%`, borderRadius: 999,
          background: `linear-gradient(90deg, ${h.a}, ${h.a2})`, boxShadow: `0 0 10px ${hexA(h.a, 0.8)}`,
          transition: "width .5s cubic-bezier(.2,.7,.2,1)" }} />
      </div>
      <div style={{ marginTop: 7, display: "flex", alignItems: "center", gap: 5, fontFamily: "var(--mono)", fontSize: 9, color: "var(--text-3)" }}>
        <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--green)", boxShadow: "0 0 6px var(--green)", animation: "dotPulse 1.8s infinite" }} />
        {count} on the floor
      </div>
    </div>
  );
}

/* ===================== emote bar + your move ===================== */
const EMOTES = [
  { e: "🔥", label: "Hype", energy: 13 },
  { e: "🙌", label: "Hands", energy: 9 },
  { e: "💜", label: "Love", energy: 7 },
  { e: "⚡", label: "Bolt", energy: 11 },
];
function EmoteBar({ h, onEmote, onShuffle, level, xp, roomPlaying }) {
  const xpInto = xp % 100;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
      {/* your level */}
      <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "7px 12px 7px 8px", borderRadius: 999,
        background: "rgba(16,16,32,var(--panel-alpha))", border: "1px solid var(--hairline-2)", flex: "none" }}>
        <Avatar name="you" color="var(--accent)" size={26} ring />
        <div style={{ lineHeight: 1.15 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontSize: 12.5, fontWeight: 700 }}>you</span>
            <span style={{ fontFamily: "var(--mono)", fontSize: 10, fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Lv {level}</span>
          </div>
          <div style={{ width: 118, height: 4, borderRadius: 999, background: "rgba(255,255,255,0.09)", marginTop: 3, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${xpInto}%`, background: `linear-gradient(90deg, ${h.a}, ${h.a2})`, boxShadow: `0 0 8px ${hexA(h.a, 0.7)}`, transition: "width .4s ease" }} />
          </div>
        </div>
      </div>

      <span style={{ fontFamily: "var(--mono)", fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-3)", flex: "none" }}>react</span>

      {/* emote buttons */}
      <div style={{ display: "flex", gap: 7 }}>
        {EMOTES.map((em) => (
          <EmoteBtn key={em.e} em={em} h={h} disabled={!roomPlaying} onClick={() => onEmote(em)} />
        ))}
      </div>

      <div style={{ flex: 1 }} />

      {/* change your move */}
      <button onClick={onShuffle} disabled={!roomPlaying} title="Change your dance"
        style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "8px 13px", borderRadius: 999,
          fontSize: 12, fontWeight: 600, color: roomPlaying ? "var(--accent)" : "var(--text-3)",
          background: hexA(h.a, 0.1), border: `1px solid ${hexA(h.a, 0.35)}`, opacity: roomPlaying ? 1 : 0.5,
          transition: "all .15s ease", flex: "none" }}>
        <Icons.bolt size={14} /> My move
      </button>
    </div>
  );
}
function EmoteBtn({ em, h, onClick, disabled }) {
  const [hover, setHover] = useState(false);
  return (
    <button onClick={onClick} disabled={disabled} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      title={em.label}
      style={{ width: 40, height: 40, borderRadius: 12, display: "grid", placeItems: "center", fontSize: 19,
        background: hover && !disabled ? hexA(h.a, 0.16) : "rgba(8,8,18,0.5)",
        border: `1px solid ${hover && !disabled ? h.a : "var(--hairline-2)"}`,
        boxShadow: hover && !disabled ? `0 0 16px ${hexA(h.a, 0.5)}` : "none",
        transform: hover && !disabled ? "translateY(-2px)" : "none", opacity: disabled ? 0.4 : 1,
        transition: "all .15s cubic-bezier(.2,.7,.2,1)" }}>
      {em.e}
    </button>
  );
}

Object.assign(window, { ClubScene, EmoteBar });
