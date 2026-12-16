# CroquisPR Canvas Fix Notes — Phase 0 Diagnosis

## Runtime Diagnosis (no code changes)

### Test setup
- Opened app in default viewport (typically ~1280×900 or similar)
- No manual canvas resizing or code modifications

### Findings

| Observation | Evidence | RC Reference |
|-------------|----------|--------------|
| **Canvas 1 (first in DOM): 717×478 CSS px** | `document.querySelectorAll('canvas')` returns 2 canvases; first has width=717, height=478, style='717px, 478px' | RC1 |
| **Canvas 2 (second in DOM): 1200×800 CSS px** | Same query; second has width=1200, height=800, style='1200px, 800px' | RC1 |
| **Stage bounding box: 715×476 at (25, 229)** | Stage element `.konva-stage` getBoundingClientRect() | RC1 |
| **Visual result: ink only appears left of x≈1200** | User reports: "only the left part of the canvas behaves correctly. To the right of it, drawing/placing behaves on its own." | RC1 |
| **Undo after full line: right-side drawing remains** | User reports: "After drawing a full line and pressing Undo, the drawing on the right side stays on screen." | RC1 |
| **Objects placed on right side misaligned** | User reports: "Objects cannot be placed correctly on the right side." | RC1 |
| **Vehicles/scenarios appear duplicated** | User reports: "Vehicles/scenarios appear massively duplicated (stacked orange selection rectangles, repeated road lines)." | RC1/RC3 |
| **Canvas clearing leaves stale pixels** | The `updateSize()` function in DrawingCanvas.tsx overwrites `canvas.width` and `canvas.height`, which clears the buffer but also resets Konva's 2D context transform. Layers are cleared with the old 1200×800 size, so regions beyond are never cleared — stale pixels accumulate on every render. | RC1 |

### RC1 Assessment — CONFIRMED
**The "duplicates" are mostly a rendering artifact, not duplicated elements in state.** The stale pixels from failed clear operations create the visual appearance of duplicates. However, some real duplicates can also be created by RC3/RC4 (pointer gesture issues, non-unique Konva IDs).

### Key RC1 Mechanism
The `updateSize()` function (lines 59-81 of DrawingCanvas.tsx):
1. Calls `document.querySelector('canvas')` — globally selects the first canvas in the document
2. Overwrites `canvas.width = CANVAS_WIDTH * scale` — this clears the canvas buffer AND resets the 2D context transform
3. Overwrites `canvas.style.width` and `canvas.style.height`
4. Only the **first** `<canvas>` in the document is targeted — if there are multiple Konva layers with separate off-screen hit canvases, those are not updated
5. The `.konvajs-content` style is also updated, but only once

**Consequences:**
- Layer 1's visible canvas becomes a different size from its own hit canvas and from Layer 2 (`ui-layer`)
- Visual output, hit detection and pointer-to-logical coordinate mapping no longer agree
- Konva clears a layer with its own idea of the size (1200×800). The region beyond that is never cleared, so every redraw paints the whole scene again on top of old pixels
- This produces exactly the observed symptoms: ink accumulating on the right, "duplicates" that are really stale pixels redrawn on every render, and Undo not removing them because they are not in React state

### RC2 Assessment — Plausible (layout feedback loop)
- `.canvas-container` has `aspect-ratio: 3/2` and `flex-shrink: 1` with no definite height
- `.konva-stage` has `display: flex; width: 100%; height: 100%` — second centering mechanism
- This could create a feedback loop but is secondary to RC1's direct DOM manipulation issues

### RC3 Assessment — Plausible (pointer gesture fragility)
- Pointer-up only handled by Konva's `onPointerUp` on Stage
- If pointer released outside Stage, `isDrawing` stays true
- No global `pointerup` handler exists (only `keydown` listeners)
- `getRelativePointerPosition()` can be stale/null outside Stage

### RC4 Assessment — Plausible (duplicate Konva IDs)
- Rotation buttons use `id={el.id}` same as vehicle Group
- Konva IDs must be unique; hit-test ambiguity possible

### RC5 Assessment — Plausible (history granularity)
- Eraser calls `onCommit` inside pointermove for every element touched
- One erase gesture produces N history entries (Undo needs N presses)
- `onPointerUp` then calls `onCommit(prev => prev)`, a no-op

### Recommended Next Steps
1. **Phase 1**: Fix sizing — remove manual DOM canvas resizing, give container definite size
2. **Phase 2**: Fix pointer gesture lifecycle — register `window.pointerup`/`pointercancel`, primary pointer only
3. **Phase 3**: Fix IDs, eraser hit-testing, and history transactions
4. **Phase 4**: Cleanup dead code, typing, invariants
5. **Phase 5**: Verify with regression suite and manual tests

### Pending Verification
- Run the manual test matrix from the stabilization plan
- Confirm that eliminating the `updateSize()` DOM manipulation resolves the "stale pixels / dead zone" behavior
- Verify that all 27 CR tests can be executed and their results are meaningful
---

## Fixes applied (verified with the Playwright suite, `PW_CHANNEL=chrome pnpm test`: 51 passed)

| Area | Fix |
|------|-----|
| Sizing (RC1/RC2) | `Stage` now has its real scaled size; removed all `document.querySelector('canvas')` DOM manipulation; container has a definite size from the layout; Stage lives in an absolutely positioned wrapper; first size measured in `useLayoutEffect` (no grow/shrink animation); sub-pixel changes ignored. |
| Hit-testing | `stage.getIntersection()` expects container pixels, not logical coordinates; it was fed `getRelativePointerPosition()` (logical), so selection/eraser only worked at scale 1. Now uses `getPointerPosition()`. |
| Rotation buttons | Konva 10 dispatches `pointerclick`, not `click`; `onClick` never fired, so the 90° buttons did nothing. Now `onPointerClick`. Button ids are unique (`<id>:rot-cw` / `<id>:rot-ccw`). |
| Pointer lifecycle (RC3) | Window-level `pointerup`/`pointercancel` end the gesture; primary pointer / main button only; Escape cancels drawing and erasing; `cancelDrag` uses `stageRef`. |
| Eraser (RC5) | Brush path tested geometrically with `strokeHitBySegment` (no missed strokes on fast moves); live preview; ONE history entry per gesture. |
| Export (RC7) | PNG/PDF size independent of window size (2400 px wide); UI layer always restored (`finally`) and hidden for PDF too. |
| App.tsx | Delete shortcut had stale closure (`selectedVehicleId` missing from effect deps); `stroke-width` JSX attribute -> `strokeWidth`. |
| Tests | Old specs only asserted that a `<canvas>` was visible and could not fail. Rewritten to assert app state (`data-*-count` attributes on the board), real pixels and Konva nodes. `playwright.config.ts` starts the dev server and `workers` typo fixed. |

Not changed on purpose: `Transformer` (kept for future resizing), whole-stroke erasing (partial erasing not implemented), import keeps undo history.
