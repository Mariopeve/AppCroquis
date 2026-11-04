---
id: OP-USU-005
nombre: Gestionar Cuenta Propia
modulo: es.puertoreal.rvat.usuario
caso_de_uso: CU-017
estado: borrador
version: 1.0
actualizado: 2026-11-04
---

# OP-USU-005: Gestionar Cuenta Propia

> [!NOTE]
> Contrato provisional. El alcance de `RF-024` está **[por definir]**. Solo se fija la consulta; las operaciones de modificación se añadirán al cerrar el alcance.

## 1. Identificación y Propósito
- **Identificador:** OP-USU-005
- **Nombre:** Gestionar Cuenta Propia
- **Propósito:** Permitir al usuario registrado consultar y gestionar los datos de su propia cuenta.
- **Caso de Uso:** CU-017.
- **Módulo Responsable:** `es.puertoreal.rvat.usuario`.
- **Firma de Servicio Prevista:**
  ```java
  public CuentaDTO consultarCuentaPropia(UsuarioAutenticado usuario);
  // Operaciones de modificación: pendientes (RF-024)
  ```

---

## 2. Parámetros de Entrada
Únicamente el usuario autenticado. Las operaciones de modificación quedan **[por definir]**.

---

## 3. Precondiciones y Validaciones
- El usuario está autenticado con una cuenta `ACTIVA`.
- Un usuario solo opera sobre su propia cuenta (`RS-010`).
- Cualquier cambio de correo requeriría nueva verificación (`RF-016`) y respeta `RN-010`.

---

## 4. Resultado Esperado
- `CuentaDTO` con `nombreUsuario`, `email`, `creadoEn`. Nunca se devuelve el hash.

---

## 5. Errores de Negocio Posibles
- `AccesoDenegadoException`.
- `NombreUsuarioDuplicadoException`, `CorreoDuplicadoException` (cuando se definan las modificaciones).

---

## 6. Autorización, Transacción y Auditoría
- **Perfiles autorizados:** `REGISTRADO` y `ADMINISTRADOR` sobre su propia cuenta.
- **Límites transaccionales:** `@Transactional` (en operaciones de escritura).
- **Auditoría:** `OP-AUD-001` con `GESTION_USUARIO` en cada modificación.
