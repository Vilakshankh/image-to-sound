# Image to Sound

Browser-only V1 scaffold. Vite + React + TypeScript.

## Run

```bash
cd /agent/image-to-sound
npm install
npm run dev
```

Production build (typecheck + Vite):

```bash
npm run build
```

## Routes

| Path | Screen (placeholder in this scaffold) |
| --- | --- |
| `/` | Home |
| `/projects/:id/layers` | Input (melody image) |
| `/projects/:id` | Play (Focus on; `?focus=off` for editor) |
| `/projects/:id/studio` | Redirects to editor (`?focus=off`) |

## Stack

Vite, React, TypeScript, `@base-ui/react` (unstyled), Tailwind CSS v4 (`@tailwindcss/vite`, CSS-first `@theme`, no `tailwind.config.js`), Motion, react-router, Tone.js, zustand, idb.

Melody-only playback. Focus toggle is on the play screen (on = picture + keys; off = editor chrome).

## Palette

Chrome is shades of black only (black / gray / white). Artboard orange, blue, and navy are not tokens. User images may keep their own color later.
