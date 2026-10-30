---
estado: borrador
version: 0.1
actualizado: 2026-10-30
responsable:
---

# Diagramas de secuencia

Un diagrama por flujo relevante, en Mermaid. Archivo nombrado `SEQ-001-nombre.md`, con enlace al caso de uso que ilustra.

## Listado

| ID | Flujo | Caso de uso | Estado |
|---|---|---|---|
| SEQ-001 | Alta de siniestro | CU-001 | Borrador (abajo) |
| SEQ-002 | Reproducción de una hipótesis | CU-006 | Por redactar |
| SEQ-003 | Cálculo de velocidad a partir de huella de frenada | CU-008 | Por redactar |
| SEQ-004 | Exportación de informe PDF | CU-009 | Por redactar |
| SEQ-005 | Inicio de sesión y autorización | CU-010 | Por redactar |

## Convenciones

- Participantes con nombre del dominio: `Agente`, `Vista`, `ServicioSiniestro`, `Repositorio`, `Auditoria`.
- Mensajes en infinitivo o sustantivo de acción, en español.
- Mostrar solo lo que aporta comprensión; no cada llamada interna.

## SEQ-001: Alta de siniestro (borrador de ejemplo)

```mermaid
sequenceDiagram
    actor Agente
    participant Vista as Vista Vaadin
    participant Servicio as ServicioSiniestro
    participant Repo as RepositorioSiniestro
    participant Auditoria

    Agente->>Vista: Introducir datos básicos
    Vista->>Servicio: crearSiniestro(datos)
    Servicio->>Servicio: Validar reglas del dominio
    alt Datos inválidos
        Servicio-->>Vista: Errores de validación
        Vista-->>Agente: Mostrar errores
    else Datos válidos
        Servicio->>Repo: guardar(siniestro en borrador)
        Repo-->>Servicio: siniestro con id
        Servicio->>Auditoria: registrar(creación, usuario)
        Servicio-->>Vista: siniestro creado
        Vista-->>Agente: Abrir ficha del siniestro
    end
```
