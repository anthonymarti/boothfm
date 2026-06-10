# Booth — Brand & Design System Reference

> A single source of truth for the **Booth** visual language. Hand this file to an AI (or a developer) and it can reproduce the look, feel, and component behavior without seeing the original files. Every token, rule, and pattern below is taken directly from the working prototype.

---

## 1. What Booth is

Booth is a **social music-listening app**: users take turns DJing YouTube videos in shared rooms, everyone hears the same track at the same second, and the room reacts in real time (votes + chat). Think "a club where the crowd runs the decks."

**Stack the design targets:** Next.js + Tailwind + shadcn/ui.

**One-line art direction:**
> Dark modern neon aesthetic — music-festival / DJ-booth energy. Deep near-black backgrounds with neon purple/cyan/magenta accents, glow on every interactive element, glass-morphism panels. Modern, not retro. Not corporate.

**Feeling words:** nocturnal, electric, alive, tactile, premium-underground. Never: flat, corporate, pastel, skeuomorphic, cluttered.

---

## 2. Color

### 2.1 Surfaces (near-black, cool-tinted)
| Token | Hex | Use |
|---|---|---|
| `--bg` | `#080810` | App background base |
| `--bg-grad-1` | `#0c0a1a` | Top-of-page radial tint |
| `--bg-grad-2` | `#080810` | Background fade target |
| `--panel` | `#101020` | Card / panel base |
| `--panel-2` | `#15152a` | Raised panel |
| `--panel-3` | `#1c1c38` | Hover / active surface |

The body background is **not** flat — it's near-black with two faint neon radial bleeds:
```css
background:
  radial-gradient(1200px 700px at 78% -8%, rgba(124,58,237,0.16), transparent 55%),
  radial-gradient(900px 600px at 8% 108%, rgba(34,211,238,0.10), transparent 60%),
  #080810;
```
Purple glow top-right, cyan glow bottom-left. Keep these whisper-quiet (alpha ≤ 0.16).

### 2.2 Hairlines & borders
| Token | Value | Use |
|---|---|---|
| `--hairline` | `rgba(168,134,255,0.10)` | Default panel/border separators |
| `--hairline-2` | `rgba(168,134,255,0.18)` | Stronger dividers, input borders |

Borders are **always a low-opacity tinted purple**, never pure gray and never pure white. This is what makes the dark UI feel like glass instead of cardboard.

### 2.3 Text
| Token | Hex | Use |
|---|---|---|
| `--text` | `#e8e6f0` | Primary text (off-white, slightly warm-violet) |
| `--text-2` | `#a9a6c4` | Secondary / body |
| `--text-3` | `#6f6c8e` | Muted: captions, metadata, placeholders |

Never use pure `#ffffff` for body text. The off-white `#e8e6f0` reduces glare on the dark field.

### 2.4 Neon accents
| Token | Hex | Meaning |
|---|---|---|
| `--purple` | `#a855f7` | **Primary brand accent** (+ `--purple-deep #7c3aed`) |
| `--cyan` | `#22d3ee` | Co-primary / secondary accent (+ `--cyan-deep #06b6d4`) |
| `--magenta` | `#e879f9` | Highlight / disco theme |
| `--green` | `#4ade80` | Positive / "online" / Woot vote |
| `--rose` | `#fb7185` | Negative / destructive / Meh vote |
| `--amber` | `#fbbf24` | Warning / "reconnecting" / private badge |

Accent gradients are **always purple → cyan family**, 135°:
```css
background: linear-gradient(135deg, #a855f7, #22d3ee);
```

### 2.5 Semantic vote colors (memorize these — they're a brand signature)
| Vote | Label | Color | Icon |
|---|---|---|---|
| `woot` | Woot | `--green #4ade80` | thumbs-up |
| `grab` | Grab | `--purple #a855f7` | star |
| `meh` | Meh | `--rose #fb7185` | thumbs-down |

### 2.6 Per-room theming (important structural rule)
Each room owns a **hue**. When a user enters a room, the entire room view re-tints to that hue by overriding `--accent` / `--accent-2` on the room's root element. Room cards in the browser also render their EQ art and glow in their own hue.

```js
const HUES = {
  purple:  { a: "#a855f7", a2: "#c084fc", glow: "168,85,247" },
  cyan:    { a: "#22d3ee", a2: "#67e8f9", glow: "34,211,238" },
  magenta: { a: "#e879f9", a2: "#f0abfc", glow: "232,121,249" },
  green:   { a: "#4ade80", a2: "#86efac", glow: "74,222,128" },
  amber:   { a: "#fbbf24", a2: "#fcd34d", glow: "251,191,36" },
  rose:    { a: "#fb7185", a2: "#fda4af", glow: "251,113,133" },
};
```
- `a` = base accent, `a2` = lighter partner (used for gradient ends, secondary EQ bars).
- `glow` = the `r,g,b` triplet, so glows can be built as `rgba(<glow>, <alpha>)`.

### 2.7 Dynamic theme variables (driven at runtime)
| Token | Default | Range | Purpose |
|---|---|---|---|
| `--accent` | `#a855f7` | any hue | Active accent (global, or room hue inside a room) |
| `--accent-2` | `#c084fc` | partner | Lighter accent for gradients |
| `--glow` | `0.9` | `0 – 1.5` | Global glow multiplier (scale all glow alphas/blur by this) |
| `--glass` | `14px` | `0 – 28px` | Backdrop-blur radius for glass panels |
| `--panel-alpha` | `0.72` | `0.55 – 0.77` | Panel background opacity; derived from `--glass` |

`--panel-alpha` formula: `0.55 + min(14, glass)/14 * 0.22`.

---

## 3. Typography

Two families, loaded from Google Fonts:
- **Space Grotesk** (400/500/600/700) — everything: wordmark, headings, UI, body.
- **Space Mono** (400/700) — numbers, counts, timestamps, labels, "technical" microcopy.

```css
--font: "Space Grotesk", system-ui, -apple-system, sans-serif;
--mono: "Space Mono", ui-monospace, monospace;
```

### Type rules
| Role | Family | Size | Weight | Tracking |
|---|---|---|---|---|
| Display / hero | Grotesk | `clamp(52px, 9vw, 104px)` | 700 | `-0.05em` |
| Page title (H1) | Grotesk | 32–34px | 700 | `-0.03em` |
| Card title (H3) | Grotesk | 18px | 700 | `-0.02em` |
| Body | Grotesk | 14–15px | 400–500 | `-0.01em` |
| Secondary body | Grotesk | 13–13.5px | 400 | normal |
| **Eyebrow / label** | **Mono** | 10.5–11px | 700 | `+0.06–0.1em`, `UPPERCASE` |
| Counts / timestamps | Mono | 12–26px | 700 | normal |

**Signature move:** tight negative tracking on big Grotesk headings, wide positive tracking + uppercase on small Mono labels. The contrast between the two is the type personality. Use Mono for anything that reads as data: vote counts, online counts, durations, "NOW PLAYING", "LIVE", slugs, "↑↓ to browse · esc to close".

---

## 4. Shape, depth & glow

### 4.1 Radii
| Token | Value | Use |
|---|---|---|
| `--r-sm` | 8px | Inputs-inside, small chips |
| `--r` | 12px | Inputs, buttons-rect |
| `--r-lg` | 18px | Cards, panels, video stage |
| `--r-xl` | 26px | Modals |
| pills | `999px` | Buttons, badges, user chips, toggles |

Buttons and badges are **fully pill-shaped** (`border-radius: 999px`). Cards/panels use 18px. Modals 26px.

### 4.2 The glow recipe (core brand mechanic)
Every interactive element glows in its accent color, and the glow **scales with `--glow`**:
```css
box-shadow: 0 0 calc(12px * var(--glow)) <accent>,   /* resting */
box-shadow: 0 0 calc(26px * var(--glow)) <accent>;   /* hover */
```
Text can glow too:
```css
text-shadow: 0 0 calc(22px * var(--glow)) rgba(168,85,247, calc(0.35 * var(--glow)));
```
Rules of thumb:
- Resting glow blur ≈ 12px, hover ≈ 22–28px.
- Always multiply blur (and ideally alpha) by `var(--glow)` so it stays tunable.
- Glow color = the element's own accent, never a generic shadow.

### 4.3 Glass panels
```css
background: rgba(16,16,32, var(--panel-alpha));
backdrop-filter: blur(var(--glass));
border: 1px solid var(--hairline);
border-radius: var(--r-lg);
```
Apply to: cards, sidebars, modals, the now-playing strip, toasts. The combination of translucent panel + blur + tinted hairline is the "glass-morphism" look.

### 4.4 Drop shadows
Use sparingly and dark, layered under glow:
- Card hover: `0 14px 40px rgba(0,0,0,0.45)`
- Card rest: `0 6px 20px rgba(0,0,0,0.25)`
- Modal: `0 30px 80px rgba(0,0,0,0.6)`

---

## 5. Motion

Standard easing: `cubic-bezier(.2,.7,.2,1)` (a soft, slightly snappy ease-out). Standard durations: 140–220ms for UI, 400–500ms for entrances.

Named keyframes used across the system:
| Keyframe | What it does | Where |
|---|---|---|
| `spin` | 360° rotate | loading spinners |
| `pulseGlow` | expanding glow ring | the "Playing" badge on the active DJ |
| `dotPulse` | opacity 0.35↔1 | live/online status dots |
| `fadeUp` | opacity+translateY(10px→0), 0.5s | card/section entrances |
| `fadeIn` | opacity 0→1, 0.4s | chat messages, modal backdrop |
| `scaleIn` | opacity+scale(0.985→1)+translateY | modal panel entrance |
| `barPulse` | scaleY(0.35↔1) | EQ / audio-spectrum bars |
| `sheen` | moving gradient sweep | skeleton loaders |
| `floatSlow` | gentle vertical bob | optional ambient elements |

**Audio-reactive EQ bars** are a recurring decorative motif (hero background, room cards, the video stage, the "Playing" badge). Build them as a flex row of thin rounded bars, each with `animation: barPulse <0.7–1.4s> ease-in-out <stagger>s infinite` and `transform-origin: bottom`. Alternate bar colors between `accent` and `accent-2`.

**Accessibility:** wrap all decorative motion so it stops for reduced-motion users:
```css
@media (prefers-reduced-motion: reduce){
  * { animation-duration: .001ms !important; animation-iteration-count: 1 !important; }
}
```

---

## 6. Components

### 6.1 Wordmark
"**Booth**" in Space Grotesk 700, tracking `-0.04em`, with a square glyph mark to its left: a rounded square (radius 6) filled with the `accent → accent-2` 135° gradient, containing a small dark circle (the "record hole"). The mark and text both carry a soft purple glow. The whole lockup is clickable → Home.

### 6.2 Buttons (`Btn`)
Pill-shaped, 5 variants:
| Variant | Look |
|---|---|
| `primary` | Filled `accent→accent-2` gradient, dark text `#0a0812`, glow that intensifies on hover + 1px lift |
| `outline` | Transparent w/ 1px accent border + accent text; on hover **fills** with accent, text goes dark, glow turns on |
| `ghost` | Transparent, muted text → faint purple wash on hover |
| `soft` | Faint purple fill `rgba(168,134,255,0.08)`, hairline border |
| `danger` | Transparent w/ rose border + rose text; fills rose on hover |

Sizes: `sm` (8/14px pad, 13px), `md` (11/20px, 14.5px), `lg` (15/26px, 16px). Loading state swaps content for a spinner + keeps width. Primary button text is **dark on neon**, never white.

### 6.3 Inputs (`Input`, `Field`)
- Input: dark well `rgba(8,8,18,0.6)`, hairline-2 border; on focus the border becomes `--accent` plus a 3px accent focus ring `0 0 0 3px rgba(168,85,247,0.14)`. Optional leading icon (tints to accent on focus) and trailing suffix slot.
- Error state: rose border + rose focus ring.
- `Field` wraps a label (12.5px, 600, `--text-2`), optional right-aligned prefix in Mono, the control, and a hint/error line (12px; error shows an ✕ icon in rose).

### 6.4 Badge / pill (`Badge`)
Mono, 10.5px, 700, uppercase, `+0.06em`, pill. Two modes:
- **Tinted** (default): `color` accent text, `rgba(accent,0.12)` fill, `rgba(accent,0.32)` border.
- **Solid**: accent fill, dark text.
- Optional `glow`. Often leads with a tiny pulsing dot (live/online) or a small icon (users count, lock for private).

### 6.5 Avatar (monogram)
Rounded square (radius `32%`), gradient from the user's color → 55%-alpha of it, dark monogram letter (first char of name). Optional 2px accent ring (`0 0 0 2px var(--bg), 0 0 0 3px <color>`). Every user has an assigned neon `color`.

### 6.6 Panel (glass)
See §4.3. The default container for grouped content.

### 6.7 Image / media placeholder (`Placeholder`)
Where real imagery (video, thumbnails) goes, use a **diagonal-striped placeholder**, never a fake drawing:
```css
background:
  repeating-linear-gradient(135deg, rgba(168,134,255,0.05) 0 12px, rgba(8,8,18,0) 12px 24px),
  #0a0a16;
```
Center a Mono uppercase label describing what belongs there.

### 6.8 Skeletons
Loading rows/cards use the `sheen` animation over a faint purple gradient (`rgba(168,134,255,0.04)` ↔ `0.1`), `background-size: 200% 100%`. Match the skeleton's shape to the real content's layout.

### 6.9 Toast
Bottom-center pill, glass background, accent hairline + glow, a small accent circle with a dark check icon, then 13.5px text. Auto-dismisses (~3.2s). Enters with `fadeUp`.

### 6.10 Toggle / switch
42×24 pill track; off = `rgba(255,255,255,0.1)`, on = `--accent` with glow; 18px white knob slides with the standard ease.

### 6.11 Icons
Simple **1.8px stroke** line icons on a 24×24 grid, `currentColor`, round caps/joins. Keep them minimal and geometric. (play, search, plus, x, chevron, arrow, lock, users, send, skip, music, star, thumbs up/down, bolt, logout, back, eye, check.) Do not use heavy/filled icon sets except where a filled glyph reads better (play triangle, bolt).

---

## 7. States (must-have, per the product)

Every data surface ships these states; they're part of the brand's "alive" feel:
- **Loading** — skeletons (cards, search rows) with `sheen`; spinners inside buttons.
- **Empty** — centered: a circular muted icon chip, a 21px title, a one-line muted subtitle, and a primary CTA (e.g. browser empty → "Create '<query>'"; video stage empty → "No track playing").
- **Error** — inline rose banner `rgba(251,113,133,0.1)` + rose border + ✕ icon; field-level errors under inputs.
- **Active/selected** — vote buttons lift, fill with their tinted color, glow, and the icon scales 1.1×.
- **Reconnecting** — amber pill in the header with a small spinner + "Reconnecting…".
- **Host vs listener** — host sees the **Skip** button and an **✕ to remove** queue members on hover; listener does not.
- **System messages in chat** — centered, italic, muted (`--text-3`), wrapped in em dashes: `— tony joined the room —`.

---

## 8. Layout

### 8.1 Global
- Marketing / auth / browser pages: centered, max-width containers (`420px` auth card, `600px` create form, `1180px` browser), generous vertical rhythm, mobile-friendly.
- **The Room is a fixed split-panel app** and targets **≥1024px** (min content width ~1010px): a flexible left **stage** column + a fixed **300px right sidebar**.

### 8.2 The Room anatomy
```
┌ header: back · Booth · | · ●room name 🔒 · [reconnecting] · 👥online · [Skip*] · you/role ┐
├───────────────────────────────────────────────┬──────────────────────────────┤
│ STAGE (scrolls)                                │ SIDEBAR (300px, glass)       │
│  • 16:9 video stage (synced EQ field /         │  ┌ DJ QUEUE (top, flex:1) ──┐ │
│    "No track playing" empty state)             │  │ numbered rows, avatar,   │ │
│  • Now Playing strip: art chip · artist —      │  │ "Playing" badge (pulse), │ │
│    title · "spun by @dj" · [Woot][Grab][Meh]   │  │ host ✕-on-hover          │ │
│  • Audience: "IN THE ROOM" + wrap of user chips│  │ [Join/Leave] [Add Track] │ │
│                                                │  ├ CHAT (bottom, flex:1.15)─┤ │
│                                                │  │ welcome card, messages,  │ │
│                                                │  │ system lines, input bar  │ │
└────────────────────────────────────────────────┴──────────────────────────────┘
```
`*` Skip = host only. Sidebar uses glass + tinted left border.

### 8.3 Room browser
Sticky glass header (Booth · Create Room · avatar). Title block + search input. Responsive grid: `repeat(auto-fill, minmax(290px, 1fr))`, 18px gap. Cards stagger-fade in.

### 8.4 Room card
- Top **art band** (124px): radial wash in the room's hue + a row of EQ bars (animate on hover if live). Top-left: Live/Idle badge (+ Private/lock). Top-right: online count badge.
- Body: title (single line, ellipsis), Mono genre eyebrow in the room hue, 2-line clamped description, footer divider with "now playing artist" + an "Enter →" affordance that nudges right on hover.
- Hover: 4px lift, hue-colored border + glow.

---

## 9. Spacing & density
- Panel padding: 28–32px (forms/modals), 16–18px (cards), 12–16px (sidebar sections).
- Standard gaps: 6–10px (tight groups), 14–20px (form fields), 18px (card grid).
- **Always lay out groups of siblings with flex/grid + `gap`**, not margins on each child.
- Comfortable, not cramped: this is a lounge, not a dashboard. Let the dark space breathe.

---

## 10. Voice & content

Lowercase, insider, warm, a little cheeky — like a friend who runs the night. Never corporate.
- Headlines play on DJ language: "Take the booth.", "Set up your booth", "Spinning up your room…".
- Microcopy is human: "What's the vibe? Who's it for?", "Greets people as they enter the chat".
- Room descriptions have attitude: *"Sub-bass that rearranges your organs. Enter at own risk."*
- Welcome messages set room culture: *"No requests for slow jams. We don't stop. ⚙️"*
- **Emoji**: allowed, sparingly, only where it adds texture (room welcomes, chat) — never in UI chrome or headings.
- Counts and labels are terse and Mono: "218 online", "5:42", "NOW PLAYING", "LIVE".

---

## 11. Quick-start CSS token block (drop-in)

```css
:root{
  --bg:#080810; --panel:#101020; --panel-2:#15152a; --panel-3:#1c1c38;
  --hairline:rgba(168,134,255,0.10); --hairline-2:rgba(168,134,255,0.18);
  --text:#e8e6f0; --text-2:#a9a6c4; --text-3:#6f6c8e;
  --purple:#a855f7; --purple-deep:#7c3aed; --cyan:#22d3ee; --cyan-deep:#06b6d4;
  --magenta:#e879f9; --green:#4ade80; --rose:#fb7185; --amber:#fbbf24;
  --accent:#a855f7; --accent-2:#c084fc;
  --glow:0.9; --glass:14px; --panel-alpha:0.72;
  --r-sm:8px; --r:12px; --r-lg:18px; --r-xl:26px;
  --font:"Space Grotesk",system-ui,sans-serif; --mono:"Space Mono",ui-monospace,monospace;
}
body{
  background:
    radial-gradient(1200px 700px at 78% -8%, rgba(124,58,237,0.16), transparent 55%),
    radial-gradient(900px 600px at 8% 108%, rgba(34,211,238,0.10), transparent 60%),
    var(--bg);
  color:var(--text); font-family:var(--font);
}
```

For Tailwind/shadcn, map these to your theme: `background`→`--bg`, `card`→`rgba(16,16,32,.72)`, `border`→`--hairline`, `primary`→`--accent`, `primary-foreground`→`#0a0812`, `muted-foreground`→`--text-3`, `ring`→`--accent`. Keep shadcn components but: pill the buttons/badges, add the glow box-shadows, swap borders to tinted-purple, and use the glass recipe on Card/Dialog/Popover.

---

## 12. The 10 rules that make it "Booth"

1. **Near-black, never gray** backgrounds — with two faint purple/cyan radial bleeds.
2. **Tinted-purple hairlines**, never white or neutral-gray borders.
3. **Off-white text** (`#e8e6f0`), never pure white for body.
4. **Glow in the element's own accent**, scaled by `--glow` — on every interactive thing.
5. **Glass panels**: translucent fill + `backdrop-filter: blur` + hairline border.
6. **Pill buttons/badges**, dark text on neon fills.
7. **Space Grotesk** with tight tracking for size; **Space Mono uppercase** for all data/labels.
8. **Per-room hue** re-themes the whole room view + that room's card.
9. **Animated EQ bars** as the signature decorative motif; live status uses pulsing dots.
10. **Always ship loading / empty / error / active states** — the UI should always feel alive and reactive.
```
