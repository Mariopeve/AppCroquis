# CroquisPR

A simple application for creating traffic accident sketches.

## Overview

CroquisPR provides a drawing canvas for manually creating accident sketches with:

- Freehand drawing and straight lines
- A library of vehicles, traffic signs, and other useful elements
- A library of road scenarios (intersections, roundabouts, roads)

## Technology Stack

- **React 19** - UI framework
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Konva 10 + react-konva 19** - 2D drawing engine (canvas)
- **Playwright** - End-to-end tests
- **pnpm** - Package manager

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 8+

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

Starts the development server at http://localhost:5173

### Build

```bash
pnpm build
```

Creates a production build in the `dist` directory.

### Preview Production Build

```bash
pnpm preview
```

## Project Structure

```
src/
├── main.tsx              # Application entry point
├── App.tsx               # Toolbar, panels, dialogs, undo/redo, save/import/export orchestration
├── App.css / index.css   # Application and global styles (design tokens in index.css)
├── DrawingCanvas.tsx     # Konva Stage: drawing, selection, drag, rotation, eraser
├── DrawingCanvas.css     # Canvas wrapper styles
├── useHistory.ts         # Generic undo/redo hook (past / present / future)
├── assets/
│   ├── vehiclePaths.ts   # Element types + vehicle SVG paths and default sizes
│   ├── scenarioPaths.ts  # Road scenario catalogue
│   └── scenarios/*.svg   # Scenario images
├── types/fileFormat.ts   # .croquispr format and validation
└── utils/
    ├── export.ts         # PNG / PDF export, Web Share
    ├── fileHandling.ts   # Save / open .croquispr (File System Access API with fallback)
    └── geometry.ts       # Eraser hit-testing (segment vs. polyline)
tests/                    # Playwright specs
docs/                     # Documentation (see "Documentation" below)
```

## Current Status

**Working MVP (checked manually by the project owner on 2026-12-16).** See
[`docs/05-arquitectura/estado-actual-croquispr.md`](docs/05-arquitectura/estado-actual-croquispr.md)
for the detailed, up-to-date description of what is implemented, how the canvas works and the known limitations.

Implemented:

- Freehand and straight-line drawing; stroke width (1-4 px) and colour (5 colours)
- Vehicles (car, bus, motorcycle, truck): place, drag, rotate (90° buttons or mouse wheel), resize, delete (`Supr`)
- Road scenarios (straight road, 4-way junction, T junction, roundabout): place, move, rotate, resize
- Eraser for strokes (and for vehicles/scenarios when dragging over them)
- Undo / redo (`Ctrl+Z`, `Ctrl+Shift+Z` / `Ctrl+Y`), clear canvas, editable title
- Save / import native `.croquispr` files; export PNG and PDF (print dialog)
- Drawing board that fills all the available area (width and height) without distortion

Not implemented yet (see the status document): server-side persistence, accounts, measurements/scale, layers, accident management.

## Canvas rules (important for contributors)

- The canvas is a single Konva `Stage`. Its internal canvases must never be resized from the DOM.
- Coordinates stored in the sketch are logical coordinates (origin at the top-left corner). The board is scaled with CSS only.
- Hit-testing (`getIntersection`) takes pointer pixel coordinates (`getPointerPosition()`), not logical ones.

Details and rationale: [`docs/06-adr/0014-espacio-de-trabajo-logico-y-escalado.md`](docs/06-adr/0014-espacio-de-trabajo-logico-y-escalado.md).

## File Format

CroquisPR uses a native editable file format (.croquispr):

- JSON-based format with versioning
- Contains title, elements, and metadata
- Elements: freehand strokes, lines, vehicles, scenarios (coordinates are logical, see ADR-0014)
- Export: PNG (high quality, with title/timestamp header) and PDF (via print dialog)
- Share: Web Share API when available

The format is validated on load; invalid files are rejected with descriptive error messages.

## Tests

End-to-end tests with Playwright (`tests/`). Run with `pnpm test`; use `PW_CHANNEL=chrome pnpm test` to use an installed Chrome instead of Playwright's Chromium. Note that several existing specs only assert that elements are visible, so a green run does not by itself prove interaction behaviour (see `docs/10-pruebas/estrategia-pruebas.md`).

## Documentation

- `docs/05-arquitectura/estado-actual-croquispr.md` - current state of the implementation (start here).
- `docs/06-adr/0013-*` and `0014-*` - decisions of the current implementation (stack and canvas; workspace and scaling).
- `docs/brain/` - working notes: sessions, lessons learned, decisions.
- The rest of `docs/` is historical RVAT documentation (see below).

## Historical Documentation

This repository previously contained a project called RVAT (Reconstrucción Visual de Accidentes de Tráfico), which was the former name of this same project. The `docs/` directory and all subdirectories contain the historical documentation from the RVAT stage, including:

- Requirements and use cases
- Architecture decision records (ADRs)
- Data models and dictionaries
- Sequence diagrams
- Obsidian vault notes and second brain content
- Test strategies and phase gates

This historical documentation is **retained for reference and future updating** and should not be deleted. It reflects an earlier phase of the project before the current CroquisPR implementation began. The `AGENTS.md` file also contains this historical content; the current project-specific conventions are maintained separately.

No Java, Spring Boot, or Vaadin code is present in the current implementation — the codebase consists entirely of React + TypeScript + Vite.

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start development server |
| `pnpm build` | Production build |
| `pnpm preview` | Preview production build |
| `pnpm test` | Run Playwright tests |
| `corepack pnpm exec tsc --noEmit` | TypeScript type checking |
| `pnpm run build` | Alias for production build |
