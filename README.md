# KRONO # https://krono-equipo4.pages.dev/

Aplicación web académica para organizar **suscripciones, facturas y fechas de vencimiento de documentos**. Ayuda a anticiparse a renovaciones y trámites; **no procesa pagos ni mueve dinero**.

## Interfaz de alta fidelidad · 40 pantallas de Figma

KRONO reproduce en React las **40 pantallas de la página App** de [KRONO — Diseño visual del producto](https://www.figma.com/design/Ma4ulIMoSkGhp06w8F0JHz/KRONO-%E2%80%94-Dise%C3%B1o-visual-del-producto), respetando su diseño 390 × 844, colores semánticos, tipografía Inter, componentes, SVG locales y navegación.

- `src/figma/screens-1.json` a `screens-12.json`: geometría y contenido visual extraídos de los fotogramas de Figma, incluyendo errores, confirmaciones, búsquedas, perfil y estados vacíos.
- `src/figma/assets.json`: SVG originales de iconos y pantalla de bloqueo.
- `src/figma/ScreenView.tsx`: renderer de capas y zonas interactivas.
- `src/figma/FigmaApp.tsx`: navegación y estado React reutilizando lógica ya probada de `src/obligations`.
- `src/figma/screens.test.ts`: garantiza las 40 pantallas y la integridad de las conexiones.
- Acceso para comprobar visualmente cualquier pantalla: añadir `?qa=1` a la URL local. También se puede acceder a Búsqueda desde cualquier pantalla con **Ctrl+K**.

**Servicios de demostración:** el inicio de sesión, registro, recuperación por correo y cambio de contraseña son **simulaciones de interacción** y no autentican usuarios ni envían correos. La pantalla de bloqueo de aviso push reproduce fielmente el diseño, pero el navegador no envía notificaciones push reales del sistema operativo. Los avisos que funcionan se calculan y muestran **dentro de la aplicación**. No hay backend. Nunca se almacenan contraseñas.

**Almacenamiento:** las obligaciones, sus estados y los avisos pospuestos se guardan en `localStorage` del navegador. La primera obligación se conserva tras recargar; si no hay registros guardados, el recorrido de alta inicial sustituye la pantalla Inicio vacía. Los datos iniciales del prototipo son ilustrativos; no son registros de personas reales. Se conserva `src/App.tsx` como interfaz anterior, sin eliminar código previo.

## Estado actual

Implementación en React + TypeScript + Vite del flujo principal diseñado en Figma. El almacenamiento es **local al navegador** (`localStorage`), por lo que la información no se sincroniza entre dispositivos.

### Funcionalidades

- Inicio con próximos vencimientos y resumen económico de importes introducidos.
- Navegación: **Inicio, Obligaciones, Añadir, Alertas y Perfil**.
- Alta de obligaciones por tipo: suscripción, factura/suministro o documento oficial.
- Validación de nombre, fecha y cantidad opcional; errores junto al campo.
- Antelación configurable: 1, 3 o 7 días **o personalizada** (campo numérico de 1 a 3650 días), con previsualización, validación y advertencia de fechas de aviso pasadas.
- Recorrido de primer uso: después del registro de demostración, si no hay obligaciones reales guardadas, se muestra una bienvenida para registrar la primera obligación antes de abrir Inicio. No se asignan las obligaciones ficticias de Figma a usuarios nuevos.
- Listado con filtros: todas, pendientes, completadas y canceladas.
- Consulta de detalle, resolución y aplazamiento de avisos: **1 día, 3 días, 1 semana o 1 mes**.
- Confirmación visible de acciones, persistencia de estados y cálculo de avisos.

**Limitaciones conocidas:** el registro y el acceso son simulados; no hay cuentas aisladas ni autenticación real, notificaciones push del sistema operativo ni backend. Los datos son locales al navegador y no se sincronizan entre identidades de demostración. La pantalla Alertas representa avisos calculados en la aplicación; no envía mensajes por sí sola. La validación formal con usuarios (Jira E4PA-49) requiere sesiones reales y sus registros.

## Ejecutar el proyecto

Requisitos: Node.js 24 y npm.

```bash
npm ci
npm run dev
```

Abrir la dirección local mostrada por Vite.

## Verificaciones técnicas

```bash
npm run lint
npm test
npm run build
```

Las nuevas pantallas editables de aplicación (`src/figma/extraScreens.ts`) no sustituyen las 40 pantallas originales importadas de Figma. `src/figma/flowLogic.ts` valida los días personalizados y el primer uso.

La carpeta `src/obligations` contiene modelo, persistencia, validación de formulario, cálculo de avisos y acciones. Las pruebas abarcan fechas límite (cambios de mes, año, bisiestos), altas válidas/incorrectas, persistencia simulada con almacenamiento falso, estados, aplazamientos y un ciclo de vida integrado.

El workflow [KRONO · Calidad del flujo principal](.github/workflows/krono-ci.yml) ejecuta estas comprobaciones en los cambios al repositorio y en las pull requests contra `main`. El hecho de disponer de pruebas **no equivale a su ejecución aprobada**: consultar los resultados del workflow.

## Criterios y evidencias de Jira

- [E4PA-84](https://davidpesquera.atlassian.net/browse/E4PA-84): modelo y persistencia.
- [E4PA-85](https://davidpesquera.atlassian.net/browse/E4PA-85): formulario de alta.
- [E4PA-86](https://davidpesquera.atlassian.net/browse/E4PA-86): recordatorios lógicos.
- [E4PA-87](https://davidpesquera.atlassian.net/browse/E4PA-87): listado y detalle.
- [E4PA-88](https://davidpesquera.atlassian.net/browse/E4PA-88): resolver y posponer.
- [E4PA-89](https://davidpesquera.atlassian.net/browse/E4PA-89): pruebas funcionales e integración.
- [E4PA-49](https://davidpesquera.atlassian.net/browse/E4PA-49): validación con usuarios (separada de las pruebas técnicas).

Consultar [matriz de pruebas y aceptación](docs/PRUEBAS-Y-CRITERIOS.md) y [protocolo de validación con usuarios](docs/VALIDACION-USUARIOS.md).

## Diseño de referencia

[KRONO · Figma Design](https://www.figma.com/design/Ma4ulIMoSkGhp06w8F0JHz/Sprint-1): Moodboard, Foundations, Componentes, App, Sitemap, Flowchart y Wireframes.

## Organización

- `src/App.tsx`: pantallas, navegación y orquestación de formularios y acciones.
- `src/obligations/model.ts`: entidad Obligación, estados y fechas.
- `src/obligations/storage.ts`: guardado/lectura en almacenamiento local.
- `src/obligations/formValidation.ts`: validaciones del alta.
- `src/obligations/reminders.ts`: planificación lógica de avisos.
- `src/obligations/actions.ts`: resolución y aplazamiento persistentes.
- `src/obligations/*.test.ts`: pruebas de lógica e integración.

Proyecto universitario de Ingeniería Informática. No deben publicarse datos personales reales de participantes en este repositorio.
