# Prompt — Noche Viva — Havana After Dark (`noche-viva-template`)

```text
Noche Viva — recreation prompt
Build a single full-screen landing hero called Noche Viva: a pastel Caribbean colonial street hidden behind one flat cream apartment facade. On load the facade splits down its centre seam and its two blocks slide off left and right; through the widening gap the street appears as eight vertical pieces that start packed in the middle of the screen (outer pieces in front, so the big BODEGA and PALADAR signs show first) and fan outward to their true places. Then, driven only by the visitor's scroll, the street fades from daylight to neon night while the camera seems to tilt down: every column of the street rises along one smooth curve (edges a lot, centre barely), and a dark stone ledge with the title NOCHE VIVA rises in from below. Scrolling back up reverses it. Match everything below exactly.

1. Assets (use these exact URLs)
Every image goes through the Higgsfield image proxy: https://images.higgs.ai/?default=1&output=webp&url=<URL-encoded source URL>&q=85&w=<width>. Load with crossOrigin = "anonymous" (WebGL textures).
- Day street (2048 × 1360): https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261125_123040_f513c6f7-07d8-410f-a6de-4545268d7e1f.png
- Night street (2496 × 1664): https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261125_123132_feb5ca9b-fc48-4930-80a0-a8f2fb824330.png
- Facade (2496 × 1664): https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261125_063353_1267b8e6-3e85-4dde-b424-1647f0a4de2e.png
- Ledge band (3120 × 1328): https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261125_063406_591aa9e3-ad36-4e74-9aa7-01de368920f9.png
Fonts (self-hosted woff2):
- Black Ops One 400: https://fonts.gstatic.com/s/blackopsone/v21/qWcsB6-ypo7xBdr6Xshe96H3aDvbtw.woff2
- Montserrat variable 400–500: https://fonts.gstatic.com/s/montserrat/v31/JTUSjIg1_i6t8kCHKm459Wlhyw.woff2

2. Head, tokens, structure
- Title: "Noche Viva — Havana after dark"; meta description "A colonial street that splits open, slides out building by building and falls into neon night."
- Tokens: --stage #ebe1d7, --ink #fff, --band #0b0b0c.
- DOM: div.track (260svh) → main.hero (sticky top 0, 100% × 100svh, background --stage) → .world fallback, #layers (WebGL2 canvas, z 1), .band + h1.title "NOCHE VIVA" (z 2), .half.l / .half.r facade halves (z 3), nav (z 5).

3. Geometry
- Street plate box: ph = max(W / 1.506, 1.26 H), pw = 1.506 ph, left px = (W − pw)/2.
- Facade: split at 50% with gap = 8.5/664 W per side.
- Ledge band: height (1 − 0.799 + 0.03) H, "NOCHE VIVA" in Black Ops One right: 3vw.

4. The eight street pieces
A [0, .2045] (BODEGA) · B [.2045, .325] (LA HABANERA + SALSA) · C [.325, .35] · D [.35, .372] · E [.372, .628] (centre: CINE…HOTEL) · F [.628, .76] (RUMBA) · G [.76, .805] · H [.805, 1] (PALADAR). Outer pieces carry 9% mirror-sampled edge extension.

5. Rendering (WebGL2)
- Triangle strip of 48 columns × 2 rows per piece.
- Vertex shader: d = (xf − W/2)/W; rise r = min(0.32, 0.022 + 1.02·|d|^1.5); x = xf + pieceOffset, y = v·ph − pan·r·H.
- Fragment shader: mirror u outside 0–1; night u offset +0.0016 × clamp((0.87 − u)/0.37, 0, 1); mix(day, night, nightAmount).
- Draw inner pieces first, outer last.

6. Motion (30 fps lookup tables)
- Load intro (after 0.40s hold): facade halves slide out via s(T), street canvas clip-path window widens, 8 pieces fan outward over ~1.17s with lead = max(0, 0.25 × (0.41 − travel/W)).
- Scroll-driven (critically damped spring ω = 9, frame k = 113 + sCur × 35): nightAmount (frames 113–136), pan (frames 116–147), ledge band top easing from 1.02 H to 0.799 H (frames 137–148).
- prefers-reduced-motion: reduce skips intro & spring, maps scroll directly to night, tilt, and ledge.

7. Navigation & Responsive
- Desktop: "plazas", "music", "rum" (left) | centred SVG arch+sun logo | "stays", "journal", "contact" (right).
- ≤820px: logo on its own centred row above both link groups; street box & piece offsets recomputed cleanly across all viewports.
```
