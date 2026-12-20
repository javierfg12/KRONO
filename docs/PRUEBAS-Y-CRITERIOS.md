# KRONO · Matriz de aceptación técnica y evidencias

**Revisión inicial:** 24/11/2026  
**Última actualización:** 20/12/2026  
**Alcance:** aplicación React en GitHub, distinto del prototipo interactivo de Figma.

> Regla de calidad: un caso no es «aprobado» hasta ejecutar la prueba y conservar el resultado observado. Un test escrito constituye un caso preparado, no una ejecución aprobada.

| Jira | Caso | Resultado esperado | Evidencia disponible | Verificación |
|---|---|---|---|---|
| E4PA-84 | Añadir obligación válida con y sin importe | Guarda campos e identificador único | obligations.test.ts | CI 14/12: 66/66 pruebas aprobadas |
| E4PA-84 | Recargar datos desde almacenamiento | Conserva registros, estados y fechas; no duplica ID | obligations.test.ts | CI 14/12: 66/66 pruebas aprobadas |
| E4PA-85 | Campos obligatorios vacíos | Señala nombre/fecha junto al campo | formValidation.test.ts, App.tsx | CI 14/12: 66/66; revisión visual de casos negativos pendiente |
| E4PA-85 | Fecha anterior a hoy o inválida | Impide continuar sin guardar | formValidation.test.ts, App.tsx | CI 14/12: 66/66; revisión visual de casos negativos pendiente |
| E4PA-85 | Alta correcta | Guarda y presenta pantalla de confirmación | App.tsx, flow.integration.test.ts | CI 14/12: 66/66; QA básico F1 el 19/12, cobertura completa pendiente |
| E4PA-86 | Antelación 1/3/7 días | Calcula vencimiento menos antelación | reminders.test.ts | CI 14/12: 66/66 pruebas aprobadas |
| E4PA-86 | Cambio de mes/año/bisiesto | Calcula fechas válidas en UTC | obligations.test.ts, reminders.test.ts | CI 14/12: 66/66 pruebas aprobadas |
| E4PA-86 | Aviso configurado en el pasado | Advierte y considera hoy como disparo lógico | reminders.test.ts, App.tsx | CI 14/12: 66/66 pruebas aprobadas |
| E4PA-87 | Inicio y listado | Muestran obligaciones guardadas con sus estados | App.tsx | QA básico F1/F2 parcial el 19/12; variantes y persistencia tras recarga pendientes |
| E4PA-87 | Apertura y vuelta desde detalle | Muestra datos de la obligación y vuelve conservando almacenamiento | App.tsx | QA básico F1/F2 parcial el 19/12; variantes y persistencia tras recarga pendientes |
| E4PA-88 | Resolver pendiente | Cambia a Completada, la retira de pendientes y elimina futuros avisos | actions.ts, actions.test.ts | CI 14/12: 66/66 pruebas aprobadas |
| E4PA-88 | Posponer 1/3/7 días y 1 mes | Guarda fecha elegida y recalcula próximo aviso efectivo | actions.ts, actions.test.ts | CI 14/12: 66/66 pruebas aprobadas |
| E4PA-88 | Reabrir después de resolver o posponer | Mantiene estado y fecha en almacenamiento | actions.test.ts, flow.integration.test.ts | CI 14/12: 66/66 pruebas aprobadas |
| E4PA-88 | Confirmaciones visibles | Lista confirma resolución; detalle muestra aplazamiento | App.tsx | QA básico F1/F2 parcial el 19/12; variantes y persistencia tras recarga pendientes |
| E4PA-89 | Flujo principal completo | Alta, cálculo, detalle, aplazamiento, resolución y persistencia | flow.integration.test.ts | CI 14/12: 66/66 pruebas aprobadas |
| E4PA-89 | Defectos bloqueantes | Registrados, corregidos y reprobados | Registro de ejecución al final de este documento | Sin bloqueo observado en el escenario básico del 19/12; retest completo pendiente |
| E4PA-89 | Consistencia Figma/código | Comparados caminos y decisiones | Figma Sprint 1 y App.tsx | Comprobación parcial de flujos básicos; auditoría completa pendiente |
| E4PA-49 | Validación con personas usuarias | Sesiones reales, resultados y hallazgos documentados | docs/VALIDACION-USUARIOS.md | **No realizada** |

## Comprobaciones reproducibles

Desde la raíz del repositorio:

```bash
npm ci
npm run lint
npm test
npm run build
npm run dev
```

Abrir la dirección local de Vite. Para garantizar una prueba aislada, borrar solamente la clave `krono-obligations` del almacenamiento del sitio en un navegador de prueba, o abrir una sesión limpia. **No borrar el almacenamiento de un usuario que tenga datos reales.**

### Recorrido manual 1 · Alta de obligación

1. En Inicio elegir «Añadir».
2. Elegir «Suscripción de pago».
3. Entrar al formulario y enviar vacío: comprobar errores junto al campo.
4. Introducir fecha anterior a hoy: se debe impedir el alta.
5. Escribir «Netflix prueba», importe opcional 12,99 €, fecha futura y antelación de 3 días.
6. Comprobar fecha calculada, guardar y comprobar confirmación.
7. Volver a Inicio, abrir la obligación desde listado y comprobar sus datos.
8. Recargar página y comprobar que el registro sigue disponible.

### Recorrido manual 2 · Resolver y posponer

1. Abrir el detalle de una obligación pendiente.
2. Pulsar «Posponer aviso» y probar cada opción: 1 día, 3 días, 1 semana y 1 mes (crear nueva obligación para cada caso).
3. Verificar confirmación y fecha «Aviso pospuesto hasta».
4. Recargar, volver al detalle y confirmar que la fecha persiste.
5. Marcar como resuelta; comprobar mensaje y filtro Completadas.
6. Recargar y verificar que no reaparece en Pendientes ni Alertas.

### Recorrido manual 3 · Avisos

1. Crear una obligación cuyo aviso se active hoy.
2. Comprobar que aparece en Alertas.
3. Posponer y verificar que ya no se considera activo antes de la nueva fecha.
4. Resolver y verificar que no genera más alertas.

## Registro de ejecución (histórico y actualización)

| Fecha / ejecutor | Commit | Comando / caso | Resultado esperado | Resultado observado | Evidencia | Incidencia |
|---|---|---|---|---|---|---|
| 24/11/2026 · GitHub Actions | b913932 | `npm run lint` | Sin errores | **Aprobado** | [CI verificado](https://github.com/javierfg12/KRONO/actions/runs/45434842797) | — |
| 24/11/2026 · GitHub Actions | b913932 | `npm test` | Todas verdes | **51/51 aprobadas** | [CI verificado](https://github.com/javierfg12/KRONO/actions/runs/45434842797) | Primer intento falló por aserción errónea; corregida y reejecutada |
| 24/11/2026 · GitHub Actions | b913932 | `npm run build` | Compilación exitosa | **Aprobado** | [CI verificado](https://github.com/javierfg12/KRONO/actions/runs/45434842797) | — |
| 19/12/2026 · ejecutor no consignado | SHA de producción no confirmado | Recorrido manual 1 · escenario básico | Alta correcta y aviso calculado | Parcial: Netflix 10 €, vence 30/12/2026, aviso 7 días (23/12), guardado y visible en Inicio | [E4PA-125](https://davidpesquera.atlassian.net/browse/E4PA-125) | No cubre formulario vacío, fecha pasada ni persistencia tras recarga |
| 19/12/2026 · ejecutor no consignado | SHA de producción no confirmado | Recorrido manual 2 · escenario básico | Posponer y resolver | Parcial: detalle de alerta, posponer +1 día y resolver → Completada; centro sin pendientes | [E4PA-125](https://davidpesquera.atlassian.net/browse/E4PA-125) · [FigJam E4](https://www.figma.com/board/IRcvopw0Lfs6D8rw5Y5nC8/Equipo-4.Proyectos-Agiles?node-id=565-1959) | No cubre otras opciones de aplazamiento ni persistencia tras recarga |
| Pendiente | Pendiente | Recorrido manual 3 · caso independiente | Avisos coherentes | No ejecutado como caso separado; solo se observó el centro sin pendientes tras resolver | [E4PA-125](https://davidpesquera.atlassian.net/browse/E4PA-125) | Pendiente comprobar activación de avisos y comportamiento antes/después de la fecha lógica |

**Situación a 20/12/2026:** La CI del 14/12/2026, ejecutada sobre el commit 9e27203047b9f122efb63c4c72851c89c6caee8b, aprobó 66/66 pruebas en 7 archivos, lint y build ([ejecución 49312329512](https://github.com/javierfg12/KRONO/actions/runs/49312329512)). El 19/12 se repitió un escenario manual básico de F1/F2 con datos ficticios; no cubre todos los casos manuales, persistencia tras recarga, variantes de aplazamiento ni validación externa. Jira mantiene E4PA-89 en «Listo» desde el 24/11, pero su criterio original incluye campos incompletos, fecha pasada, persistencia y revisión de coherencia Figma/código: la evidencia disponible no demuestra que todos esos casos estén cerrados. E4PA-120 también figura «Listo», aunque no hay sesiones externas U1/U2 acreditadas. Pendiente: test externo, retest de incidencias, auditoría de dependencias y bundle, y confirmación del SHA desplegado.

**Incidencias técnicas observadas en la CI:** npm ci reportó 10 vulnerabilidades (9 moderadas y 1 crítica). npm run build terminó correctamente, pero Vite avisó de un chunk superior a 500 kB. No consta una auditoría posterior que acredite su resolución.

**Histórico de CI:** el primer intento del 24/11 falló porque la prueba esperaba `[]` en vez del contrato correcto del validador (`{}`); la aserción se corrigió en el commit `b913932` y el pipeline posterior pasó. No se alteró la lógica de negocio para ocultar errores.
