# KRONO — Entrega 3 · índice de evidencias y trazabilidad

**Revisión documental:** 11/12/2026. **Tipo de documento:** consolidación verificable posterior a la congelación del código, con pendientes identificados. **No sustituye actas o pruebas no realizadas.**

> **Versión de código entregada: [v-E3](https://github.com/javierfg12/KRONO/releases/tag/v-E3)**, commit `fbbd2b967079e6b4eb14575f13dfa0f1ebf64f79`. La etiqueta permanece inmutable; este documento se añade a `main` **después** de congelar el código y por tanto NO forma parte de ese commit. Para la Sprint Review ejecutar el código de `v-E3`, no una revisión posterior de `main`.

## 1. Enlaces de la entrega

| Artefacto | Enlace | Estado verificable |
| --- | --- | --- |
| Código congelado | [GitHub v-E3](https://github.com/javierfg12/KRONO/tree/v-E3) | Etiqueta creada; commit exacto identificado. |
| Instrucciones de ejecución | [README](https://github.com/javierfg12/KRONO/blob/v-E3/README.md) | `npm ci`, `npm run dev`, Node.js 24. |
| Diseño y prototipo | [KRONO · Figma Design](https://www.figma.com/design/Ma4ulIMoSkGhp06w8F0JHz) | Pantallas App existentes; **no todas las correcciones y revalidaciones acreditadas**. |
| Evidencias en FigJam | [Entrega 3: tablas y estados](https://www.figma.com/board/IRcvopw0Lfs6D8rw5Y5nC8/Equipo-4.Proyectos-Agiles?node-id=462-1783) | Registro de octubre contrastado y plantillas E3 diferenciadas. |
| Jira | [Proyecto E4PA](https://davidpesquera.atlassian.net/jira/software/projects/E4PA/summary) | Sprint 3 con objetivo y dos historias cerradas; tareas nuevas para huecos documentales. |
| Tests técnicos congelados | [GitHub Actions del commit v-E3](https://github.com/javierfg12/KRONO/actions/runs/48585682953) | Pipeline aprobado (lint, test, build). **No es una sesión con usuarios**. |
| Protocolo de usuarios | [VALIDACION-USUARIOS.md](VALIDACION-USUARIOS.md) | Guion preparado; resultados U1/U2 sin registrar. |
| Matriz técnica previa | [PRUEBAS-Y-CRITERIOS.md](PRUEBAS-Y-CRITERIOS.md) | Casos automatizados y pasos manuales; algunos estados documentales anteriores no se han actualizado. |

## 2. Alcance, recorridos y criterios

El problema investigado en Entrega 1 fue la dispersión de fechas de cobro, renovación y caducidad; KRONO agrupa obligaciones y avisa lógicamente con antelación. El prototipo incluye **flujo 1: alta** y **flujo 2: consultar y actuar ante aviso**. La app web simula acceso y notificaciones: **no envía push reales, no tiene backend ni cancelaciones/pagos automáticos**. Los registros se guardan en `localStorage`.

### Recorridos para reproducir sobre `v-E3`

**F1:** entrada/bienvenida de primera obligación → Añadir → selección de tipo → Formulario → Antelación de aviso → Guardar → Confirmación → comprobar en Inicio/Obligaciones → recargar y verificar persistencia.

**F2:** Centro de alertas (o vista de aviso simulada) → detalle de alerta/obligación → elegir **resolver** y confirmar, o **posponer** y confirmar → verificar estado/fecha en listado y tras recargar. La vista «Aviso Push» representa una notificación en bloqueo, no un push del sistema operativo.

**Criterio para declarar ambos «recorribles sin bloqueos»:** prueba manual observada con versión identificada, fecha, dispositivo/navegador, pasos, resultados, capturas e incidencias. La integración automatizada por sí sola no prueba esa condición; el registro manual está pendiente de completar.

### Matriz de trazabilidad

| Historia Jira | Necesidad / criterio | Pantallas Figma (App) | Implementación versionada | Evidencias y límite |
| --- | --- | --- | --- | --- |
| [E4PA-54](https://davidpesquera.atlassian.net/browse/E4PA-54), [E4PA-96](https://davidpesquera.atlassian.net/browse/E4PA-96) | Añadir obligación con datos válidos; impedir fecha pasada; persistir | **2.0** Inicio → **2.1** Añadir → **3.1** Formulario/**3.1.1** error → **3.3** Confirmación | [FigmaApp.tsx](../src/figma/FigmaApp.tsx), [formValidation.ts](../src/obligations/formValidation.ts), [storage.ts](../src/obligations/storage.ts) | Tests [formValidation.test.ts](../src/obligations/formValidation.test.ts), [flow.integration.test.ts](../src/obligations/flow.integration.test.ts) + CI. **Recorrido manual no documentado**. |
| [E4PA-55](https://davidpesquera.atlassian.net/browse/E4PA-55), [E4PA-97](https://davidpesquera.atlassian.net/browse/E4PA-97) | Elegir antelación, previsualizar fecha, conservar selección | **3.2** Antelación → **3.3** Confirmación | [FigmaApp.tsx](../src/figma/FigmaApp.tsx), [flowLogic.ts](../src/figma/flowLogic.ts), [reminders.ts](../src/obligations/reminders.ts) | Tests [reminders.test.ts](../src/obligations/reminders.test.ts), [flowLogic.test.ts](../src/figma/flowLogic.test.ts) + CI. **Selección UI/casos manuales sin acta**. |
| [E4PA-56](https://davidpesquera.atlassian.net/browse/E4PA-56) | Acceder a detalle desde aviso y revisar datos | **2.4** Aviso Push (simulado), **4.0/4.1** Alertas, **3.4** Detalle | [FigmaApp.tsx](../src/figma/FigmaApp.tsx), [ScreenView.tsx](../src/figma/ScreenView.tsx) | En Figma existen enlaces desde 2.4 y navegación de alertas; **no equivale a push real**. Retest externo sin acta. |
| [E4PA-57](https://davidpesquera.atlassian.net/browse/E4PA-57), [E4PA-88](https://davidpesquera.atlassian.net/browse/E4PA-88) | Resolver o posponer y persistir, con confirmación | **3.4** Detalle → **3.8** Resuelta o **3.9/3.12** Posponer/Aplazado; **2.8** Completadas | [FigmaApp.tsx](../src/figma/FigmaApp.tsx), [actions.ts](../src/obligations/actions.ts), [storage.ts](../src/obligations/storage.ts) | [actions.test.ts](../src/obligations/actions.test.ts), [flow.integration.test.ts](../src/obligations/flow.integration.test.ts) + CI. **Incidencia del margen de aplazamiento del prototipo sin corrección acreditada**. |
| [E4PA-84–89](https://davidpesquera.atlassian.net/browse/E4PA-89) | Persistencia, formulario, avisos lógicos, listado, acciones y pruebas | Pantallas indicadas arriba | `src/obligations/` y `src/figma/` | CI aprobada en `v-E3`. La [matriz previa](PRUEBAS-Y-CRITERIOS.md) distingue los casos automáticos de las pruebas manuales que faltan. |

**Precisión metodológica:** Las historias de diseño Sprint 1 tienen criterios de *prototipo*, no pruebas de persistencia real; las de desarrollo Sprint 2/3 incorporan validaciones y código. Los estados «Listo» de Jira no sustituyen evidencia de aceptación observada por criterio.

## 3. Registro del prototipo: Fase 5 (octubre) ≠ Entrega 3 (noviembre)

En el [FigJam original](https://www.figma.com/board/IRcvopw0Lfs6D8rw5Y5nC8/Equipo-4.Proyectos-Agiles?node-id=209-1655) figuran **7 incidencias** de 21–22 de octubre (2 graves, 2 medias, 3 leves). La sección nueva de **Entrega 3** incluye copia interpretada con pantalla, severidad, corrección y estado comprobado en el Figma actual. **No se han inventado resultados del recorrido cruzado del 19/11 ni de dos usuarios externos.**

| N.º | Pantalla | Severidad | Hallazgo anterior | Comprobación documental actual |
| --- | --- | --- | --- | --- |
| 1 | 3.1 | Leve | Fecha sin aclarar | Campo «Fecha de vencimiento» visible en Figma; **retest no documentado**. |
| 2 | 3.9 | Media | Opciones de aplazar más allá del vencimiento | Opciones estáticas 1 día/3 días/1 semana/1 mes; **corrección sin acreditar**. |
| 3 | 4.1 | Grave | Falta confirmación de acción | Existe enlace a confirmación al resolver; **revisar todos los caminos/retest**. |
| 4 | 2.8 | Leve | Icono de lupa confuso | **Revisión específica no acreditada**. |
| 5 | 6.0 | Grave | Resumen económico inaccesible | En Inicio 2.0 existe enlace 2.0 → 6.0; **retest no documentado**. |
| 6 | 4.2 | Leve | Historial sin grupos de prioridad/fecha | 4.2 muestra grupo «Anteriores»; **corrección sin acreditar**. |
| 7 | 2.4 | Media | Push debería presentarse en bloqueo | Pantalla 2.4 muestra aviso en bloqueo; **push de SO fuera de alcance y retest ausente**. |

**Pendiente de Entrega 3:** acta y observaciones *reales* del recorrido cruzado (19 nov) y de U1/U2 externos en prototipo, con fecha, tareas, pantalla, gravedad, corrección y retest. Registrarlas en la segunda tabla de [FigJam E3](https://www.figma.com/board/IRcvopw0Lfs6D8rw5Y5nC8/Equipo-4.Proyectos-Agiles?node-id=462-1783). Tarea: [E4PA-108](https://davidpesquera.atlassian.net/browse/E4PA-108).

## 4. Registro del test de la aplicación (dos usuarios)

**Sin ejecutar o sin resultados documentados** según el protocolo de GitHub. No es correcto presentar las pruebas automatizadas como dos usuarios externos.

| Participante | Fecha | Versión | Tareas y resultado observado | Pantalla / problema / severidad | Corrección y retest |
| --- | --- | --- | --- | --- | --- |
| U1 | Sin registrar | `v-E3` (por comprobar) | Sin registrar (alta, consulta, posponer, resolver, alertas) | Sin incidencias acreditadas | Pendiente |
| U2 | Sin registrar | `v-E3` (por comprobar) | Sin registrar (alta, consulta, posponer, resolver, alertas) | Sin incidencias acreditadas | Pendiente |

Completar en la tercera tabla de [FigJam E3](https://www.figma.com/board/IRcvopw0Lfs6D8rw5Y5nC8/Equipo-4.Proyectos-Agiles?node-id=462-1783). Tarea: [E4PA-109](https://davidpesquera.atlassian.net/browse/E4PA-109).

### Corrección de navegación verificada en Figma (auditoría 11/12)

Se detectó que el botón **«Siguiente»** de **3.1 Formulario** saltaba directamente a **3.3 Confirmación**, omitiendo **3.2 Antelación**. Se corrigió su conexión en la página `App` del archivo de diseño: destino del nodo `246:402` cambiado de `147:701` a `147:666`. El grafo se volvió a leer y mostró completo **Inicio → Añadir → Formulario → Antelación → Confirmación → Inicio**. También se confirmaron las rutas de Resolver y Posponer desde 2.4 Aviso Push por sus respectivas confirmaciones. **Esto es una comprobación técnica de conexiones, no un test con usuarios externos.** Tarea [E4PA-116](https://davidpesquera.atlassian.net/browse/E4PA-116), marcada «Listo» con el cambio y su comprobación documentados. No hubo cambios de apariencia.

## 5. Jira y criterios de la profesora

**Sprint 3:** existe y está cerrado en Jira; objetivo: implementar y validar las dos historias del **flujo de alta** (E4PA-96, E4PA-97). El segundo flujo (gestión de avisos) queda vinculado a E4PA-56/57 y E4PA-87/88. No confundir «dos historias» del flujo 1 con «dos flujos» del producto.

**Correcciones:** [E4PA-110](https://davidpesquera.atlassian.net/browse/E4PA-110) recopila las incidencias del prototipo y feedback docente (sitemap, acceso, variables, Foundations y componentes). Para facilitar trazabilidad por problema se han abierto las tareas **[E4PA-112](https://davidpesquera.atlassian.net/browse/E4PA-112) (3.9, límites de aplazamiento), [E4PA-113](https://davidpesquera.atlassian.net/browse/E4PA-113) (2.8, lupa), [E4PA-114](https://davidpesquera.atlassian.net/browse/E4PA-114) (4.2, historial) y [E4PA-115](https://davidpesquera.atlassian.net/browse/E4PA-115) (4.1, confirmación)**, todas pendientes de verificación. Los comentarios de Carmen **no se tocan** sin autorización y «resuelto» no se deduce de su estado.

**Trazabilidad/aceptación:** [E4PA-111](https://davidpesquera.atlassian.net/browse/E4PA-111) relaciona historias, pantallas, código y verificaciones pendientes. Hay que repetir las pruebas tras cada corrección afectada.

### Retrospectivas de Sprint 1 y Sprint 2

**Fuente:** [E4PA-107](https://davidpesquera.atlassian.net/browse/E4PA-107), recopilación posterior: el issue figura «Listo», **sin fechas ni asistencia originales acreditadas**. Lo siguiente es resumen posterior del equipo, **no acta contemporánea de una reunión demostrada**.

- **Sprint 1 (resumen posterior):** avances en identidad visual, Foundations, componentes y dos flujos. Mejoras: coherencia de variables, componentes y navegación. Acción: revisar feedback docente y preparar implementación.
- **Sprint 2 (resumen posterior):** React/TypeScript, almacenamiento, avisos y CI. Mejoras: documentar resultados manuales, correcciones, recorrido cruzado y tests de usuarios. Acción: vincular pruebas con criterios y repetir casos afectados.

Las retrospectivas originales o su reconstrucción **ratificada y fechada** por el equipo deben incorporarse a Jira si la profesora exige actas. No atribuir fecha, asistentes ni acuerdos que no se puedan acreditar.

## 6. Checklist de cierre (sin inventar pruebas)

- [x] Repositorio y README reproducible.
- [x] Versión de código congelada con tag `v-E3`.
- [x] Sprint 3 con objetivo e historias registradas.
- [x] Pruebas automáticas de la versión etiquetada en CI.
- [x] Tablas editables de seguimiento creadas en FigJam **debajo** del registro original, que permanece intacto.
- [ ] Recorrido cruzado 19/11 con acta real y dos usuarios externos en prototipo.
- [ ] Test real de aplicación con U1 y U2 y severidades/correcciones.
- [ ] Confirmar cambios del prototipo derivados del feedback de Entrega 2 y su retest.
- [ ] Ejecutar manualmente F1 y F2 sobre `v-E3` con resultados observados.
- [ ] Revisar aceptación por cada historia cerrada, vincular tests reales.
- [ ] Actas originales de retrospectivas o reconstrucción verificada por el equipo.

**Importante para la evaluación:** Este documento da trazabilidad y transparencia; **no convierte requisitos pendientes en realizados**. Cualquier corrección de código posterior a `v-E3` se aplica a Sprint 4 o una versión nueva, pero no altera la versión congelada sin decisión explícita del equipo y de la docente.
