# ATCG Science Casework v1.0
Three original high-school virtual investigations: membrane transport, enzyme activity, and runoff. Each has four stations (brief/predict, experiment, analysis, claim/evidence). The learner selects a condition and control, collects at least three virtual replicates at each of three conditions, checks the mean and range, corrects confounding, and chooses a supported claim. The coach reacts to navigation, predictions, experimental decisions, measurements, and revisions. Synthetic, deterministic instructional data only; the models are not field observations, calibrated predictions, formal assessment, or laboratory safety instructions.

## Data and privacy
All interactions and trials remain in page memory. The activity log displays its eight most recent events but JSON export retains the whole session; CSV includes the recorded trial conditions, controls, measurement units, and model version. No login, network calls, cookies, student identity, device identifiers, or Base44 AI calls are added. No student records are uploaded. Do not combine these practice exports with identifying data without appropriate school approval. The generated decorative scene image illustrates the environment; it is not an actual photographed lab/site.

## Verification
Run from the repository root:
```sh
node --test tests/science-model.test.mjs tests/science-ui.test.mjs
```
The model tests exercise all 3 cases and every supported control setting, repeated trials, invalid input, exports, failure gates, and full event retention. The dependency-free DOM harness executes actual UI event handlers for all three cases. It is not a browser visual or accessibility test.

Before release: serve the static page via HTTP (ES modules require a web server), verify the desktop and mobile layouts using a real browser, test touch/keyboard navigation, readout and chart contrast, downloads, and host integration. Test the signed-in Game Hub review environment if required; do not release until privacy and school-use requirements have been reviewed. Production analytics and cross-device learner progress are not connected.
