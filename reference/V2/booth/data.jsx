// data.jsx — mock content for Booth. Different room themes each carry an accent hue.

const ME = { id: "u_me", name: "you", handle: "you", color: "#a855f7" };

// hue tokens used by themed rooms
const HUES = {
  purple: { a: "#a855f7", a2: "#c084fc", glow: "168,85,247" },
  cyan:   { a: "#22d3ee", a2: "#67e8f9", glow: "34,211,238" },
  magenta:{ a: "#e879f9", a2: "#f0abfc", glow: "232,121,249" },
  green:  { a: "#4ade80", a2: "#86efac", glow: "74,222,128" },
  amber:  { a: "#fbbf24", a2: "#fcd34d", glow: "251,191,36" },
  rose:   { a: "#fb7185", a2: "#fda4af", glow: "251,113,133" },
};

const ROOMS = [
  {
    id: "neon-cathedral", name: "Neon Cathedral", hue: "purple",
    genre: "Melodic Techno", desc: "Cavernous reverb and 4am euphoria. Hands up, eyes closed.",
    online: 218, djs: 6, live: true, nowPlaying: "Rüfüs Du Sol — Innerbloom (Extended)",
    welcome: "Welcome to the Cathedral. Keep it deep. 🕯️",
  },
  {
    id: "warehouse-4am", name: "4AM Warehouse", hue: "cyan",
    genre: "Warehouse House", desc: "Concrete floors, sweaty walls, relentless groove.",
    online: 174, djs: 8, live: true, nowPlaying: "Fisher — Losing It",
    welcome: "No requests for slow jams. We don't stop. ⚙️",
  },
  {
    id: "sunset-boulevard", name: "Sunset Boulevard", hue: "magenta",
    genre: "Disco / Nu-Funk", desc: "Glitter, basslines and roller-skate energy all night.",
    online: 96, djs: 4, live: true, nowPlaying: "Dua Lipa — Physical (Purple Disco Remix)",
    welcome: "Dress code: sequins. 🪩",
  },
  {
    id: "lofi-library", name: "Lo-Fi Library", hue: "green",
    genre: "Lo-Fi / Study", desc: "Soft crackle, mellow keys. Come work, stay a while.",
    online: 412, djs: 3, live: true, nowPlaying: "Idealism — Controigh",
    welcome: "Headphones recommended. Be kind. 🌱",
  },
  {
    id: "bass-dungeon", name: "Bass Dungeon", hue: "rose",
    genre: "Dubstep / Bass", desc: "Sub-bass that rearranges your organs. Enter at own risk.",
    online: 58, djs: 5, live: true, nowPlaying: "Skrillex — Rumble",
    welcome: "Mind the drop. 🔊",
  },
  {
    id: "golden-hour", name: "Golden Hour", hue: "amber",
    genre: "Indie / Mixed", desc: "Whatever feels right. No rules, just good taste.",
    online: 31, djs: 2, live: false, nowPlaying: null,
    welcome: "Play something you love. ☀️",
  },
  {
    id: "after-hours", name: "After Hours (Private)", hue: "purple",
    genre: "Deep / Private", desc: "Invite only. The real heads know.",
    online: 12, djs: 2, live: true, private: true, nowPlaying: "Bonobo — Kerala",
    welcome: "You found us. Don't tell anyone. 🔑",
  },
];

// audience members for the active room
const AUDIENCE = [
  { id: "u1", name: "tonyaux", color: "#22d3ee" },
  { id: "u2", name: "mxlita", color: "#e879f9" },
  { id: "u3", name: "deepcut", color: "#a855f7" },
  { id: "u4", name: "808kid", color: "#fb7185" },
  { id: "u5", name: "vinylvore", color: "#4ade80" },
  { id: "u6", name: "nightowl", color: "#fbbf24" },
  { id: "u7", name: "kismet", color: "#67e8f9" },
  { id: "u8", name: "reverb_", color: "#c084fc" },
  { id: "u9", name: "lowend", color: "#f0abfc" },
  { id: "u10", name: "auralis", color: "#86efac" },
  { id: "u11", name: "subzero", color: "#a855f7" },
  { id: "u12", name: "halcyon", color: "#22d3ee" },
  { id: "u13", name: "miramar", color: "#fda4af" },
  { id: "u14", name: "echoplex", color: "#fcd34d" },
];

// DJ queue for the active room
const QUEUE = [
  { id: "dj1", name: "tonyaux", color: "#22d3ee", playing: true },
  { id: "dj2", name: "mxlita", color: "#e879f9" },
  { id: "u_me", name: "you", color: "#a855f7", isMe: true },
  { id: "dj3", name: "deepcut", color: "#a855f7" },
  { id: "dj4", name: "808kid", color: "#fb7185" },
];

// now-playing track in the active room
const NOW_PLAYING = {
  title: "Innerbloom (What So Not Remix)",
  artist: "Rüfüs Du Sol",
  dj: "tonyaux",
  djColor: "#22d3ee",
  duration: "5:42",
  votes: { woot: 47, grab: 18, meh: 3 },
};

// chat history (sys = system message)
const CHAT = [
  { id: "c1", sys: true, text: "mxlita joined the room" },
  { id: "c2", user: "tonyaux", color: "#22d3ee", text: "this remix is criminal 🔥" },
  { id: "c3", user: "deepcut", color: "#a855f7", text: "wooting so hard rn" },
  { id: "c4", sys: true, text: "808kid joined the room" },
  { id: "c5", user: "mxlita", color: "#e879f9", text: "who's up after tony?" },
  { id: "c6", user: "808kid", color: "#fb7185", text: "i got a bass set queued, brace yourselves" },
  { id: "c7", sys: true, text: "you joined the queue — position 3" },
  { id: "c8", user: "vinylvore", color: "#4ade80", text: "grabbed this one, ty tony" },
  { id: "c9", user: "tonyaux", color: "#22d3ee", text: "♥ appreciate yall" },
];

// search results for the Add Track modal
const SEARCH_RESULTS = [
  { id: "s1", title: "ODESZA — Bloom (Live at Red Rocks)", channel: "ODESZA", dur: "4:18", views: "12M" },
  { id: "s2", title: "Lane 8 — Brightest Lights (feat. POLIÇA)", channel: "This Never Happened", dur: "6:02", views: "3.4M" },
  { id: "s3", title: "CamelPhat & Cristoph — Cola", channel: "Defected Records", dur: "7:11", views: "48M" },
  { id: "s4", title: "Tale Of Us — Unity", channel: "Afterlife", dur: "8:24", views: "9.1M" },
  { id: "s5", title: "Ben Böhmer — Breathing (Live, Cappadocia)", channel: "Cercle", dur: "5:33", views: "22M" },
  { id: "s6", title: "Disclosure — You & Me (Flume Remix)", channel: "Disclosure", dur: "5:01", views: "67M" },
  { id: "s7", title: "Four Tet — Baby (feat. Ellie Goulding)", channel: "Text Records", dur: "4:40", views: "5.8M" },
  { id: "s8", title: "Bicep — Glue", channel: "Ninja Tune", dur: "4:35", views: "31M" },
];

window.BoothData = { ME, HUES, ROOMS, AUDIENCE, QUEUE, NOW_PLAYING, CHAT, SEARCH_RESULTS };
