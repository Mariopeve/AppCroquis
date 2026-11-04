# AGENTS.md

Instructions for AI agents working in this repository. Read completely at the beginning of each session. If any instruction here conflicts with a specific user request, warn the user before proceeding.

---

## 1. Project Identity and Scope

**Working Title:** RVAT (Reconstrucción Visual de Accidentes de Tráfico / Visual Road Traffic Accident Reconstruction).

**Target User / Client:** Local Police of Puerto Real (Cádiz, Spain).

**Mission:** A web application that enables local police officers to visualize, reconstruct, and document how road traffic accidents occurred based on data collected on-scene (measurements, final positions, skid marks, photographs, statements, weather, and roadway conditions), supporting police report (*atestado*) preparation and technical clarity.

**What the application IS:**
- A professional tool to support spatial comprehension, scenario modeling, and structured reporting of traffic accidents.
- A 2D overhead (zenithal) scaled scene editor with timeline playback and trajectory animation.
- A structured repository of accident scene data with full auditability and traceability.

**What the application IS NOT:**
- It **does not replace** the official police report (*atestado oficial*) or judicial forensic expert reports (*peritaje judicial*). Calculations are indicative/orientative and must be explicitly labeled as such in both the UI and exported reports.
- It **does not determine legal fault or guilt**. It must never issue automatic juridical or liability conclusions.
- It is **not a multi-body precision physics simulator**. It relies on transparent, verifiable, and documented kinematic models.

**Current Phase:** Foundation, requirements, domain modeling, and architectural design. **Implementation code must NOT be written yet.** If asked to generate backend or frontend code before the team explicitly marks the transition to the implementation phase, remind the user of this boundary and halt code generation.

---

## 2. Language Policy

- **Operational Agent Instructions (`AGENTS.md`):** Written in **English**.
- **User Communication:** All conversations, explanations, questions, progress summaries, and final reports addressed to the user must be in **Spanish**.
- **Repository Documentation (`docs/`):** All formal technical specifications, Markdown files, Mermaid diagrams, requirements, use cases, operation contracts, data models, and test strategies must be written in **Spanish**, preserving official Spanish police and traffic domain terminology.
- **Second Brain (`docs/brain/`):** All Obsidian notes, conceptual models, and session logs must be maintained in **Spanish**.
- **Domain Terminology:** Retain and consistently use established Spanish domain terms (e.g., `Siniestro`, `Vehículo`, `Interviniente`, `Evidencia`, `Huella de Frenada`, `Punto de Impacto`, `Atestado`, `Diligencias`). When referenced in English documents, provide clear contextual explanations.
- **Git Commit Messages:** Conventional Commits in **Spanish** or **English** (consistent with team standards).

---

## 3. Sources of Truth and Precedence

The repository maintains two complementary knowledge layers:

1. **`docs/` (Formal Specification):** The authoritative, approved source of truth for requirements, domain model, architecture, operation contracts, and test criteria. Code and tests must strictly conform to `docs/`.
2. **`docs/brain/` (Obsidian Second Brain):** Living repository memory, research, exploratory notes, session history, and lessons learned. It provides context and exploratory thinking but does not supersede `docs/`.

**Precedence Rules:**
- If code contradicts `docs/`, one must be corrected within the same Pull Request.
- `docs/` overrides `docs/brain/`. Unverified exploratory notes in `docs/brain/` must never be assumed as approved specifications.
- Never duplicate formal specification text into `docs/brain/`; link via Obsidian wikilinks.

---

## 4. Repository Structure

```text
.
├── AGENTS.md                  # Operational AI agent guidelines (English)
├── README.md                  # Project overview and entry point (Spanish)
├── .gitignore                 # Version control exclusions
├── docs/                      # Formal specification (Source of truth)
│   ├── 00-vision/             # Product vision, scope, stakeholders, risks
│   ├── 01-requisitos/         # Functional and non-functional requirements (FR-XXX, NFR-XXX, BR-XXX)
│   ├── 02-casos-de-uso/       # Use case catalog and detailed specifications (CU-XXX)
│   ├── 03-modelo-datos/       # Logical data model, ER diagrams, data dictionary
│   ├── 04-diagramas-secuencia/# Sequence diagrams (SEQ-XXX)
│   ├── 05-arquitectura/       # Modular monolith architecture, contracts (OP-XXX)
│   │   └── contratos/         # Formal application operation contracts
│   ├── 06-adr/                # Architecture Decision Records (ADR-XXXX)
│   ├── 07-diseno-ui/          # Design system, view layouts, 2D canvas editor specs
│   ├── 08-seguridad-rgpd/     # Security, police data protection, RBAC, audit
│   ├── 09-glosario/           # Official traffic accident reconstruction glossary
│   ├── 10-pruebas/            # Test strategy, Definition of Done, phase gates
│   └── brain/                 # Obsidian Second Brain (vault within docs/)
│       ├── 00-indice.md       # Knowledge base entry point
│       ├── dominio/           # Domain knowledge (traffic laws, physics, mechanics)
│       ├── decisiones/        # Drafts and rationale prior to formal ADRs
│       ├── lecciones/         # Lessons learned and prevention guidelines
│       ├── sesiones/          # Session logbooks (one note per session)
│       ├── ideas/             # Uncommitted proposals
│       ├── referencias/       # Cited manuals, bibliographies, standards
│       ├── plantillas/        # Obsidian note templates
│       └── adjuntos/          # Static assets and reference figures
├── src/                       # Future source code (once implementation phase begins)
│   ├── main/java/es/puertoreal/rvat/...
│   ├── main/resources/db/migration/
│   └── test/java/...
└── infra/                     # Infrastructure scripts, Docker Compose (PostgreSQL, pgAdmin)
```

---

## 5. Technology Stack & Architectural Directives

| Tier / Role | Technology | Architectural Rule |
|---|---|---|
| Language | Java 21 LTS | Leverage records, sealed interfaces, pattern matching, and switch expressions. |
| Backend | Spring Boot 4 | Modular monolith with strict package boundaries. No premature microservices. |
| UI | Vaadin 25 (Flow) | Server-side Java UI. Custom JS/Web Components restricted strictly to the 2D reconstruction canvas. |
| Database | PostgreSQL | Relational storage. Geometry handling (PostGIS) subject to ADR approval. |
| Migrations | Flyway | All schema modifications through versioned SQL scripts. `ddl-auto=update` is strictly prohibited. |
| Build Tool | Maven | Wrapper (`mvnw`) versioned. |
| Test Harness | JUnit 5, AssertJ, Mockito, Testcontainers | Real PostgreSQL container for repository integration tests. |
| Diagrams | Mermaid | All diagrams authored as text in Markdown. |
| Knowledge Base | Obsidian (`docs/brain/`) | Structured markdown notes with YAML frontmatter and wikilinks. |

### Modular Architecture Rules:
- **Root Package:** `es.puertoreal.rvat`.
- **Packaging by Feature:** `siniestro`, `escenario`, `interviniente`, `evidencia`, `reconstruccion`, `informe`, `usuario`, `auditoria`, `ui`, `compartido`.
- **Layering per Module:** `dominio` (entities, rules), `aplicacion` (use case services, contracts), `infraestructura` (repositories, adapters), `ui` (module views).
- **Module Boundaries:** Modules interact strictly through published application services or domain events. Cross-module direct database joins or internal entity coupling are prohibited.
- **Zero Business Logic in UI:** Vaadin views delegate immediately to application services defined by operation contracts.

---

## 6. Documentation-First Development Policy

**No feature shall be implemented in code without prior approved documentation.**

Before any code writing begins, an agent must verify that:
1. Requirements (`RF-XXX`, `RNF-XXX`, `RN-XXX`) are documented with clear acceptance criteria.
2. The relevant Use Case (`CU-XXX`) is fully detailed with main, alternative, and exception flows.
3. The Application Operation Contract (`OP-XXX`) specifies inputs, preconditions, postconditions, and validation errors.
4. Logical data entities and relationships are documented in the data dictionary.
5. The Sequence Diagram (`SEQ-XXX`) illustrates cross-layer participant interactions.
6. Relevant ADRs are documented and accepted.
7. Security and audit requirements are explicit.
8. Acceptance tests are designed.

### Diagram-Driven Implementation Directives:
When coding begins, the implementation must strictly mirror the approved design diagrams:
- **Use Case Diagrams (`docs/02-casos-de-uso/`):** Define user actions and view routing. Application services must provide a 1:1 API mapping for each documented use case step.
- **Sequence Diagrams (`docs/04-diagramas-secuencia/`):** Dictate the exact method invocation flow across layers (`Vaadin View -> Application Service (@Transactional) -> Domain Entity/Aggregate -> JPA Repository -> Audit Service (REQUIRES_NEW)`). Do not add intermediary layers, skip validation blocks (`alt`), or bypass the audit service calls shown in the sequence diagrams.
- **Logical Data Model & ER Diagrams (`docs/03-modelo-datos/`):** All Java entities, records, value objects, and database column names must strictly follow the attributes, relationships, cardinalities, and units of measurement defined in the data dictionary. No inventing unmodeled fields or relations.
- **Architecture & Module Flowcharts (`docs/05-arquitectura/`):** Package structure must adhere to `es.puertoreal.rvat.<module>` boundaries. Zero direct cross-module database joins or package leaks.
- **Lienzo 2D Component Diagram (`docs/07-diseno-ui/`):** The canvas component in JavaScript/Lit must adhere to the layers and JSON event contracts specified in the architecture.

---

## 7. Mandatory Git Workflow

1. **Never work directly on `main`**. `main` is protected and represents validated baselines.
2. **Dedicated Task Branches:** Create feature or documentation branches using standard naming:
   - `docs/<topic>` (e.g., `docs/architecture-and-functional-design`)
   - `feat/<module>-<name>`
   - `fix/<issue>`
3. **Conventional Commits:** Write clean, descriptive commits:
   - `docs: define accident reconstruction use cases`
   - `docs: specify application operation contracts`
   - `docs: add logical data model and dictionary`
4. **Uncommitted Changes Policy:** Never discard, overwrite, or blindly stash uncommitted work. Inspect working tree changes and agree with the user before proceeding.
5. **Merge & PR Protocol:** Merging into `main` requires:
   - Successful documentation validation (links, Mermaid syntax, identifiers).
   - Execution and passing of all available automated tests.
   - Clean diff review.

---

## 8. Obsidian Second Brain Protocol (`docs/brain/`)

Agents must maintain the project's institutional memory:
- **At the beginning of a session:**
  1. Read `docs/brain/00-indice.md`.
  2. Read the latest session logs in `docs/brain/sesiones/` and relevant notes in `docs/brain/lecciones/`.
  3. Query `docs/brain/dominio/` for relevant concepts.
- **During the session:**
  - When verified domain or physical facts emerge, document them atomically in `docs/brain/dominio/`.
  - When mistakes occur or corrections are received, record a lesson in `docs/brain/lecciones/`.
- **At the end of a session:**
  - Create a new log in `docs/brain/sesiones/YYYY-MM-DD-<topic>.md`.
  - Update `docs/brain/00-indice.md` with links to newly created notes.
- **Mandatory Note Standards:**
  - Standard YAML frontmatter (`tipo`, `estado`, `creado`, `actualizado`, `etiquetas`).
  - Use Obsidian `[[wikilinks]]`.
  - Distinguish verified facts from unverified assumptions (`estado: borrador` / `[por verificar]`).
  - Never store real personal data, actual police case records, or secret credentials.

---

## 9. Definition of Done (DoD) Summary

A deliverable or feature is complete **only** when:
- **Specification:** Requirements, use cases, contracts, data models, and sequence diagrams are complete, cross-traceable, and reviewed.
- **Architecture:** Boundaries respected, no logic leaks, ADR recorded.
- **Code (when applicable):** Clean Java 21, zero compiler warnings, no dead code, unit and integration tests passing with Testcontainers.
- **Security & Privacy:** Personal data minimized, access controlled by RBAC, audit log generated, synthetic test data only.
- **UI/UX:** Keyboard navigable, accessible (WCAG 2.1 AA), physical units explicit, indicative calculation disclaimer visible.
- **Documentation:** `docs/` and `docs/brain/` updated, all links valid.
- **Git:** Clean Conventional Commits on working branch; CI green before merge.

Full details in `docs/10-pruebas/definition-of-done.md`.

---

## 10. Testing Strategy & Phase Gates Summary

Development follows strict phase gates. **Progression to the next stage is prohibited if the current gate fails.**
- **Gate 0 (Repository & Environment):** Safe branch active, tooling clean, no dirty tree surprises.
- **Gate 1 (Requirements & Vision):** Requirements complete, numbered, prioritized, traceable.
- **Gate 2 (Functional Design & Contracts):** Use cases, operation contracts, and sequence diagrams consistent.
- **Gate 3 (Data & Architecture):** Data dictionary and ADRs aligned.
- **Gate 4 (Implementation & Unit/Integration Tests):** Automated tests green on real PostgreSQL container.
- **Gate 5 (Release & Merge):** Full review, clean diff, signed-off DoD.

Full details in `docs/10-pruebas/estrategia-pruebas.md` and `docs/10-pruebas/puertas-de-fase.md`.

---

## 11. Anti-AI Slop & Behavioral Rules

- **Zero Speculation:** Do not generate speculative classes, unnecessary abstractions, or ornamental design patterns.
- **Zero Obvious / Dead Comments:** Write self-documenting code. Never explain syntax; document the domain *why*.
- **No Invented APIs:** Never invent framework annotations or methods. Check official Spring Boot 4 and Vaadin 25 documentation.
- **No Artificial Fillers:** Never write generic filler prose ("In today's fast-paced world..."). Every document must be technical, sober, and direct.
- **Mandatory Source Verification:** Never state a legal article, traffic decree, or physics formula without citing its authoritative source. Label unverified items as `[por verificar]`.
- **Institutional Tone:** Professional, sober, precise. No purple gradients, playful emojis, or consumer-grade microcopy in police applications.
- **Ask Before Guessing:** If requirements or domain boundaries are ambiguous, formulate clear questions rather than making silent assumptions.
- **No Claim Without Execution:** Never state that tests or validation checks passed without having actually executed them.
- **Avoid the overuse of emojis:** Avoid using emojis until it is neccesary.
