# The Cut Navigator

Tide, current and wind timing for the cuts of the Exuma Cays and Ragged Islands, Bahamas. A phone-first web app that installs to the home screen and keeps working offline on cached data.

- **Live:** https://thecutnavigator.netlify.app
- **Repo:** https://github.com/litlivemedia/exuma-cuts-navigator

## What it does

| Tab | What's there | Code |
|---|---|---|
| Cuts | Every cut north to south with a safety badge, the next slack window, a 3-day sea-state briefing, and a detail page with tide curve, transit planner and a Report Transit form | `src/pages/ListView.tsx`, `src/components/cuts/` |
| Map | The cuts on an OpenStreetMap base, coloured by current status | `src/pages/MapView.tsx`, `src/components/map/CutMap.tsx` |
| Activities | Tide-dependent outings (Lazy River, Washing Machine, Rachel's Bubble Bath) with a trip planner and GPX download | `src/pages/ActivitiesView.tsx`, `src/data/activities.ts` |
| Info | Data status, how to read the app, disclaimer | `src/pages/SettingsView.tsx` |

## Where the numbers come from

- **Tides:** NOAA high/low predictions for Nassau (station `TEC4623`), shifted by a per-cut time offset. Offsets and cut coordinates live in `src/data/cuts.ts`; the maths is in `src/services/tideCalculator.ts`.
- **Wind and waves:** Open-Meteo forecast and marine APIs, sampled at one central Exuma point (Warderick Wells). See `src/data/constants.ts`.
- **Safety call:** `src/services/safetyEngine.ts` and `src/services/transitScorer.ts` combine current strength, wind-against-current and gusts. Thresholds are in `src/data/constants.ts`.
- **Caching:** results are kept in IndexedDB (`src/services/cache.ts`) and by the service worker (`vite.config.ts`), so the last fetch is available offline.

The offsets are estimates. The app is a planning aid, never a substitute for looking at the water.

## Transit reports

The Report Transit form posts to **Netlify Forms** (form name `transit-report`). Reports appear under Forms in the Netlify dashboard, where they can be exported as CSV or sent on as email alerts.

The form is built in React, so Netlify can only see it through the hidden copy in `index.html`. **A field added to `TransitReport.tsx` must be added to that hidden form too**, or Netlify drops it.

`netlify/functions/transit-report.mts` is the older log-only endpoint, kept for phones still running a cached copy of the app.

## Audience

**Email sign-up.** The "Get updates" card on the Info tab posts to Netlify Forms (form name `updates-signup`: email, plus optional boat type and draft). Like the transit report, it has a hidden copy in `index.html` that must list every field.

**Visit count.** Once a day per device the app posts a random, device-made id to `/api/visit` (`netlify/functions/visit.mts`), which writes one empty entry per device per day into the Netlify Blobs store `visits`. No cookies, no IP addresses, no accounts. Preview deploys count into `visits-preview`. Read the numbers with:

```bash
bash tools/visit-stats.sh            # today, this month, all time
bash tools/visit-stats.sh 2026-12    # one month, day by day
```

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check, then build to dist/
npm run lint
```

Stack: React 19, TypeScript, Vite 7, Tailwind 4, Leaflet, `vite-plugin-pwa`.

## Deploy

Netlify builds the site with `npm run build` and publishes `dist/` (`netlify.toml`). App icons and the GPX tracks are served from `public/`.
