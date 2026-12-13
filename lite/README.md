# Geeklytic Solutions portfolio

Static one-page site built with React and Vite.

## Run

```sh
npm install
cp .env.example .env   # then fill in one of the two values
npm run dev
```

## Edit content

Projects, reviews and the hero image live in `src/content.js`.

## Deploy

Build command `npm run build`, output folder `dist`. Works on Netlify, Vercel,
Cloudflare Pages or GitHub Pages (custom domain or user site). Set the same
variables from `.env` in the host's dashboard. If this folder sits inside a
larger repository, set the host's root directory to `lite`.
