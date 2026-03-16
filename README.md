# Shorten — URL Shortener

A URL shortener with **NLP-based short codes**, **analytics**, and **favourites**.

## Features

- **Shorten** — Paste a long URL; get a short link. Short codes are auto-generated from the URL path (readable words, no stop words) or set a custom code.
- **Analytics** — View total clicks, clicks by day, top referrers, and recent clicks per short link.
- **Favourites** — Star links from Your links to keep them in the Favourites tab (stored in your browser).

## Tech

- **Next.js 14** (App Router), **Prisma**, **SQLite**
- **NLP slug**: tokenizes URL path and domain, filters stop words, builds a short readable slug (e.g. `best-laptop-deals`).

## Setup

```bash
npm install
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Short links are at `http://localhost:3000/<shortCode>`.

## Scripts

- `npm run dev` — Development server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run db:studio` — Open Prisma Studio to inspect the database
