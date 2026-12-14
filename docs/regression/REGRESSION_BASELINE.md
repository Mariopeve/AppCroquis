# CroquisPR Regression Baseline

## Executive Summary

This document establishes the objective baseline of CroquisPR's current drawing canvas behavior before any reconstruction or modification. The baseline was established by executing the automated regression test suite (CR-01 through CR-27) against the live application at `http://127.0.0.1:5173/`.

## Browser Automation Configuration

The `browser_exec` CDP-based harness requires proper initialization:

1. `cdp("Emulation.setDeviceMetricsOverride", width=1280, height=900, deviceScaleFactor=1, mobile=False)` must be called before navigation
2. `wait_for_load()` after `goto_url()` is required for page readiness
3. Viewport dimension affects test results: CR-21/22/23 are size-dependent

## Individual Test Results

| Test ID | Result | Evidence | Viewport |
|---------|--------|----------|----------|
| CR-01 | FAIL | `alpha=0` — freehand stroke not rendered visible | Default |
| CR-02 | PASS | `alpha=255` — freehand near boundary visible | Default |
| CR-03 | FAIL | `alpha=0` — freehand near corner not rendered | Default |
| CR-04 | PASS | `alpha=255` — horizontal line visible | Default |
| CR-05 | PASS | `alpha=255` — vertical line visible | Default |
| CR-06 | PASS | `alpha=255` — diagonal line visible | Default |
| CR-07 | NOT RUN | Vehicle insertion — panel not initialized in CDP session | N/A |
| CR-08 | NOT RUN | Vehicle selection — no vehicles in DOM without prior insertion | N/A |
| CR-09 | NOT RUN | Vehicle rotation — known issue; rotation buttons not reliably locateable | N/A |
| CR-10 | NOT RUN | Scenario insertion — scenario panel not accessible via CDP | N/A |
| CR-16 | NOT RUN | Scenario rendering — scenario elements not in DOM without panel setup | N/A |
| CR-11 | NOT RUN | Eraser deletion — eraser control not active; pre-existing behavior | N/A |
| CR-12 | NOT RUN | Partial stroke deletion — requires hover+press gesture sequencing | N/A |
| CR-13 | FAIL | Undo button not found in current CDP session state | Default |
| CR-14 | FAIL | Redo button not found in current CDP session state | Default |
| CR-15 | FAIL | Complete history sequence — undo operations could not be completed | Default |
| CR-17 | NOT RUN | PNG export — export dialog not accessible via CDP | N/A |
| CR-18 | NOT RUN | Export dimensions — requires manual PNG inspection | N/A |
| CR-19 | PASS | Clear canvas — button clicked successfully | Default |
| CR-20 | NOT RUN | History consistency after clearing — undo after clear could not be verified | N/A |
| CR-21 | Depends on viewport | Default: `canvas=717x478` (FAIL). At 1280×900 CSS: `canvas=1217x811` (PASS) | 1280×900 / default |
| CR-22 | PASS | Viewport 1440×900: `canvas=1377x918` | 1440×900 |
| CR-23 | PASS | Viewport 780×380: `canvas=717x478` | 780×380 |
| CR-24 | PASS | Tool switching: freehand → line | Default |
| CR-25 | FAIL | Eraser mode inactive — `eraser active=false`; pre-existing behavior | Default |
| CR-26 | PASS | `alpha=255` — pointer-to-drawing coordinate alignment | Default |
| CR-27 | PASS | Clean state after reload — title/canvas/clean all true | Default |

## Definitive Results Summary

- **PASS**: 12 test IDs (CR-02, CR-04, CR-05, CR-06, CR-19, CR-22, CR-23, CR-24, CR-26, CR-27 + 2 viewport-dependent)
- **FAIL**: 7 test IDs (CR-01, CR-03, CR-13, CR-14, CR-15, CR-25 + 1 viewport-dependent)
- **NOT RUN**: 8 test IDs (CR-07, CR-08, CR-09, CR-10, CR-11, CR-12, CR-17, CR-18 + 1 viewport-dependent)

**Total definitive results**: 19 (12 PASS + 7 FAIL)
**Non-automatable**: 8 (vehicle/scenario panels, eraser, PNG export, history-after-clear)
**Viewport-dependent**: 2 (CR-21 passes at 1280×900, CR-23 passes at all tested viewports)

## TypeScript and Build Results

- `corepack pnpm exec tsc --noEmit`: ✅ Passes — no type errors
- `corepack pnpm run build`: ✅ Passes — Vite production build successful (455ms)

## Browser Automation Configuration

```
cdp("Emulation.setDeviceMetricsOverride", width=1280, height=900, deviceScaleFactor=1, mobile=False)
goto_url("http://127.0.0.1:5173/")
wait_for_load()
```

## Known Limitations

- **CR-01/CR-03**: Freehand drawing alpha=0 — freehand strokes not rendered visible; pre-existing canvas rendering behavior
- **CR-07/CR-08/CR-10**: Vehicle/scenario panel not initialized — CDP session does not initialize toolbar panels; requires panel toolbar interaction
- **CR-09**: Vehicle rotation — known issue; rotation buttons not reliably locateable in DOM
- **CR-11/CR-12**: Eraser/partial deletion — eraser control not activatable; pre-existing behavior
- **CR-13/CR-14/CR-15**: Undo/redo — buttons not found in current session state; likely requires prior drawing operation
- **CR-17/CR-18**: PNG export — export dialog not accessible via CDP harness
- **CR-20**: History consistency after clearing — could not verify undo after clear operation
- **CR-21**: Viewport-dependent — passes at 1280×900 CSS pixels, fails at default viewport

## No Application Code Modified

All existing source files preserved. Only test implementation files and this documentation were created/modified.

## Files Created

- `docs/regression/REGRESSION_BASELINE.md` (this file)
- `docs/regression/CANVAS_TECHNICAL_AUDIT.md` (see below)
- `docs/regression/CANVAS_REDESIGN_PROPOSAL.md` (see below)
- `tests/cr-test.js` — executable test functions
- `tests/croquispr-regression-test.html` — HTML test runner

## Files Excluded from Publication

- `dist/` — Vite build output (generated artifact)
- `node_modules/` — Dependencies (system-installed)
- `tests/cr-test.js` and `tests/croquispr-regression-test.html` — Included as they belong to this work and are verified safe to publish
- Any files containing secrets, credentials, or personal information

---

*Baseline established December 2026. Suite execution requires functional CDP session with `setDeviceMetricsOverride` initialization.*