# AGENTS.md — CroquisPR Technical Instructions

## 1. Project Overview
CroquisPR is an independent web application for creating traffic accident sketches. The MVP focuses on a drawing canvas with the following capabilities:
- Freehand and straight-line drawing tools.
- A library of vehicles, traffic signs and other objects.
- A library of road scenarios (intersections, roundabouts, roads).
- Native editable file format (`.croquispr`), PNG/PDF export, undo/redo.

Current state of the implementation: `docs/05-arquitectura/estado-actual-croquispr.md`.

## 2. Technology Stack
**Current Stack:**
- React 19
- TypeScript 7
- Vite 8
- pnpm
- Konva 10 + react-konva 19 (drawing engine, adopted; see ADR-0013)
- Playwright (end-to-end tests)
- CSS (Standard)

**Not adopted:** Fabric.js. Do not add it.

## 3. Architecture Principles
- **Component-based Frontend**: Maintain UI modularity.
- **Separation of Concerns**: Clearly separate UI, drawing logic, data models, and services.
- **Simplicity**: Keep modules small; responsibilities must be clear. Avoid unnecessary abstractions.
- **Minimal Infrastructure**: Do not introduce backends, databases, Docker, or external infrastructure without explicit user approval.

## 4. Project Structure
*Actual structure (2026-12-16). The directories in the previous "target" layout (`app/`, `components/`, `canvas/`, ...) have not been created yet; migrate to them only when a change justifies it.*

```
src/
├── main.tsx, App.tsx, App.css, index.css
├── DrawingCanvas.tsx, DrawingCanvas.css   # Konva Stage and all canvas interaction
├── useHistory.ts                          # undo/redo
├── assets/    # vehiclePaths.ts, scenarioPaths.ts, scenarios/*.svg
├── types/     # fileFormat.ts (.croquispr)
└── utils/     # export.ts, fileHandling.ts, geometry.ts
tests/         # Playwright specs
```

## 5. Coding Standards
- **TypeScript**: Strict mode must be maintained. Avoid `any`. Prefer explicit types/interfaces.
- **React**: Use functional components and hooks.
- **Logic Independence**: Keep drawing engine logic independent from presentation where practical.
- **Readability**: Prioritize clarity; avoid code duplication and over-engineering.

## 6. Styling
- Use standard CSS.
- Maintain consistent visual conventions across the application.
- Avoid unnecessary third-party UI component libraries.

## 7. Dependencies
- Prefer existing dependencies.
- Before installing any new dependency, explain the rationale and compare reasonable alternatives.
- **Obtain explicit user approval** before any `pnpm add`.
- Konva/react-konva are already adopted. Do not install other drawing libraries (e.g. Fabric.js) without approval.

## 8. Testing and Verification
- Run `pnpm build` after any relevant change.
- Verify implemented functionality manually; do not assume success based on compilation.
- Report failures honestly. Do not claim tests passed if they were not executed.

## 9. Git Workflow
- Use the local Git repository for version control.
- **Do not** connect to GitHub or any remote repository.
- Inspect changes (diff) before staging.
- **Do not** create Git commits without explicit user approval.

## 10. Development Workflow
- **Inspect-Before-Modify**: Read existing files before changing them.
- **Incremental Steps**: Work in small, verifiable chunks.
- **Transparency**: Explain significant architectural decisions.
- **Consistency**: Preserve existing functionality. Do not expand scope without discussion.

## 11. Decisions

**Taken in practice (implemented; pending formal ratification by the project owner):**
- Drawing library: Konva + react-konva (ADR-0013).
- State management: React state in `App.tsx` + custom `useHistory` hook (past/present/future).
- Persistence: local `.croquispr` file (JSON, versioned), File System Access API with download fallback.
- Export formats: PNG (with header) and PDF (browser print dialog).
- Automated testing: Playwright.
- Board sizing and coordinates: ADR-0014.

**Still undecided (require architectural discussion):**
- Server-side persistence / accounts (no backend exists; do not introduce one without approval).
- Whether the export must always have a fixed size (e.g. 1200x800) or follow the visible board (see ADR-0014).
- Measurements, scale and layers (not implemented).
- Fate of the historical RVAT documentation (Java/Spring), see `docs/README.md`.

## 12. Canvas Conventions (mandatory; see ADR-0014 and `docs/brain/lecciones/`)
- Never resize or modify the DOM canvases that Konva creates. The board is scaled with a CSS `transform` on the wrapper; the `Stage` keeps logical coordinates.
- `stage.getIntersection()` takes pointer pixel coordinates (`getPointerPosition()`). Use `getRelativePointerPosition()` only to obtain logical coordinates for stored data.
- Do not call `preventDefault()` in `pointerdown` handlers on Konva nodes: it suppresses the compatibility mouse events and `onClick` never fires. Use `onPointerClick`.
- Anything that must follow a dragged object (e.g. rotation buttons) must depend on React state, not on refs. Konva node ids must be unique.
- Gestures that accumulate results (e.g. the eraser) must add to the accumulated set; never overwrite it on each pointer move.
- Add or update a Playwright test that asserts real behaviour (not only visibility) when fixing a canvas bug.

---
*Note: SOUL.md defines identity and security boundaries. This AGENTS.md defines technical project conventions. Both must be followed strictly.*
