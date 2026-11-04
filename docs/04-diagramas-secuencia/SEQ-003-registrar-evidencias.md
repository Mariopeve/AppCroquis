---
id: SEQ-003
nombre: Registro de Evidencias Métricas y Acotación
caso_de_uso: CU-004
contrato: OP-EVI-001
version: 1.0
actualizado: 2026-11-04
---

# SEQ-003: Registro de Evidencias Métricas y Acotación

```mermaid
sequenceDiagram
    autonumber
    actor Agente as Agente de Atestados
    participant Vista as EvidenciasView (Vaadin)
    participant Servicio as EvidenciaComandosService
    participant PuntoRefRepo as PuntoReferenciaRepository
    participant EvidenciaRepo as EvidenciaRepository
    participant AlmacenAdjuntos as AlmacenFicherosPort
    participant Auditoria as AuditoriaService (OP-AUD-001)

    Agente->>Vista: Introducir tipo huella, cota X/Y, seleccionar PR y adjuntar foto
    Vista->>Servicio: registrarEvidencia(siniestroId, comando, usuario)
    Note over Servicio: @Transactional
    Servicio->>PuntoRefRepo: existsByIdAndSiniestroId(prId, siniestroId)
    alt Punto de Referencia no válido (RN-003)
        PuntoRefRepo-->>Servicio: false
        Servicio-->>Vista: throw PuntoReferenciaRequeridoException
        Vista-->>Agente: Mostrar error: "La evidencia debe vincularse a un PR fijo"
    else Punto de Referencia verificado
        PuntoRefRepo-->>Servicio: true
        opt Contiene fotografía adjunta
            Servicio->>AlmacenAdjuntos: guardarFichero(archivoBytes, metadata)
            AlmacenAdjuntos-->>Servicio: rutaAlmacenamiento, hashSha256
        end
        Servicio->>EvidenciaRepo: save(nueva Evidencia(comando, rutaFoto))
        EvidenciaRepo-->>Servicio: evidenciaGuardada
        Servicio->>Auditoria: registrarEvento(REGISTRAR_EVIDENCIA, evidenciaId, usuario)
        Servicio-->>Vista: EvidenciaDTO
        Vista-->>Agente: Añadir evidencia a tabla y actualizar capa en lienzo 2D
    end
```
