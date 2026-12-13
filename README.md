# Geeklytic Solutions portfolio

One-page static site built with React and Vite. No server or database.

## Run

```sh
npm install
cp .env.example .env   # then fill in one of the two values
npm run dev
```

`npm test` checks that the page renders, its links resolve and the contact form behaves.

## Edit content

Run `npm run dev` and open `/admin` to add, edit or delete projects and reviews.
It saves to `src/data.json` and `public/images/`. Commit and push to publish.
Drafts stay out of the built pages, but their uploaded pictures are still copied.

The admin page works only on your computer; the live site has none.
Other copy and the hero image setting are in `src/content.js`.

## Deploy

GitHub Pages: every push to `master` runs `.github/workflows/deploy.yml`. In the
repository settings, set Pages > Source to **GitHub Actions**, and add
`VITE_WEB3FORMS_KEY` under Secrets and variables > Actions > Variables.

Elsewhere: build command `npm run build`, output folder `dist`. Works on Netlify, Vercel or
Cloudflare Pages. Set the variables from `.env` in the host's dashboard.

## Still needed

- A Web3Forms access key or a public contact email.
- Real project descriptions and client reviews.
