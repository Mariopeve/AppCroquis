---
id: SEQ-007
nombre: Registro de Cuenta y Verificación del Correo
caso_de_uso: CU-013
contrato: OP-USU-002, OP-USU-003
version: 1.0
actualizado: 2026-11-04
---

# SEQ-007: Registro de Cuenta y Verificación del Correo

```mermaid
sequenceDiagram
    autonumber
    actor Usuario as Usuario sin cuenta
    participant Vista as RegistroView (Vaadin)
    participant Servicio as CuentaComandosService
    participant Dominio as Usuario (Entidad/Agregado)
    participant Repo as UsuarioRepository (JPA)
    participant Correo as NotificacionCorreoPort
    participant Auditoria as AuditoriaService (OP-AUD-001)

    Usuario->>Vista: Rellenar usuario, correo, contraseña y confirmación y pulsar "Crear cuenta"
    Vista->>Servicio: registrarCuenta(RegistrarCuentaComando)
    Note over Servicio: @Transactional
    Servicio->>Servicio: Validar formato, coincidencia y requisitos de contraseña
    Servicio->>Repo: existsByNombreUsuario / existsByEmail (RN-010)
    alt Apodo o correo en uso
        Repo-->>Servicio: true
        Servicio-->>Vista: throw NombreUsuarioDuplicadoException / CorreoDuplicadoException
        Vista-->>Usuario: Error en el campo afectado
    else Datos válidos
        Repo-->>Servicio: false
        Servicio->>Dominio: Usuario.registrar(comando) (PENDIENTE_VERIFICACION)
        Servicio->>Repo: save(usuario) y save(TokenCuenta VERIFICACION_CORREO, solo hash)
        Servicio->>Auditoria: registrarEvento(REGISTRAR_CUENTA, usuarioId)
        Note over Servicio: Commit de la transacción
        Servicio->>Correo: enviarEnlaceVerificacion(email, token)
        Servicio-->>Vista: CuentaRegistradaDTO
        Vista-->>Usuario: Aviso de verificación pendiente
    end

    Usuario->>Vista: Abrir el enlace recibido por correo
    Vista->>Servicio: verificarCorreo(token)
    Note over Servicio: @Transactional
    Servicio->>Repo: buscarTokenPorHash(hash)
    alt Token inexistente, caducado o usado
        Repo-->>Servicio: invalido
        Servicio-->>Vista: throw TokenInvalidoException / TokenCaducadoException / TokenYaUsadoException
        Vista-->>Usuario: Mensaje y opción de reenviar el enlace
    else Token válido
        Servicio->>Dominio: usuario.activar()
        Servicio->>Repo: save(usuario) y marcar token usado
        Servicio->>Auditoria: registrarEvento(VERIFICAR_CORREO, usuarioId)
        Servicio-->>Vista: CuentaDTO (ACTIVA)
        Vista-->>Usuario: Cuenta activa, puede iniciar sesión
    end
```
