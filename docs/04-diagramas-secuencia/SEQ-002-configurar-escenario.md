---
id: SEQ-002
nombre: Configuración de Escenario Vial
caso_de_uso: CU-002
contrato: OP-ESC-001
version: 1.0
actualizado: 2026-11-04
---

# SEQ-002: Configuración de Escenario Vial

```mermaid
sequenceDiagram
    autonumber
    actor Agente as Agente / Instructor
    participant Vista as EscenarioView (Vaadin)
    participant Servicio as EscenarioComandosService
    participant SiniestroRepo as SiniestroRepository
    participant EscenarioRepo as EscenarioRepository
    participant Auditoria as AuditoriaService (OP-AUD-001)

    Agente->>Vista: Seleccionar tipo vía, carriles, estado firme, clima y guardar
    Vista->>Servicio: configurarEscenario(siniestroId, comando, usuario)
    Note over Servicio: @Transactional
    Servicio->>SiniestroRepo: findById(siniestroId)
    alt Siniestro no existe o está CERRADO (RN-002)
        SiniestroRepo-->>Servicio: Siniestro (estado: CERRADO)
        Servicio-->>Vista: throw SiniestroCerradoException
        Vista-->>Agente: Notificar bloqueo de edición por expediente cerrado
    else Siniestro editable
        SiniestroRepo-->>Servicio: Siniestro (estado: BORRADOR / EN_ANALISIS)
        Servicio->>EscenarioRepo: findBySiniestroId(siniestroId)
        alt Escenario no existía (Nuevo)
            Servicio->>EscenarioRepo: save(nuevo Escenario(comando))
        else Escenario preexistente (Actualización)
            Servicio->>EscenarioRepo: save(escenarioExistente.actualizar(comando))
        end
        EscenarioRepo-->>Servicio: escenarioPersistido
        Servicio->>Auditoria: registrarEvento(CONFIGURAR_ESCENARIO, siniestroId, usuario)
        Servicio-->>Vista: EscenarioDTO (con mu sugerido según firme)
        Vista-->>Agente: Actualizar vista y sugerir coeficientes de fricción
    end
```
