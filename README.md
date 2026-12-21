# Matías Moreno — Portfolio (rewrite)

Redesign of Matías’s portfolio with his real content from the archived v1. Palette: Atardecer en el Delta (Fraunces, Inter, JetBrains Mono).

## Status

- **This repo** = the live portfolio (Next.js App Router + GSAP + Tailwind), deployed from `main`.
- **Main domain:** https://matiasmoreno.dev (`www` redirects to it).
- **Alias:** https://mmoreno-portfolio.vercel.app keeps serving the same site.
- **Old design (v1), frozen:** https://mmoreno-portfolio-v1.vercel.app
  - Source archive: https://github.com/matiasmorenog/mmoreno-portfolio-v1

Do **not** change Vercel production aliases on the old project until asked.

## Stack

- Next.js App Router + React
- Tailwind CSS
- GSAP (ScrollTrigger) for hero zoom, project pin-scrub, experience word reveals
- Framer Motion available for lighter UI motion
- EN / ES i18n (`/` → English rewrite, `/es` Spanish)

## Sections

1. **Hero** — illustrated desk scene in Tigre; scroll dives into the monitor
2. **Projects** — Rocha Cotizador + Nexus Web Store (horizontal scrub on desktop)
3. **Experience** — sticky stack from v1 (Freelance, INE, Santander, Genetrics, Envone)
4. **How I work** — four steps, each with a Kuma illustration
5. **About** — bio + portrait placeholder
6. **FAQ** — recruiter Q&A from real facts
7. **Contact** — click-to-copy email, WhatsApp, LinkedIn, GitHub
8. **Footer**

## Scripts

```bash
npm install
npm run dev
npm run build
npm run start
npm run lint
```

## Illustrations

Hero scene and Kuma poses live in `public/hero` and `public/kuma`. The About portrait is still a placeholder.
