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