---
id: SEQ-001
nombre: Alta de Expediente de Siniestro
caso_de_uso: CU-001
contrato: OP-SIN-001
version: 1.0
actualizado: 2026-11-04
---

# SEQ-001: Alta de Expediente de Siniestro

```mermaid
sequenceDiagram
    autonumber
    actor Agente as Agente de Atestados
    participant Vista as SiniestroAltaView (Vaadin)
    participant Servicio as SiniestroComandosService
    participant Dominio as Siniestro (Entidad/Agregado)
    participant Repo as SiniestroRepository (JPA)
    participant Auditoria as AuditoriaService (OP-AUD-001)

    Agente->>Vista: Rellenar formulario (referencia, fecha/hora, ubicación) y pulsar "Crear"
    Vista->>Servicio: crearSiniestro(CrearSiniestroComando, usuario)
    Note over Servicio: @Transactional
    Servicio->>Servicio: Validar fecha no futura (<= now())
    Servicio->>Repo: existsByReferenciaDiligencias(referencia)
    alt Referencia ya existente (RN-001)
        Repo-->>Servicio: true
        Servicio-->>Vista: throw ReferenciaDiligenciasDuplicadaException
        Vista-->>Agente: Mostrar notificación de error en campo diligencias
    else Referencia libre
        Repo-->>Servicio: false
        Servicio->>Dominio: Siniestro.crearNuevo(comando, usuarioId)
        Dominio-->>Servicio: instanciaSiniestro (Estado: BORRADOR)
        Servicio->>Repo: save(instanciaSiniestro)
        Repo-->>Servicio: siniestroGuardado (con UUID)
        Servicio->>Auditoria: registrarEvento(CREAR_SINIESTRO, siniestroId, usuario)
        Servicio-->>Vista: SiniestroIdDTO(id, referencia, BORRADOR)
        Vista-->>Agente: Redirigir a Ficha de Siniestro (notificación de éxito)
    end
```
