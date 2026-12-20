# KRONO — Entrega 4 · índice de evidencias y estado verificable

**Revisión documental:** 20/12/2026  
**Estado:** consolidación de las evidencias disponibles. Este documento no acredita por sí solo el envío académico ni convierte tareas pendientes en terminadas.

## 1. Artefactos y accesos

| Artefacto | Enlace | Alcance |
| --- | --- | --- |
| Aplicación pública | [KRONO en Cloudflare Pages](https://krono-equipo4.pages.dev/) | Aplicación web publicada; el acceso y los avisos están simulados. |
| Caso de estudio | [Figma Slides · Caso de estudio](https://www.figma.com/slides/UHuUdNWLB8zCi0x5vwqWzQ) | Investigación, proceso, diseño, incidencias, estado de Sprint 4 y aprendizajes. |
| Defensa | [Figma Slides · Defensa KRONO](https://www.figma.com/slides/CJSBCyactEDUr41KpRZ6vF) | Exposición, reparto y demostración final con QR a la app. |
| Diseño | [Figma Design · App](https://www.figma.com/design/Ma4ulIMoSkGhp06w8F0JHz?node-id=29-60) | Foundations, Componentes y App. |
| Pruebas de prototipo | [FigJam · Entrega 3](https://www.figma.com/board/IRcvopw0Lfs6D8rw5Y5nC8/Equipo-4.Proyectos-Agiles?node-id=462-1783) | Registro de incidencias, gravedad y seguimiento. |
| Verificación de app | [FigJam · Entrega 4](https://www.figma.com/board/IRcvopw0Lfs6D8rw5Y5nC8/Equipo-4.Proyectos-Agiles?node-id=565-1959) | Capturas de los recorridos y evidencias visuales. |
| Jira | [Proyecto E4PA](https://davidpesquera.atlassian.net/jira/software/projects/E4PA/summary) | Tareas, estados y criterios de aceptación. |
| Código | [GitHub · KRONO](https://github.com/javierfg12/KRONO) | Repositorio y documentación técnica. |
| Matriz de pruebas | [PRUEBAS-Y-CRITERIOS.md](PRUEBAS-Y-CRITERIOS.md) | CI, QA manual del 19/12 y cobertura pendiente. |
| Protocolo de usuarios | [VALIDACION-USUARIOS.md](VALIDACION-USUARIOS.md) | Guion preparado; no hay sesiones U1/U2 registradas. |
| Snapshot Entrega 3 | [ENTREGA-3.md](ENTREGA-3.md) | Histórico del 11/12; se mantiene intacto. |
| CI | [GitHub Actions · 49312329512](https://github.com/javierfg12/KRONO/actions/runs/49312329512) | Ejecución satisfactoria del 14/12/2026. |

## 2. Alcance del producto

La página App de Figma contiene 45 marcos. En React se integraron las 40 pantallas originales de Figma y se añadieron dos vistas funcionales: el registro guiado de la primera obligación y la configuración de antelación personalizada. No debe describirse el proyecto como 45 pantallas independientes implementadas en React.

La aplicación utiliza React, TypeScript y Vite. Los registros se guardan en localStorage; no existe backend ni sincronización entre dispositivos. El MVP no realiza pagos ni cancelaciones y no envía notificaciones push reales. La pantalla de aviso representa el comportamiento dentro del prototipo, no un envío del sistema operativo.

La URL raíz se probó sin parámetros de entrada y mostró Splash → Login. Para la comprobación se creó una cuenta ficticia con datos locales, sin utilizar credenciales reales.

## 3. Verificación automatizada

- **Commit de código verificado por la CI del 14/12:** [9e27203](https://github.com/javierfg12/KRONO/commit/9e27203047b9f122efb63c4c72851c89c6caee8b), 14/12/2026.
- **GitHub Actions:** ejecución [49312329512](https://github.com/javierfg12/KRONO/actions/runs/49312329512), completada con éxito.
- **Resultado:** 7 archivos de test y 66/66 pruebas aprobadas; lint y build correctos.
- **Riesgos observados en esa ejecución:** npm ci reportó 10 vulnerabilidades (9 moderadas y 1 crítica). Vite terminó el build, pero avisó de un chunk superior a 500 kB. No consta una auditoría posterior que acredite su resolución.

El commit de main y la ejecución de CI no demuestran qué SHA está sirviendo Cloudflare Pages. El SHA de producción sigue pendiente de confirmación.

## 4. QA manual de F1/F2 · 19/12/2026

Se repitió un escenario básico con datos ficticios sobre la URL pública:

1. Apertura de la URL raíz, sin parámetros: Splash → Login.
2. Alta de una suscripción de prueba llamada Netflix, importe 10 € y vencimiento 30/12/2026.
3. Configuración de 7 días de antelación; fecha lógica del aviso: 23/12/2026.
4. Guardado correcto, confirmación y obligación visible en Inicio.
5. Apertura del detalle de la alerta y aplazamiento de un día.
6. Resolución de la obligación: estado Completada y centro de alertas sin pendientes.

**Alcance real:** el escenario básico de alta, cálculo de aviso, aplazamiento de un día y resolución se completó correctamente. No acredita todos los casos de la matriz (formulario vacío, fecha pasada, todas las opciones de aplazamiento, persistencia tras recarga o activación de avisos en distintas fechas) ni sustituye una prueba con usuarios externos.

En [FigJam · Entrega 4](https://www.figma.com/board/IRcvopw0Lfs6D8rw5Y5nC8/Equipo-4.Proyectos-Agiles?node-id=565-1959) se reunieron 15 capturas tomadas el 15/12. La repetición manual del 19/12 queda descrita en [E4PA-125](https://davidpesquera.atlassian.net/browse/E4PA-125). Las capturas del 15/12 y la repetición del 19/12 son evidencias distintas; no deben presentarse como una única sesión.

## 5. Incidencias del prototipo · registro de octubre

El recorrido de aula del 21–22/10 registró siete incidencias: dos graves, dos medias y tres leves. David realizó los flujos y el equipo observó y registró los tropiezos; no fue un test externo.

| Incidencia | Gravedad | Estado documentado |
| --- | --- | --- |
| 3.1 · Fecha | Leve | Etiqueta de vencimiento aclarada en Figma; retest pendiente. |
| 3.9 · Posponer | Media | Límite del aplazamiento no verificado; puede superar el vencimiento. |
| 4.1 · Confirmación | Grave | Modal parcial; falta retest. |
| 2.8 · Búsqueda | Leve | Lupa confusa; mejora sin verificación. |
| 6.0 · Resumen | Grave | Acceso desde Inicio añadido; retest pendiente. |
| 4.2 · Historial | Leve | Agrupación por prioridad/fecha pendiente. |
| 2.4 · Aviso push | Media | Representado en el prototipo; no existe push real del sistema en el MVP. |

Las mejoras posteriores del 3/12 (primera obligación guiada y antelación personalizada de 1–3650 días) se implementaron y verificaron como mejoras adicionales. Jira las agrupa en [E4PA-116](https://davidpesquera.atlassian.net/browse/E4PA-116) (C-08) y [E4PA-121](https://davidpesquera.atlassian.net/browse/E4PA-121); no existe un ticket individual por cada uno de los siete hallazgos.

## 6. Estado de Jira · consulta del 20/12/2026

| Tarea | Estado observado | Lectura documental |
| --- | --- | --- |
| [E4PA-120](https://davidpesquera.atlassian.net/browse/E4PA-120) · Test de la app | Listo | La evidencia acredita QA manual básico F1/F2, no las sesiones con dos usuarios externos que exige su descripción. |
| [E4PA-121](https://davidpesquera.atlassian.net/browse/E4PA-121) · Correcciones Figma/app | Listo | Se registran las mejoras de primera obligación y antelación personalizada. No equivale al retest completo de todas las incidencias. |
| [E4PA-123](https://davidpesquera.atlassian.net/browse/E4PA-123) · Caso de estudio y defensa | En curso | Las presentaciones están preparadas; falta acreditar ensayo cronometrado y aprobación del reparto por el equipo. |
| [E4PA-125](https://davidpesquera.atlassian.net/browse/E4PA-125) · URL, defensa y retrospectiva | En curso | La URL y los recorridos se comprobaron; siguen pendientes SHA de producción, aviso docente, turno/ensayo y validación de retrospectivas. |
| [E4PA-126](https://davidpesquera.atlassian.net/browse/E4PA-126) · Repositorio y Entrega 4 | En curso | El repositorio y la CI están identificados; falta confirmar despliegue, documentación final y recepción de la entrega. |

**Desajuste que conviene conservar visible:** [E4PA-89](https://davidpesquera.atlassian.net/browse/E4PA-89) figura «Listo» desde el 24/11, pero su criterio de aceptación incluye resultados observados para campos incompletos, fecha pasada, persistencia y coherencia Figma/código. La evidencia disponible no demuestra el cierre completo de todos esos casos. No se cambia el estado de Jira por esta consolidación documental.

## 7. Retrospectivas y versión de Entrega 3

- [E4PA-107](https://davidpesquera.atlassian.net/browse/E4PA-107) contiene síntesis posteriores de Sprint 1 y Sprint 2, sin actas originales fechadas ni asistencia acreditada.
- No se ha localizado acta de Sprint 3.
- La retrospectiva de Sprint 4 sigue siendo una propuesta pendiente de validación del equipo; no se presenta como reunión celebrada.
- La etiqueta [v-E3](https://github.com/javierfg12/KRONO/tree/v-E3) permanece congelada. docs/ENTREGA-3.md se conserva como snapshot histórico del 11/12; no se reescribe para aparentar que la evidencia posterior formaba parte de Entrega 3.
- El commit 9e27203, posterior a la congelación de v-E3, corresponde al código probado por la CI del 14/12; no debe confundirse con el SHA del despliegue de producción.

## 8. Pendientes reales para el cierre completo

- [ ] Realizar y documentar sesiones reales con dos usuarios externos (U1/U2), con tareas, observaciones y consentimiento.
- [ ] Retestar las incidencias pendientes y registrar resultados; el push real queda fuera del alcance del MVP.
- [ ] Completar los casos manuales que no cubrió el escenario del 19/12: formulario vacío, fecha pasada, persistencia tras recarga, otras opciones de aplazamiento y activación lógica de avisos.
- [ ] Confirmar el SHA exacto publicado en Cloudflare Pages y relacionarlo con la ejecución de CI.
- [ ] Revisar las 10 vulnerabilidades reportadas y el aviso de chunk superior a 500 kB.
- [ ] Verificar el aviso docente exacto, el turno oficial y el ensayo de 15 minutos.
- [ ] Validar la retrospectiva S4 con fecha, asistentes, facilitador y acuerdos reales; recuperar o verificar el acta de S3 si existe.
- [ ] Acreditar la recepción/envío de Entrega 4.

**Criterio de honestidad documental:** esta página consolida lo que sí está respaldado y deja identificados los huecos. No se inventan usuarios, reuniones, retests, SHA de producción ni confirmaciones de entrega. Los comentarios de Carmen y sus estados no se modifican.
