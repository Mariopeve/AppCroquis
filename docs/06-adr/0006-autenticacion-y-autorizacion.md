# ADR-0006: Mecanismo de Autenticación y Control de Acceso Policial

- **Estado:** Superada parcialmente por [ADR-0012](0012-modelo-acceso-cuentas-y-verificacion.md)
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect

> [!NOTE]
> 2026-11-04: la parte técnica de esta decisión sigue vigente (Spring Security, BCrypt coste 12, `AutenticacionPort`). Lo relativo a usuarios policiales, NIP/placa, correo institucional y roles Agente/Instructor/Administrador queda superado por `ADR-0012` (acceso abierto, autorregistro con verificación de correo y tres perfiles).

## Contexto
Los usuarios son agentes de la Policía Local de Puerto Real con distintos niveles de responsabilidad (Agente, Instructor, Administrador). La aplicación maneja datos sensibles de atestados.

## Decisión
Implementar autenticación basada en **Spring Security** con formulario de acceso de Vaadin Flow, contraseñas hasheadas con **BCrypt** (coste 12) y almacenamiento en la tabla `USUARIO`. El diseño de la interfaz de servicio de usuario (`AutenticacionPort`) se mantendrá abstracto para permitir la integración futura con el Directorio Activo / LDAP municipal o SSO institucional de la Junta de Andalucía / Ayuntamiento.

## Consecuencias
- Despliegue autónomo e independiente para la fase inicial sin depender de la infraestructura de TI del ayuntamiento.
- Pleno cumplimiento de control de acceso RBAC y principio de menor privilegio (`RS-001`).
