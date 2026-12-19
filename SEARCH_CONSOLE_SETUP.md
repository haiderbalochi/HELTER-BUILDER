# haiderbaloch.cv — Deployment, Short Routes & Google Search Console Guide

## 1. Active Short Routes Included
Deploy this folder directly to **Vercel**, **Cloudflare Pages**, **Netlify**, or **GitHub Pages** — all short links work out of the box:
- `https://haiderbaloch.cv/cv` → Standalone 1-page printable CV / Résumé
- `https://haiderbaloch.cv/github` (or `/gh`) → `https://github.com/haiderbalochi`
- `https://haiderbaloch.cv/x` (or `/twitter`) → `https://x.com/mhaiderbaloch`
- `https://haiderbaloch.cv/youtube` (or `/yt`) → `https://www.youtube.com/@haiderbaloch021`
- `https://haiderbaloch.cv/whatsapp` (or `/wa`) → `https://wa.me/923257944372`
- `https://haiderbaloch.cv/email` (or `/mail`) → `mailto:haider.dev.leads@gmail.com`

## 2. Google Search Console Setup
1. Open [Google Search Console](https://search.google.com/search-console) → **Add Property** → `haiderbaloch.cv`.
2. Verify via DNS TXT record (recommended) or replace `REPLACE_WITH_YOUR_GSC_VERIFICATION_CODE` in `index.html`.
3. Go to **Sitemaps**, submit `sitemap.xml`, then inspect `https://haiderbaloch.cv/` and `https://haiderbaloch.cv/cv` and click **Request Indexing**.
4. Your real GitHub, X, and YouTube profiles are already linked in `Person` JSON-LD `sameAs` for Google Knowledge Graph authority.
