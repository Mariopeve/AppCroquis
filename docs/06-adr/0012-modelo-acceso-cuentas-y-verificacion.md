# ADR-0012: Modelo de Acceso, Cuentas y Verificación de Correo

- **Estado:** Propuesta
- **Fecha:** 2026-11-04
- **Decisores:** Responsable del Proyecto (decisión de producto), Lead Software Architect (redacción)

## Contexto

La especificación partía de un sistema cerrado para la Policía Local de Puerto Real: el administrador daba de alta a los agentes con NIP/placa y correo institucional, con roles Agente, Instructor y Administrador (`RF-012` v1.0, `CU-010` v1.0, `ADR-0006`).

El responsable del producto ha decidido que la aplicación sea de acceso abierto. El público principal son los agentes de policía, pero cualquier persona puede usarla. Se entra por defecto al editor sin cuenta. Guardar trabajos exige una cuenta de registro libre con correo verificado. El administrador (inicialmente, el propietario del producto) tiene control global.

## Opciones consideradas

1. **Sistema cerrado con altas por el administrador (situación previa):** máxima restricción y trazabilidad de identidad. Descartada: contradice el acceso abierto y obliga al administrador a gestionar cada alta.
2. **Acceso sin cuenta al editor, autorregistro con verificación de correo y activación automática (elegida):** cero fricción para empezar, guardado condicionado a una cuenta verificada, sin carga de aprobación. No acredita que el usuario sea policía. La verificación de correo no impide por sí sola la creación masiva de cuentas.
3. **Cuenta obligatoria para usar el editor:** simplifica la propiedad de los datos y la trazabilidad. Descartada: contradice la decisión de entrada directa sin registro.

## Decisión

Se adopta la opción 2.

- Tres perfiles: usuario sin cuenta, usuario registrado y administrador (`RF-012`).
- Registro abierto con apodo, correo, contraseña y confirmación (`RF-015`). Cuenta `PENDIENTE_VERIFICACION` hasta confirmar el enlace del correo, y activación automática sin intervención del administrador (`RF-016`).
- Inicio de sesión con apodo o correo, «Recordarme» como sesión persistente protegida y recuperación de contraseña por correo (`RF-017`, `RF-018`, `RS-007` a `RS-009`).
- El croquis de un usuario sin cuenta no se guarda en el servidor (`RN-014`). Exportar a PDF y PNG está disponible sin cuenta (`RF-023`).
- Los trabajos son propiedad de su autor. El administrador accede a todos con registro de auditoría (`RN-011`, `RS-012`).
- Un croquis no es un documento policial oficial por el mero hecho de generarse (`RN-012`).

La parte técnica de `ADR-0006` se mantiene: Spring Security, BCrypt coste 12 y el puerto abstracto `AutenticacionPort`. `ADR-0006` queda **superada parcialmente** en lo que se refiere a usuarios policiales, NIP/placa, correo institucional y roles.

## Consecuencias

**Positivas**
- Entrada inmediata al editor y una barrera de acceso mínima.
- Sin carga de aprobación para el administrador.

**Negativas y riesgos**
- Servicio accesible desde Internet y con riesgo de abuso en el registro. Las medidas (límites, CAPTCHA, caducidades) están por definir (Q6, `RS-011`).
- Se necesita un servicio de correo saliente. Su tecnología requiere un ADR propio (Q8).
- `RNF-007` (despliegue on-premise municipal) debe revisarse (Q8).
- El marco de protección de datos aplicable cambia con un público abierto y cuentas de particulares. **[por verificar]**. Requiere validación jurídica o del DPO (Q9, `docs/08-seguridad-rgpd`).
- Conservar el croquis abierto al registrarse o iniciar sesión (`RF-019`) depende de una mecánica no definida, sobre todo si la verificación del correo se hace en otro navegador o dispositivo (Q7).

**Trabajo derivado**
- Nuevo módulo `croquis` (`docs/05-arquitectura`). Su incorporación a `AGENTS.md` está pendiente de aprobación.
- Entidades `USUARIO` (ampliada), `TOKEN_CUENTA`, `SESION_PERSISTENTE`, `PROYECTO` y `CROQUIS` en `docs/03-modelo-datos`.
- Cuestiones sin resolver: Q1 a Q11 en [docs/brain/decisiones](../brain/decisiones/2026-11-04-acceso-cuentas-y-croquis.md).

## Referencias

- `docs/01-requisitos` (`RF-012`, `RF-014` a `RF-025`, `RN-009` a `RN-015`, `RS-007` a `RS-012`).
- `docs/02-casos-de-uso` (`CU-010`, `CU-012` a `CU-019`).
- [ADR-0006](0006-autenticacion-y-autorizacion.md).
