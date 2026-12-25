## Project rules

- Keep the portfolio as a single scrollable page with anchor navigation.
- Keep it static: no server, database or login unless the owner asks. The one exception he asked for is `/studio` (see README).
- This repository is public. Never commit reel scripts, `dashboard-import.json` or the studio password.
- Use the theme tokens in `src/styles.css` for all new surfaces and accents.
- Keep page copy in `src/content.js`, and projects and reviews in `src/data.json`.
- The admin page and its write API (`admin-plugin.js`) are development only. Never ship them in the build.
- Label illustrative work as concepts and do not invent client reviews or claim client provenance.
- Run `npm test` and `npm run build` before committing.
