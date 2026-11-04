# ADR-0006: Mecanismo de Autenticación y Control de Acceso Policial

- **Estado:** Propuesta
- **Fecha:** 2026-11-04
- **Decisores:** Lead Software Architect

## Contexto
Los usuarios son agentes de la Policía Local de Puerto Real con distintos niveles de responsabilidad (Agente, Instructor, Administrador). La aplicación maneja datos sensibles de atestados.

## Decisión
Implementar autenticación basada en **Spring Security** con formulario de acceso de Vaadin Flow, contraseñas hasheadas con **BCrypt** (coste 12) y almacenamiento en la tabla `USUARIO`. El diseño de la interfaz de servicio de usuario (`AutenticacionPort`) se mantendrá abstracto para permitir la integración futura con el Directorio Activo / LDAP municipal o SSO institucional de la Junta de Andalucía / Ayuntamiento.

## Consecuencias
- Despliegue autónomo e independiente para la fase inicial sin depender de la infraestructura de TI del ayuntamiento.
- Pleno cumplimiento de control de acceso RBAC y principio de menor privilegio (`RS-001`).
