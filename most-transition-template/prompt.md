# Prompt — Mostar City — Cinematic Scroll Page (`most-transition-template`)

```text
PROMPT — Recreate "Mostar city" cinematic scroll page exactly
Build a single standalone page (index.html + styles.css + script.js, vanilla — no frameworks, no build step, no local assets). Every image and font must be loaded from the remote URLs below. Reproduce all values verbatim; they are not approximations.

1. Remote assets (the only allowed sources)
Font — display serif, family name must be "Ogg Medium":
https://dcym8fthxf5uu.cloudfront.net/fonts/247a073c-29f5-4a89-aa3a-741020f346fc/OggText-Medium.woff2

Scene photographs (transparent-edge PNG layers):
- Sky / farthest background: https://raft-blast-61784561.figma.site/_assets/v11/16b5007d9c93971e26ffe4e0e3e37946f6bd538c.png
- Back "four" glow layer: https://raft-blast-61784561.figma.site/_assets/v11/8a7f8af50e0ce92ec2e228e7b0b4112178c51cf1.png
- Bazaar mid-back: https://raft-blast-61784561.figma.site/_assets/v11/864afe00e41e2fa20a5aa546e15cb807e0f81384.png
- Splitframe LEFT: https://raft-blast-61784561.figma.site/_assets/v11/7536d7b60a1fce482cf6edf3f0bffd3bad5d0f8a.png
- Splitframe RIGHT: https://raft-blast-61784561.figma.site/_assets/v11/392db6a6a6b98e868bd7f8d3f55bb719d51e5028.png
- Bridge foreground: https://raft-blast-61784561.figma.site/_assets/v11/c6a6d8ef49bca43f708aa852692942c45ec950d4.png
- Frame-two river close-up: https://raft-blast-61784561.figma.site/_assets/v11/ba75252bab2b1c510987b74837770f7bc8a6b2d4.png

Sight-card pin icons (transparent cutouts, square):
- icon1: https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260730_230438_d526b8b6-8a2e-4e3b-9993-3908acae03a7.png
- icon2: https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260730_230442_140bc25b-b165-4249-904a-f708bff6970e.png
- icon3: https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260730_230448_825949c9-ccdb-4857-b4a6-e349eccc9010.png
Favicon: <link rel="icon" href="data:," />

2. Document head
<html lang="en"> <meta charset="UTF-8" /> <meta name="viewport" content="width=device-width, initial-scale=1.0" /> <title>Mostar city</title> <meta name="description" content="A cinematic three-screen scroll story for Mostar city." />

3. Exact DOM tree and source order
main.site-shell
└─ section.cinema-scroll#cinema [aria-label="Mostar cinematic scroll story"]
   └─ div.stage
      ├─ div.world
      │  ├─ img.scene-img.sky-img → sky URL
      │  ├─ header.site-header [aria-label="Primary navigation"]
      │  │  ├─ a.site-logo[href="#cinema"] "Bosnia and Herzegovina"
      │  │  ├─ nav.site-nav [aria-label="Main menu"] Intro/#cinema, Bridge/#bridge, Bazaar/#bazaar, Routes/#routes
      │  │  └─ button.language-switcher [aria-label="Change language"] ("EN" + "⌄")
      │  ├─ div.back-stack
      │  │  ├─ img.scene-img.back-img.back-four → back-four URL
      │  │  ├─ section.sights-slider [aria-label="Mostar sights slider"]
      │  │  │  └─ div.sights-track (5 × article.sight-card [tabindex="0" role="button"])
      │  │  └─ img.scene-img.back-img.back-bazaar → bazaar URL
      │  ├─ div.sights-controls [aria-label="Slider controls"] (prev "←", next "→")
      │  ├─ h1.hero-title "MOSTAR"
      │  ├─ img.scene-img.splitframe-img.splitframe-left → splitframe-1 URL
      │  ├─ img.scene-img.splitframe-img.splitframe-right → splitframe-2 URL
      │  ├─ img.scene-img.bridge-img → bridge URL
      │  ├─ img.scene-img.frame-two-img → frame-two URL
      │  └─ div.shade
      ├─ section.intro-copy [aria-label="Mostar overview"]
      ├─ section.story-panel.story-panel-bridge [aria-label="Old Bridge details"]
      └─ section.story-panel.story-panel-bazaar [aria-label="Old town details"]

5 Sight Cards (span.sight-kicker → img.sight-pin → h3 → p):
1. Old Bridge | Stari Most | "The stone arch over the Neretva and Mostar's main landmark." | icon1
2. Bazaar Street | Kujundziluk | "Copper shops, souvenirs, and the old bazaar lane by the bridge." | icon2
3. Viewpoint | Koski Mehmed Pasha Mosque | "A classic minaret view back toward Stari Most and the river." | icon3
4. Ottoman House | Kajtaz House | "A preserved residential house showing Mostar's Ottoman layers." | icon1
5. Museum | War Photo Exhibition | "A compact, moving stop for context on the city's recent history." | icon2

intro-copy: "A stone arch, emerald water, and a compact old city made for slow mornings, late light, and one unforgettable crossing." + pills: Old Bridge, Neretva River, UNESCO old city.
story-panel-bridge: h2 "The bridge is the city's compass." + p "Stari Most links the banks of the Neretva and anchors a historic quarter shaped by Ottoman, Mediterranean, and European layers." + dl.facts (1566 Original bridge completed, 2005 Old Bridge Area inscribed by UNESCO).
story-panel-bazaar: h2 "The bazaar keeps Mostar close." + p "Stone lanes, mosque courtyards, copper stalls, and riverside coffee stay within a short walk of Stari Most." + button.note-button "↗ Open old town notes".

4. CSS custom properties (:root)
--mx: 0; --my: 0; --back-opacity: 1; --back-x: 0px; --back-y: 0px; --back-scale: 0.76; --four-y: 10vh; --four-scale: 0.78; --bazaar-y: 20vh; --blur-px: 0px; --back-brightness: 1; --bazaar-blur-px: 0px; --bazaar-brightness: 1; --bazaar-saturation: 1; --shade-opacity: 1; --shade-z: 2; --shade-top-alpha: 0; --shade-mid-alpha: 0; --shade-bottom-alpha: 0; --blur-tint: 74, 181, 224; --title-y: 0px; --title-scale: 1; --title-opacity: 1; --bridge-x: -50%; --bridge-y: 0px; --bridge-bottom: 5vh; --bridge-width: 67.2vw; --bridge-scale: 1.02; --split-left-x: -50%; --split-left-y: 0px; --split-left-scale: 1; --split-right-x: -50%; --split-right-y: 0px; --split-right-scale: 1; --frame2-opacity: 0; --frame2-x: -50%; --frame2-y: -50%; --frame2-scale: 1.06; --intro-copy-y: 0px; --intro-copy-opacity: 1; --panel2-opacity: 0; --panel2-y: calc(-50% + 58px); --panel3-opacity: 0; --panel3-y: calc(-50% + 58px); --sights-opacity: 0; --sights-controls-opacity: 0; --sights-y: 0px; --sights-enter-x: 420vw; --sights-visibility: hidden; --sights-shift: 0px; --sights-scale: 1; --sights-top: clamp(112px, 19vh, 220px); --sights-screen-top: clamp(112px, 19vh, 220px); --ink: #111411; --paper: #fdf1e1; --shadow: rgba(0, 0, 0, 0.32);

5. Scroll Rig & Choreography (~3700px sticky stage)
- .cinema-scroll: height calc(100vh + 3700px); .stage: sticky top 0, 100vh, min-height 620px.
- 0–650px: MOSTAR rises -210px, scales to 0.92, fades out; intro copy + 3 pills sink +90px and fade. Sky, back-stack, bridge, and splitframes track pointer parallax.
- 560–1620px: bridge widens 67.2vw → 105vw, bottom lifts 5vh → -8vh, launches up -760px and scales +0.46 on exit. Splitframes part symmetrically to ∓46vw (enter^1.5), rise -180px, scale +0.74. Frame-two river fades in behind them. Global blur ramps to 14px, brightness drops ~25.5%, shade gradient rises (74,181,224). Bridge story panel fades in at top:60% (+58px → -86px).
- 1760–2700px: bazaar gains +0.18 saturation while bridge panel exits; bazaar panel fades in at top:29% (+58px → -86px).
- 2760–3560px: sights slider flies in from 420vw on X (enter^1.55), counter-scaled by 1/backScale.
- 3360–3660px: round ← → buttons fade in at left:48px beneath cards, clickable past 0.98.
- Infinite 3-set clone slider (15 cards), 640ms cubic-bezier(0.22, 1, 0.36, 1) transition, instant-jump normalization on transitionend, keyboard Enter/Space support.
- Reduced motion: bypasses scroll smoothing & pointer parallax, disables transitions while preserving scroll scrubbing.
```
