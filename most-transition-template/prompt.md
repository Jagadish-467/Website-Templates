# Prompt — Mostar City — Transition Showcase (`most-transition-template`)

```text
Build a cinematic scroll-driven landing experience called "Mostar city" using standalone HTML/CSS/JS architecture (no external framework overhead or local asset dependencies).

Typography & Visual Assets
- Configure `@font-face` with "Ogg Medium" for editorial display typography.
- Layer transparent PNG scene assets: Sky, Back Glow, Bazaar Mid-Back, Splitframe Left/Right, Bridge, and River Close-Up, along with pin icons.

DOM & Paint Stacking Order
- Sticky viewport stage containing `.cinema-scroll`, `.world`, `.back-stack`, `.sights-slider`, `.hero-title`, split frames, bridge foreground, shade gradient, and story panels.

Choreographed Scroll Motion Engine
- **0–650px**: Hero title rises with scale and fade; intro copy and pill tags sink and dissolve while subtle pointer parallax tracks mouse motion.
- **560–1620px**: Bridge foreground expands, lifts, and exits upward as the splitframes separate symmetrically to reveal the frame-two river close-up; atmosphere tints and the Bridge story panel slides into view.
- **1760–2700px**: Bazaar mid-ground intensifies in saturation and the Bazaar story panel surfaces with historical context.
- **2760–3660px**: The infinite sights slider flies in along the X-axis counter-scaled against the back stack zoom; circular navigation buttons fade in once primed.

Infinite Sights Carousel
- Initialized with a 3-set cloning cycle for seamless infinite looping.
- Seamless jump normalization on `transitionend`, keyboard navigation support (`Enter` / `Space`), and active state synchronization.
```
