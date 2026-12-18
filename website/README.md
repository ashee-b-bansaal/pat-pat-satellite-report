# Pat Pat Satellite: report website (version 1)

**[Open the website](https://ashee-b-bansaal.github.io/pat-pat-satellite-report/)**: nothing to install.

This is the interactive version of our ECE 4760 report. Its text comes from the plain report
(`index.html` in the repo root), so **edit the report, not this folder**. Every push to `main` or
`website-v1` rebuilds both sites:

- Website: <https://ashee-b-bansaal.github.io/pat-pat-satellite-report/>
- Plain report: <https://ashee-b-bansaal.github.io/pat-pat-satellite-report/plain_report/>

## What lives where

- `src/content.ts`: the short headline text on the site (hero, part cards, stats, challenges).
- `src/report.json`: generated from the root `index.html` by `scripts/import-report.mjs`. Don't edit by hand.
- `public/media/`: photos, clips, the demo video and the CAD previews.

## Working on it locally (optional)

```bash
cd website
npm install
npm run dev
```

`npm run build` writes a self-contained site to `website/dist/` that opens straight from disk,
for the course zip (`ab3235_nhd28_xz875`).
