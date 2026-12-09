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
├── main.tsx          # Application entry point
├── App.tsx           # Main application component
├── App.css           # Application styles
├── index.css         # Global styles
```

## Current Status

**Phase 0** - Project bootstrap complete. Minimal React + TypeScript + Vite application running.

Next phases will implement:
- Drawing canvas with Fabric.js or Konva.js
- Element libraries (vehicles, signs, roads)
- Scenario templates (intersections, roundabouts)

## File Format

CroikusPR uses a native editable file format (.croquispr):

- JSON-based format with versioning
- Contains title, elements, and metadata
- Elements: freehand strokes, lines, vehicles, scenarios
- Export: PNG (high quality, with title/timestamp header) and PDF (via print dialog)
- Share: Web Share API when available

The format is validated on load; invalid files are rejected with descriptive error messages.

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
| `corepack pnpm exec tsc --noEmit` | TypeScript type checking |
| `pnpm run build` | Alias for production build |
