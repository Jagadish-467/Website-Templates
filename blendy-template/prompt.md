# Prompt — Blendy — Smoothie Flavour Slider Hero (`blendy-template`)

```text
Blendy — smoothie flavour slider hero: exact recreation prompt
Build a single-screen landing hero for a fictional smoothie brand called Blendy. It is a full-viewport product slider with four flavours: Berry, Kiwi, Banana and Strawberry. Each flavour floods the whole screen with one flat pastel colour. A huge white flavour word sits behind one centred smoothie bottle, and real fruit pieces float around the bottle at different depths, with two large blurred pieces in the bottom-left and top-right corners. A tiny white nav sits on top, a tracked "SHOP NOW" label at the bottom centre and thin arrows in the bottom corners. Changing flavour plays a measured panel wipe: the current slide is covered from its right edge towards the left while its content drifts left, and the next flavour's word, bottle and fruit slide in from the right with parallax. Everything must match the measurements below exactly. Use one HTML file with inline CSS and vanilla JavaScript, no frameworks and no build step.

1. Assets
All product imagery comes from four transparent PNG "cut-out sheets", one per flavour. Each sheet is 2048 × 2048 px with transparency, laid out as an invisible 2 × 2 grid: the top-left cell holds the bottle (with its two green leaves attached), and the other three cells hold three different fruit pieces. Load each sheet through the images.higgs.ai proxy as WebP. The exact URL form is https://images.higgs.ai/?default=1&output=webp&w=2048&q=85&url= followed by the URL-encoded original link.
Flavour | Original sheet URL (transparent PNG, 2048 × 2048)
Berry | https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_053958_8803e421-29b1-4c24-8efd-54cae3f479b4.png
Kiwi | https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_053958_b5695e60-72da-4b5b-bfb7-a091d528af75.png
Banana | https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_053958_6cf14029-4bce-4c9a-b9fc-1c5b185082e3.png
Strawberry | https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_055135_cbfb5a8d-c52b-4358-a6ee-d941c6c42285.png
Never slice the sheets into separate files. Every bottle and fruit piece is a CSS background crop of its sheet. These are the exact item boxes inside each sheet, as [x, y, width, height] in sheet pixels:
- Berry: bottle [233, 60, 598, 917], raspberry [1209, 272, 569, 573], blueberry [265, 1230, 579, 572], blackberry [1192, 1192, 626, 641]
- Kiwi: bottle [217, 90, 610, 874], kiwi round half [1204, 257, 619, 601], kiwi wedge [250, 1197, 619, 522], kiwi round slice [1200, 1186, 633, 650]
- Banana: bottle [194, 76, 579, 873], banana coin angled [1205, 228, 596, 597], peeled banana chunk [230, 1181, 624, 648], banana coin face-on [1193, 1182, 646, 659]
- Strawberry: bottle [226, 88, 594, 887], whole strawberry [1190, 216, 561, 653], strawberry half [257, 1168, 604, 662], whole strawberry tilted [1240, 1169, 632, 686]
How to crop: to show item [bx, by, bw, bh] at a target width W (design px), use the scale s = W / bw. The element is W wide and bh × s tall. Its background-size is (2048 × s) by (2048 × s), and its background-position is (−bx × s, −by × s), with background-repeat no-repeat.

2. Fonts
Use Google Fonts, self-hosted as latin WOFF2 files with font-display swap:
- Poppins 500 (nav tabs, Cart, Register): https://fonts.gstatic.com/s/poppins/v24/pxiByp8kv8JHgFVrLGT9Z1xlFQ.woff2
- Poppins 600 (SHOP NOW): https://fonts.gstatic.com/s/poppins/v24/pxiByp8kv8JHgFVrLEj6Z1xlFQ.woff2
- Poppins 700 (the giant flavour word): from https://fonts.googleapis.com/css2?family=Poppins:wght@700 (latin subset)
- Baloo 2 800 (the "Blendy" logo): https://fonts.gstatic.com/s/baloo2/v23/wXK0E3kTposypRydzVT08TS3JnAmtdiayppo_lc.woff2
The body font stack is Poppins, then system-ui, then sans-serif. All text is pure white #FFFFFF and antialiased.

3. Head and colour tokens
Title: "Blendy — Real fruit smoothies". html and body 100% tall with overflow hidden, body background #C2B0DC, touch-action pan-y.
- Berry: #C2B0DC (soft lilac)
- Kiwi: #B4D58A (soft mint green)
- Banana: #F3DA8A (butter yellow)
- Strawberry: #F2AFC0 (pastel strawberry pink)
Every small UI text element carries text-shadow 0 1px 6px rgba(90,70,40,0.18).

4. Scaling system
One 1440 × 900 design frame. --u = min(viewportWidth / 1440, viewportHeight / 900). Frame is 1440u × 900u centred in viewport. Nav and bottom controls use --n = clamp(0.5px, min(100vw / 1440, 100vh / 900), 1.3px).

5. DOM and desktop measurements
Fixed full-viewport stage holds 4 stacked slide sections, each with 5 layers: word, shadow, bottle, fruit, corner.
- Flavour word: centred horizontally, Poppins 700, line-height 1. Default 445 design px with letter-spacing 0.005em; shrinks if ink width exceeds 1330 design px (letter-spacing −0.035em, max ink width 1400 design px). Baseline = 403.5 + 0.698 × F / 2; top = baseline − 0.85 × F.
- Floor shadows: 4 radial-gradient ellipses blurred by 4u at (345,650,170,24), (720,708,320,30), (1318,638,160,22), (1045,760,150,22).
- Bottle: Berry (518,138,372), Kiwi (504,135,403), Banana (512,135,383), Strawberry (512,135,386).
- Fruit pieces: 5 sharp pieces in fruit layer + 2 blurred corner pieces (filter blur 9u) in corner layer per flavour, each with outer mirror/position wrapper and inner bobbing element.
- Nav: "Blendy" logo (51n Baloo 2 800), centred tabs (Berry, Kiwi, Banana, Strawberry, 21n Poppins 500, 88n gap) with sliding 2px white underline (0.6s cubic-bezier(0.65,0,0.35,1)), right "Cart | Register".
- Bottom controls: "SHOP NOW" centred 36n from bottom, prev/next 52n square arrow buttons 36n from sides and 30n from bottom.

6. Idle motion
Every fruit piece bobs forever: alternate infinite ease-in-out from translateY(−7u) rotate(base − 3°) to translateY(+7u) rotate(base + 3°), random duration 3.2s–5.0s and negative delay 0 to −4s.

7. Flavour change
Measured 970 ms panel wipe using smoothstepped coverage table (0→1), clipping outgoing slide A while translating its layers by −dir × c × 0.14 × frameWidth, and bringing incoming slide B in from the right with per-layer parallax factors (word 0.40, shadow 0.30, bottle 0.15, fruit 0.55, corner 0.75).

8. Opening sequence
Once document.fonts.ready resolves: Berry layers slide in over 900ms cubic-bezier(0.22,0.8,0.3,1); UI elements rise in staggered (250ms–650ms, 1000ms) using CSS `translate` property, with a 3s failsafe.

9. Controls
Autoplay every 2600ms (pauses 6s after any interaction), tabs, arrows, ArrowLeft/ArrowRight keys, and horizontal pointer/touch swipe (>45px).

10. Tablet and mobile (≤820px or portrait)
u = min(width / 640, (height − 200) / 620), frame nudged 8px down, --n = 1px, tabs on second row at top 52px, bottom controls 22px from bottom.

11. Reduced motion
Fruit stops bobbing, flavour swaps instantly, no opening sequence, autoplay continues.
```
