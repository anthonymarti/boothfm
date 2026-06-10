// room.jsx — The Room (main DJ view) + Track Search modal

const { ROOMS: RM_ROOMS, HUES: RM_HUES, AUDIENCE, QUEUE, NOW_PLAYING, CHAT, SEARCH_RESULTS } = window.BoothData;

function RoomScreen({ nav, roomId, isHost, connection, roomPlaying, created }) {
  const room = RM_ROOMS.find(r => r.id === roomId) || RM_ROOMS[0];
  const h = RM_HUES[room.hue];
  const roomName = created?.name || room.name;

  /* ---- gamified floor state ---- */
  const [energy, setEnergy] = useState(roomPlaying ? 52 : 0);
  const [combo, setCombo] = useState({ n: 0, t: 0 });
  const [xp, setXp] = useState(340);
  const [emotes, setEmotes] = useState([]);
  const [myMove, setMyMove] = useState(0);
  const comboTimer = useRef(null);
  const [wild, setWild] = useState(false);
  const wildRef = useRef(false);
  const hot = energy >= 70;
  const level = Math.floor(xp / 100) + 1;

  function celebrate() {
    if (wildRef.current || !roomPlaying) return;
    wildRef.current = true;
    setWild(true);
    setEnergy(62);
    setXp(x => x + 50);
    pushSys("\uD83D\uDD25 the floor went WILD \u2014 everybody hands up!");
    setTimeout(() => { wildRef.current = false; setWild(false); setEnergy(e => Math.min(e, 58)); }, 4200);
  }
  function handleSkip() {
    if (energy >= 70) celebrate();
    else pushSys("host skipped the track");
  }

  function spawnEmote(emoji, color, opts = {}) {
    const id = "e" + Date.now() + Math.random();
    const x = opts.x != null ? opts.x : 50 + (Math.random() * 14 - 7);
    setEmotes(es => [...es, { id, emoji, color, x, bottom: 12 + Math.random() * 22, size: opts.size }]);
    setTimeout(() => setEmotes(es => es.filter(e => e.id !== id)), 1700);
  }
  function bumpEnergy(amt) { setEnergy(e => Math.min(100, e + amt)); }
  function bumpCombo() {
    setCombo(c => ({ n: c.n + 1, t: Date.now() }));
    clearTimeout(comboTimer.current);
    comboTimer.current = setTimeout(() => setCombo({ n: 0, t: Date.now() }), 3600);
  }
  function reactEmote(em) {
    if (!roomPlaying) return;
    spawnEmote(em.e, hexA(h.a, 1));
    bumpEnergy(em.energy);
    bumpCombo();
    setXp(x => x + 6);
  }
  // energy decay + ambient life
  useEffect(() => {
    if (!roomPlaying) { setEnergy(0); return; }
    const decay = setInterval(() => setEnergy(e => Math.max(40, e - 2.5)), 1300);
    const ambient = setInterval(() => setEnergy(e => Math.min(100, e + (Math.random() < 0.5 ? 4 : 1))), 4200);
    const crowd = setInterval(() => {
      const pool = ["🔥", "🙌", "💜", "⚡", "🪩"];
      spawnEmote(pool[Math.floor(Math.random() * pool.length)], hexA(h.a, 1), { size: 18, x: 20 + Math.random() * 60 });
    }, 2600);
    return () => { clearInterval(decay); clearInterval(ambient); clearInterval(crowd); };
  }, [roomPlaying]);
  // max the floor -> it goes wild
  useEffect(() => { if (roomPlaying && energy >= 100) celebrate(); }, [energy, roomPlaying]);

  /* ---- vote state ---- */
  const [vote, setVote] = useState(null); // 'woot' | 'grab' | 'meh' | null
  const [votes, setVotes] = useState(NOW_PLAYING.votes);
  function castVote(kind) {
    const turningOn = vote !== kind;
    setVotes(v => {
      const nv = { ...v };
      if (vote) nv[vote] = Math.max(0, nv[vote] - 1);
      if (vote !== kind) nv[kind] = nv[kind] + 1;
      return nv;
    });
    setVote(p => (p === kind ? null : kind));
    if (turningOn && roomPlaying) {
      if (kind === "woot") { bumpEnergy(15); bumpCombo(); setXp(x => x + 12); spawnEmote("🔥", hexA("#4ade80", 1), { size: 30 }); }
      else if (kind === "grab") { bumpEnergy(8); setXp(x => x + 9); spawnEmote("⭐", hexA(h.a, 1)); }
    }
  }

  /* ---- queue state ---- */
  const [queue, setQueue] = useState(QUEUE);
  const inQueue = queue.some(d => d.isMe);
  function toggleQueue() {
    if (inQueue) { setQueue(q => q.filter(d => !d.isMe)); pushSys("you left the queue"); }
    else { setQueue(q => [...q, { id: "u_me", name: "you", color: "var(--accent)", isMe: true }]); pushSys(`you joined the queue — position ${queue.length + 1}`); }
  }
  function kick(id) { const d = queue.find(x => x.id === id); setQueue(q => q.filter(x => x.id !== id)); if (d) pushSys(`${d.name} was removed from the queue`); }

  /* ---- chat state ---- */
  const [chat, setChat] = useState(CHAT);
  const [msg, setMsg] = useState("");
  const chatRef = useRef(null);
  function pushSys(text) { setChat(c => [...c, { id: "s" + Date.now() + Math.random(), sys: true, text }]); }
  function send(e) {
    e.preventDefault();
    if (!msg.trim()) return;
    setChat(c => [...c, { id: "m" + Date.now(), user: "you", color: "var(--accent)", text: msg.trim(), me: true }]);
    setMsg("");
  }
  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [chat]);

  /* ---- ambient bot chatter ---- */
  useEffect(() => {
    if (!roomPlaying) return;
    const lines = [
      { user: "halcyon", color: "#22d3ee", text: "this section right here 🤌" },
      { user: "lowend", color: "#f0abfc", text: "wooted" },
      { sys: true, text: "kismet joined the room" },
      { user: "nightowl", color: "#fbbf24", text: "who made this queue, chef's kiss" },
    ];
    let i = 0;
    const id = setInterval(() => { setChat(c => [...c, { id: "bot" + Date.now(), ...lines[i % lines.length] }]); i++; }, 7000);
    return () => clearInterval(id);
  }, [roomPlaying]);

  /* ---- add-track modal ---- */
  const [showSearch, setShowSearch] = useState(false);
  const [toast, setToast] = useState(null);
  function addTrack(track) {
    setShowSearch(false);
    setToast(`Added “${track.title.split(" — ")[1] || track.title}” to your queue`);
    if (!inQueue) setQueue(q => [...q, { id: "u_me", name: "you", color: "var(--accent)", isMe: true }]);
    setTimeout(() => setToast(null), 3200);
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", "--accent": h.a, "--accent-2": h.a2 }}>
      <RoomHeader nav={nav} roomName={roomName} room={room} h={h} isHost={isHost} connection={connection}
        online={room.online} onSkip={handleSkip} />

      <div style={{ flex: 1, display: "flex", minHeight: 0, minWidth: 1010 }}>
        {/* ============ LEFT: the club ============ */}
        <section style={{ flex: 1, minWidth: 0, padding: "16px 18px", display: "flex", flexDirection: "column", gap: 13, minHeight: 0 }}>
          <ClubScene h={h} roomPlaying={roomPlaying} energy={energy} hot={hot}
            dj={{ name: NOW_PLAYING.dj, color: NOW_PLAYING.djColor }}
            myVote={vote} myMove={myMove} myLevel={level} emotes={emotes} combo={combo} wild={wild}
            style={{ flex: 1, minHeight: 360 }} />
          <EmoteBar h={h} roomPlaying={roomPlaying} level={level} xp={xp}
            onEmote={reactEmote} onShuffle={() => setMyMove(m => m + 1)} />
          {roomPlaying && <NowPlaying h={h} votes={votes} vote={vote} castVote={castVote} />}
        </section>

        {/* ============ RIGHT: sidebar ============ */}
        <aside style={{ width: 300, flex: "none", borderLeft: "1px solid var(--hairline)",
          display: "flex", flexDirection: "column", minHeight: 0, background: "rgba(12,12,24,0.5)", backdropFilter: "blur(var(--glass))" }}>
          <QueuePanel h={h} queue={queue} inQueue={inQueue} isHost={isHost} toggleQueue={toggleQueue}
            kick={kick} onAdd={() => setShowSearch(true)} roomPlaying={roomPlaying} />
          <ChatPanel h={h} chat={chat} chatRef={chatRef} msg={msg} setMsg={setMsg} send={send} welcome={room.welcome} />
        </aside>
      </div>

      {showSearch && <TrackSearch h={h} onClose={() => setShowSearch(false)} onAdd={addTrack} />}
      {toast && <Toast h={h} text={toast} />}
    </div>
  );
}

/* ============ HEADER ============ */
function RoomHeader({ nav, roomName, room, h, isHost, connection, online, onSkip }) {
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 20px",
      borderBottom: "1px solid var(--hairline)", background: "rgba(8,8,16,0.8)", backdropFilter: "blur(14px)", zIndex: 20 }}>
      <button onClick={() => nav("browser")} style={{ display: "flex", alignItems: "center", gap: 9, color: "var(--text-3)" }}>
        <Icons.back size={18} />
      </button>
      <button onClick={() => nav("home")} style={{ display: "flex" }}><Wordmark size={21} /></button>

      <div style={{ width: 1, height: 24, background: "var(--hairline-2)" }} />

      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
        <span style={{ width: 9, height: 9, borderRadius: "50%", flex: "none", background: h.a, boxShadow: `0 0 10px ${h.a}`, animation: "dotPulse 1.6s infinite" }} />
        <h1 style={{ fontSize: 16.5, fontWeight: 700, letterSpacing: "-0.02em", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: "var(--text)" }}>{roomName}</h1>
        {room.private && <Icons.lock size={13} style={{ color: "var(--amber)", flex: "none" }} />}
      </div>

      <div style={{ flex: 1 }} />

      {connection === "reconnecting" && (
        <span className="fade-in" style={{ display: "flex", alignItems: "center", gap: 7, padding: "6px 12px", borderRadius: 999,
          background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.4)", color: "var(--amber)", fontSize: 12.5, fontWeight: 600 }}>
          <Spinner size={12} color="var(--amber)" /> Reconnecting…
        </span>
      )}

      <Badge color={h.a}><Icons.users size={12} />{online} online</Badge>

      {isHost && (
        <Btn variant="outline" size="sm" accent={h.a} onClick={onSkip} icon={<Icons.skip size={14} />}>Skip</Btn>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 9, paddingLeft: 4 }}>
        <Avatar name="you" color="var(--accent)" size={30} ring />
        <div style={{ lineHeight: 1.1 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>you</div>
          <div style={{ fontSize: 10.5, color: isHost ? h.a : "var(--text-3)", fontFamily: "var(--mono)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{isHost ? "host" : "listener"}</div>
        </div>
      </div>
    </header>
  );
}

/* ============ STAGE / VIDEO ============ */
function Stage({ h, roomPlaying, connection }) {
  return (
    <div style={{ position: "relative", width: "100%", aspectRatio: "16/9", borderRadius: "var(--r-lg)", overflow: "hidden",
      border: `1px solid ${roomPlaying ? hexA(h.a, 0.3) : "var(--hairline)"}`,
      boxShadow: roomPlaying ? `0 0 calc(40px * var(--glow)) ${hexA(h.a, 0.18)}` : "none", background: "#06060e" }}>
      {!roomPlaying ? (
        <Placeholder style={{ position: "absolute", inset: 0 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", margin: "0 auto 16px", display: "grid", placeItems: "center",
              background: "rgba(168,134,255,0.06)", border: "1px solid var(--hairline-2)" }}>
              <Icons.music size={28} style={{ color: "var(--text-3)" }} />
            </div>
            <div style={{ fontSize: 17, fontWeight: 600, color: "var(--text-2)", marginBottom: 5 }}>No track playing</div>
            <div style={{ fontSize: 13, color: "var(--text-3)" }}>Join the queue and add a track to get the floor moving.</div>
          </div>
        </Placeholder>
      ) : (
        <>
          {/* faux video: animated gradient field + EQ */}
          <div style={{ position: "absolute", inset: 0,
            background: `radial-gradient(80% 90% at 30% 20%, ${hexA(h.a, 0.4)}, transparent 55%), radial-gradient(90% 90% at 80% 90%, ${hexA(h.a2, 0.35)}, transparent 55%), #07060f` }} />
          <div aria-hidden="true" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: 0.5 }}>
            {Array.from({ length: 40 }).map((_, i) => (
              <div key={i} style={{ width: 6, height: "55%", borderRadius: 4, transformOrigin: "center",
                background: i % 2 ? hexA(h.a2, 0.7) : hexA(h.a, 0.7),
                animation: `barPulse ${0.7 + (i % 6) * 0.22}s ease-in-out ${i * 0.04}s infinite` }} />
            ))}
          </div>
          {/* yt-style label */}
          <div style={{ position: "absolute", top: 14, left: 14, fontFamily: "var(--mono)", fontSize: 10.5, letterSpacing: "0.1em",
            textTransform: "uppercase", color: hexA(h.a2, 0.9), padding: "4px 9px", borderRadius: 6, background: "rgba(0,0,0,0.4)", border: "1px solid var(--hairline)" }}>
            ▶ YouTube · synced
          </div>
          {/* progress bar */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 4, background: "rgba(255,255,255,0.08)" }}>
            <div style={{ height: "100%", width: "38%", background: `linear-gradient(90deg, ${h.a}, ${h.a2})`, boxShadow: `0 0 12px ${h.a}` }} />
          </div>
          <div style={{ position: "absolute", bottom: 12, right: 14, fontFamily: "var(--mono)", fontSize: 12, color: "var(--text-2)" }}>2:11 / 5:42</div>
        </>
      )}
    </div>
  );
}

/* ============ NOW PLAYING + VOTES ============ */
function NowPlaying({ h, votes, vote, castVote }) {
  const np = NOW_PLAYING;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 18px", borderRadius: "var(--r-lg)",
      background: "rgba(16,16,32,var(--panel-alpha))", border: "1px solid var(--hairline)", flexWrap: "wrap" }}>
      <span style={{ width: 46, height: 46, borderRadius: 10, flex: "none", display: "grid", placeItems: "center",
        background: `linear-gradient(140deg, ${h.a}, ${h.a2})`, boxShadow: `0 0 18px ${hexA(h.a, 0.5)}` }}>
        <Icons.music size={22} style={{ color: "#0a0812" }} />
      </span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 10.5, fontFamily: "var(--mono)", letterSpacing: "0.1em", textTransform: "uppercase", color: h.a, marginBottom: 3 }}>Now playing</div>
        <div style={{ fontSize: 16.5, fontWeight: 700, letterSpacing: "-0.02em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{np.artist} — {np.title}</div>
        <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2, display: "flex", alignItems: "center", gap: 6 }}>
          spun by <Avatar name={np.dj} color={np.djColor} size={16} /> <span style={{ color: np.djColor, fontWeight: 600 }}>{np.dj}</span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 9 }}>
        <VoteBtn kind="woot" icon={<Icons.thumbUp size={17} />} label="Woot" count={votes.woot} color="var(--green)" active={vote === "woot"} onClick={() => castVote("woot")} />
        <VoteBtn kind="grab" icon={<Icons.star size={17} />} label="Grab" count={votes.grab} color="var(--purple)" active={vote === "grab"} onClick={() => castVote("grab")} />
        <VoteBtn kind="meh" icon={<Icons.thumbDn size={17} />} label="Meh" count={votes.meh} color="var(--rose)" active={vote === "meh"} onClick={() => castVote("meh")} />
      </div>
    </div>
  );
}

function VoteBtn({ icon, label, count, color, active, onClick }) {
  const [hover, setHover] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "9px 16px", borderRadius: 14,
        minWidth: 70, transition: "all .16s cubic-bezier(.2,.7,.2,1)",
        color: active || hover ? color : "var(--text-2)",
        background: active ? hexA(color, 0.16) : hover ? hexA(color, 0.08) : "rgba(8,8,18,0.4)",
        border: `1px solid ${active ? color : hover ? hexA(color, 0.4) : "var(--hairline-2)"}`,
        boxShadow: active ? `0 0 calc(18px * var(--glow)) ${hexA(color, 0.5)}` : "none",
        transform: active ? "translateY(-2px)" : "none" }}>
      <span style={{ display: "flex", transform: active ? "scale(1.1)" : "scale(1)", transition: "transform .16s" }}>{icon}</span>
      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.02em" }}>{label}</span>
      <span style={{ fontFamily: "var(--mono)", fontSize: 13, fontWeight: 700, color: active ? color : "var(--text)" }}>{count}</span>
    </button>
  );
}

/* ============ AUDIENCE ============ */
function AudienceStrip({ h }) {
  return (
    <div style={{ marginTop: "auto", paddingTop: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 11 }}>
        <span style={{ fontSize: 11, fontFamily: "var(--mono)", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-3)" }}>In the room</span>
        <span style={{ flex: 1, height: 1, background: "var(--hairline)" }} />
        <Badge color={h.a}>{AUDIENCE.length + 1}</Badge>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <UserChip name="you" color="var(--accent)" me />
        {AUDIENCE.map(u => <UserChip key={u.id} name={u.name} color={u.color} />)}
      </div>
    </div>
  );
}

function UserChip({ name, color, me }) {
  const [hover, setHover] = useState(false);
  return (
    <span onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "5px 11px 5px 5px", borderRadius: 999,
        background: me ? hexA(color === "var(--accent)" ? "#a855f7" : color, 0.14) : "rgba(255,255,255,0.03)",
        border: `1px solid ${me ? "var(--accent)" : hover ? "var(--hairline-2)" : "var(--hairline)"}`,
        fontSize: 12.5, transition: "all .14s ease", cursor: "default" }}>
      <Avatar name={name} color={color} size={20} />
      <span style={{ fontWeight: me ? 700 : 500, color: me ? "var(--text)" : "var(--text-2)" }}>{name}</span>
    </span>
  );
}

/* ============ QUEUE PANEL ============ */
function QueuePanel({ h, queue, inQueue, isHost, toggleQueue, kick, onAdd, roomPlaying }) {
  return (
    <div style={{ flex: "1 1 0", minHeight: 0, display: "flex", flexDirection: "column", borderBottom: "1px solid var(--hairline)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px 10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <h2 style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", margin: 0, color: "var(--text)" }}>DJ Queue</h2>
          <Badge color={h.a}>{queue.length}</Badge>
        </div>
        {isHost && <span style={{ fontSize: 10, fontFamily: "var(--mono)", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em" }}>mod</span>}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "0 12px", display: "flex", flexDirection: "column", gap: 6 }}>
        {queue.map((dj, i) => <QueueRow key={dj.id} dj={dj} idx={i} h={h} isHost={isHost} kick={kick} />)}
      </div>

      <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        <Btn full size="sm" variant={inQueue ? "soft" : "primary"} accent={h.a} onClick={toggleQueue}
          icon={inQueue ? <Icons.logout size={15} /> : <Icons.bolt size={15} />}>
          {inQueue ? "Leave Queue" : "Join Queue"}
        </Btn>
        <Btn full size="sm" variant="outline" accent={h.a} onClick={onAdd} icon={<Icons.plus size={15} />}>Add Track</Btn>
      </div>
    </div>
  );
}

function QueueRow({ dj, idx, h, isHost, kick }) {
  const [hover, setHover] = useState(false);
  const canKick = isHost && !dj.isMe;
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 11,
        background: dj.playing ? hexA(h.a, 0.1) : dj.isMe ? "rgba(168,134,255,0.06)" : hover ? "rgba(255,255,255,0.03)" : "transparent",
        border: `1px solid ${dj.playing ? hexA(h.a, 0.4) : dj.isMe ? "var(--hairline-2)" : "transparent"}`,
        transition: "all .14s ease", position: "relative" }}>
      <span style={{ fontFamily: "var(--mono)", fontSize: 12, fontWeight: 700, width: 18, textAlign: "center",
        color: dj.playing ? h.a : "var(--text-3)" }}>{idx + 1}</span>
      <Avatar name={dj.name} color={dj.isMe ? "var(--accent)" : dj.color} size={26} />
      <span style={{ flex: 1, fontSize: 13.5, fontWeight: dj.playing || dj.isMe ? 700 : 500,
        color: dj.playing ? "var(--text)" : "var(--text-2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {dj.name}{dj.isMe && <span style={{ color: "var(--text-3)", fontWeight: 400 }}> (you)</span>}
      </span>
      {dj.playing && (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 8px", borderRadius: 999,
          fontFamily: "var(--mono)", fontSize: 9.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em",
          color: "#0a0812", background: h.a, animation: "pulseGlow 2s ease-in-out infinite" }}>
          <span style={{ display: "flex", gap: 1.5, alignItems: "flex-end", height: 8 }}>
            {[0, 1, 2].map(b => <span key={b} style={{ width: 2, height: 8, background: "#0a0812", borderRadius: 1, transformOrigin: "bottom", animation: `barPulse ${0.6 + b * 0.2}s ease-in-out infinite` }} />)}
          </span>
          Playing
        </span>
      )}
      {canKick && hover && (
        <button onClick={() => kick(dj.id)} className="fade-in" style={{ position: "absolute", right: 8, width: 22, height: 22, borderRadius: "50%",
          display: "grid", placeItems: "center", color: "var(--rose)", background: "rgba(251,113,133,0.14)", border: "1px solid rgba(251,113,133,0.4)" }}
          title={`Remove ${dj.name}`}>
          <Icons.x size={12} />
        </button>
      )}
    </div>
  );
}

/* ============ CHAT PANEL ============ */
function ChatPanel({ h, chat, chatRef, msg, setMsg, send, welcome }) {
  return (
    <div style={{ flex: "1.15 1 0", minHeight: 0, display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "12px 16px 8px" }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", margin: 0 }}>Chat</h2>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--green)", boxShadow: "0 0 8px var(--green)", animation: "dotPulse 1.8s infinite" }} />
      </div>

      <div ref={chatRef} style={{ flex: 1, overflowY: "auto", padding: "6px 14px", display: "flex", flexDirection: "column", gap: 9 }}>
        <div style={{ padding: "9px 12px", borderRadius: 10, background: hexA(h.a, 0.07), border: `1px solid ${hexA(h.a, 0.2)}`, fontSize: 12.5, color: "var(--text-2)", marginBottom: 4 }}>
          <span style={{ color: h.a, fontWeight: 600 }}>★ </span>{welcome}
        </div>
        {chat.map(m => <ChatMsg key={m.id} m={m} />)}
      </div>

      <form onSubmit={send} style={{ padding: 12, borderTop: "1px solid var(--hairline)" }}>
        <Input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Say something…"
          suffix={
            <button type="submit" disabled={!msg.trim()} style={{ display: "flex", padding: 6, borderRadius: 8,
              color: msg.trim() ? h.a : "var(--text-3)", background: msg.trim() ? hexA(h.a, 0.12) : "transparent",
              transition: "all .14s ease", opacity: msg.trim() ? 1 : 0.5 }}>
              <Icons.send size={16} />
            </button>
          } style={{ padding: "10px 0" }} />
      </form>
    </div>
  );
}

function ChatMsg({ m }) {
  if (m.sys) {
    return <div className="fade-in" style={{ fontSize: 12, fontStyle: "italic", color: "var(--text-3)", textAlign: "center", padding: "2px 0" }}>
      — {m.text} —
    </div>;
  }
  return (
    <div className="fade-in" style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
      <Avatar name={m.user} color={m.me ? "var(--accent)" : m.color} size={24} />
      <div style={{ minWidth: 0, flex: 1 }}>
        <span style={{ fontSize: 12.5, fontWeight: 700, color: m.me ? "var(--accent)" : m.color }}>{m.user}</span>
        <span style={{ fontSize: 13.5, color: "var(--text)", marginLeft: 7, wordBreak: "break-word", lineHeight: 1.45 }}>{m.text}</span>
      </div>
    </div>
  );
}

/* ============ TRACK SEARCH MODAL ============ */
function TrackSearch({ h, onClose, onAdd }) {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(SEARCH_RESULTS);
  const inputRef = useRef(null);
  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function onSearch(v) {
    setQ(v);
    setLoading(true);
    clearTimeout(window.__bs);
    window.__bs = setTimeout(() => {
      setResults(v.trim() ? SEARCH_RESULTS.filter(r => (r.title + r.channel).toLowerCase().includes(v.toLowerCase())) : SEARCH_RESULTS);
      setLoading(false);
    }, 500);
  }

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 100, display: "grid", placeItems: "start center",
      paddingTop: "8vh", background: "rgba(4,4,10,0.7)", backdropFilter: "blur(6px)", animation: "fadeIn .18s ease" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: "min(620px, 92vw)", maxHeight: "82vh", display: "flex", flexDirection: "column",
        background: "rgba(16,16,32,0.92)", backdropFilter: "blur(20px)", border: `1px solid ${hexA(h.a, 0.3)}`, borderRadius: "var(--r-xl)",
        boxShadow: `0 0 60px ${hexA(h.a, 0.25)}, 0 30px 80px rgba(0,0,0,0.6)`, overflow: "hidden", animation: "scaleIn .22s cubic-bezier(.2,.7,.2,1)" }}>
        {/* header */}
        <div style={{ padding: "18px 20px 14px", borderBottom: "1px solid var(--hairline)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 13 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <Icons.music size={18} style={{ color: h.a }} />
              <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>Add a track</h2>
            </div>
            <button onClick={onClose} style={{ width: 30, height: 30, borderRadius: "50%", display: "grid", placeItems: "center",
              color: "var(--text-3)", background: "rgba(255,255,255,0.04)", border: "1px solid var(--hairline)" }}><Icons.x size={16} /></button>
          </div>
          <Input ref={inputRef} value={q} onChange={(e) => onSearch(e.target.value)} placeholder="Search YouTube for a track…"
            icon={<Icons.search size={17} />} suffix={loading && <Spinner size={15} color={h.a} />} />
        </div>

        {/* results */}
        <div style={{ flex: 1, overflowY: "auto", padding: 10 }}>
          {loading && Array.from({ length: 5 }).map((_, i) => <ResultSkeleton key={i} />)}
          {!loading && results.length === 0 && (
            <div style={{ textAlign: "center", padding: "50px 20px", color: "var(--text-2)" }}>
              <Icons.search size={30} style={{ color: "var(--text-3)", marginBottom: 12 }} />
              <div style={{ fontSize: 15, fontWeight: 600 }}>No results for “{q}”</div>
              <div style={{ fontSize: 13, color: "var(--text-3)", marginTop: 4 }}>Try a different artist or track name.</div>
            </div>
          )}
          {!loading && results.map((r, i) => <ResultRow key={r.id} r={r} h={h} onAdd={onAdd} delay={i * 35} />)}
        </div>

        <div style={{ padding: "10px 16px", borderTop: "1px solid var(--hairline)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 11.5, color: "var(--text-3)", fontFamily: "var(--mono)" }}>↑↓ to browse · esc to close</span>
          <span style={{ fontSize: 11.5, color: "var(--text-3)" }}>{results.length} results</span>
        </div>
      </div>
    </div>
  );
}

function ResultRow({ r, h, onAdd, delay }) {
  const [hover, setHover] = useState(false);
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onClick={() => onAdd(r)}
      className="fade-up" style={{ display: "flex", alignItems: "center", gap: 13, padding: 10, borderRadius: 13, cursor: "pointer",
        animationDelay: `${delay}ms`, background: hover ? hexA(h.a, 0.08) : "transparent",
        border: `1px solid ${hover ? hexA(h.a, 0.3) : "transparent"}`, transition: "all .14s ease" }}>
      <Placeholder label="" style={{ width: 96, height: 54, borderRadius: 8, flex: "none", position: "relative" }}>
        <Icons.play size={20} style={{ color: hexA(h.a2, 0.9) }} />
        <span style={{ position: "absolute", bottom: 4, right: 4, fontFamily: "var(--mono)", fontSize: 10, padding: "1px 5px",
          borderRadius: 4, background: "rgba(0,0,0,0.7)", color: "#fff" }}>{r.dur}</span>
      </Placeholder>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text)", lineHeight: 1.35, marginBottom: 4,
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{r.title}</div>
        <div style={{ fontSize: 12, color: "var(--text-3)", display: "flex", gap: 8 }}>
          <span>{r.channel}</span><span>·</span><span>{r.views} views</span>
        </div>
      </div>
      <span style={{ flex: "none", width: 34, height: 34, borderRadius: "50%", display: "grid", placeItems: "center",
        color: hover ? "#0a0812" : h.a, background: hover ? h.a : hexA(h.a, 0.12), border: `1px solid ${hexA(h.a, 0.35)}`,
        boxShadow: hover ? `0 0 16px ${hexA(h.a, 0.5)}` : "none", transition: "all .14s ease" }}>
        <Icons.plus size={17} />
      </span>
    </div>
  );
}

function ResultSkeleton() {
  return (
    <div style={{ display: "flex", gap: 13, padding: 10, alignItems: "center" }}>
      <div style={{ width: 96, height: 54, borderRadius: 8, flex: "none", background: "linear-gradient(100deg, rgba(168,134,255,0.04) 30%, rgba(168,134,255,0.1) 50%, rgba(168,134,255,0.04) 70%)", backgroundSize: "200% 100%", animation: "sheen 1.4s linear infinite" }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ height: 12, width: "85%", borderRadius: 5, background: "linear-gradient(100deg, rgba(168,134,255,0.04) 30%, rgba(168,134,255,0.1) 50%, rgba(168,134,255,0.04) 70%)", backgroundSize: "200% 100%", animation: "sheen 1.4s linear infinite" }} />
        <div style={{ height: 10, width: "45%", borderRadius: 5, background: "linear-gradient(100deg, rgba(168,134,255,0.04) 30%, rgba(168,134,255,0.1) 50%, rgba(168,134,255,0.04) 70%)", backgroundSize: "200% 100%", animation: "sheen 1.4s linear infinite" }} />
      </div>
    </div>
  );
}

/* ============ TOAST ============ */
function Toast({ h, text }) {
  return (
    <div className="fade-up" style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 120,
      display: "flex", alignItems: "center", gap: 11, padding: "13px 20px", borderRadius: 999,
      background: "rgba(16,16,32,0.95)", backdropFilter: "blur(14px)", border: `1px solid ${hexA(h.a, 0.4)}`,
      boxShadow: `0 0 30px ${hexA(h.a, 0.3)}, 0 14px 40px rgba(0,0,0,0.5)` }}>
      <span style={{ width: 22, height: 22, borderRadius: "50%", display: "grid", placeItems: "center", background: h.a, color: "#0a0812", flex: "none" }}>
        <Icons.check size={14} />
      </span>
      <span style={{ fontSize: 13.5, fontWeight: 500, color: "var(--text)" }}>{text}</span>
    </div>
  );
}

Object.assign(window, { RoomScreen });
