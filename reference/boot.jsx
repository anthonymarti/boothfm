// app.jsx — router, tweaks, mount

const ACCENTS = {
  purple: { a: "#a855f7", a2: "#c084fc" },
  cyan:   { a: "#22d3ee", a2: "#67e8f9" },
  magenta:{ a: "#e879f9", a2: "#f0abfc" },
  green:  { a: "#4ade80", a2: "#86efac" },
};

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "view": "host",
  "connection": "online",
  "roomState": "playing",
  "accent": "purple",
  "glow": 90,
  "glass": 14
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [route, setRoute] = useState({ screen: "home", params: {} });

  const nav = useCallback((screen, params = {}) => {
    setRoute({ screen, params });
    window.scrollTo(0, 0);
  }, []);

  // apply tweak-driven CSS variables globally
  useEffect(() => {
    const root = document.documentElement;
    const ac = ACCENTS[t.accent] || ACCENTS.purple;
    root.style.setProperty("--accent", ac.a);
    root.style.setProperty("--accent-2", ac.a2);
    root.style.setProperty("--glow", String((t.glow ?? 90) / 100));
    root.style.setProperty("--glass", `${t.glass ?? 14}px`);
    root.style.setProperty("--panel-alpha", String(0.55 + Math.min(14, t.glass ?? 14) / 14 * 0.22));
  }, [t.accent, t.glow, t.glass]);

  const { screen, params } = route;

  let view;
  if (screen === "home") view = <HomeScreen nav={nav} />;
  else if (screen === "login") view = <AuthScreen nav={nav} mode="login" />;
  else if (screen === "register") view = <AuthScreen nav={nav} mode="register" />;
  else if (screen === "browser") view = <BrowserScreen nav={nav} t={t} />;
  else if (screen === "create") view = <CreateScreen nav={nav} />;
  else if (screen === "room") view = (
    <RoomScreen nav={nav} roomId={params.roomId} created={params.created}
      isHost={t.view === "host"} connection={t.connection} roomPlaying={t.roomState === "playing"} />
  );
  else view = <HomeScreen nav={nav} />;

  const inRoom = screen === "room";

  return (
    <React.Fragment>
      <div key={screen + (params.roomId || "")} className={inRoom ? "" : "fade-in"} style={inRoom ? { height: "100vh", display: "flex", flexDirection: "column" } : undefined}>
        {view}
      </div>

      <TweaksPanel>
        <TweakSection label="Viewing as" />
        <TweakRadio label="Role" value={t.view} options={["host", "listener"]}
          onChange={(v) => setTweak("view", v)} />
        <TweakRadio label="Connection" value={t.connection} options={["online", "reconnecting"]}
          onChange={(v) => setTweak("connection", v)} />
        <TweakRadio label="Room" value={t.roomState} options={["playing", "empty"]}
          onChange={(v) => setTweak("roomState", v)} />

        <TweakSection label="Look & feel" />
        <TweakColor label="Accent" value={ACCENTS[t.accent]?.a}
          options={[ACCENTS.purple.a, ACCENTS.cyan.a, ACCENTS.magenta.a, ACCENTS.green.a]}
          onChange={(v) => {
            const key = Object.keys(ACCENTS).find(k => ACCENTS[k].a === v) || "purple";
            setTweak("accent", key);
          }} />
        <TweakSlider label="Neon glow" value={t.glow} min={0} max={150} unit="%"
          onChange={(v) => setTweak("glow", v)} />
        <TweakSlider label="Glass blur" value={t.glass} min={0} max={28} unit="px"
          onChange={(v) => setTweak("glass", v)} />

        <TweakSection label="Jump to" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
          <TweakButton label="Home" onClick={() => nav("home")} />
          <TweakButton label="Browse" onClick={() => nav("browser")} />
          <TweakButton label="Register" onClick={() => nav("register")} />
          <TweakButton label="Create" onClick={() => nav("create")} />
          <TweakButton label="The Room" onClick={() => nav("room", { roomId: "neon-cathedral" })} />
          <TweakButton label="Login" onClick={() => nav("login")} />
        </div>
      </TweaksPanel>
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
