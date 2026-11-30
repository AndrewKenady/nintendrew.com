# nintendrew.com

Static site for nintendrew.com, served by GitHub Pages.

- `index.html` is the homepage.
- `reprise/` is the Zelda 64: Reprise page. It is unlisted (noindex, not linked from the homepage).
- `fonts/` holds the self-hosted fonts (SIL Open Font License).
- `stats.json` holds the channel numbers the homepage shows. `.github/workflows/stats.yml` refreshes it daily from the YouTube Data API using the `YT_API_KEY` repository secret.
- `CNAME` sets the custom domain.
