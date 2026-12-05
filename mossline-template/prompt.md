# Prompt — Mossline — Measure the Living Planet (`mossline-template`)

```text
Mossline: Floating Moss Island Scroll Fly-In (exact recreation prompt)
Build a single-file landing page for Mossline, a fictional environmental-data company that measures ecosystems with field sensors. The page is one long pinned scroll story followed by a white solutions section.
The story has five beats:
Hero: a misty pale-grey sky with a huge floating rock island covered in moss and ferns, and the one-line headline "Measure the Living Planet". The island's ferns grow in front of the bottom of the headline letters.
Fly-in: scrolling scrubs a cinematic video in which the camera pushes into the island, glides over its mossy top and lands at eye level in a moss landscape facing a slim sensor mast. Two small floating rocks fly past the camera, and the vision statement resolves out of blur mid-flight.
Landscape: an accounting paragraph writes in word by word and four lime hotspots pop up on the moss. A fog bank rolls in from the left to keep the sky behind the text clean.
Station: a heading, a glass "Accumulated carbon balance" card with a count-up and a drawing sparkline, and a five-row feature list.
Solutions: a white rounded panel slides up with a heading, three tilting image cards and four count-up stats.
Use plain HTML, CSS and vanilla JS in one file, with no libraries. Every value below is exact. Reproduce every string, number, timing and URL as written.

1. Page basics
<html lang="en">, title Mossline — Measure the Living Planet, viewport width=device-width,initial-scale=1, charset utf-8.
Fonts (Google Fonts): https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap, with preconnects to https://fonts.googleapis.com and https://fonts.gstatic.com (crossorigin). The standalone version embeds the five latin woff2 faces (Inter Tight 400/500/600, JetBrains Mono 400/500) as base64 @font-face rules instead of the link.
CSS variables on :root:
--ink:#10291a, --ink2:#2c4434
--mist:#e7ebe8, --paper:#f6f7f4
--lime:#c6f35c, --lime2:#a9dd3a
--glass:rgba(244,247,243,.16), --line:rgba(255,255,255,.28)
--sans:"Inter Tight","Helvetica Neue",Arial,sans-serif
--mono:"JetBrains Mono",ui-monospace,Menlo,monospace
Global reset and base:
Universal box-sizing:border-box;margin:0;padding:0.
html and body background var(--mist); body font var(--sans), colour var(--ink), -webkit-font-smoothing:antialiased, overflow-x:hidden.
Links inherit colour with no underline.
.mono utility: mono font, uppercase, letter-spacing .14em, 11px.
.chip (the lime tag used everywhere): inline-flex, centred, height 22px, padding 0 9px, background --lime, colour --ink, radius 3px, mono 10.5px, letter-spacing .16em, uppercase.

2. Assets (all URLs exact)
All images are Higgsfield results served through the images.higgs.ai proxy. The video is a direct CloudFront mp4.
- Fly-in video (Kling 4.0, 5.04 s, 24 fps, 121 frames, 1912×1080, no audio):
  https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261106_025717_906b686d-9a9a-4dea-bab4-ae2454f8390e.mp4
- High-res hero still (GPT Image 2.5 recreation of video frame 0, 2688×1520):
  https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261106_031618_8ce6dca1-972d-429d-8d13-bf0691c37848.png&w=2400&q=88
- Transparent cut-out of that still (big island plus two small side rocks on transparency):
  https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261106_031657_baaa3380-5ece-482a-a623-a1838fd7653c.png&w=2400&q=90
- Floating rock sprite sheet (three mossy rocks in a row on transparency, treated as a 1200×678 coordinate frame):
  https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261106_025635_82593f6a-1cf7-41c1-94ac-96fb89ebfd1a.png&w=2400&q=85
- Sensor-mast landscape still (used for two solution cards):
  https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261106_025630_9a37a1e0-2547-4973-8160-c75205993914.png&w=1400&q=82
- Floating island in clouds still (used for the middle solution card):
  https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261106_025545_b003e5cc-e68f-4fee-b686-c217a5d81eea.png&w=1400&q=82

3. Navigation (fixed)
Bar: fixed to the top, z-index 50, a three-column grid (1fr auto 1fr), items centred, padding 22px 34px.
Logo (left): Flex with 9px gap; Inter Tight 600, 21px, letter-spacing -.02em; text "Mossline". Icon: 26×26 inline SVG on 32×32 viewBox with hexagon path `M16 2l12 7v14l-12 7-12-7V9z` and lime #c6f35c leaf path `M16 8c-4 4-5 9-1 16 1-5 4-9 8-11-3 0-5 1-7 3 0-3 0-5 0-8z`.
Menu (centre): Four links with 30px gap: "Solutions", "Our tech", "Company", "Resources" (mono 11.5px, letter-spacing .14em, uppercase, chevron, hover --lime2).
Right: "LET'S TALK" in mono 11.5px, letter-spacing .16em, 12px gap before 20×20 lime square (radius 3px) holding "›" in ink (shifts 3px right on hover).

4. Scroll story structure
#story: position relative, height 640vh. Stage: sticky at top 0, height 100vh, overflow hidden, background #dfe3e0.
Stacking order: .cam (with <canvas id="cv">, .plate still, .mist drift layer), hidden <video id="push">, .fog bank, L0 hero headline, .cam.camF front cut-out with horizontal mask, floating rocks, L1 (HUD, caption, scroll hint), L2 (vision), L3 (accounting & hotspots), L4 (station), and .prog progress bar at bottom 22px.

5. Video frame cache and canvas scrubbing
FPS=24, NF=121 frames, 1600×900 offscreen grab canvas. Cache frame 0 immediately at JPEG 0.9, then cache remaining frames via requestVideoFrameCallback (or seeked fallback) at JPEG 0.86, drawing nearest cached frame cover-fitted onto #cv as scroll progresses.

6. Floating rock sprites
Cropped from asset 4 (1200×678): .rk1 (left 4%, top 13%, 7.5vw, crop 30,200,260,295) and .rk3 (left 80%, top 58%, 14vw, crop 895,240,265,270), bobbing gently and flying past the camera with scale/blur during fp=seg(sp,.02,.2).

7. Hero (L0 and L1)
Headline "Measure the Living Planet" with fern tips overlapping bottom half of letters (layoutHero). HUD at 53.5%/62% ("Biodiversity", LAT 34.0922° N / LON 116.2432° W / ELEV 842 M), bottom-left caption with 2px lime border, bottom-right "SCROLL TO EXPLORE".

8. Fog bank
Rolls in from left over fg=ease(seg(sp,.38,.47)) with SVG fractalNoise layers (.fogA, .fogB) to keep sky behind left-hand accounting copy clean.

9. Vision (L2)
Centred "Our vision" chip + "From Data Chaos to / Science-Backed, / Actionable Insights" + subtitle, resolving word-by-word out of blur over seg(sp,.16,.27) and blurring out over seg(sp,.34,.42).

10. Accounting and hotspots (L3)
Word-by-word reveal paragraph at left 34px, top 14vh, plus 4 interactive lime hotspots ("Soil carbon +3.8 t/ha", "Canopy moisture 71 % RH", "Species index 214 taxa", "Microclimate 14.2 °C") with pinging dots and expandable glass pills.

11. Station (L4)
"✕ Field station 07" + "Scientific credibility for corporate climate action", glass "Accumulated carbon balance" card (count-up 0→24 tCO₂e, "+2.6 tCO₂e" tag, drawing 220×70 SVG sparkline), and 5-row interactive feature list (01–05).

12. Per-frame scroll controller
Single rAF loop smoothing sp toward raw scroll progress, driving video scrub vp=ease(seg(sp,.05,.70)), camera parallax, seamless frame-0 hand-off, and all layer transitions.

13. Solutions section (#sol)
White rounded panel (-30vh overlap) with "Our solutions" chip, heading "Validating what the ecosystem does naturally", 3 tilting image cards ("Forest & peatland carbon projects", "Scope 3 sourcing verification", "Living species baselines"), and 4 count-up stats (1,240 Sensors deployed, 38 Countries monitored, 2.1 Mt CO₂e verified, 99.4 % Data uptime).

14. Responsive (≤820px)
Adapted padding, wrapped headline, repositioned HUD/caption/station card/feature list, single-column 340px cards, and two-column stats.
```
