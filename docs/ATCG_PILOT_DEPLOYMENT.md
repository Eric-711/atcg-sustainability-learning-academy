# Pilot service deployment and verification
## Default (safe)
Static Academy pages and Game Hub's static module have `PILOT_BASE = null`: no automatic remote calls. Session summaries stay in memory unless the learner deliberately checks device storage, downloads a bundle, or connects to an enabled pilot. Clear local history in the dashboard. No production changes are made by these source edits.

## Isolated QA service
Run the Node version of the Academy on an isolated host. Use **synthetic test mode** only until school and research approval, production security review, retention policy and informed permissions are complete. Node >= 22 recommended. Do not use Base44 for this backend. Do not set credentials in GitHub or paste actual tokens into public issues.

Required private runtime environment (values below are descriptions, not credentials):
- `ATCG_PILOT_ENABLED=1`
- `ATCG_PILOT_TEST_MODE=1` (labels all assignment uploads synthetic; do not change until approved)
- `ATCG_PILOT_DATA_DIR`: absolute non-public persistent private volume outside the website root, permissions restricted, encrypted at rest via hosting provider
- `ATCG_PILOT_ORIGINS`: comma-separated exact allowed HTTPS page origins, no wildcard; localhost only for local QA
- `ATCG_PILOT_TEACHERS_JSON`: JSON object of opaque teacher IDs and independent high-entropy 32+ character bearer tokens provisioned through the host's secret manager. Generate at least 32 random bytes per token; never put them in a URL or repo.
- Optional `PORT` for local hosting. Existing tutor secrets are unrelated.

The Node host serves `/labs/pilot-config.mjs` as a same-origin configuration only while enabled. Academy Pages or Game Hub static assets require a **reviewed** config commit with the approved HTTPS pilot service base URL, plus explicit allowed page origin in the service configuration. Until then, local and imported summaries remain usable. Teacher and student tokens are entered in the UI, retained only in page memory, assignment tokens shown once. Teacher access is isolated by owner; students can only submit to a scoped, active assignment. Teacher can close and erase assignments. Tokens are hashed on disk, not stored plaintext; expiration stops new uploads. A closed assignment is not automatically erased; follow the approved retention schedule.

**Single-instance pilot only:** the file ledger is serialized and atomically replaced for limited QA/feasibility, not a scalable multi-instance production backend. Host must supply durable volume, HTTPS, restricted backups/access logs, secret rotation, recovery/deletion verification and equivalent protections. A production multi-school rollout requires a separately reviewed database/authentication design, stronger rate-limits, monitoring and security testing. The server cannot independently verify learner activity; client-side numeric reports are low-stakes practice evidence, not scores for consequential decisions.

## Verification commands
```sh
node --test tests/science-model.test.mjs tests/science-ui.test.mjs tests/telemetry.test.mjs tests/pilot.test.mjs tests/dashboard.test.mjs
node tests/interactive-worlds-harness.cjs
```
Run from the Academy repository. Game Hub portable modules have the same tests except the Academy server/pilot tests. No Base44 builder calls required. Unit and DOM-handler tests are dependency free. Pilot tests start an isolated localhost HTTP server and use only generated synthetic summaries; they test unauthorized access, owner isolation, scope, validation, stale revision, durable restart, close and delete. No real tokens or students are used.

## Real browser acceptance checklist (before merge/publish)
- At desktop and mobile widths (including 390px), verify photos crop to the selected equipment, readable measurements, no horizontal page overflow, touch focus targets, chart/table consistency, and reduced-motion preference.
- Keyboard-only navigation through case tabs, all four instrument positions, baseline/exit checks, reset, downloads, and dashboard. Screen-reader and 200% zoom review; test on actual school browsers/devices.
- Complete each 3×3 replicate case, try out-of-order operation, mix controls, remove last trial, retry mistaken claim, finish exit check. Verify one coherent run with exact counters. Close without opting in: device ledger remains unchanged and no requests to pilot. Enable device history, review reload dashboard and erase.
- Synthetic QA: connect teacher A, create scoped assignment and use assignment token in a separate student tab. Check dashboard report, retry duplicates, out-of-scope/expired token, teacher B blocked, disconnect, erase. Test service restart and storage failure.
- Download a run bundle, import twice, check deduplication and filters; synthetic demo never appears as real practice.
- Review existing Game Hub signed-in preview and Base44 production build separately; preserve existing app records and existing launch links. Do not merge/publish until reviewed.
