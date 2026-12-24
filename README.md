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

## Guide pages

Stand-alone pages such as `/deploy-django/` live in `guides/`. The front page does not link to them.
Edit `guides/pages/`, put affiliate links in `guides/links.json`, then run:

```sh
python guides/build.py   # writes the pages into public/
npm run build
```

Do not edit the generated pages in `public/`. `guides/preview.html` is a local review copy.

## Deploy

Live at https://geeklytic.pages.dev on Cloudflare Pages (project `geeklytic`), connected to this
repository. Every push to `master` builds and deploys it.

Cloudflare build settings: build command `npm run build`, output directory `dist`, and the variable
`VITE_WEB3FORMS_KEY` (and `VITE_CONTACT_EMAIL` if used), or the contact form will not send.

`.github/workflows/deploy.yml` still publishes a copy to GitHub Pages on every push to `master`.

## Still needed

- A Web3Forms access key or a public contact email.
- Real project descriptions and client reviews.
