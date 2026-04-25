# AFRIMEX Investments — Static Site

Pure HTML/CSS/JS. Drop the contents of this folder into any static host.

## Deploy on Vercel
1. Create a new Vercel project and set the **root directory** to this folder.
2. Framework preset: **Other** (no build command, no output directory).
3. `vercel.json` handles clean URLs and redirects so `/about` → `/about.html`, root `/` → `/home.html`. No 404s on direct page hits or refreshes.

## Files
- `home.html`, `about.html`, `services.html`, `portfolio.html`, `events.html`, `contact.html` — pages
- `index.html` — redirects to `/home.html`
- `styles.css` — design system (light/dark)
- `main.js` — theme toggle, lazy load, scroll reveal, counters, anime.js v4 hooks, team modal
- `img/` — images, `AFRIMEX-Investments-Company-Profile.pdf` — downloadable profile
- `vercel.json` — routing/clean URLs (Vercel)
- `_redirects` — fallback redirect rule (Netlify-compatible)
