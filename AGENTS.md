# AGENTS.md — CroquisPR Technical Instructions

## 1. Project Overview
CroquisPR is an independent web application for creating traffic accident sketches. The MVP focuses on a drawing canvas with the following capabilities:
- Freehand and straight-line drawing tools.
- A library of vehicles, traffic signs and other objects.
- A library of road scenarios (intersections, roundabouts, roads).

## 2. Technology Stack
**Current Stack:**
- React 19
- TypeScript 7
- Vite 8
- pnpm
- CSS (Standard)

**Planned/Proposed (Not yet implemented):**
- Drawing Engine: Konva.js or Fabric.js (Under evaluation).
- Testing Framework: To be determined.

## 3. Architecture Principles
- **Component-based Frontend**: Maintain UI modularity.
- **Separation of Concerns**: Clearly separate UI, drawing logic, data models, and services.
- **Simplicity**: Keep modules small; responsibilities must be clear. Avoid unnecessary abstractions.
- **Minimal Infrastructure**: Do not introduce backends, databases, Docker, or external infrastructure without explicit user approval.

## 4. Target Project Structure (Guideline)
*This is the target architecture for future growth:*

```
src/
├── app/          # App shell, routing
├── components/   # Shared UI components
├── canvas/       # Drawing engine abstraction
├── elements/     # Vehicle, sign, object library
├── scenarios/    # Road scenarios (intersections, etc.)
├── models/       # Data structures and geometry types
├── services/     # Utility services (export, storage, import)
└── styles/       # Global/shared CSS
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
- Do not install drawing libraries (Konva.js/Fabric.js) without approval.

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

## 11. Decisions Not Yet Made
The following items remain undecided and require architectural discussion:
- Selection of a drawing library (Konva.js vs Fabric.js vs native Canvas).
- State management strategy.
- Data persistence mechanisms.
- File export formats.
- Choice of automated testing framework.

---
*Note: SOUL.md defines identity and security boundaries. This AGENTS.md defines technical project conventions. Both must be followed strictly.*
