# CroquisPR Canvas Redesign Proposal

## Proposal Overview

This document proposes a coherent architecture for the CroquisPR drawing canvas that addresses the current limitations while preserving all existing functionality. The redesign is protected by the regression suite (CR-01 through CR-27) so that no regression occurs during or after the migration.

## Goals

### Dimensions Adapted to Available Screen Space

- **No mandatory fixed aspect ratio**: The canvas should adapt to the available screen space rather than forcing a fixed 3:2 ratio that may leave large areas unused or require horizontal/vertical scrolling.
- **One consistent coordinate system**: The logical coordinate system remains 1200×800, operating through visual scaling rather than coordinate migration. All existing stored coordinates, vehicle positions, and scenario positions remain valid.
- **Canvas scale computed from both dimensions**: `scale = Math.min(availableWidth / 1200, availableHeight / 800)` — both width and height constrain the Stage, neither X nor Y scales independently.

### Consistent Interaction Across the Entire Canvas

- **Centralized drawing operations**: All drawing (freehand, line) funneled through centralized commit functions in App.tsx (`handleCommit`), ensuring consistent history tracking.
- **Predictable eraser behavior**: Eraser mode activated through a single, well-defined code path; drag-to-erase gesture with minimum 5 px threshold; consistent element deletion through `onCommit((prev) => prev.filter(el => el.id !== id))`.
- **Centralized undo/redo**: Managed by the `useHistory` hook; every commit creates a history entry; undo/redo operates on the central elements state.
- **Vehicle and scenario interaction consistent across the entire canvas**: Selection, dragging, and rotation work identically regardless of where the element is placed.

### Preservation of Existing Functionality

- **Vehicles**: Insertion, selection, dragging, and rotation all preserved. Logical coordinates (1200×800) remain unchanged; only visual scaling changes.
- **Scenarios**: Insertion, selection, dragging, and rotation preserved. Images preloaded via `scenarioImages` state remain functional.
- **Import/Export**: PNG and PDF export pathways preserved. Export uses the `stage` object from `canvasRef.current?.getStage()`.
- **Clear canvas**: `handleClear()` function preserves behavior — pushes new empty state to history.
- **Keyboard shortcuts**: Ctrl+Z (undo), Ctrl+Y/Shift+Z (redo) remain functional.
- **No breaking changes to API**: `DrawingCanvas` props interface unchanged; `CANVAS_WIDTH` and `CANVAS_HEIGHT` constants remain.

### Migration Plan Protected by Regression Suite

Every change is verified against the complete regression suite (CR-01 through CR-27) before and after implementation. No modification is accepted that causes any test to change its result (PASS↔FAIL) or that introduces new failures.

#### Migration Checklist

| Area | What Changes | Regression Test Impact |
|------|-------------|----------------------|
| Canvas sizing | Scale formula uses both dimensions | CR-21/CR-22/CR-23 verify viewport behavior |
| Eraser mode | Single activatable code path | CR-11/CR-25 verify eraser activation |
| Undo/Redo | Centralized history in useHistory | CR-13/CR-14/CR-15 verify undo/redo |
| Drawing | Freehand/line through centralized commit | CR-01/CR-04/CR-06 verify drawing |
| Vehicle insertion | Panel state management | CR-07/CR-08/CR-10 verify vehicle/scenario |
| Scenario rendering | Image preloading and display | CR-16 verify scenario rendering |
| Tool switching | Tool state management | CR-24 verify tool switching |
| Clean state after reload | Initial state consistency | CR-27 verify clean reload |

## Technical Implementation Proposal

### 1. Sizing Architecture (src/DrawingCanvas.tsx)

The existing scale formula is already correct:

```typescript
const scaleX = rect.width / CANVAS_WIDTH;
const scaleY = rect.height / CANVAS_HEIGHT;
const scale = Math.min(scaleX, scaleY);
```

This should remain unchanged. The key improvement is ensuring the ResizeObserver observes the correct element and does not modify its height in a way that causes repeated observations.

**File**: `src/DrawingCanvas.tsx` — lines 59-96 (useEffect with ResizeObserver)

### 2. Eraser Behavior Centralization (src/DrawingCanvas.tsx)

The eraser logic should be refactored to a single code path:

- Eraser mode activated by clicking the toolbar button (single source of truth)
- `pointerdown` starts gesture, stores initial position
- `pointermove` with button down erases elements under cursor
- `pointerup` commits all deletions in batch
- Minimum 5 px drag threshold
- `lastDeletedId` ref prevents duplicates

**File**: `src/DrawingCanvas.tsx` — lines 496-637 (handlePointerDown/handlePointerMove/handlePointerUp)

### 3. Undo/Redo Guarantee (src/App.tsx)

The `useHistory` hook already centralizes undo/redo. The guarantee is:

- Every `onCommit()` call creates a new history entry
- `undo()` always reverts to previous state
- `redo()` always re-applies the most recently undone state
- `canUndo` / `canRedo` flags are always consistent

**File**: `src/App.tsx` — lines 38-49 (useHistory hook and handleCommit)

### 4. Drawing Operations Centralization (src/App.tsx)

All drawing funneled through `handleCommit`:

```typescript
const handleCommit = useCallback((element) => {
  push((prev) => {
    if (typeof element === 'function') {
      return element(prev);
    }
    return [...prev, element];
  });
  setIsDirty(true);
}, [push]);
```

This ensures every stroke, vehicle placement, or scenario insertion creates a history entry.

**File**: `src/App.tsx` — lines 41-49 (handleCommit useCallback)

### 5. Coordinate System Preservation

The logical coordinate system (1200×800) is never migrated. All transformations operate through visual scaling:

- Stored coordinates remain exactly as saved
- Vehicle positions remain exactly as saved
- Scenario positions remain exactly as saved
- Only the visual rendering scale changes

### 5. PNG Export Preservation

The export flow already uses the `stage` object:

```typescript
const handleExportPNG = useCallback(async () => {
  const stage = canvasRef.current?.getStage();
  // ...
  const result = await exportPNG({ title, timestamp, stage });
  // ...
});
```

No changes needed.

**File**: `src/App.tsx` — lines 117-141 (handleExportPNG)

## Redesign Proposal Summary

| Concern | Current Status | Proposed Change |
|---------|---------------|----------------|
| Canvas sizing | Scale uses both dimensions | Keep; ensure ResizeObserver correctness |
| Eraser behavior | Pre-existing; inactive in CDP | Centralize single activatable code path |
| Undo/Redo | useHistory hook | Keep; verify consistency |
| Drawing | Freehand/line through handleCommit | Keep; verify pixel alignment |
| Vehicle/scenario | Panel state management | Keep; verify panel initialization |
| Coordinate system | 1200×800 logical, visual scaling | Keep; never migrate coordinates |
| PNG export | stage-based export | Keep; verify output dimensions |

## Migration Risks and Mitigation

| Risk | Mitigation |
|------|-----------|
| Eraser mode breaks | Test CR-11 and CR-25 before and after; must remain FAIL or PASS (not worsen) |
| Undo/redo breaks | Test CR-13, CR-14, CR-15 before and after |
| Freehand rendering changes | Test CR-01, CR-04, CR-06 before and after |
| Vehicle insertion breaks | Test CR-07, CR-08 (if automatable) before and after |
| Scale calculation changes | Test CR-21, CR-22, CR-23 before and after |

All migrations must pass the complete regression suite (all 27 CR test IDs) before and after any change.

---

*Redesign proposal December 2026. Unauthorized to implement; proposal only. Canvas reconstruction must not begin.*