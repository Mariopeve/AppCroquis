---
estado: borrador
version: 1.1
actualizado: 2026-11-04
responsable: Lead Software Architect & Technical Documentation Lead
---

# 09 — Glosario Oficial del Dominio de Reconstrucción de Accidentes

Este glosario formaliza los términos técnicos y policiales utilizados en RVAT para unificar conceptos entre los agentes de la Policía Local de Puerto Real y la especificación de software.

| Término | Definición Técnica y Operativa en RVAT | Referencia / Fuente |
|---|---|---|
| **Siniestro** | Accidente o evento de tráfico investigado por la Policía Local que da lugar a diligencias judiciales o administrativas. Agregado raíz en RVAT. | Ley sobre Tráfico y Seguridad Vial (RDL 6/2015). |
| **Atestado** | Documento oficial de investigación y conclusiones instruido por la policía judicial/local para su remisión al Juzgado de Guardia o Fiscalía. RVAT **no lo sustituye**, actúa como soporte croquístico y técnico. | Ley de Enjuiciamiento Criminal (Art. 292 y ss.). |
| **Diligencias** | Número único anual de registro del procedimiento policial (e.g. `2026/00142-AT`). | Registro interno Policía Local Puerto Real. |
| **Interviniente** | Vehículo, peatón o elemento activo directamente involucrado en la dinámica del siniestro. | Manual de Investigación de Accidentes de Tráfico (DGT). |
| **Punto de Referencia (PR)** | Elemento físico inmutable en la calzada (farola numerada, arqueta, arista de edificio, hito) a partir del cual se toman las cotas ortogonales de todas las evidencias. | Técnica policial de acotación métrica. |
| **Cota Métrica** | Medida física en metros ($X, Y$) tomada desde un punto de referencia para fijar la posición inequívoca de una prueba en el croquis. | Metrología legal y topografía de accidentes. |
| **Huella de Frenada** | Marca longitudinal continua dejada sobre el pavimento por el neumático cuando las ruedas quedan bloqueadas o en deceleración crítica. Utilizada para el cálculo orientativo de velocidad. | Manual de Reconstrucción de Accidentes (Centro Zaragoza / Cesvimap). |
| **Huella de Derrape / Aceleración** | Marca con estriaciones transversales u oblicuas producida cuando el neumático pierde adherencia lateral o patina por exceso de tracción. | Cinemática vial aplicada. |
| **Punto Probable de Impacto (PPI)**| Ubicación geométrica estimada donde se produjo el contacto inicial físico entre vehículos o vehículo-peatón. | Dinámica de colisiones. |
| **Posición Final de Inmovilización**| Posición y orientación en reposo absoluto en la que quedan los vehículos y restos tras el suceso. | Inspección técnico-ocular policial. |
| **Hipótesis de Reconstrucción** | Versión técnica fundamentada que propone una secuencia cinemática concreta sobre cómo ocurrieron los hechos. Admite versiones alternativas independientes. | Metodología de análisis de accidentes. |
| **Usuario sin cuenta** | Perfil por defecto. Accede al editor sin registrarse, crea y exporta croquis, pero no puede guardarlos en el servidor. | Decisión de producto 2026-11-04 (`RF-014`). |
| **Usuario registrado** | Perfil con cuenta activa (correo verificado). Guarda y gestiona sus proyectos y croquis y solo accede a los suyos. | Decisión de producto 2026-11-04 (`RF-012`). |
| **Cuenta pendiente de verificación** | Cuenta creada cuyo correo aún no se ha confirmado. No puede guardar trabajos; usa el editor como usuario sin cuenta. | `RF-016`, `RN-009`. |
| **Croquis individual** | Croquis guardado que no pertenece a ningún proyecto. | `RF-020`. |
| **Proyecto** | Contenedor de croquis de un usuario registrado. Si agrupa fases de un mismo accidente: pendiente (Q3). | `RF-021`. |
| **Sesión persistente** | Sesión que se mantiene iniciada mediante la casilla «Recordarme», con token revocable y sin guardar la contraseña en el navegador. | `RS-009`. |
| **Coeficiente de Rozamiento ($\mu$)** | Parámetro adimensional que cuantifica la adherencia entre el neumático y el pavimento en función del tipo de superficie y su estado (seco, mojado). | Criterio técnico policial / Tablas Baker-Fricke. |
