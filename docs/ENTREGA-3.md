# KRONO — Entrega 3

## Objetivo propuesto del Sprint 3
Completar y validar el alta de obligaciones con recordatorios y la consulta, resolución y aplazamiento de avisos, respetando Figma.

## Evidencias
- [E4PA-89](https://davidpesquera.atlassian.net/browse/E4PA-89): 51 pruebas automatizadas, lint y build correctos el 24/11/2026. [CI](https://github.com/javierfg12/KRONO/actions/runs/45435677143).
- [E4PA-93](https://davidpesquera.atlassian.net/browse/E4PA-93) y [E4PA-94](https://davidpesquera.atlassian.net/browse/E4PA-94): Listo; registro individual del recorrido cruzado no localizado.
- [E4PA-96](https://davidpesquera.atlassian.net/browse/E4PA-96): Javier comprobó el 03/12 el alta de factura futura sin importe y el rechazo de fecha pasada.
- [Figma](https://www.figma.com/design/Ma4ulIMoSkGhp06w8F0JHz/Sprint-1): comentarios docentes marcados como resueltos; falta comprobar las correcciones concretas.

## Pruebas con usuarios
El equipo confirma que realizó las pruebas del prototipo y la aplicación, sin conservar resultados individuales. No se atribuyen resultados a participantes concretos.

| Problema observado | Pantalla | Severidad propuesta | Corrección propuesta | Estado |
|---|---|---|---|---|
| Dificultad para localizar una obligación recién registrada | Lista de obligaciones | Baja | Revisar visibilidad y filtros tras alta | Sin verificar |
| Aviso de nombre vacío pese a estar rellenado (E4PA-96) | Formulario 3.1.1 | Media | Reproducir y revisar mensajes por campo | Sin verificar |

## Trazabilidad
| Jira | Figma | Código |
|---|---|---|
| E4PA-54 | 2.1, 3.1, 3.1.1, 3.3 | src/figma/FigmaApp.tsx, src/obligations/formValidation.ts, storage.ts |
| E4PA-55 | 3.2, 3.3 | src/figma/FigmaApp.tsx, src/obligations/reminders.ts |
| E4PA-56 | 2.4, 3.4 | src/figma/FigmaApp.tsx, src/obligations/reminders.ts |
| E4PA-57 | 3.4, 3.8, 3.9, 3.12, 2.8 | src/figma/FigmaApp.tsx, src/obligations/actions.ts, storage.ts |

## Retrospectivas ratificadas por el equipo
Recopilación posterior, sin fecha de reunión ni asistencia individual acreditadas.

### Sprint 1
Funcionó bien la definición visual, el diseño de los dos flujos y la organización de historias. Debíamos mejorar Foundations, componentes, variables y navegación. Acciones: revisar feedback docente y preparar implementación y pruebas.

### Sprint 2
Avanzamos en React/TypeScript, persistencia, recordatorios y pruebas automatizadas. Debíamos mejorar la documentación de resultados, la actualización de Jira y la comprobación de recorridos. Acciones: verificar ambos flujos, registrar incidencias y completar evidencias.

## Cierre
Pendiente verificar recorridos manuales, correcciones, criterios de aceptación y etiqueta v-E3. Este documento complementa los registros existentes y no certifica resultados no observados.
