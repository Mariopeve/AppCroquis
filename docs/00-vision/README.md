---
estado: borrador
version: 1.1
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# 00 — Visión del Producto y Alcance del Sistema RVAT

## 1. Declaración de Visión y Propósito

El proyecto **RVAT (Reconstrucción Visual de Accidentes de Tráfico)** tiene como objetivo dotar al Cuerpo de la **Policía Local de Puerto Real (Cádiz)** de una solución tecnológica profesional para registrar, procesar, visualizar y reconstruir espacial y temporalmente siniestros viales a partir de los datos físicos, métricos y testimoniales recabados en el lugar del suceso.

El sistema transforma mediciones dispersas de campo (cotas métricas respecto a puntos singulares, posiciones finales de vehículos, huellas de frenada y derrape, puntos probables de contacto y testimonios) en una **escena bidimensional a escala**, dotada de **línea temporal interactiva**, capaz de animar trayectorias y comparar **hipótesis técnicas alternativas** sobre la mecánica del accidente.

> [!NOTE]
> **Actualización 2026-11-04 (decisiones del responsable del producto):** la aplicación es de **acceso abierto**. Su público principal son los agentes de policía, pero cualquier persona puede utilizarla. El modelo de acceso, las cuentas y la organización de los croquis se definen en la sección 5.3. La identidad institucional (Policía Local de Puerto Real) y el alcance de las funciones de reconstrucción frente al editor de croquis abierto están pendientes de confirmación; ver las [cuestiones abiertas](../brain/decisiones/2026-11-04-acceso-cuentas-y-croquis.md).

---

## 2. Objetivos de Negocio e Institucionales

1. **Rigor y Homogeneidad Técnica:** Estandarizar la toma y representación de croquis y evidencias métricas en los informes policiales de tráfico.
2. **Claridad Expositiva en Atestados:** Facilitar que el Instructor policial traslade a la Autoridad Judicial, Ministerio Fiscal o partes intervinientes una reconstrucción comprensible, reproducible y fundamentada.
3. **Optimización del Tiempo Policial:** Reducir el tiempo requerido para plasmar croquis cenitales precisos y contrastar hipótesis cinemáticas elementales.
4. **Trazabilidad y Garantía Procesal:** Asegurar que cada cota, hipótesis y cálculo mantenga un registro de autoría, fecha, parámetros empleados y fórmulas físicas aplicadas.

---

## 3. Límites Críticos del Dominio (Lo que la aplicación NO es)

Para garantizar la seguridad jurídica del sistema, se establecen los siguientes principios irrenunciables:

> [!IMPORTANT]
> 1. **No sustituye al Atestado Oficial:** La aplicación es una herramienta informática de apoyo técnico y documental. No reemplaza las diligencias ni el documento oficial del atestado.
> 2. **No determina culpabilidad ni responsabilidad legal:** La aplicación jamás emitirá conclusiones jurídicas, atribución de culpa o pronunciamientos sobre infracciones de forma automatizada.
> 3. **No es un simulador físico de elementos finitos ni multicuerpo:** Utiliza modelos cinemáticos clásicos, transparentes y documentados (e.g., cálculo de velocidad por longitud de huella y coeficiente de adherencia). Toda cifra obtenida tiene carácter estrictamente **orientativo** y así figura en la interfaz y en los informes generados.
> 4. **Distinción inequívoca de información:** El sistema separa de manera visual y estructurada:
>    - **Hechos constatados / medidas reales** (huellas, posición final inmovilizada, impactos visibles).
>    - **Valores calculados orientativos** (velocidad estimada con rango de incertidumbre).
>    - **Hipótesis técnicas / trayectorias asumidas** propuestas por el instructor.
> 5. **Un croquis no es un documento oficial por el mero hecho de generarse:** al ser la aplicación de acceso abierto, no se presupone que quien elabora un croquis sea agente de policía ni que el croquis tenga carácter de documento policial.

---

## 4. Stakeholders y Mapa de Actores

| Stakeholder / Actor | Rol en el Ecosistema | Interés Principal en RVAT |
|---|---|---|
| **Agente de Atestados / Tráfico** | Usuario primario de campo | Introducción ágil y estructurada de croquis, cotas fijas, vehículos y evidencias. |
| **Instructor / Responsable de Equipo** | Usuario analista | Reconstrucción cenital, definición de trayectorias en línea temporal, comparación de hipótesis y emisión del informe técnico. |
| **Jefatura de Policía Local** | Dirección policial | Control de calidad, estandarización de procedimientos y auditoría interna de diligencias. |
| **Administrador del Sistema** | Gestión de TI municipal | Control de acceso basado en roles (RBAC), auditoría, seguridad y respaldo de datos. |
| **Autoridad Judicial y Fiscalía** | Receptor externo de informes | Recepción de croquis e informes claros, legibles, con metodología científica explícita. |
| **Delegación de Protección de Datos (DPO)** | Garante normativo municipal | Asegurar el cumplimiento de RGPD, LOPDGDD y Directiva (UE) 2016/680. |
| **Usuario sin cuenta** | Usuario por defecto, público principal: agentes de policía; secundario: cualquier persona | Elaborar y exportar croquis de inmediato, sin registro. |
| **Usuario registrado** | Usuario con cuenta verificada | Guardar, editar y consultar desde cualquier dispositivo sus proyectos y croquis. |
| **Propietario del producto / Administrador** | Responsable global de la aplicación (inicialmente, el propietario del producto) | Gestionar cuentas, proyectos y croquis de todos los usuarios con trazabilidad. |

---

## 5. Alcance del Producto

### 5.1 Incluido en la Versión Inicial (Fase 1)
- **Gestión del ciclo de vida del siniestro:** Alta, edición, estados (`Borrador`, `En Análisis`, `Cerrado/Consolidado`) y vinculación unívoca al número de diligencias/atestado.
- **Configuración del escenario vial:** Tipología de vía, geometría básica (tramos rectos, cruces perpendiculares, glorietas básicas), señalización horizontal/vertical, condiciones del firme, meteorología, visibilidad e iluminación.
- **Intervinientes:** Vehículos (dimensiones a escala, tipología, masa aproximada) y personas (conductores, ocupantes, peatones, ciclistas con datos mínimos protegidos).
- **Evidencias y mediciones:** Registro de huellas de frenada, restos de proyección, posiciones finales de inmovilización y puntos probables de impacto, referenciados métricamente a puntos singulares fijos de la calzada.
- **Lienzo cenital 2D a escala:** Representación en planta con rejilla métrica, cotas, capas y posicionamiento angular de elementos.
- **Línea temporal y trayectorias cinemáticas:** Animación de la evolución temporal del suceso antes, durante y después del impacto para cada vehículo interviniente.
- **Hipótesis alternativas comparables:** Posibilidad de mantener múltiples hipótesis técnicas (e.g., Hipótesis A vs. Hipótesis B) asociadas a un mismo siniestro sin sobreescritura destructiva.
- **Cálculos cinemáticos auxiliares:** Estimación de velocidad pre-frenada con indicación obligatoria de fórmula, coeficiente de rozamiento ($\mu$), pendiente de la vía y advertencia legal de estimación orientativa.
- **Exportación de informe técnico PDF:** Documento formal con carátula institucional, croquis cenital, relación métrica, parámetros de hipótesis y cláusula de limitación pericial.
- **Auditoría inmutable y seguridad:** Trazabilidad completa de accesos, modificaciones y exportaciones.

### 5.2 Fuera de Alcance en Fase 1
- Modelado dinámico tridimensional (3D) o vistas de cabina con motor de videojuegos.
- Simulación de deformación estructural elasto-plástica de carrocerías (FEM / crash simulation).
- Importación automatizada de nubes de puntos LiDAR o fotogrametría aérea por drones.
- Integración automática bidireccional con el sistema general de gestión policial (BPM) del Ayuntamiento (se evaluará en fases posteriores).
- Aplicación nativa offline para dispositivos móviles (tablets/smartphones).

### 5.3 Modelo de Acceso, Cuentas y Organización de los Trabajos

Decisiones del responsable del producto (2026-11-04). Requisitos derivados: `RF-012` y `RF-014` a `RF-025`.

**Perfiles de acceso**

| Perfil | Cómo accede | Qué puede hacer | Qué no puede hacer |
|---|---|---|---|
| **Usuario sin cuenta** | Por defecto, directamente al editor | Crear croquis individuales, usar todas las herramientas, exportar a PDF y PNG, iniciar sesión o crear cuenta en cualquier momento | Guardar trabajos en el servidor |
| **Usuario registrado** | Cuenta con correo verificado | Gestionar su cuenta; crear, guardar y editar proyectos y croquis individuales; consultarlos desde otros dispositivos | Acceder a trabajos de otros usuarios |
| **Administrador** | Cuenta con perfil de administrador (inicialmente el propietario del producto) | Gestionar todas las cuentas y permisos; consultar, modificar y eliminar proyectos y croquis de cualquier usuario; gestionar los aspectos generales | — |

**Flujo de entrada**

```mermaid
flowchart TD
    A["Acceso a la aplicación"] --> B["Editor de croquis (sin registro obligatorio)"]
    B --> C{"¿Quiere guardar su trabajo?"}
    C -->|No| D["Sigue trabajando y puede exportar a PDF y PNG"]
    C -->|Sí| E["Iniciar sesión o crear cuenta"]
    E --> F["Cuenta verificada: guarda y conserva el croquis abierto"]
```

**Cuentas**
- El registro es abierto y gratuito, sin aprobación del administrador. Campos: usuario (apodo), correo electrónico, contraseña y confirmación de contraseña.
- La cuenta nace pendiente de verificación. Al confirmar el correo mediante el enlace recibido queda activa automáticamente. Mientras tanto, el usuario trabaja como usuario sin cuenta.
- La verificación del correo dificulta las cuentas con direcciones falsas o ajenas, pero por sí sola no impide la creación masiva de cuentas con direcciones distintas. Las medidas adicionales están pendientes de decisión.
- Verificar el correo no acredita que el usuario sea agente de policía.

**Representación del escenario**
- No se clasifica el tipo de vía (urbana, interurbana, etc.). Importa la libertad para representar la geometría del escenario: rectas, curvas, cruces, rotondas, incorporaciones, la disposición de los elementos, los vehículos y personas, las trayectorias, posiciones, impactos e indicios, y las medidas y referencias.

**Datos del accidente y organización**
- Cada croquis admite datos identificativos opcionales (expediente o referencia, fecha, lugar, descripción u observaciones), agrupados en un desplegable cerrado por defecto. Ninguno es obligatorio.
- Los trabajos se organizan en proyectos y croquis individuales.

---

## 6. Criterios de Éxito Medibles

1. **Tiempo de elaboración de croquis:** Un instructor formado reduce en al menos un **40%** el tiempo necesario para componer y acotar un croquis de accidente complejo frente a herramientas de dibujo genéricas.
2. **Claridad del informe:** El 100% de los informes emitidos incluyen de forma automatizada los supuestos, coeficientes físicos utilizados y la leyenda obligatoria de carácter orientativo.
3. **Consistencia de datos:** Eliminación de inconsistencias geométricas o temporales en trayectorias gracias a la validación de la línea temporal del sistema.
4. **Cumplimiento de auditoría:** Cada acción sobre un siniestro cerrado o en análisis queda registrada con sello de tiempo (UTC) e identidad del agente.

---

## 7. Matriz Inicial de Riesgos y Mitigación

| ID | Riesgo Identificado | Impacto | Probabilidad | Estrategia de Mitigación |
|---|---|---|---|---|
| **R-01** | Confusión judicial o pericial considerando el cálculo como peritaje oficial inapelable | Alto | Media | Inclusión forzosa en UI e informes de la advertencia técnica y legal; exposición obligatoria de fórmulas y márgenes de error. |
| **R-02** | Tratamiento no conforme de datos de carácter personal en atestados policiales | Alto | Baja | Minimización de campos personales, opción de pseudonimización y validación formal con el DPO municipal. |
| **R-03** | Sobrecarga de rendimiento en el lienzo 2D al reproducir múltiples trayectorias complejas | Medio | Media | Separación estricta entre el cálculo cinemático en servidor y el renderizado optimizado en Canvas 2D en cliente. |
| **R-04** | Discrepancia entre mediciones de campo por falta de definición del punto de referencia | Medio | Media | Exigencia en el modelo de datos de vincular toda cota a un punto singular fijo unívoco (hito, esquina, farola). |
