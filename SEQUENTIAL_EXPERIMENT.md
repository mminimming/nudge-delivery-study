# Sequential delivery-choice experiment

Implemented 2026-11-27; bilingual and receiving-method update 2026-11-28. Entry point: `index.html` → `experiment-config.js`, `experiment-engine.js`, `japan-app.js`, `experiment.css`, and `study-i18n.js`.

## Participant flow

One ordinary URL, no preassigned participant ID, no condition-specific link:

1. A persistent anonymous UUID and a shuffled sequence of all 12 combinations are created on the first visit.
2. Products → hypothetical location and actual receiving conditions → delivery selection → optional follow-up → review.
3. Confirming the review saves an immutable task record and displays a completion checkpoint. The participant may close the window or continue with the button.
4. Reopening the same URL in the same browser starts the next task. An unfinished task resumes instead of being skipped. A pending follow-up reopens with its original initial decision.
5. After 12 tasks, the questionnaire is shown once. Submitting it finishes the study; reopening does not create a new participant.

The sequence is randomized WITHOUT replacement within a participant. Every complete participant contributes one task to each of the 4 × 3 combinations. This does not guarantee balanced order positions or equal completed counts across participants who drop out. Actual follow-up exposure depends on the initial choice and is not balanced by force.

Progress uses the localStorage key `delivery-study:sequential12:v1`. Same browser/device and retained website storage are required. Legacy study keys are left untouched. Concurrent tabs display a reload prompt rather than overwriting progress. No participant-facing condition codes, URL changes, or reset button are required.

## Services and interventions

- Express: tomorrow, customer chooses a 2-hour window, ¥500.
- Flexible: within 3 days, operator assigns date/time, ¥400.
- Monetary initial condition: Flexible reduced by a further ¥100 to ¥300.
- Initial: default / environmental / driver workload / monetary. No initial-control condition.
- Follow-up: none / reconfirmation / alternative offer. Immediate progression is excluded.
- Express + Next commits the initial choice before a follow-up. Flexible selections bypass follow-up.
- The popup offers explicit keep/accept choices, traps keyboard focus, and restores the pending state after reopening. Default preselection is stored separately from initial confirmation.

### 2-day offer pricing

As a prototype working assumption, `alternativeOfferPricing: 'same_as_flexible'` uses the same fee as the original Flexible option: ¥400, or ¥300 in the monetary condition. This makes the offer usable without an invented zero price. The user requested a functioning accept button; the exact 2-day fee is still subject to explicit protocol confirmation. Set a numeric `alternativeOfferFee` to override this rule.

A previously open unpriced popup is updated on resume; its prior exposure snapshot is retained in `followup_exposure_history`. Actual displayed fees are used in the final record.

## Receiving method — revised 2026-11-28

The second screen now asks housing type and ONE required single-choice question: “How would you like to receive this order?”

- Hand delivery (`face_to_face`).
- Delivery box (`parcel_box`).
- Unattended doorstep delivery (`doorstep`).
- Convenience-store pickup (`convenience_pickup`).

Separate box/doorstep/alternative-receiver/pickup availability questions and the receiving-difficulty rating were removed at the user's request. These answers are now preferred receiving methods; an unselected method must not be coded as unavailable. No absence schedule or receiving-time question is asked. For convenience pickup, the delivery window means arrival at the pickup point, not the customer's collection time.

## Japanese / English

The header language selector changes all participant-facing pages, service information, popup messages, form choices, and final questionnaire in place. It preserves form values, the assigned sequence, progress, prices, and pending choices. The chosen language is remembered in the same browser and recorded with each task. Data codes remain language independent. `study-i18n.js` handles display localization without changing the stored answers.

The 4.1 → 4.2 migration archives the original browser record and preserves the participant/session IDs, completed tasks, and assigned sequence. Old task records keep their original version. Unconfirmed legacy tasks return to the receiving-method screen to collect the new answer; an already confirmed pending popup resumes without deleting its initial decision.

## Survey and records

Six preference ratings plus shopping frequency, five demographic questions (housing already collected), and reuse intention / choice satisfaction after the tasks. With housing and the new receiving-method question, this is 16 questions; the earlier 20-question plan is superseded. Ratings use 7 points. Preferences are marked as measured post-tasks; these are not automatically treated as uncontaminated pre-treatment traits.

Each task stores condition assignment, actual initial option exposure and fees, initial confirmation timestamp/choice, selected Express window, follow-up exposure/response, final choice, receiving conditions, cart, and event timestamps. The 2-day alternative has a separate ID. No fake second choice is generated for unexposed participants.

- JSON: full participant record, assigned sequence, completed/active tasks, survey, upload status.
- CSV: one row per task/alternative with initial and final choice indicators, availability, conditions, receiving data and prefixed `post_` survey values.
- Online: immutable task rows and a final questionnaire row share the participant ID. Each row has a unique session ID. Failed uploads remain in the browser and can be retried. Fees use the actual exposure snapshot, not the current configuration.

## Running and deployment

```
python3 -m http.server 8127 --bind 127.0.0.1 --directory Nudge_Website
```

Open `http://127.0.0.1:8127/`. Add `?research=1` only for a researcher-side condition/configuration summary; participants use the ordinary URL.

The build script includes the new JS/CSS files in `dist`. No public deployment or remote database migration has been performed automatically.

Before online collection with an existing Supabase setup, apply `migrations/006_bilingual_receiving_version.sql` so INSERT-only RLS accepts the new study version. Existing response rows are preserved. Fresh schema setup includes the new version too. Localhost never submits to Supabase.

## Verification

```
node --test Nudge_Website/tests/experiment-engine.test.js
node Nudge_Website/scripts/build-public.cjs
```

`tests/experiment-browser.cjs` uses an isolated Chrome profile and a local server. It covers all 12 shuffled combinations, restarting the browser between tasks, profile prefill, default vs committed choice, both follow-up branches, the configured 2-day offer pricing, final questionnaire, and CSV export. It exercises the actual configured 2-day offer without a test-only fee override. `tests/bilingual-browser.cjs` also checks migration of a previously blocked popup, four exclusive receiving methods, translation, and mobile layout.

## Checkout presentation update — 2026-12-04

English remains the default display language; Japanese remains selectable. Participant-facing branding and instructions use neutral shopping language. Research/prototype/simulated-order banners and redundant personal-address explanations were removed. Research protocol documentation remains here for researchers.

Unconfirmed selections anchor their order date to the current Asia/Tokyo calendar day, rather than the original browser-session start. The date refreshes on entering delivery choices, page focus/visibility, and a periodic check. At the date boundary, a fresh review is requested before the initial choice can be committed. Confirmed/pending-follow-up records retain their original displayed dates.

The follow-up uses a real browser window (`followup.html`), with native OS controls. Closing it leaves the choice pending and its response null; minimizing/maximizing is handled by the OS. A blocked popup or resumed pending choice has a keyboard-accessible dialog fallback and a reopen button. Both language selectors stay synchronized.

The independent 24/48-order routing experiment moved to https://github.com/mminimming/delivery-routing-pilot-24-48 and is excluded from the website build. This update does not alter the current 12-condition sequence or pricing.

### Single-surface popup correction — 2026-12-04

When the native follow-up window opens successfully, the in-page dialog closes and the checkout is inert until the response. A small focus-window notice replaces the duplicated question. If the native window is closed without a response, the in-page fallback is restored with the same pending choice. Blocked popups also retain that fallback. The native window is positioned relative to the center of the opener.

The 2-day offer now explicitly compares the original Flexible service (within 3 days, struck through) with delivery within 2 days. It does not imply that this alternative is faster than Express. The comparison metadata is stored in the follow-up exposure.
