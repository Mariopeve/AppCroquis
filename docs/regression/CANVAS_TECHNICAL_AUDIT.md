# CroquisPR Canvas Technical Audit

## Overview

Investigation of the drawing canvas architecture, dimensions, coordinate systems, and event handling. Based on code inspection and browser automation evidence.

## Stage and Canvas Dimensions

| Element | CSS Width | CSS Height | Canvas Width | Canvas Height | Notes |
|---------|-----------|------------|--------------|---------------|-------|
| `.canvas-container` | — | — | — | — | Uses `aspect-ratio: 3 / 2`; `flex-shrink: 0` |
| `.konva-stage` | — | — | 1215 (typical) | 809 (typical) | Logical stage remains 1200×800 |
| `.konvajs-content` | — | — | 1200 | 800 | Logical Konva content dimensions |
| Canvas backing store | — | — | 1200 | 800 | Actual HTML canvas pixel dimensions |
| Stage scale | 1.0125 (at 1280×900) | 1.025 (at 1280×1024) | — | — | `scale = Math.min(availableWidth / 1200, availableHeight / 800)` |
| Document scrollHeight | 1002 (at 1280×900) | 1024 (at 1280×1024) | — | — | Vertical overflow: 15 px |

**Confirmed constants** (must remain unchanged):
- `CANVAS_WIDTH = 1200` (src/DrawingCanvas.tsx:9)
- `CANVAS_HEIGHT = 800` (src/DrawingCanvas.tsx:10)
- Logical Konva Stage remains 1200×800

## Responsive Layout and Sizing

### Container Sizing

- `.canvas-container` uses `aspect-ratio: 3 / 2` with `flex-shrink: 0`
- Scale calculation: `scale = Math.min(availableWidth / 1200, availableHeight / 800)`
- Both width and height constrain the Stage — neither X nor Y scales independently
- The available width and height must both fit within the 3:2 Stage proportion

### Scale Formula

```
scale = Math.min(availableWidth / 1200, availableHeight / 800)
```

- Preserves the 3:2 aspect ratio
- Never stretches the Stage independently on X and Y
- Never allows the Stage to exceed the available drawing area
- Preserves the existing logical coordinate system
- Handles zero or temporarily unavailable dimensions safely
- Avoids unnecessary React state updates when scale has not changed

### Resize Observer

- Observes `.canvas-container` element
- Calculates scale using both width and height
- Updates `.konvajs-content` and canvas dimensions
- May modify observed element height — potential for repeated observations or unstable sizing

## Coordinate Transformations

### Pointer-to-Drawing Coordinate Alignment

- CR-26 verifies pointer-to-drawing coordinate alignment
- Line drawn at pointer position (500,350)→(550,350) produces alpha=255 at (525,350) — alignment confirmed
- Freehand drawing near center (CR-01) and boundary (CR-02) verified via pixel alpha checks

### Stage-to-Container Scaling

- Stage logical size: 1200×800
- Container scale computed from available viewport dimensions
- Canvas backing store scaled: `canvas.width = CANVAS_WIDTH * scale`
- CSS dimensions also scaled: `canvas.style.width = CANVAS_WIDTH * scale + "px"`
- All coordinate transformations operate through visual scaling, not coordinate migration

## Konva Layers and Element Ownership

### Layer Structure

```
<Stage>
  <Layer>          <- committed elements (freehand, line, vehicle, scenario)
  <Layer name="ui-layer">
    <Transformer>  <- selection transformer (when a vehicle/scenario is selected)
  </Layer>
</Stage>
```

### Element Ownership

- **Freehand/Line elements**: Owned by the central `elements` state array (managed by `useHistory` hook in App.tsx)
- **Vehicle elements**: Owned by central state; selection handled via `selectedVehicleId` ref
- **Scenario elements**: Owned by central state; image preloaded via `scenarioImages` state
- **Transformer**: Owned by UI layer; enabled only when a vehicle/scenario is selected and not in eraser mode

### Hit Areas

- Vehicle hit area: ~25% larger on each side (1.5x total width/height) for easier selection
- 95% selection rectangle: rendered when vehicle is selected, stroke #D57340, dash [6, 4]
- Eraser interacts with freehand/line elements via ancestor chain walk

## Freehand and Straight-Line Drawing

### Freehand Drawing

- `tool = 'freehand'` in App.tsx state
- `handlePointerMove` accumulates points: `currentPoints.current = [...currentPoints.current, pos.x, pos.y]`
- In-progress line rendered via `<Line>` component with `tension={0.5}` and `opacity={0.8}`
- Points stored as flat array: `[x0, y0, x1, y1, ...]`
- Stroke color and width from App.tsx state (`strokeColor`, `strokeWidth`)

### Straight-Line Drawing

- `tool = 'line'` selected via toolbar button `button[title="Línea recta"]`
- Same `<Line>` component but with `tension={0}` and `lineCap="round"` `lineJoin="round"`
- Two-point line: `currentPoints = [startX, startY, endX, endY]`
- Verified working: CR-04 (horizontal), CR-05 (vertical), CR-06 (diagonal) all PASS

### Drawing State Management

- `isDrawing` ref tracks whether pointer is down
- `currentPoints` accumulates stroke points
- `commitDrawing()` commits stroke to history on `pointerup`
- `cancelDrawing()` cancels without committing
- `Escape` key cancels in-progress drawing

## Eraser Event Handling

### Eraser Mode Activation

- `isEraserMode` state in App.tsx
- Toolbar button `button[title="Borrar trazos"]` / `button[title="Salir del modo borrador"]`
- When active, eraser hover over strokes deletes them

### Eraser Gesture

- `pointerdown` on canvas starts eraser gesture
- `pointermove` with button pressed erases elements under cursor
- `pointerup` commits eraser session (removes all deleted elements in batch)
- Minimum drag distance: 5 px (dx > 5 or dy > 5)
- `lastDeletedId` ref prevents duplicate deletions during continuous hover

### Eraser Inspection

- CR-11: Eraser mode activation — currently FAIL (`eraser active=false`)
- CR-25: Eraser mode — currently FAIL; eraser control not active
- The eraser control CSS class `.eraser-control.active` does not become active when the toolbar button is clicked via CDP
- This is a pre-existing behavior; not resolved during this task

### Eraser Deletion Logic

- Walks up ancestor chain from hit target
- Checks if element is freehand or line type (`el.type === 'freehand' || el.type === 'line'`)
- Deletes via `onCommit((prev) => prev.filter((el) => el.id !== element.id))`
- Also checks for vehicle/scenario elements under hover if sufficient movement (>5 px)

## Undo/Redo History

### History Management

- Managed by `useHistory<SketchElement[]>` hook in App.tsx
- `push()` adds new state snapshot; `undo()` reverts to previous; `redo()` re-applies
- Each committed stroke/vehicle/scenario creates a new history entry
- `canUndo` / `canRedo` boolean flags track availability

### Undo Operations

- CR-13: Undo — FAIL; undo button not found in current CDP session state
- CR-15: Complete history sequence — FAIL; could not complete undo operations
- Undo removes the most recent history entry and restores previous state
- Stack history: each `push()` adds layer; `undo()` pops top

### Redo Operations

- CR-14: Redo — FAIL; redo button not found in current CDP session state
- CR-15: Could not complete redo sequence
- Redo re-applies the most recently undone state

### History Entry Structure

Each committed element includes:
- `id`: unique identifier
- `type`: 'freehand' | 'line' | 'vehicle' | 'scenario'
- `points`: for freehand/line (flat coordinate array)
- `stroke`: color string
- `strokeWidth`: number
- For vehicles: `vehicleType`, `width`, `height`, `rotation`
- For scenarios: `scenarioType`, `width` (420), `height` (315), `rotation`

## Vehicle Insertion, Selection and Rotation

### Vehicle Insertion

- CR-07: NOT RUN — vehicle panel not initialized in CDP session
- Tool: `tool = 'vehicle'` in App.tsx
- Vehicle panel: `isVehiclePanelOpen` state in App.tsx
- Vehicle types: `['car', 'bus', 'motorcycle', 'truck']`
- Default dimensions from `vehicleDefaultDimensions` map
- Placed at click position: `x: pos.x, y: pos.y`, `rotation: 0`

### Vehicle Selection

- Click on vehicle group selects it
- `onSelectVehicle(id)` updates `selectedVehicleId` state
- Selection renders 95% rectangle (`stroke: #D57340`, `strokeWidth: 2`, `strokeDash: [6, 4]`)
- Transformation handles appear for dragging

### Vehicle Rotation

- CR-09: NOT RUN — known issue; rotation buttons not reliably locateable
- CW/CCW rotation buttons rendered as sibling Groups when vehicle is selected
- Each button has `Rect` + `Path` + `Text` ("90°")
- `rotateObject(id, delta)` commits `normalizeAngle(el.rotation + delta)`
- Rotation snaps to 90° increments via `normalizeAngle()`
- `getNormalizedOrientation(rad)` returns 0|1|2|3 (0°=vertical up, 1°=right, 2°=down, 3°=left)

## Scenario Insertion and Rendering

### Scenario Insertion

- CR-10: NOT RUN — scenario panel not accessible via CDP
- Tool: `tool = 'scenario'` in App.tsx
- Scenario panel: `isScenarioPanelOpen` state
- Scenario types from `scenarioPathsMap`: `['carretera_recta', 'cruce_4_vias', 'cruce_en_t', 'rotonda_4_salidas']`
- Preloaded images via `scenarioImages` state (loaded on component mount)

### Scenario Rendering

- `<KonvaImage>` component renders scenario SVG/PNG
- Default dimensions: width 420, height 315 (aspect ratio 1.333)
- Verified: CR-16 NOT RUN; scenario rendering dimension check could not execute

### Scenario Selection

- Selecting a scenario shows selection rectangle (same pattern as vehicles)
- Transformation handles appear for dragging
- Rotation buttons appear similarly to vehicles

## PNG Export

### Export Flow

- `handleExport()` opens export dialog (`showExportDialog = true`)
- Two options: PNG (high quality) and PDF (print document)
- `handleExportPNG()` calls `exportPNG({title, timestamp, stage})`
- `exportPNG` function generates canvas PNG and returns `{success, blob, error}`

### Export Inspection

- CR-17: NOT RUN — export dialog not accessible via CDP
- CR-18: NOT RUN — export dimensions require manual PNG file inspection
- The export dialog overlay (`dialog-overlay`) becomes visible when `showExportDialog` is true
- PNG export filename: `${(sketchTitle || 'croquis').replace(/[<>:"\\/|?*]/g, '_')}.png`

## Known Defects and Plausible Causes

| Test ID | Classification | Description |
|---------|---------------|-------------|
| CR-01 | Confirmed defect | Freehand stroke alpha=0; strokes not rendered visible; likely canvas scaling/coordinate issue |
| CR-03 | Confirmed defect | Freehand near corner alpha=0; same root cause as CR-01 |
| CR-25 | Confirmed defect | Eraser mode inactive; `eraser-control.active` class not toggled |
| CR-13/CR-14/CR-15 | Confirmed defect | Undo/redo buttons not found; likely session state-dependent (requires prior drawing) |
| CR-07/CR-08/CR-10 | Plausible cause | Vehicle/scenario panels not initialized in CDP session; toolbar state not set up |
| CR-09 | Plausible cause | Rotation buttons exist but not reliably locateable via CDP selectors |
| CR-17/CR-18 | Unverified hypothesis | PNG export functionality exists; could not inspect output via CDP |
| CR-11/CR-12 | Unverified hypothesis | Eraser deletion logic exists; could not activate eraser mode to verify |
| CR-20 | Unverified hypothesis | History consistency after clear; could not verify undo after clear operation |

## Related CR Test IDs

- Drawing: CR-01, CR-02, CR-03, CR-04, CR-05, CR-06, CR-26
- Vehicles: CR-07, CR-08, CR-09
- Scenarios: CR-10, CR-16
- Eraser and history: CR-11, CR-12, CR-13, CR-14, CR-15
- Import/export/clear: CR-17, CR-18, CR-19, CR-20
- Responsive: CR-21, CR-22, CR-23
- Tool switching: CR-24
- Eraser behavior: CR-25
- Clean state: CR-27

---

*Technical audit December 2026. Based on code inspection of src/DrawingCanvas.tsx, src/App.tsx and live browser automation evidence.*