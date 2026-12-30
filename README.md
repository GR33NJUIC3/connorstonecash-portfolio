# ConnorStonecash.com — interactive 3D portfolio starter

This is a runnable Next.js starter inspired by the reference video's 3D city, clickable roles, and bottom statistics. It uses an original dark green / warm gold visual identity and a miniature world featuring aviation, technology, and projects.

## Requirements
- Node.js 18.17+ (Node 20 LTS recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Production build
```bash
npm run build
npm start
```

## Customize
- Edit text, stats, and section content in `app/page.tsx`.
- Edit the 3D environment, buildings, aircraft, and click targets in `components/World.tsx`.
- Change colors, typography, layout, and mobile styles in `app/globals.css`.
- Replace placeholder GitHub/LinkedIn URLs and contact email before publishing.

## Notes
- This is an original starter, not a pixel-perfect copy of the referenced site. It reproduces the broad interaction pattern and adapts the content to a personal portfolio.
- The 3D scene uses procedural geometry to avoid requiring external models at first. You can later replace the simple shapes with optimized GLB models from Blender.
- The Google Fonts import is optional; remove it if you prefer to self-host fonts.
