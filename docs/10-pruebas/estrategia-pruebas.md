---
estado: revisado
version: 1.2
actualizado: 2026-12-16
responsable: Lead Software Architect & Technical Documentation Lead
---

# Estrategia de Pruebas del Sistema App Croquis / RVAT

## 0. Estado actual (CroquisPR web, 2026-12-16)

La implementación actual (React + Konva) se prueba con Playwright para TypeScript (`tests/`). Las secciones siguientes (JUnit, Testcontainers, ArchUnit, Playwright Java) son la estrategia histórica RVAT y **no se aplican a esta implementación**.

- **Ejecución:** `pnpm test`; con Chrome instalado, `PW_CHANNEL=chrome pnpm test`. Arranca el servidor de desarrollo en el puerto 5173.
- **Resultado conocido:** 32 de 32 pruebas superadas el 2026-12-16 (ejecutadas con Chrome instalado, tras los cambios de la pizarra y el borrador).
- **Cobertura real:** varias pruebas solo comprueban que botones y canvas son visibles (por ejemplo, las de borrador y las de inserción y selección de vehículos). Que pasen **no demuestra** que el borrador borre, que la selección acierte o que los botones de rotación giren.
- **Comprobaciones del 2026-12-16 sin automatizar** (manuales del responsable y en navegador durante las correcciones): una sola pizarra con capas del mismo tamaño; colocar, seleccionar y arrastrar un vehículo; los botones de rotación giran 90° y acompañan al vehículo; dibujo de líneas; el borrador elimina dos trazos con un movimiento rápido y un solo «Deshacer» los recupera.
- **Pendiente:** pruebas que verifiquen comportamiento para selección con escala distinta de 1, rotación, arrastre con botones, borrador (acumulación y movimiento rápido) y relleno de la ventana en distintas proporciones.
- `tests/debug-buttons.spec.ts` no contiene aserciones; `tests/cr-test.js` y `tests/croquispr-regression-test.html` son material auxiliar.

---

## Estrategia histórica RVAT (no vigente en la implementación actual)

## 1. Pirámide de Pruebas

```mermaid
flowchart BT
    E2E["Pruebas End-to-End (Playwright Java) + Aceptación Policial Guiada"]
    Integration["Pruebas de Integración (Spring Boot Test + Testcontainers PostgreSQL 16)"]
    Arch["Pruebas de Arquitectura (ArchUnit + Spring Modulith)"]
    Unit["Pruebas Unitarias de Dominio, Cinemática y Frontend (JUnit 5 + AssertJ - Cobertura >= 85%)"]

    Unit --> Arch
    Arch --> Integration
    Integration --> E2E
```

---

## 2. Niveles de Prueba y Herramientas Seleccionadas

Conforme a lo resuelto en el **ADR-0009**, se define la siguiente estrategia oficial:

| Nivel | Ámbito de Cobertura | Herramientas / Frameworks | Criterio de Éxito |
|---|---|---|---|
| **Unitarias (Dominio)** | Fórmulas cinemáticas de velocidad por huella, interpolación temporal de trayectorias, transformaciones geométricas, rotaciones, escalas y validaciones de invariantes de negocio. Pruebas unitarias de lógica frontend aislada. | JUnit 5, AssertJ, Mockito (backend) / Entorno de pruebas frontend (si aplica) | Cobertura $\ge 85\%$. Verificación matemática contra casos canónicos de referencia policial. |
| **Arquitectura** | Acoplamiento entre módulos y paquetes (`es.puertoreal.rvat.*`), reglas de acceso y fronteras del monolito modular. | ArchUnit, Spring Modulith Test | Cero violaciones de empaquetado o dependencias circulares en compilación. |
| **Integración** | Persistencia JPA/Flyway, repositorios, transacciones ACID, integridad referencial y auditoría inmutable (`REQUIRES_NEW`). | Spring Boot Test (`@SpringBootTest`), Testcontainers (PostgreSQL 16 real) | Ejecución limpia sobre base de datos idéntica a producción. Cero mocks en capa de persistencia. Nota: `@SpringBootTest` no sustituye a los tests en navegador real. |
| **End-to-End (E2E) e Interfaz** | Flujos completos de navegación Vaadin Flow, formularios, interacciones de ratón y teclado, y operativa del editor de croquis. | **Playwright Java** (ADR-0009) | Pruebas ejecutadas en navegadores reales (Chromium, Firefox). Se descarta Vaadin TestBench por licenciamiento comercial. |
| **Accesibilidad** | Navegación íntegra por teclado y contraste visual en formularios de gestión policial. | axe-core integrado con Playwright + Pruebas manuales periódicas | Cumplimiento WCAG 2.1 nivel AA. Se reconoce que la automatización no sustituye la revisión manual. |
| **Aceptación Policial** | Reconstrucción completa de un siniestro tipo por agentes de atestados. | Entorno de preproducción con datos sintéticos | Un agente capacitado completa el croquis en tiempo objetivo sin incidencias críticas. |

---

## 3. Validación Específica del Editor Gráfico Canvas 2D

El editor de croquis cenital constituye el núcleo técnico de la aplicación. De acuerdo con el **ADR-0009**:

- **Verificación Semántica y Geométrica:** Una captura de pantalla por sí sola **no demuestra** que el editor funcione correctamente. Las pruebas automatizadas con Playwright Java verificarán el estado estructurado y el comportamiento real:
  - Coordenadas métricas ($X, Y$) de los elementos situados sobre la vía.
  - Dimensiones escaladas de los vehículos, rumbos angulares y factores de escala.
  - Eventos de selección, arrastre, rotación y fijación de cotas ortogonales.
  - Eventos y valores numéricos resultantes transmitidos entre cliente y servidor.
- **Capturas Visuales Complementarias:** Las capturas de pantalla / regresión visual se utilizarán únicamente como complemento secundario para detectar alteraciones estéticas no deseadas, nunca como el criterio único de validación funcional o geométrica.
- **Instrumentación Controlada:** No se acoplarán las pruebas a detalles internos privados del canvas; la inspección se realizará mediante contratos y observadores controlados.

---

## 4. Verificación de Modelos Cinemáticos con Casos de Referencia
Todo algoritmo de cálculo de velocidad ($v = \sqrt{2 \cdot g \cdot \mu \cdot d}$) se testea contra una batería de casos canónicos verificados:
- **Caso Canónico 1 (Asfalto seco):** $d = 20.0\text{ m}$, $\mu = 0.70$, $p = 0\%$, $v_r = 0\text{ km/h} \implies v_0 = 59.6\text{ km/h} \pm 0.1$.
- **Caso Canónico 2 (Asfalto mojado en pendiente descendente):** $d = 35.0\text{ m}$, $\mu = 0.50$, $p = -3\%$, $v_r = 0\text{ km/h} \implies v_0 = 64.7\text{ km/h} \pm 0.1$.
- **Datos 100% Sintéticos:** Prohibido el uso de expedientes o personas reales en tests (`RS-005`).
