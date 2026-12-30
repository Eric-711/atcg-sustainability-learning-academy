# ATCG Learning Academy: Phase IB-style research and development pilot package
**Status:** engineering feasibility prototype; no students enrolled and no empirical learning gains established. This is a proposed evaluation design, not an approved research protocol or affirmation of funding eligibility.

## Research and development components
1. **Movement-responsive science casework:** three independent instructional models (osmosis, environmental effects on enzymes, land use/runoff). Each includes an explicit comparison design, four virtual instrument steps per replicate, evidence gate, error recovery, and first-response exit check. Realistic generated illustrations are not evidence of field visits or measured conditions.
2. **Adaptive practice coach:** deterministic prompts react to current station, equipment order, missing evidence, inappropriate controls, and requests for conceptual explanations/transfer questions. Optional local speech; no generative inference or student free text is required.
3. **Evidence instrumentation:** versioned, minimized run summaries in both GitHub projects; optional device storage, JSON/CSV export/import, synthetic demonstration, and a school-approved gated classroom pilot service. The pilot sends derived numeric/enum summaries, not raw interaction logs, identity, or quiz response text.

## Proposed evaluation staged gates
| Stage | Purpose | Proposed procedure | Success criteria (proposed; not results) |
|---|---|---|---|
| Engineering QA | Reliability | Repeat all 72 world combinations; complete all 3 case workflows; exercise invalid controls, out-of-order equipment, duplicate and stale sync, offline storage; security denial cases | 100% required regression tests; no critical privacy/data-integrity defects |
| Teacher usability | Feasibility and fit | Recruit a small approved teacher sample; review standards/lesson fit, run setup, create a synthetic assignment, read dashboard and explain the metrics | At least 80% independently complete critical setup/report tasks; record usability issues and revise |
| Student usability | Engagement and access | With appropriate school/research approvals, use supervised practice; observe navigation, baseline → procedure → analysis → exit; allow opt-out from tracking | At least 80% of consenting participants can complete navigation and understand task; no critical access barriers; examine variation, not just mean |
| Learning feasibility | Exploratory signal | Use original parallel pre/post checks within-run; separately develop and validate an independent outcome instrument with research partner | Report n, missingness, means, uncertainty, and limitations; no effectiveness claim from these checks |
| Later comparative study | Causal evidence | Pre-register comparison design, allocation/teacher effects, validated independent outcomes and power analysis with research partner | Only attempt inferential claims after approved design and adequate data |

These proposed thresholds are product acceptance targets, not grant requirements, sample-size justification, or attained results. Use intended school devices, screen-reader review, zoom, mobile touch, keyboard-only tasks, and accommodations before any release. No student/teacher recruitment or data capture is authorized by source-code completion alone.

## Curriculum crosswalk
- Osmosis → **LS.Bio.1**, supporting concept only (structure/function and membrane transport).
- Enzyme activity → **LS.Bio.1.2**, direct practice connection, one environmental factor only.
- Watershed land use → **ESS.EES.5.1**, direct practice connection, one modeled effect only.
- Other interactive worlds: practice skill coverage, not exact NC standard mapping until teacher/subject review.
Sources: NC DPI [2023 Biology standards](https://www.dpi.nc.gov/documents/cte/curriculum/science/biology-standards/open); [2023 EES crosswalk](https://www.dpi.nc.gov/documents/cte/curriculum/science/crosswalk-earth-and-environmental-standards/open). The practice items in this repo are original, not reproduced released test questions.

## Data dictionary and limitations
`atcg-practice-2` schema: random per-run UUID (not learner ID); revision; activity kind/name, grade band/stage, origin, model version; practice vs synthetic-demo; completed flag; claim/check attempts, correct checks, first-check correctness; hints, in-game moves, retained trial count, removed trials, procedure error count, consistent-control flag; baseline/exit scores (0–3 or null); approximate interaction-active seconds (each idle gap capped at 60s, max one hour). No names, emails, device IDs, exact interaction timestamps, free text, or raw trial values in shared summaries. The raw trial data is simulated, while approved participant interactions (if ever collected) would be real and must be identified as such.

Denominators: completion = completed runs / all recorded runs; first-check success = first successful run checks / runs with a check; check accuracy = successful checks / submitted checks; paired gain = mean(post − pre) for only runs with both scores; world stage coverage = distinct cleared stages across selected runs. The dashboard deliberately calls these **runs**, not students. Moving through a game does not demonstrate learning. Three-item checks are unvalidated/unequated; pre/post changes are descriptive and subject to selection, repetition, and testing effects. Missing/abandoned runs stay distinguishable. No normalizing of demo outcomes into real practice records.

## Data governance before any real pilot
- Obtain appropriate school/district, institutional, privacy, consent/assent and research review. Configure a limited pilot, separate test and practice modes, trusted HTTPS origin, teacher ownership, expiration, deletion, and documented retention.
- Provide alternatives for learners who opt out; avoid identity linkage and avoid sharing persistent device history on shared computers. Instructors must not use this summary as official grades.
- Verify host-level access logs, backup/encryption/retention configuration, and human processes for deletion beyond the application. Run independent security/accessibility review, legal/privacy review and approved recruitment plan.
- No live student data, live teacher data, external service keys, or real participant tokens in GitHub. Synthetic test data only in development.

## Readiness tools
`labs/readiness.html` offers local device checks and a student/teacher checklist, with downloadable evidence of self-check completion. `labs/dashboard.html` provides synthetic records for training, record imports, filters, exports and approved teacher assignment controls. Use the manual browser checklist in deployment documentation; successful automated testing does not replace observed testing with teachers and students.
