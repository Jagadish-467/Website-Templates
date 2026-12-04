# Templates Collection

A curated collection of 13 interactive web & 3D frontend templates built with React, Vite, and Tailwind CSS.

## Templates

| Template | Description | Tech Stack |
| :--- | :--- | :--- |
| [bee-template](./bee-template) | **Melli — Master 3D Artistry**: Interactive 3D artistry showcase | React 19, Vite, Tailwind CSS v4, Three.js, Motion |
| [card-template](./card-template) | **3D Bank Card Carousel**: Interactive 3D bank card carousel | React 19, Vite, Tailwind CSS v4, Motion |
| [char-template](./char-template) | **TOONHUB**: 3D character figurine hero carousel | React 19, Vite, Tailwind CSS v4, Motion |
| [glass-template](./glass-template) | **Facet — Designed in Glass**: Glassmorphism & 3D visual showcase | React 19, Vite, Tailwind CSS v4, Three.js, Motion |
| [iris-template](./iris-template) | **Iris — Smart AI Assistant**: AI assistant landing page with 3D visuals | React 19, Vite, Tailwind CSS v4, Three.js, Motion |
| [jack-template](./jack-template) | **Jack — 3D Creator**: 3D creator portfolio template | React 19, Vite, Tailwind CSS v4, Framer Motion |
| [mind-template](./mind-template) | **Mindloop**: Content platform landing page with HLS video support | React 19, Vite, Tailwind CSS v4, Framer Motion, HLS.js |
| [most-transition-template](./most-transition-template) | **Mostar City**: Page & section transition showcase | React 19, Vite, Tailwind CSS v4, Motion |
| [planet-template](./planet-template) | **Planet Jumping**: Immersive space portal experience | React 19, Vite, Tailwind CSS v4, Motion |
| [portfolio-template](./portfolio-template) | **Sushmita — The Series**: Editorial portfolio with smooth scrolling | React 18, Vite, Tailwind CSS v4, Framer Motion, Lenis |
| [reel-template](./reel-template) | **Reelmark**: Short-form reel showcase landing page | React 19, Vite, Tailwind CSS v4, Motion |
| [tv-template](./tv-template) | **offline**: Retro TV / digital detox interactive experience | React 19, Vite, Tailwind CSS v4, Motion |
| [wild-template](./wild-template) | **Wild — Travel Hero**: Travel & adventure hero template | React 19, Vite, Tailwind CSS v4, Motion |

## Download a Single Template

You don't need to clone the entire repository to use one template:

### Option 1: Using `degit` (Recommended)
```bash
npx degit <your-github-username>/<repo-name>/<template-folder> my-project
cd my-project
npm install
npm run dev
```

### Option 2: Using `git sparse-checkout`
```bash
git clone --no-checkout https://github.com/<your-github-username>/<repo-name>.git
cd <repo-name>
git sparse-checkout init --cone
git sparse-checkout set <template-folder>
git checkout main
```
