---
id: SEQ-004
nombre: Definición de Trayectorias y Animación Temporal
caso_de_uso: CU-006
contrato: OP-REC-002
version: 1.0
actualizado: 2026-11-04
---

# SEQ-004: Definición de Trayectorias y Animación Temporal

```mermaid
sequenceDiagram
    autonumber
    actor Instructor as Instructor de Atestados
    participant Canvas as LienzoReconstruccion2D (JS Component)
    participant Vista as ReconstruccionView (Vaadin)
    participant Servicio as ReconstruccionComandosService
    participant TrayectoriaRepo as TrayectoriaRepository
    participant Auditoria as AuditoriaService (OP-AUD-001)

    Instructor->>Canvas: Mover cabezal tiempo t=t1, posicionar V1, orientar y fijar keyframe
    Canvas->>Vista: emitirEventoCambioTrayectoria(vehiculoId, puntosKeyframes)
    Instructor->>Vista: Pulsar "Guardar Trayectorias"
    Vista->>Servicio: actualizarTrayectoria(hipotesisId, vehiculoId, listaPuntos, usuario)
    Note over Servicio: @Transactional
    Servicio->>Servicio: Validar consistencia temporal t(i+1) > t(i) (RN-005)
    alt Incoherencia en tiempos (t1 >= t2)
        Servicio-->>Vista: throw IncoherenciaTemporalException
        Vista-->>Canvas: Resaltar tramo de tiempo con error
        Vista-->>Instructor: Notificar: "Los tiempos deben ser estrictamente crecientes"
    else Tiempos válidos
        Servicio->>Servicio: Calcular interpolación cinemática continua
        Servicio->>TrayectoriaRepo: save(trayectoriaConPuntos)
        TrayectoriaRepo-->>Servicio: trayectoriaPersistida
        Servicio->>Auditoria: registrarEvento(ACTUALIZAR_TRAYECTORIA, hipotesisId, usuario)
        Servicio-->>Vista: TrayectoriaDTO
        Vista->>Canvas: cargarSecuenciaAnimada(datosInterpolados)
        Vista-->>Instructor: Habilitar botón "Play" para reproducción a 50+ FPS
    end
```
