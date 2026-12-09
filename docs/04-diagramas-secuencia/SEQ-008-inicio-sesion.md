---
id: SEQ-008
nombre: Inicio de Sesión con Recordarme
caso_de_uso: CU-014
contrato: OP-USU-006
version: 1.0
actualizado: 2026-11-04
---

# SEQ-008: Inicio de Sesión con Recordarme

```mermaid
sequenceDiagram
    autonumber
    actor Usuario as Usuario registrado
    participant Vista as LoginView (Vaadin)
    participant Servicio as AutenticacionService
    participant Dominio as Usuario (Entidad/Agregado)
    participant Repo as UsuarioRepository (JPA)
    participant Sesion as SesionPersistenteRepository
    participant Auditoria as AuditoriaService (OP-AUD-001)

    Usuario->>Vista: Introducir usuario o correo, contraseña y marcar o no "Recordarme"
    Vista->>Servicio: iniciarSesion(IniciarSesionComando)
    Note over Servicio: @Transactional
    Servicio->>Repo: buscarPorNombreUsuarioOEmail(identificador)
    alt Credenciales incorrectas
        Repo-->>Servicio: no encontrado o hash no coincide
        Servicio-->>Vista: throw CredencialesInvalidasException (mensaje genérico)
        Vista-->>Usuario: Error genérico
    else Cuenta pendiente de verificación
        Servicio-->>Vista: throw CuentaPendienteVerificacionException
        Vista-->>Usuario: Aviso y opción de reenviar verificación
    else Cuenta suspendida
        Servicio-->>Vista: throw CuentaSuspendidaException
        Vista-->>Usuario: Acceso denegado
    else Credenciales válidas y cuenta ACTIVA
        Servicio->>Dominio: usuario.registrarAcceso()
        opt Recordarme marcado
            Servicio->>Sesion: crearSesionPersistente(usuarioId, tokenHash, caducidad)
        end
        Servicio->>Auditoria: registrarEvento(INICIO_SESION, usuarioId)
        Servicio-->>Vista: SesionDTO
        Vista-->>Usuario: Acceso a "Mis trabajos" (la contraseña no se guarda en el navegador)
    end
```
