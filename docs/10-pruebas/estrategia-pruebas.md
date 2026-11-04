---
estado: borrador
version: 1.0
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# Estrategia de Pruebas del Sistema RVAT

## 1. Pirámide de Pruebas

```mermaid
flowchart BT
    E2E["Pruebas E2E / Aceptación (Sesiones guiadas con Instructores Policiales)"]
    UI["Pruebas UI / Vistas Vaadin (Playwright / Vaadin TestBench)"]
    Integration["Pruebas de Integración (Spring Boot Test + Testcontainers PostgreSQL)"]
    Unit["Pruebas Unitarias de Dominio y Cinemática (JUnit 5 + AssertJ - Cobertura >= 85%)"]

    Unit --> Integration
    Integration --> UI
    UI --> E2E
```

---

## 2. Niveles de Prueba y Herramientas

| Nivel | Ámbito de Cobertura | Herramientas / Frameworks | Criterio de Éxito |
|---|---|---|---|
| **Unitarias (Dominio)** | Fórmulas cinemáticas de velocidad por huella, interpolación temporal de trayectorias, validaciones de invariantes de negocio. | JUnit 5, AssertJ, Mockito | Cobertura $\ge 85\%$. Verificación contra casos de prueba con valores teóricos exactos de bibliografía policial. |
| **Integración** | Persistencia JPA/Flyway, transacciones ACID, integridad referencial y auditoría (`REQUIRES_NEW`). | Spring Boot Test, Testcontainers (PostgreSQL 16 real) | Ejecución limpia sobre base de datos idéntica a producción. Cero mocks en capa de persistencia. |
| **Arquitectura** | Acoplamiento entre módulos y paquetes (`es.puertoreal.rvat.*`). | ArchUnit, Spring Modulith Test | Cero violaciones de empaquetado o dependencias circulares. |
| **Interfaz (UI)** | Flujos de navegación en Vaadin Flow, apertura de modales, formularios y eventos de animación del lienzo. | Playwright / TestBench | Operatividad fluida por teclado y renderizado de componentes. |
| **Aceptación Policial** | Reconstrucción completa de un siniestro tipo con agentes reales. | Entorno de preproducción con datos sintéticos | Un agente capacitado completa la reconstrucción en tiempo objetivo sin incidencias críticas. |

---

## 3. Verificación de Modelos Cinemáticos con Casos de Referencia
Todo algoritmo de cálculo de velocidad ($v = \sqrt{2 \cdot g \cdot \mu \cdot d}$) se testea contra una batería de casos canónicos verificados:
- **Caso Canónico 1 (Asfalto seco):** $d = 20.0\text{ m}$, $\mu = 0.70$, $p = 0\%$, $v_r = 0\text{ km/h} \implies v_0 = 59.6\text{ km/h} \pm 0.1$.
- **Caso Canónico 2 (Asfalto mojado en pendiente descendente):** $d = 35.0\text{ m}$, $\mu = 0.50$, $p = -3\%$, $v_r = 0\text{ km/h} \implies v_0 = 64.7\text{ km/h} \pm 0.1$.
- **Datos 100% Sintéticos:** Prohibido el uso de expedientes o personas reales en tests (`RS-005`).
