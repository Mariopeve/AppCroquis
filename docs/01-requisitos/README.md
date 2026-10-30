---
estado: borrador
version: 0.1
actualizado: 2026-10-30
responsable:
---

# Requisitos

Propuesta inicial. Todos los requisitos están pendientes de validar con la Policía Local de Puerto Real.

## Requisitos funcionales

| ID | Requisito | Prioridad | Caso de uso |
|---|---|---|---|
| RF-001 | Crear, editar y cerrar siniestros con estado y referencia a diligencias | Alta | CU-001 |
| RF-002 | Registrar datos del escenario (vía, señalización, meteorología, iluminación) | Alta | CU-002 |
| RF-003 | Registrar vehículos y personas intervinientes con datos personales mínimos | Alta | CU-003 |
| RF-004 | Registrar evidencias con medidas referidas a un punto fijo | Alta | CU-004 |
| RF-005 | Adjuntar fotografías a evidencias y al siniestro | Media | CU-004 |
| RF-006 | Dibujar el escenario en un lienzo cenital a escala | Alta | CU-005 |
| RF-007 | Definir trayectorias y tiempos de cada vehículo en una línea temporal | Alta | CU-006 |
| RF-008 | Reproducir la animación de una hipótesis | Alta | CU-006 |
| RF-009 | Mantener varias hipótesis por siniestro y compararlas | Media | CU-007 |
| RF-010 | Calcular velocidad orientativa a partir de huella de frenada mostrando fórmula y supuestos | Media | CU-008 |
| RF-011 | Exportar informe PDF con escena, hipótesis, datos y aviso de carácter orientativo | Alta | CU-009 |
| RF-012 | Autenticación y gestión de usuarios y roles | Alta | CU-010 |
| RF-013 | Registrar auditoría de accesos y modificaciones | Alta | CU-011 |

## Requisitos no funcionales

| ID | Requisito | Criterio |
|---|---|---|
| RNF-001 | Accesibilidad | WCAG 2.1 AA en vistas de gestión; navegación por teclado completa |
| RNF-002 | Seguridad y protección de datos | Ver [08-seguridad-rgpd](../08-seguridad-rgpd/README.md) |
| RNF-003 | Rendimiento del lienzo | Animación fluida con escenas de hasta **[N]** elementos |
| RNF-004 | Disponibilidad | **[Definir con el Ayuntamiento]** |
| RNF-005 | Copias de seguridad | **[Definir frecuencia y retención]** |
| RNF-006 | Localización | Interfaz en es-ES, zona Europe/Madrid |
| RNF-007 | Trazabilidad | Toda modificación de un siniestro identifica usuario y momento |
| RNF-008 | Mantenibilidad | Cobertura de pruebas mínima **[definir]**; análisis estático en CI |
