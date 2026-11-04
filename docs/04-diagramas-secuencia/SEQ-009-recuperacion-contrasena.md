---
id: SEQ-009
nombre: Recuperación de Contraseña
caso_de_uso: CU-015
contrato: OP-USU-004
version: 1.0
actualizado: 2026-11-04
---

# SEQ-009: Recuperación de Contraseña

```mermaid
sequenceDiagram
    autonumber
    actor Usuario as Usuario registrado
    participant Vista as RecuperacionView (Vaadin)
    participant Servicio as CuentaComandosService
    participant Dominio as Usuario (Entidad/Agregado)
    participant Repo as UsuarioRepository (JPA)
    participant Correo as NotificacionCorreoPort
    participant Auditoria as AuditoriaService (OP-AUD-001)

    Usuario->>Vista: Pulsar "¿Has olvidado tu contraseña?" e introducir su correo
    Vista->>Servicio: solicitarRecuperacion(email)
    Note over Servicio: @Transactional
    Servicio->>Servicio: Comprobar límites de solicitudes (RS-011)
    Servicio->>Repo: buscarPorEmail(email)
    opt Existe la cuenta
        Servicio->>Repo: save(TokenCuenta RECUPERACION_PASSWORD, solo hash)
        Servicio->>Correo: enviarEnlaceRecuperacion(email, token)
        Servicio->>Auditoria: registrarEvento(SOLICITAR_RECUPERACION, usuarioId)
    end
    Servicio-->>Vista: Respuesta idéntica exista o no la cuenta
    Vista-->>Usuario: "Si el correo está registrado, recibirás un enlace"

    Usuario->>Vista: Abrir el enlace e introducir la nueva contraseña y su confirmación
    Vista->>Servicio: restablecerPassword(RestablecerPasswordComando)
    Note over Servicio: @Transactional
    Servicio->>Repo: buscarTokenPorHash(hash)
    alt Token inválido, caducado o usado
        Servicio-->>Vista: throw TokenInvalidoException / TokenCaducadoException / TokenYaUsadoException
        Vista-->>Usuario: Mensaje y opción de solicitar un enlace nuevo
    else Contraseñas distintas o no válidas
        Servicio-->>Vista: throw PasswordNoCoincideException / PasswordDebilException
        Vista-->>Usuario: Error en el campo
    else Todo válido
        Servicio->>Dominio: usuario.cambiarPassword(hashNuevo)
        Servicio->>Repo: save(usuario), marcar token usado y revocar sesiones persistentes
        Servicio->>Auditoria: registrarEvento(RESTABLECER_PASSWORD, usuarioId)
        Servicio-->>Vista: confirmación
        Vista-->>Usuario: Puede iniciar sesión
    end
```
