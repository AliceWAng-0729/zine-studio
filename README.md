# CUT / PASTE — Zine Studio

An experimental browser-based photo zine maker. Upload images, choose an art direction, shuffle layouts, edit page text, lock favourite pages, and print to PDF.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

1. Import this GitHub repository into Vercel.
2. Keep the framework preset as Next.js.
3. Use the default build command (`next build`) and output settings.
4. Deploy.

No API key or server-side image upload is required for the MVP. Images are held as local browser object URLs and are not sent to a server. Use the browser's Print dialog and choose Save as PDF to export.

## MVP notes

- Eight visual directions: Pop, Punk Xerox, Risograph, Swiss, Scrapbook, Brutalist, Photo Diary, Retro Print.
- Upload images locally; shuffle generated page compositions.
- Page heading and copy are editable; pages can be locked while shuffling.
- Responsive editor and print stylesheet.

Next iterations: drag-and-drop sorting, true page-turn animation, richer per-page image placement controls, print-ready bleed/crop marks, and optional AI-assisted image sequencing/copywriting.
