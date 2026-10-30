---
estado: borrador
version: 0.1
actualizado: 2026-10-30
responsable:
---

# Diseño de interfaz

Resumen en [AGENTS.md](../../AGENTS.md), sección 8. Este documento es el detalle y crece con las pantallas.

## Principios

1. Sobriedad institucional: transmitir fiabilidad, no espectáculo.
2. Densidad media y jerarquía clara: uso prolongado y datos técnicos.
3. Toda cifra con su unidad; todo cálculo con fórmula, parámetros y aviso orientativo.
4. Estado nunca comunicado solo con color.
5. Accesible por teclado y legible (WCAG 2.1 AA).

## Tokens de diseño (propuesta)

| Token | Valor | Uso |
|---|---|---|
| `--rvat-primario` | `#0B2545` | Cabecera, acción principal |
| `--rvat-primario-activo` | `#13315C` | Hover y activo |
| `--rvat-secundario` | `#1F5F8B` | Enlaces, selección |
| `--rvat-fondo` | `#F4F6F8` | Fondo de aplicación |
| `--rvat-superficie` | `#FFFFFF` | Formularios y paneles |
| `--rvat-borde` | `#D0D7DE` | Separadores |
| `--rvat-texto` | `#1B1F23` | Texto principal |
| `--rvat-texto-suave` | `#57606A` | Texto secundario |
| `--rvat-aviso` | `#B7791F` | Atención |
| `--rvat-error` | `#B42318` | Error |
| `--rvat-ok` | `#1E7B4D` | Confirmación |

Comprobar contraste de cada par texto/fondo antes de aprobar. **[Pendiente]**

## Estructura de navegación

```mermaid
flowchart TD
    Inicio[Listado de siniestros] --> Ficha[Ficha de siniestro]
    Ficha --> Datos
    Ficha --> Escenario
    Ficha --> Intervinientes
    Ficha --> Evidencias
    Ficha --> Reconstruccion[Reconstrucción]
    Ficha --> Informe
    Inicio --> Admin[Administración]
```

## Pantallas previstas

| Pantalla | Caso de uso | Estado |
|---|---|---|
| Listado de siniestros | CU-001 | Por diseñar |
| Ficha de siniestro | CU-001 a CU-004 | Por diseñar |
| Editor de reconstrucción | CU-005 a CU-008 | Por diseñar |
| Informe | CU-009 | Por diseñar |
| Usuarios y auditoría | CU-010, CU-011 | Por diseñar |

Cada pantalla se documenta con: objetivo, wireframe (Mermaid o descripción), componentes, estados (carga, vacío, error), textos y atajos.
