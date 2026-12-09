---
id: CU-006
nombre: Definir y Reproducir Secuencia Temporal
actor_principal: Instructor / Responsable
actores_soporte: Agente de Atestados
estado: borrador
version: 1.0
actualizado: 2026-10-30
---

# CU-006: Definir y Reproducir Secuencia Temporal

## 1. Identificación y Objetivo
- **Identificador:** CU-006
- **Nombre:** Definir y Reproducir Secuencia Temporal
- **Objetivo:** Definir para cada vehículo interviniente una trayectoria cinemática compuesta por puntos clave en el tiempo ($t_0, t_1, \dots, t_n$) con posición, orientación y velocidad, y reproducir de forma animada e interactiva la secuencia del accidente en el lienzo 2D.
- **Actor Principal:** Instructor / Responsable.
- **Actores de Soporte:** Agente de Atestados.

---

## 2. Precondiciones y Disparadores
- **Precondiciones:**
  1. Existe un croquis o escena 2D configurado con al menos dos vehículos o un vehículo y un peatón (`CU-005`).
  2. Existe una hipótesis técnica activa.
- **Disparador:**
  - El Instructor pulsa sobre el panel inferior **"Línea Temporal / Animación"** del editor de reconstrucción.

---

## 3. Flujo Principal de Éxito
1. El sistema despliega en la parte inferior del lienzo el control de la línea de tiempo:
   - Barra de tiempo graduada en segundos y décimas de segundo (e.g. de $t = -3.0\text{ s}$ [fase previa] a $t = 0.0\text{ s}$ [contacto/impacto] y $t = +2.0\text{ s}$ [fase post-impacto y reposo]).
   - Pistas temporales separadas por cada vehículo interviniente (`V1`, `V2`).
   - Botonera de reproducción: `Play`, `Pausa`, `Rebobinar`, `Paso a paso (+0.1 s)`, selector de velocidad de reproducción ($0.25\times, 0.5\times, 1.0\times$).
2. El Instructor sitúa el cabezal de tiempo en un instante concreto (e.g., $t = -2.5\text{ s}$) y mueve el vehículo en el lienzo a su posición estimada previa, fijando un **Punto Clave (Keyframe)**.
3. El sistema registra las coordenadas ($X, Y$), el rumbo ($\theta$) y la velocidad estimada ($v$) en dicho instante.
4. El Instructor repite el proceso para los instantes críticos:
   - Inicio de percepción / maniobra evasiva o frenada.
   - Instante exacto de colisión / impacto ($t = 0.0\text{ s}$).
   - Fin de proyección y detención en posición final de inmovilización.
5. El sistema calcula la interpolación cinemática suave entre los puntos clave para cada vehículo, asegurando que los tiempos sean estrictamente crecientes (`RN-005`).
6. El Instructor pulsa el botón **"Play"**.
7. El sistema anima simultáneamente todos los vehículos en el lienzo 2D con una tasa mínima de refresco de 50 FPS (`RNF-002`), mostrando el vector de avance y permitiendo apreciar visualmente la aproximación mutua, el ángulo de colisión y la trayectoria post-impacto.
8. El Instructor puede pausar en cualquier instante exacto para analizar distancias relativas o visibilidad entre conductores.
9. El Instructor pulsa **"Guardar Trayectorias"**.
10. El sistema persiste la colección de puntos de trayectoria en la hipótesis activa y emite una traza en auditoría.

---

## 4. Flujos Alternativos

### FA-1: Ajuste Fino de Velocidades entre Puntos Clave
1. El Instructor hace doble clic sobre un tramo de trayectoria entre dos instantes $t_a$ y $t_b$.
2. El sistema muestra la velocidad media resultante ($v = \Delta d / \Delta t$).
3. Si el usuario modifica la velocidad deseada, el sistema reajusta automáticamente el tiempo del instante de llegada $t_b$ para mantener la consistencia física.

---

## 5. Flujos de Excepción

### FE-1: Incoherencia Temporal en Puntos de Trayectoria
- **Paso 5:** El usuario intenta registrar un punto de trayectoria con un tiempo inferior o igual al punto anterior para el mismo vehículo.
- **Acción:** El sistema rechaza el punto en cumplimiento de `RN-005` y notifica: *"Los instantes de tiempo en una trayectoria deben ser estrictamente crecientes"*.

### FE-2: Aceleración / Deceleración Físicamente Imposible
- **Paso 5:** Los puntos clave definidos implican una deceleración superior a la adherencia máxima teórica del asfalto (e.g., $a > 12\text{ m/s}^2$ sin impacto físico).
- **Acción:** El sistema resalta el tramo en color ámbar de advertencia: *"Aviso cinemático: La deceleración calculada ($14.2\text{ m/s}^2$) supera la capacidad física ordinaria de frenada del vehículo sin impacto"*. El instructor puede justificar la anomalía o corregir el intervalo de tiempo.

---

## 6. Postcondiciones
- **Éxito:** La hipótesis de reconstrucción contiene la secuencia temporal completa y reproducible de los intervinientes.
- **Fallo:** Las trayectorias previas no se alteran.

---

## 7. Trazabilidad
- **Requisitos Relacionados:** `RF-008`, `RNF-002`, `RN-005`.
- **Entidades de Dominio:** `Hipotesis`, `Trayectoria`, `PuntoTrayectoria`, `Vehiculo`.
- **Contratos de Operación:** `OP-REC-002` (Actualizar Trayectoria Temporal).
- **Criterios de Aceptación:**
  1. La animación se reproduce de forma continua y sincronizada para todos los vehículos de la hipótesis.
  2. Es posible pausar e inspeccionar el estado geométrico de la escena en cualquier milisegundo de la secuencia.
