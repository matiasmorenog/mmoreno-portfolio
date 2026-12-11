# Matías Moreno — Portfolio (rewrite)

Motion/structure clone of [maguiceri.dev](https://www.maguiceri.dev/) (D1 approach), with Matías’s real content from the archived v1.

## Status

- **This repo** = rewrite in progress (Next.js App Router + GSAP + Tailwind).
- **Production still serves v1** until an explicit cutover:
  - https://mmoreno-portfolio.vercel.app
  - https://mmoreno-portfolio-v1.vercel.app
  - Source archive: https://github.com/matiasmorenog/mmoreno-portfolio-v1

Do **not** change Vercel production aliases on the old project until asked.

## Stack

- Next.js App Router + React
- Tailwind CSS
- GSAP (ScrollTrigger) for hero zoom, project pin-scrub, experience word reveals
- Framer Motion available for lighter UI motion
- EN / ES i18n (`/` → English rewrite, `/es` Spanish)

## Sections

1. **Hero** — “Soy Matías.” + portrait placeholder (scroll zoom)
2. **Projects** — Rocha Cotizador + Nexus Web Store (horizontal scrub on desktop)
3. **Experience** — sticky stack from v1 (Freelance, INE, Santander, Genetrics, Envone)
4. **About** — bio + labeled placeholders for Matías portrait and dog Kuma
5. **FAQ** — recruiter Q&A from real facts
6. **Contact** — click-to-copy email, WhatsApp, LinkedIn, GitHub
7. **Footer**

## Scripts

```bash
npm install
npm run dev
npm run build
npm run start
npm run lint
```

## Photos

Final portrait / Kuma art are **not** shipped yet — clear sketch placeholders only. No scraped Magui assets; no AI headshots as finals.

## Reference notes

Project store: `internal/maguiceri-reference.md` (structure, motion, clone vs adapt).
