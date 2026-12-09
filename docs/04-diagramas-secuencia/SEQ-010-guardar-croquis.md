---
id: SEQ-010
nombre: Guardar Croquis (exige sesión)
caso_de_uso: CU-016
contrato: OP-CRO-001
version: 1.0
actualizado: 2026-11-04
---

# SEQ-010: Guardar Croquis (exige sesión)

```mermaid
sequenceDiagram
    autonumber
    actor Usuario as Usuario (con o sin cuenta)
    participant Vista as EditorView (Vaadin)
    participant Servicio as CroquisComandosService
    participant Dominio as Croquis (Entidad/Agregado)
    participant Repo as CroquisRepository (JPA)
    participant Auditoria as AuditoriaService (OP-AUD-001)

    Usuario->>Vista: Pulsar "Guardar"
    alt Sin sesión iniciada
        Vista-->>Usuario: Indicar que debe iniciar sesión o crear cuenta (el croquis abierto se mantiene)
    else Cuenta pendiente de verificación
        Vista-->>Usuario: Indicar que debe verificar su correo (RN-009)
    else Sesión con cuenta ACTIVA
        Vista->>Servicio: guardarCroquis(GuardarCroquisComando, usuario)
        Note over Servicio: @Transactional
        Servicio->>Servicio: Comprobar propietario y proyecto del mismo propietario (RS-010)
        alt Proyecto ajeno o croquis ajeno
            Servicio-->>Vista: throw AccesoDenegadoException
            Vista-->>Usuario: Acceso denegado
        else Contenido inválido
            Servicio-->>Vista: throw ContenidoCroquisInvalidoException
            Vista-->>Usuario: Error de validación (el croquis abierto no se pierde)
        else Datos válidos (datos del accidente opcionales, RN-013)
            Servicio->>Dominio: Croquis.guardar(comando, propietarioId)
            Servicio->>Repo: save(croquis)
            Servicio->>Auditoria: registrarEvento(GUARDAR_CROQUIS, croquisId, usuario)
            Servicio-->>Vista: CroquisDTO
            Vista-->>Usuario: Confirmación de guardado
        end
    end
```
