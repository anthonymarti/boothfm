// screens.jsx — Home, Auth (Login/Register), Room Browser, Create Room

const { ROOMS, HUES } = window.BoothData;

/* ============================ HOME / LANDING ============================ */
function HomeScreen({ nav }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <TopNav nav={nav} variant="landing" />

      <main style={{ flex: 1, display: "grid", placeItems: "center", padding: "40px 24px 80px", position: "relative" }}>
        {/* ambient EQ bars behind hero */}
        <div aria-hidden="true" style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", justifyContent: "center",
          gap: 10, opacity: 0.12, pointerEvents: "none", paddingBottom: 60, maskImage: "linear-gradient(to top, #000, transparent 70%)",
        }}>
          {Array.from({ length: 28 }).map((_, i) => (
            <div key={i} style={{
              width: 12, height: 220, borderRadius: 6, transformOrigin: "bottom",
              background: i % 2 ? "var(--accent-2)" : "var(--accent)",
              animation: `barPulse ${1.1 + (i % 5) * 0.32}s ease-in-out ${i * 0.07}s infinite`,
            }} />
          ))}
        </div>

        <div className="fade-up" style={{ textAlign: "center", maxWidth: 760, position: "relative", zIndex: 1 }}>
          <Badge color="var(--accent)" glow style={{ marginBottom: 26 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--green)", boxShadow: "0 0 8px var(--green)", animation: "dotPulse 1.6s infinite" }} />
            712 listeners online now
          </Badge>

          <h1 style={{
            fontSize: "clamp(52px, 9vw, 104px)", fontWeight: 700, letterSpacing: "-0.05em",
            lineHeight: 0.94, margin: "0 0 22px",
          }}>
            <span style={{ color: "var(--text)" }}>Take the </span>
            <span style={{
              background: "linear-gradient(120deg, var(--accent), var(--accent-2))",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
              textShadow: "0 0 80px rgba(168,85,247,0.4)",
            }}>booth</span>
            <span style={{ color: "var(--text)" }}>.</span>
          </h1>

          <p style={{ fontSize: "clamp(17px, 2.4vw, 21px)", color: "var(--text-2)", lineHeight: 1.5, maxWidth: 560, margin: "0 auto 38px", letterSpacing: "-0.01em" }}>
            Queue up, take turns DJing, and feel the room react in real time.
            Shared rooms where everyone hears the same track at the same second.
          </p>

          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Btn size="lg" onClick={() => nav("browser")} icon={<Icons.music size={19} />}>Browse Rooms</Btn>
            <Btn size="lg" variant="outline" onClick={() => nav("register")} icon={<Icons.bolt size={17} />}>Get Started</Btn>
          </div>

          <div style={{ display: "flex", gap: 28, justifyContent: "center", marginTop: 56, flexWrap: "wrap" }}>
            {[["Live rooms", "240+"], ["Tracks spun today", "18.4k"], ["Avg. wait to DJ", "4 min"]].map(([k, v]) => (
              <div key={k} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "var(--mono)", fontSize: 26, fontWeight: 700, color: "var(--text)" }}>{v}</div>
                <div style={{ fontSize: 12.5, color: "var(--text-3)", letterSpacing: "0.04em", textTransform: "uppercase", marginTop: 3 }}>{k}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ============================ TOP NAV ============================ */
function TopNav({ nav, variant }) {
  return (
    <header style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "20px 28px", borderBottom: variant === "landing" ? "none" : "1px solid var(--hairline)",
      position: "relative", zIndex: 5,
    }}>
      <button onClick={() => nav("home")} style={{ display: "flex" }}><Wordmark size={25} /></button>
      <nav style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <Btn variant="ghost" size="sm" onClick={() => nav("browser")}>Browse</Btn>
        <Btn variant="ghost" size="sm" onClick={() => nav("login")}>Log in</Btn>
        <Btn size="sm" onClick={() => nav("register")}>Get Started</Btn>
      </nav>
    </header>
  );
}

/* ============================ AUTH (login / register) ============================ */
function AuthScreen({ nav, mode }) {
  const isReg = mode === "register";
  const [form, setForm] = useState({ email: "", password: "", username: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [authErr, setAuthErr] = useState("");

  const set = (k) => (e) => { setForm(f => ({ ...f, [k]: e.target.value })); setErrors(er => ({ ...er, [k]: null })); setAuthErr(""); };

  function submit(e) {
    e.preventDefault();
    const er = {};
    if (!/.+@.+\..+/.test(form.email)) er.email = "Enter a valid email";
    if (form.password.length < 6) er.password = "At least 6 characters";
    if (isReg && form.username.trim().length < 3) er.username = "Pick a handle (3+ chars)";
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true); setAuthErr("");
    setTimeout(() => {
      // demo: a password of "wrong" simulates a server error
      if (form.password === "wrong") { setLoading(false); setAuthErr("Incorrect email or password. Try again."); return; }
      setLoading(false); nav("browser");
    }, 1300);
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header style={{ padding: "22px 28px" }}>
        <button onClick={() => nav("home")} style={{ display: "flex" }}><Wordmark size={24} /></button>
      </header>

      <main style={{ flex: 1, display: "grid", placeItems: "center", padding: "20px 24px 70px" }}>
        <div className="fade-up" style={{ width: "100%", maxWidth: 420 }}>
          {/* glow halo */}
          <div style={{ position: "relative" }}>
            <div aria-hidden="true" style={{
              position: "absolute", inset: "-40px -40px auto", height: 120,
              background: "radial-gradient(60% 80% at 50% 0, rgba(168,85,247,0.22), transparent 70%)",
              filter: "blur(8px)", pointerEvents: "none",
            }} />
            <Panel pad={32} style={{ position: "relative" }}>
              <div style={{ marginBottom: 26 }}>
                <h1 style={{ fontSize: 27, fontWeight: 700, letterSpacing: "-0.03em", margin: "0 0 7px" }}>
                  {isReg ? "Create your account" : "Welcome back"}
                </h1>
                <p style={{ color: "var(--text-2)", fontSize: 14.5, margin: 0 }}>
                  {isReg ? "Claim a handle and start spinning." : "Log in to rejoin the rooms."}
                </p>
              </div>

              {authErr && (
                <div className="fade-in" style={{
                  display: "flex", alignItems: "center", gap: 9, padding: "11px 14px", marginBottom: 18,
                  background: "rgba(251,113,133,0.1)", border: "1px solid rgba(251,113,133,0.4)",
                  borderRadius: "var(--r)", color: "var(--rose)", fontSize: 13.5,
                }}>
                  <Icons.x size={15} /> {authErr}
                </div>
              )}

              <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 17 }}>
                {isReg && (
                  <Field label="Username" error={errors.username} hint="This is how the room sees you">
                    <Input value={form.username} onChange={set("username")} placeholder="dj_handle"
                      error={errors.username} icon={<Icons.bolt size={16} />} autoFocus />
                  </Field>
                )}
                <Field label="Email" error={errors.email}>
                  <Input type="email" value={form.email} onChange={set("email")} placeholder="you@email.com"
                    error={errors.email} autoFocus={!isReg} />
                </Field>
                <Field label="Password" error={errors.password} hint={isReg ? "6+ characters" : null}>
                  <Input type={showPw ? "text" : "password"} value={form.password} onChange={set("password")}
                    placeholder="••••••••" error={errors.password} icon={<Icons.lock size={16} />}
                    suffix={
                      <button type="button" onClick={() => setShowPw(s => !s)}
                        style={{ color: showPw ? "var(--accent)" : "var(--text-3)", display: "flex", padding: 4 }}>
                        <Icons.eye size={16} />
                      </button>
                    } />
                </Field>

                <Btn type="submit" full size="lg" loading={loading} style={{ marginTop: 4 }}>
                  {loading ? (isReg ? "Creating account…" : "Logging in…") : (isReg ? "Create account" : "Log in")}
                </Btn>
              </form>

              <div style={{ marginTop: 22, textAlign: "center", fontSize: 14, color: "var(--text-2)" }}>
                {isReg ? "Already have an account? " : "New to Booth? "}
                <button onClick={() => nav(isReg ? "login" : "register")}
                  style={{ color: "var(--accent)", fontWeight: 600 }}>
                  {isReg ? "Log in" : "Create one"}
                </button>
              </div>
            </Panel>
          </div>
          <p style={{ textAlign: "center", marginTop: 16, fontSize: 11.5, color: "var(--text-3)", fontFamily: "var(--mono)" }}>
            tip — use password “wrong” to preview the error state
          </p>
        </div>
      </main>
    </div>
  );
}

/* ============================ ROOM BROWSER ============================ */
function BrowserScreen({ nav, t }) {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => { const id = setTimeout(() => setLoading(false), 850); return () => clearTimeout(id); }, []);

  const rooms = ROOMS.filter(r => (r.name + r.genre + r.desc).toLowerCase().includes(q.toLowerCase()));
  const isEmpty = !loading && rooms.length === 0;

  return (
    <div style={{ minHeight: "100vh" }}>
      <AppHeader nav={nav} right={<Btn size="sm" onClick={() => nav("create")} icon={<Icons.plus size={16} />}>Create Room</Btn>} />

      <main style={{ maxWidth: 1180, margin: "0 auto", padding: "34px 24px 80px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 20, flexWrap: "wrap", marginBottom: 26 }}>
          <div>
            <h1 style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.03em", margin: "0 0 6px" }}>Live rooms</h1>
            <p style={{ color: "var(--text-2)", fontSize: 15, margin: 0 }}>Drop into a room and feel the floor.</p>
          </div>
          <div style={{ width: "min(320px, 100%)" }}>
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search rooms or genres"
              icon={<Icons.search size={16} />} />
          </div>
        </div>

        {loading && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 18 }}>
            {Array.from({ length: 6 }).map((_, i) => <RoomSkeleton key={i} />)}
          </div>
        )}

        {isEmpty && (
          <div className="fade-in" style={{ textAlign: "center", padding: "80px 20px" }}>
            <div style={{ width: 72, height: 72, borderRadius: "50%", margin: "0 auto 22px", display: "grid", placeItems: "center",
              background: "rgba(168,134,255,0.08)", border: "1px solid var(--hairline-2)" }}>
              <Icons.search size={28} style={{ color: "var(--text-3)" }} />
            </div>
            <h3 style={{ fontSize: 21, fontWeight: 600, margin: "0 0 8px" }}>No rooms match “{q}”</h3>
            <p style={{ color: "var(--text-2)", margin: "0 0 22px" }}>Be the one to start it.</p>
            <Btn onClick={() => nav("create")} icon={<Icons.plus size={16} />}>Create “{q || "a room"}”</Btn>
          </div>
        )}

        {!loading && !isEmpty && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 18 }}>
            {rooms.map((r, i) => <RoomCard key={r.id} room={r} nav={nav} delay={i * 55} />)}
          </div>
        )}
      </main>
    </div>
  );
}

function RoomCard({ room, nav, delay }) {
  const [hover, setHover] = useState(false);
  const h = HUES[room.hue];
  return (
    <button onClick={() => nav("room", { roomId: room.id })}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      className="fade-up" style={{
        textAlign: "left", display: "block", animationDelay: `${delay}ms`,
        background: "rgba(16,16,32,var(--panel-alpha))", backdropFilter: "blur(var(--glass))",
        border: `1px solid ${hover ? hexA(h.a, 0.55) : "var(--hairline)"}`, borderRadius: "var(--r-lg)",
        overflow: "hidden", transition: "all .22s cubic-bezier(.2,.7,.2,1)",
        transform: hover ? "translateY(-4px)" : "none",
        boxShadow: hover ? `0 0 calc(28px * var(--glow)) ${hexA(h.a, 0.32)}, 0 14px 40px rgba(0,0,0,0.45)` : "0 6px 20px rgba(0,0,0,0.25)",
      }}>
      {/* art band */}
      <div style={{ position: "relative", height: 124, overflow: "hidden",
        background: `radial-gradient(120% 120% at 80% 0%, ${hexA(h.a, 0.4)}, transparent 60%), linear-gradient(135deg, ${hexA(h.a, 0.16)}, rgba(8,8,18,0.2))` }}>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", gap: 5, padding: 16, opacity: hover ? 0.9 : 0.5, transition: "opacity .2s" }}>
          {Array.from({ length: 22 }).map((_, i) => (
            <div key={i} style={{ flex: 1, height: room.live ? "100%" : "30%", borderRadius: 3, transformOrigin: "bottom",
              background: i % 3 ? hexA(h.a2, 0.55) : hexA(h.a, 0.8),
              animation: room.live && hover ? `barPulse ${0.8 + (i % 4) * 0.3}s ease-in-out ${i * 0.05}s infinite` : "none",
              maxHeight: `${30 + (i * 37 % 70)}%` }} />
          ))}
        </div>
        <div style={{ position: "absolute", top: 12, left: 12, display: "flex", gap: 7 }}>
          {room.live
            ? <Badge color={h.a} solid style={{ background: h.a }}><span style={{ width: 5, height: 5, borderRadius: "50%", background: "#0a0812", animation: "dotPulse 1.4s infinite" }} />Live</Badge>
            : <Badge color="var(--text-3)">Idle</Badge>}
          {room.private && <Badge color="var(--amber)"><Icons.lock size={10} />Private</Badge>}
        </div>
        <div style={{ position: "absolute", top: 12, right: 12 }}>
          <Badge color={h.a}><Icons.users size={11} />{room.online}</Badge>
        </div>
      </div>

      <div style={{ padding: "16px 18px 18px" }}>
        <h3 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em", margin: "0 0 6px", color: "var(--text)",
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{room.name}</h3>
        <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: h.a, letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 10 }}>{room.genre}</div>
        <p style={{ fontSize: 13.5, color: "var(--text-2)", lineHeight: 1.5, margin: "0 0 14px", minHeight: 40,
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{room.desc}</p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 12, borderTop: "1px solid var(--hairline)" }}>
          <span style={{ fontSize: 12.5, color: "var(--text-3)" }}>
            {room.live ? <><span style={{ color: h.a2 }}>♪</span> {room.nowPlaying ? room.nowPlaying.split(" — ")[0] : "—"}</> : "No track playing"}
          </span>
          <span style={{ color: h.a, display: "flex", alignItems: "center", gap: 3, fontSize: 12.5, fontWeight: 600, transform: hover ? "translateX(3px)" : "none", transition: "transform .2s" }}>
            Enter <Icons.arrowR size={14} />
          </span>
        </div>
      </div>
    </button>
  );
}

function RoomSkeleton() {
  return (
    <div style={{ borderRadius: "var(--r-lg)", overflow: "hidden", border: "1px solid var(--hairline)", background: "rgba(16,16,32,0.5)" }}>
      <div style={{ height: 124, background: "linear-gradient(100deg, rgba(168,134,255,0.04) 30%, rgba(168,134,255,0.1) 50%, rgba(168,134,255,0.04) 70%)", backgroundSize: "200% 100%", animation: "sheen 1.4s linear infinite" }} />
      <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
        {[60, 35, 90, 80].map((w, i) => <div key={i} style={{ height: i === 0 ? 16 : 10, width: `${w}%`, borderRadius: 6, background: "linear-gradient(100deg, rgba(168,134,255,0.04) 30%, rgba(168,134,255,0.1) 50%, rgba(168,134,255,0.04) 70%)", backgroundSize: "200% 100%", animation: "sheen 1.4s linear infinite" }} />)}
      </div>
    </div>
  );
}

/* ============================ CREATE ROOM ============================ */
function CreateScreen({ nav }) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [desc, setDesc] = useState("");
  const [welcome, setWelcome] = useState("");
  const [maxDjs, setMaxDjs] = useState(5);
  const [priv, setPriv] = useState(false);
  const [loading, setLoading] = useState(false);

  const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 32);
  function onName(e) { const v = e.target.value; setName(v); if (!slugTouched) setSlug(slugify(v)); }

  function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); nav("room", { roomId: "neon-cathedral", created: { name } }); }, 1200);
  }

  return (
    <div style={{ minHeight: "100vh" }}>
      <AppHeader nav={nav} right={<Btn variant="ghost" size="sm" onClick={() => nav("browser")} icon={<Icons.back size={15} />}>Back</Btn>} />

      <main style={{ maxWidth: 600, margin: "0 auto", padding: "34px 24px 80px" }}>
        <div className="fade-up">
          <div style={{ marginBottom: 26 }}>
            <Badge color="var(--accent)" glow style={{ marginBottom: 14 }}><Icons.plus size={11} />New room</Badge>
            <h1 style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.03em", margin: "0 0 7px" }}>Set up your booth</h1>
            <p style={{ color: "var(--text-2)", fontSize: 15, margin: 0 }}>You'll be the host. You can change all of this later.</p>
          </div>

          <Panel pad={28}>
            <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <Field label="Room name">
                <Input value={name} onChange={onName} placeholder="e.g. Midnight Frequencies" autoFocus
                  suffix={<span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text-3)" }}>{name.length}/40</span>} />
              </Field>

              <Field label="URL slug" hint="Auto-fills from the name — edit if you like" prefix="booth.fm/r/">
                <Input value={slug} onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); }}
                  placeholder="midnight-frequencies" icon={<span style={{ fontFamily: "var(--mono)", fontSize: 13, color: "var(--text-3)" }}>/r/</span>} />
              </Field>

              <Field label="Description" hint="Shown on the room card in the browser">
                <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} placeholder="What's the vibe? Who's it for?"
                  style={{ width: "100%", resize: "vertical", background: "rgba(8,8,18,0.6)", border: "1px solid var(--hairline-2)",
                    borderRadius: "var(--r)", color: "var(--text)", fontSize: 15, padding: "13px", outline: "none", lineHeight: 1.5 }} />
              </Field>

              <Field label="Welcome message" hint="Greets people as they enter the chat">
                <Input value={welcome} onChange={(e) => setWelcome(e.target.value)} placeholder="Welcome — keep it deep 🎧" icon={<Icons.send size={15} />} />
              </Field>

              <Field label="Max DJs in queue">
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <input type="range" min={1} max={10} value={maxDjs} onChange={(e) => setMaxDjs(+e.target.value)}
                    style={{ flex: 1, accentColor: "var(--accent)" }} />
                  <span style={{ fontFamily: "var(--mono)", fontSize: 20, fontWeight: 700, color: "var(--accent)", width: 32, textAlign: "right" }}>{maxDjs}</span>
                </div>
              </Field>

              <button type="button" onClick={() => setPriv(p => !p)} style={{ display: "flex", alignItems: "center", gap: 13, padding: "14px 16px",
                background: priv ? "rgba(168,85,247,0.08)" : "rgba(8,8,18,0.4)", border: `1px solid ${priv ? "var(--accent)" : "var(--hairline-2)"}`,
                borderRadius: "var(--r)", textAlign: "left", transition: "all .16s ease" }}>
                <span style={{ width: 42, height: 24, borderRadius: 999, background: priv ? "var(--accent)" : "rgba(255,255,255,0.1)", position: "relative", flex: "none", transition: "background .16s", boxShadow: priv ? "0 0 14px var(--accent)" : "none" }}>
                  <span style={{ position: "absolute", top: 3, left: priv ? 21 : 3, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left .16s cubic-bezier(.2,.7,.2,1)" }} />
                </span>
                <span style={{ flex: 1 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 600, fontSize: 14.5 }}><Icons.lock size={14} />Private room</span>
                  <span style={{ fontSize: 12.5, color: "var(--text-3)" }}>Only people with the link can join</span>
                </span>
              </button>

              <Btn type="submit" full size="lg" loading={loading} disabled={!name.trim()} style={{ marginTop: 4 }}>
                {loading ? "Spinning up your room…" : "Create room & enter"}
              </Btn>
            </form>
          </Panel>
        </div>
      </main>
    </div>
  );
}

/* ============================ APP HEADER (browser/create) ============================ */
function AppHeader({ nav, right }) {
  return (
    <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "16px 24px", borderBottom: "1px solid var(--hairline)", position: "sticky", top: 0, zIndex: 20,
      background: "rgba(8,8,16,0.7)", backdropFilter: "blur(14px)" }}>
      <button onClick={() => nav("home")} style={{ display: "flex" }}><Wordmark size={23} /></button>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {right}
        <Avatar name="you" color="var(--accent)" size={32} />
      </div>
    </header>
  );
}

Object.assign(window, { HomeScreen, AuthScreen, BrowserScreen, CreateScreen, AppHeader, TopNav });
