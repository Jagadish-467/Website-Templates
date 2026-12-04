import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const publicDir = path.resolve('public');
const assetsDir = path.resolve('src/assets');

if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

// SVG definitions
const chatgptSvg = `
<svg width="400" height="400" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="400" rx="40" fill="#0A0A0A" />
  <circle cx="200" cy="200" r="160" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="2" />
  <g transform="translate(100, 100) scale(0.5)" stroke="#FFFFFF" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M375.7 186.2C368.5 131.5 324.9 88.4 270.2 81.7C259.9 80.5 249.6 81.3 239.7 84.1C224.9 44.9 187.3 18.2 144.9 20C101.9 21.8 66 52 56.6 94.1C24.4 104.9 2 135 2 168.9C2 187.6 7.6 205.8 18.1 221.3C10.9 276 54.5 319.1 109.2 325.8C119.5 327 129.8 326.2 139.7 323.4C154.5 362.6 192.1 389.3 234.5 387.5C277.5 385.7 313.4 355.5 322.8 313.4C355 302.6 377.4 272.5 377.4 238.6C377.4 219.9 371.8 201.7 361.3 186.2" opacity="0.1"/>
    <!-- Standard OpenAI Knot Path -->
    <path d="M305.6 179.9c-4-26.4-23.7-47.3-49.8-52.7-8.2-1.7-16.7-1.4-24.8.8-9.8-24.2-31.5-41.5-57.5-45.7-27.1-4.4-54.1 6.5-70.1 28.5-8.3-2.1-16.9-2.5-25.3-1.1-26.6 4.3-47.5 24.3-52.6 50.4-3.4 17.2-.2 34.8 9.1 49.5-4 26.4 7.2 52.8 28.8 68 8.2 5.8 17.7 9.8 27.6 11.6 9.8 24.2 31.5 41.5 57.5 45.7 27.1 4.4 54.1-6.5 70.1-28.5 8.3 2.1 16.9 2.5 25.3 1.1 26.6-4.3 47.5-24.3 52.6-50.4 3.4-17.2.2-34.8-9.1-49.5 4.1-26.5-7.1-52.9-28.7-68.2z" stroke-width="14"/>
    <path d="M192 140v120M140 167l104 60M140 233l104-60" stroke-width="12" stroke-linecap="round"/>
  </g>
</svg>
`;

const perplexitySvg = `
<svg width="400" height="400" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="400" rx="40" fill="#0A0A0A" />
  <circle cx="200" cy="200" r="160" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="2" />
  <g transform="translate(200, 200) scale(1.1)">
    <!-- Perplexity Knot Symbol -->
    <path d="M-60 -60 L60 60 M60 -60 L-60 60 M0 -85 L0 85 M-85 0 L85 0" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round"/>
    <circle cx="0" cy="0" r="28" fill="#0A0A0A" stroke="#FFFFFF" stroke-width="12"/>
    <rect x="-65" y="-65" width="130" height="130" rx="14" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="6"/>
  </g>
</svg>
`;

const googleSvg = `
<svg width="400" height="400" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="400" rx="40" fill="#0A0A0A" />
  <circle cx="200" cy="200" r="160" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="2" />
  <g transform="translate(200, 200)">
    <!-- Google AI / Gemini Diamond Sparkle -->
    <path d="M0 -100 C0 -25 25 0 100 0 C25 0 0 25 0 100 C0 25 -25 0 -100 0 C-25 0 0 -25 0 -100 Z" fill="#FFFFFF"/>
    <!-- Secondary mini sparkle -->
    <path d="M60 -60 C60 -35 75 -20 100 -20 C75 -20 60 -5 60 20 C60 -5 45 -20 20 -20 C45 -20 60 -35 60 -60 Z" fill="rgba(255,255,255,0.7)"/>
  </g>
</svg>
`;

const avatar1Svg = `
<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="grad1" cx="50%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#3A3A3A"/>
      <stop offset="100%" stop-color="#121212"/>
    </radialGradient>
  </defs>
  <rect width="200" height="200" fill="url(#grad1)"/>
  <circle cx="100" cy="72" r="34" fill="#EAEAEA"/>
  <path d="M42 178 C42 136 68 120 100 120 C132 120 158 136 158 178 Z" fill="#D0D0D0"/>
  <circle cx="100" cy="100" r="94" stroke="rgba(255,255,255,0.2)" stroke-width="2" fill="none"/>
</svg>
`;

const avatar2Svg = `
<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="grad2" cx="40%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#444444"/>
      <stop offset="100%" stop-color="#0E0E0E"/>
    </radialGradient>
  </defs>
  <rect width="200" height="200" fill="url(#grad2)"/>
  <circle cx="100" cy="70" r="32" fill="#F0F0F0"/>
  <!-- Glasses -->
  <rect x="76" y="66" width="20" height="12" rx="4" fill="none" stroke="#222" stroke-width="3"/>
  <rect x="104" y="66" width="20" height="12" rx="4" fill="none" stroke="#222" stroke-width="3"/>
  <line x1="96" y1="72" x2="104" y2="72" stroke="#222" stroke-width="3"/>
  <path d="M46 176 C46 134 70 118 100 118 C130 118 154 134 154 176 Z" fill="#C8C8C8"/>
  <circle cx="100" cy="100" r="94" stroke="rgba(255,255,255,0.2)" stroke-width="2" fill="none"/>
</svg>
`;

const avatar3Svg = `
<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="grad3" cx="60%" cy="40%" r="70%">
      <stop offset="0%" stop-color="#303030"/>
      <stop offset="100%" stop-color="#080808"/>
    </radialGradient>
  </defs>
  <rect width="200" height="200" fill="url(#grad3)"/>
  <circle cx="100" cy="74" r="35" fill="#E0E0E0"/>
  <path d="M38 180 C38 138 66 122 100 122 C134 122 162 138 162 180 Z" fill="#BEBEBE"/>
  <circle cx="100" cy="100" r="94" stroke="rgba(255,255,255,0.2)" stroke-width="2" fill="none"/>
</svg>
`;

async function main() {
  const tasks = [
    { name: 'icon-chatgpt.png', svg: chatgptSvg, size: 200 },
    { name: 'icon-perplexity.png', svg: perplexitySvg, size: 200 },
    { name: 'icon-google.png', svg: googleSvg, size: 200 },
    { name: 'avatar-1.png', svg: avatar1Svg, size: 200 },
    { name: 'avatar-2.png', svg: avatar2Svg, size: 200 },
    { name: 'avatar-3.png', svg: avatar3Svg, size: 200 },
  ];

  for (const t of tasks) {
    const buf = Buffer.from(t.svg);
    const pngBuf = await sharp(buf).resize(t.size, t.size).png().toBuffer();
    
    fs.writeFileSync(path.join(publicDir, t.name), pngBuf);
    fs.writeFileSync(path.join(assetsDir, t.name), pngBuf);
    console.log(`Generated ${t.name}`);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
