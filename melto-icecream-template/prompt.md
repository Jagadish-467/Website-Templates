# Prompt — Melto — Wrapped Ice Cream Cones (`melto-icecream-template`)

```text
Melto — ice cream cones site with one travelling 3D pack
Build a single-file, four-section landing page for a fictional ice cream cones brand called Melto. The page sells five flavours. Its centrepiece is a real-time 3D pack (Three.js / WebGL). Every pack on the hero arc is 3D. The pack you pick in the hero then travels down the page as one object:
- It flies into a pinned "what's inside" section and flips 180° at every step.
- It spins through a storm of its own ingredients.
- It lands exactly on its own card in the shop grid.
The background of the hero and section 2 always takes the active flavour's colour. When the flavour changes, the new colour grows out as a circle from behind the centre pack.

1. Assets
- Pack sheet (transparent PNG, 2688 × 1520 source px):
  https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_144339_d4185a4c-520e-4bf5-844b-e5533b3d51db.png&w=2200&q=85
- Ingredient sheet (transparent PNG, 2688 × 1520 source px):
  https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_145656_0aa50993-6942-499b-9767-78122d66b95c.png&w=2200&q=85
- Intro clip (Kling 3.0, MP4, 1280 × 720, 5 s):
  https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261130_143626_eb260b42-a9fe-49a1-9d10-03d535db34f8.mp4
- Three.js 0.160.0 + RoomEnvironment via import map.

Flavours & Crop Boxes (423 × 938, pad = 4):
0: Mango Sticky Rice [114, 117, 423, 938] — #f2c27a — bit 0 [51, 476, 524, 434]
1: Strawberry Cheesecake [621, 117, 423, 938] — #eea5b5 — bit 1 [628, 481, 438, 443] (default)
2: Ube Coconut [1128, 117, 423, 938] — #b9a3d6 — bit 2 [1119, 497, 448, 436]
3: Dubai Pistachio [1640, 117, 423, 938] — #e6d7a6 — bit 3 [1614, 488, 479, 448]
4: Black Sesame [2149, 117, 423, 938] — #b8b0aa — bit 4 [2152, 480, 491, 424]

2. Fonts & Tokens
- Archivo Black (400), Inter (100–900), DM Mono (400, 500).
- --ink #1f1a1e, --cream #fbf3ec, --dark #191a1e, --flav (default #eea5b5), --ease cubic-bezier(.22,.8,.24,1).
- Title: "Melto: Wrapped Ice Cream Cones".

3. 3D Cone Pack (Three.js)
- Solid of revolution lathe cone geometry (72 × 120 grid, BH ≈ 2.195) using measured 96-row PROFILE half-widths, front (+z) and mirrored back (-z) surfaces.
- Front texture cropped from pack sheet; back texture drawn procedurally on canvas with flavour tint, sheen gradient, "MELTO", nutrition info panel (Energy 240 kcal / Fat 12 g / Carbohydrate 28 g / Sugars 21 g / Protein 4 g), and "SLOW CHURNED".
- MeshPhysicalMaterial (roughness 0.45, clearcoat 0.5, envMapIntensity 0.42), RoomEnvironment, soft radial contact shadow plane.

4. Sections & Interactions
- Intro (#intro): Fullscreen MP4 with "Skip intro" pill, pops "MELTO" logo stamp at 4.6s, then enters hero.
- Section 1 — Hero Carousel (#flavors): 3D arc of packs with drag/flick inertia, raycast click-to-select, feathered circle colour reveal, letter-by-letter title rise, outline counter (01–05), Autoplay toggle (3200ms), and 5 floating blurred ingredient bits.
- Section 2 — Inside (#inside, 500vh pinned): Fixed #inFront layer, 4 steps ("REAL CREAM, FIRST", "SLOW CHURNED, FAST FROZEN", "DIPPED BY HAND", active flavour name) flipping the 3D cone 180° per step, followed by a 20-piece ingredient storm (q = 0→1) spinning the cone 720°.
- Section 3 — Grab a Cone (#shop): 5-column tilting 3D card grid where the travelling 3D cone lands directly on its matching card (hiding the flat sprite), with squash poke on click and fly-to-cart "+" button.
- Section 4 — Build Your 3 Pack (#range): Dark #191a1e section with 3 glowing slots, 5 flavour thumbnails, "$7.48" buy button flying all 3 cones into the nav basket badge.
- Pale flavour handling (Dubai Pistachio #e6d7a6): toggles `html.pale` so text, strokes, and icons stay readable in ink.
```
