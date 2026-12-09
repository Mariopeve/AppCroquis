---
estado: borrador
version: 1.0
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# Definition of Done (DoD) del Sistema RVAT

Una funcionalidad, entregable o modificación se considera completada (**Done**) únicamente cuando satisface los criterios específicos de su categoría:

---

## 1. Criterios de Completitud por Tipo de Entregable

### A. Especificación y Requisitos
- [ ] Identificadores estables y trazables (`RF-XXX`, `RNF-XXX`, `RN-XXX`, `RS-XXX`).
- [ ] Criterios de aceptación objetivos y medibles definidos.
- [ ] Trazabilidad bidireccional confirmada con casos de uso y contratos.

### B. Casos de Uso y Contratos de Operación
- [ ] Casos de uso con flujos principales, alternativos y excepciones documentados.
- [ ] Contratos de operación formalizados con parámetros tipados, pre/postcondiciones, transacciones y errores tipados de dominio.

### C. Modelo de Datos
- [ ] Diagrama ER en Mermaid actualizado.
- [ ] Diccionario de datos con tipos lógicos, unidades físicas y reglas de integridad.
- [ ] Límites de agregados (DDD) y propiedad definidos.

### D. Implementación Backend (Java 21 / Spring Boot 4)
- [ ] Código sin advertencias del compilador (cero warnings).
- [ ] Tipos inmutables (`record`) para DTOs y Value Objects.
- [ ] Pruebas unitarias con JUnit 5 y AssertJ (cobertura $\ge 85\%$ en dominio y cálculos).
- [ ] Pruebas de integración de repositorios sobre contenedor PostgreSQL real con **Testcontainers**.
- [ ] Verificación de fronteras modulares superada (Spring Modulith / ArchUnit).

### E. Implementación Frontend (Vaadin 25 / Lienzo 2D)
- [ ] Cero lógica de negocio en componentes visuales.
- [ ] Rendimiento del lienzo validado a $\ge 50$ FPS en animación.
- [ ] Accesibilidad WCAG 2.1 nivel AA y navegación por teclado verificada.
- [ ] Advertencia legal preceptiva de cálculo orientativo permanentemente visible.

### F. Control de Calidad, Git y Releases
- [ ] Rama de trabajo específica (`docs/...`, `feat/...`, `fix/...`), nunca directamente en `main`.
- [ ] Commits descriptivos bajo **Conventional Commits**.
- [ ] CI en verde (compilación, pruebas automáticas y análisis estático).
- [ ] Notas de sesión y lecciones actualizadas en `docs/brain/`.
