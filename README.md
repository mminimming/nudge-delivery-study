# Delivery checkout website

English by default, with a Japanese language selector. The checkout supports product selection, delivery location and receiving method, delivery service selection, a follow-up offer, review, twelve saved selections, and one final questionnaire.

## Run locally

```sh
python3 -m http.server 8127 --bind 127.0.0.1
```

Open `http://localhost:8127/`. Progress is retained in the same browser. Settings and messages are in `experiment-config.js`; data codes remain independent of display language. See [the protocol and data guide](SEQUENTIAL_EXPERIMENT.md).

## Dates and follow-up window

Unconfirmed delivery dates use the current calendar day in Asia/Tokyo and refresh when the page is focused or the day changes. A confirmed selection retains the dates actually shown when it was confirmed.

The follow-up opens a separate browser window via `window.open`, using native operating-system window controls. Closing or minimizing the window does not submit a response. If popups are blocked, the original page provides an accessible dialog and an explicit button to open the separate window. Reopening resumes the pending selection without recording an invented response.

## Data

Each completed selection is saved locally and uploaded to Supabase `study_submissions` when configured. The final questionnaire uses a separate row, linked by participant ID. Failed uploads can be retried; JSON and CSV exports remain available. `config.js` contains only the public project reference and publishable key.

## Build and checks

```sh
node --test tests/experiment-engine.test.js
node scripts/build-public.cjs
```

`dist/` contains an explicit allowlist of participant-facing assets. Research reports, legacy routing pages, and simulation code are excluded from the website bundle.

## Separate computational experiment

The fixed two-vehicle experiment compares **24 and 48 synthetic orders**, not 24/48-hour delivery promises. Its isolated engine, road data, results, and figures now live in [mminimming/delivery-routing-pilot-24-48](https://github.com/mminimming/delivery-routing-pilot-24-48). It does not run as part of this checkout or use participant responses.

Road map: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.
