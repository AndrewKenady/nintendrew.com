# nintendrew.com

Static site for nintendrew.com, served by GitHub Pages.

- `index.html` is the homepage.
- `reprise/` is the Zelda 64: Reprise page. It is unlisted (noindex, not linked from the homepage).
- `media-kit/` is the sponsor media kit. It is unlisted (noindex, not linked from the homepage). Subscribers, lifetime views and video count come from `stats.json`; the other numbers are written into the page with the date they were read.
- `fonts/` holds the self-hosted fonts (SIL Open Font License).
- `js/clicker.js` and `css/clicker.css` are a hidden coin game on the title screen. It appears after the coin is clicked 15 times and saves to the browser only.
- `stats.json` holds the channel numbers the homepage shows. `.github/workflows/stats.yml` refreshes it daily from the YouTube Data API using the `YT_API_KEY` repository secret.
- `CNAME` sets the custom domain.
