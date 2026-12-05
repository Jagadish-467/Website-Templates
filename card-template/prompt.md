# Prompt — 3D Bank Card Carousel (`card-template`)

```text
Build a 3D horizontal cylinder bank card carousel in React + TypeScript + Vite + Tailwind CSS, with a pure #000000 dark background, `perspective: 1350px`, and `transform-style: preserve-3d` camera viewport.

Visual & Card Design
- Volumetric 3D Thickness: Multi-layered card depth stacking (-1.47px to +1.47px) with structural bevel edge slices for realistic tactile volume.
- Dual-Sided Card Faces:
  - Front Face: Continuous looping video background, silver metallic contact chip SVG with dynamic linear gradients, embedded JWT brand mark SVG at top-right, and dual intersecting translucent circles at bottom-right.
  - Back Face: 16px blurred video layer, dark magnetic stripe across the top, and cardholder name, card number, and CVV rendered in JetBrains Mono. Click-to-copy on the card number copies it to clipboard with a confirmation toast.
- Dynamic Specular Holographic Glare: Interactive specular lighting sheen shifts across the card surface in real time with pointer tilt.
- Emissive Ambient Underglow: Atmospheric colored glow behind the cards dynamically shifts to match the centered card's color identity.

Performance & Physics
- Delta-Time Physics Loop: Frame-rate-independent `requestAnimationFrame` loop using `dt` for rock-solid 60fps/120fps motion.
- Harmonic Dwell Easing: Smooth harmonic sinusoidal dwell curve that glides fluidly into each card without freezing or snapping.
- GPU Hardware Acceleration: CSS 3D `translate3d(0, y, z)` transforms and `will-change: transform` (no layout-thrashing `zIndex` mutations).
- Smart Off-Screen Video Culling: Pause video playback on off-screen cards and only decode video streams for cards actively in view.
- Strong Magnetic Spring Physics (Hooke's Law + Viscous Damping):
  - `SPRING_STIFFNESS = 260`, `SPRING_DAMPING = 22` for crisp, aggressive magnetic snapping into the center slot.
  - Immediate Release Lock: On `pointerup` / touch end, project velocity forward (`progress + velocity * 0.16`), identify the nearest target card, and immediately engage the magnetic spring.
  - Decisive Wheel/Trackpad Detent Snap: 80ms magnetic capture window pulls the carousel into the nearest card slot as scrolling slows or stops.
  - Impulse-Driven Programmatic Jumps: Clicking Next, Prev, or any indicator pill fires an initial velocity impulse toward the target.

Interactivity & Controls
- Direct Drag & Swipe Scrubbing: Click-and-drag or touch-swipe vertically to spin through the 3D cylinder with `grab`/`grabbing` cursor states and momentum flick inertia.
- Trackpad / Scroll Wheel Support: Scroll up or down to spin through cards.
- Interactive 3D Card Flip: Click the active center card (or the Flip button) to flip between front and back faces.
- Click-to-Focus Card: Clicking any adjacent card smoothly animates and centers it.
- Interactive Parallax Tilt with Inertia: Cursor movements apply damped tilt based on proximity to center screen.
- Glassmorphic Floating Control Dock:
  - Play / Pause toggle for auto-rotation
  - Flip button (front/back)
  - Prev / Next arrows
  - 5 interactive progress indicator pills to jump directly to any card
```
