# Traspaso de contexto para otra IA

> Estado documentado el 2 de diciembre de 2026. Este archivo resume el trabajo realizado en el chat que construyó, auditó y ajustó visualmente la aplicación. Debe leerse junto con los documentos enlazados y el código actual; no sustituye al repositorio.

## 1. Qué es el proyecto

**Event Management Platform** es una demostración local de coordinación operativa de eventos. No es una plataforma de venta de boletos, reservas ni descubrimiento de eventos.

El escenario de demostración es el evento ficticio **Encuentro Aurora**, que ocurre cuatro días después de la inicialización de los datos. La aplicación organiza tareas, equipos, comunicación, un countdown por segmentos, conteo de asientos, notificaciones e historial de actividad.

El producto tiene dos experiencias principales:

- **ADMIN**, pensada para escritorio: menú lateral persistente, tabla central de tareas y panel derecho contextual con countdown, asientos y vista previa alternable de Chat/To-do.
- **STAFF y líder de equipo**, pensada para móvil: cabecera, banner `Online` explícitamente local, área de tareas, accesos rápidos y navegación inferior.

La interfaz está en español, salvo términos de interfaz deliberados como `Tasks`, `Chat`, `Home`, `Map` y `Profile`.

## 2. Alcance acordado

### Incluido

- Entrada local por nombre y resolución del rol existente; no hay selección libre de rol.
- Tres roles: `ADMIN`, `TEAM_LEADER` y `STAFF`.
- Tareas individuales y tareas libres, con prioridad, equipo, fecha opcional y los únicos estados permitidos: `Pendiente`, `En curso` y `Completada`.
- Creación y edición de tareas por ADMIN; aceptación de tareas libres por STAFF del equipo correspondiente; actualización de estado de tareas propias cuando está permitida.
- Gestión de usuarios, equipos, integrantes y líderes por ADMIN.
- Canal general y canales de equipo con permisos centrales de lectura y publicación.
- Countdown con segmentos editables, inicio, pausa, reanudación, reinicio y avance temporal correcto.
- Conteo de asientos por un equipo designado; ADMIN consulta y designa, pero no registra incrementos operativos.
- Notificaciones internas, actividad persistente y restauración explícita de los datos de ejemplo.
- Persistencia por navegador con `localStorage`; sesión por pestaña con `sessionStorage`.

### Fuera de alcance intencional

- Backend, API propia, Supabase, PostgreSQL, autenticación segura, cuentas externas y variables de entorno.
- Sincronización entre dispositivos, perfiles o pestañas; la aplicación no resuelve concurrencia entre pestañas.
- Detección de conectividad, cola offline, sincronización o resolución de conflictos.
- Audio, permisos de micrófono y comunicación por voz: `Walkie Talkie` debe seguir visible, pero lleva a 404 provisional.
- Mapas: `Map` lleva a 404 provisional.
- Función `Extra`: lleva a 404 provisional.
- Venta de boletos, público/audiencia, pagos y múltiples eventos.

No introducir esas capacidades salvo instrucción nueva y explícita del usuario.

## 3. Fuentes de requisitos y prioridad

Leer en este orden:

1. [MASTER_PROMPT.md](MASTER_PROMPT.md): fuente funcional y técnica principal.
2. [HCI-app_sketches.pdf](HCI-app_sketches.pdf): referencia de distribución visual conceptual para ADMIN y STAFF.
3. [IMPLEMENTATION.md](IMPLEMENTATION.md): decisiones de implementación iniciales.
4. [FUNCTIONAL_AUDIT.md](FUNCTIONAL_AUDIT.md): auditoría de criterios de aceptación y correcciones de robustez.
5. [UI_COMPARISON.md](UI_COMPARISON.md): comparación visual, capturas, tamaños comprobados y límites de la revisión responsive.
6. [HCI_UX_Technical_Report_Second_Editorial_Pass.md](HCI_UX_Technical_Report_Second_Editorial_Pass.md): contexto HCI/UX; puede contener ideas de futuro que no son requisitos implementados.

Ante un conflicto entre un boceto y `MASTER_PROMPT.md`, prevalece el master prompt. Por ejemplo: el boceto dibuja un vídeo en el panel ADMIN y elementos binarios de tarea; la versión implementada conserva el conteo de asientos y los tres estados definidos por el prompt. No se implementó vídeo ni audio.

## 4. Estado técnico actual

| Aspecto                            | Estado                                                                           |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| Framework                          | React 19 + TypeScript 5.9                                                        |
| Entorno                            | Vite 7, rutas mediante hash (`#/...`) sin librería de routing                    |
| Estilos                            | `src/styles.css` y Tailwind CSS 4 configurado mediante Vite                      |
| Iconos                             | Lucide React                                                                     |
| Datos                              | `localStorage`, clave `event-management-platform:v1`, esquema `schemaVersion: 1` |
| Sesión                             | `sessionStorage`, por pestaña                                                    |
| Dependencias externas en ejecución | Ninguna                                                                          |
| Backend                            | No existe                                                                        |
| Navegadores verificados            | Chromium integrado, no dispositivos físicos                                      |

Para ejecutar localmente desde la raíz:

```powershell
npm install
npm run dev
```

Abrir `http://127.0.0.1:5173/`. Si PowerShell bloquea el script de npm, usar:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run dev
```

La documentación de inicio de [README.md](../README.md) contiene los requisitos de Node y los usuarios de demostración.

## 5. Arquitectura y puntos de entrada

```text
src/
  main.tsx                  Monta React y AppProvider
  app/
    App.tsx                 Rutas hash, composición ADMIN/STAFF y navegación
    context.tsx             Provider de datos, sesión y comandos
    store.ts                Contexto React y hook useApp, separado por Fast Refresh
  components/
    ui.tsx                  Componentes visuales reutilizables y modal
    CountdownDisplay.tsx    Presentación periódica del contador
  data/
    seed.ts                 Datos ficticios iniciales
  domain/
    types.ts                Tipos de entidades
    service.ts              Reglas, permisos, comandos y selectores puros
    countdown.ts            Cálculo temporal y conciliación de segmentos
  pages/
    Login.tsx               Entrada por nombre y duplicados
    Tasks.tsx               Tabla ADMIN, tarjetas STAFF, formularios y detalle
    People.tsx              Personal y equipos ADMIN
    Chat.tsx                Canales y mensajería
    Operations.tsx          Countdown, asientos, actividad, perfil, ajustes y 404
  services/
    repository.ts           Repositorio local, validación, recuperación y sesión
  styles.css                Diseño responsive y accesibilidad visual
tests/
  domain.test.ts            21 pruebas originales de dominio
  audit.test.ts             19 pruebas de regresión y aceptación añadidas
```

La regla arquitectónica importante es: **los componentes no escriben directamente en `localStorage`**. Las interfaces invocan comandos del contexto; `domain/service.ts` valida y devuelve un nuevo `AppData`; `services/repository.ts` valida antes de guardar y conserva los datos anteriores ante fallos.

### Rutas relevantes

- `#/` dashboard ADMIN o inicio STAFF.
- `#/tasks`, `#/people`, `#/teams`, `#/channels`, `#/chat`, `#/chat/:channelId`.
- `#/countdown`, `#/seats`, `#/activity`, `#/notifications`, `#/profile`, `#/settings`.
- `#/walkie-talkie`, `#/extra` y `#/map`: rutas explícitas a 404 provisional.

La protección visual de las rutas se complementa con las validaciones de las operaciones de dominio. La entrada por nombre es una herramienta de demo, no autenticación ni autorización de producción.

## 6. Reglas de negocio que no se deben debilitar

- ADMIN puede crear, editar, asignar y gestionar usuarios/equipos; STAFF y líderes no pueden hacerlo, incluso al llamar las operaciones directamente.
- Un líder puede consultar las tareas y la actividad de su equipo y actualizar solo una tarea propia asignada; no puede crear, asignar ni aceptar tareas libres.
- Una tarea libre solo puede ser aceptada una vez y únicamente por STAFF del equipo de la tarea. Al no tener responsable, siempre se mantiene en `Pendiente`.
- Solo existen tres estados: `Pendiente`, `En curso` y `Completada`.
- En un canal de equipo solo participan sus integrantes y ADMIN. El canal general es accesible según las reglas ya validadas.
- Solo STAFF del equipo de asientos designado puede incrementar el conteo. El total se deriva de los incrementos, no se guarda como número editable independiente.
- Cada equipo admite como máximo un líder; asignar otro devuelve el anterior a STAFF. El último ADMIN no puede perder ese rol.
- Antes de cambiar de equipo a una persona con tareas asignadas, esas tareas deben reasignarse.
- Cambios relevantes generan actividad; las notificaciones no deben duplicarse por una operación que no cambió nada.
- El countdown se basa en referencias temporales (`endsAt`), no en restar un segundo por renderizado. No debe seguir en negativo ni avanzar varias veces por el mismo vencimiento.
- Datos corruptos o incompatibles se conservan para recuperación explícita; no deben sobrescribirse silenciosamente con datos de ejemplo.

## 7. Datos demo y flujos útiles

| Nombre       | Rol   | Equipo         | Flujo de demostración                                             |
| ------------ | ----- | -------------- | ----------------------------------------------------------------- |
| Alex Morgan  | ADMIN | Administración | Crear/editar tareas, personal, equipos, countdown y configuración |
| Lucía Torres | Líder | Técnica        | Consultar tareas y actividad de Técnica sin crear/asignar         |
| Mateo Ruiz   | STAFF | Técnica        | Tareas asignadas, tareas libres de Técnica, Chat y Channel        |
| Elena Cruz   | STAFF | Técnica        | Confirmar que una tarea libre aceptada ya no está disponible      |
| Sofía Vega   | STAFF | Accesos        | Registrar conteos de asientos                                     |
| Pablo Luna   | STAFF | Accesos        | Registrar conteos de asientos                                     |
| Diego Sol    | Líder | Producción     | Consultar su equipo y tareas                                      |

El almacenamiento se separa por origen: `localhost` y `127.0.0.1` tienen datos distintos. No usar el mismo puerto/origen para dar por sentado un estado previo. ADMIN puede restaurar la demo en `#/settings`; esa operación es destructiva para el estado local de ese origen y cierra la sesión.

## 8. Desarrollo realizado en este chat

### Construcción inicial

- Se creó el proyecto desde una carpeta sin aplicación previa y se configuraron React, TypeScript, Vite, Tailwind y Lucide sin backend ni dependencias innecesarias.
- Se modelaron las entidades, datos demo, repositorio local, validación de esquema y recuperación de datos dañados.
- Se construyeron las pantallas de login, tareas, personas, equipos, chat, operaciones, perfil, notificaciones y ajustes.
- Se implementaron operaciones de dominio centralizadas para permisos, tareas, mensajes, countdown, asientos, actividad y notificaciones.

### Auditoría funcional posterior

Se revisaron los 20 criterios del master prompt. Se detectaron y corrigieron siete grupos de problemas:

1. El editor de tareas aceptaba campos extra que podían sobrescribir estado, identidad o metadatos. Ahora selecciona solo los seis campos editables permitidos.
2. Un valor vacío guardado se confundía con falta de datos y reinicializaba la demo. Ahora se conserva como corrupción recuperable.
3. El validador permitía algunos valores coercibles y snapshots temporales imposibles. Ahora exige tipos y coherencia temporal reales antes de sustituir el estado anterior.
4. Algunos selectores confiaban en el rol suministrado en vez del rol persistido. Ahora resuelven el usuario actual desde los datos guardados.
5. Republicar una tarea como libre podía reiniciar su estado sin registrarlo. Ahora queda reflejado en actividad.
6. Ciertos campos de tarea tenían validación insuficiente. Ahora se valida descripción, fecha y responsable antes de ejecutar la operación.
7. Durante Fast Refresh podía aparecer `AppProvider requerido`. El contexto y `useApp` se movieron a `src/app/store.ts`; el provider quedó aislado en `src/app/context.tsx`.

También se declararon explícitamente las rutas de 404 temporal para Walkie Talkie, Extra y Map.

### Ajuste visual y responsive posterior

- Se contrastaron los cuatro bocetos con la implementación y se priorizó la tabla en ADMIN reduciendo espacios de cabecera y resúmenes redundantes.
- Se mantuvo la composición ADMIN de tres secciones: menú, contenido central y panel contextual. El panel se vuelve desplazable/adherente en escritorio y se apila en tamaños intermedios.
- Se hizo el menú ADMIN desplazable en pantallas bajas y se corrigió el menú móvil cerrado para que no quedara navegable por teclado. El control comunica `aria-expanded` y `aria-controls`.
- Se conservaron Countdown en el menú y la alternancia Chat/To-do del panel. Los botones del selector comunican su estado con `aria-pressed`.
- En STAFF se compactaron cabecera y resumen para mostrar antes tareas, accesos rápidos y navegación. Los filtros se ajustan a dos filas y los accesos a dos columnas a 320 px.
- Se añadieron regiones enfocables y foco visible para las listas desplazables de tabla/tarjetas.
- Se corrigieron textos extensos sin separadores para que no desborden en tarjetas, tabla ni diálogo de detalle.
- Se corrigió una regla CSS que ocultaba accidentalmente la campana de notificaciones en móvil.

### Home STAFF con interacción tipo feature phone (2 de diciembre de 2026)

- La ruta Home de STAFF (`#/`) ahora usa un cascarón móvil fijo, dividido proporcionalmente en cabecera operativa, estado de red, área dinámica, panel de control y navegación inferior. El área central no tiene desplazamiento táctil libre.
- Las flechas del panel fijo recorren los elementos del área central. El Home presenta tareas por defecto, alertas, vista de mapa provisional y luz de servicio visual de alto contraste; todos los controles usan iconos Lucide.
- El panel PTT cambia solo un estado local de silencio/listo y permite cambiar el canal visible. No transmite audio, no solicita micrófono y no altera la restricción de Walkie Talkie como ruta 404 provisional.
- El acceso a Chat sigue usando la página existente. El acceso principal de Tasks y Alertas conserva sus pantallas completas; el centro de Home funciona como una vista de consulta rápida.
- Se verificó en Chromium a 390 × 844 y 320 × 740: sin desbordamiento horizontal, sin desplazamiento de documento y con navegación inferior en el borde de pantalla. Las pruebas de dominio existentes continuaron en 40/40 y la compilación pasó.

No se modificaron reglas de negocio durante la revisión visual.

## 9. Evidencia de verificación existente

La última verificación completa documentada fue el **22 de octubre de 2026**. No se debe presentarla como una ejecución nueva si el código cambia después de esa fecha.

| Comprobación        | Resultado documentado                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`          | 40/40 pruebas correctas: 21 de dominio y 19 de auditoría/regresión                                                                                |
| `npm run typecheck` | Correcto                                                                                                                                          |
| `npm run build`     | Correcto; Vite generó `dist/`                                                                                                                     |
| Prettier            | Correcto sobre `src` y `tests`                                                                                                                    |
| Navegador           | Flujos de nombres/roles, tareas, permisos, canales, countdown, asientos, historial y persistencia; ver [FUNCTIONAL_AUDIT.md](FUNCTIONAL_AUDIT.md) |
| Responsive          | ADMIN: 1440×810, 1280×720, 1024×768 y 768×1024. STAFF: 390×844, 360×800 y 320×740; ver [UI_COMPARISON.md](UI_COMPARISON.md)                       |

Pruebas pendientes o límites: dispositivos físicos, Safari/iOS, Firefox, teclado virtual móvil, lector de pantalla real, zoom al 200 %, prueba de contraste formal y concurrencia entre pestañas. No afirmar certificación WCAG ni comportamiento de producción a partir de esta evidencia.

## 10. Cómo continuar de forma segura

1. Leer el master prompt, este traspaso y el archivo de auditoría pertinente antes de editar.
2. Inspeccionar primero el código y conservar sus reglas de dominio; no mover validaciones a la interfaz solamente.
3. Si cambian reglas de negocio o persistencia, añadir o adaptar pruebas significativas en `tests/` y ejecutar `npm test`, `npm run typecheck` y `npm run build`.
4. Si cambian layout o estilos, comprobar al menos ADMIN de escritorio y STAFF móvil sin crear funciones nuevas solo para efectos visuales.
5. Informar claramente qué fue ejecución, qué fue revisión estática y qué queda sin probar.
6. No borrar datos de prueba de un navegador ni restablecer el almacenamiento sin autorización expresa. Para pruebas aisladas, usar otro origen/puerto.

## 11. Estado de documentos y capturas

- Capturas de auditoría funcional: `docs/screenshots/audit-*.jpg`.
- Capturas STAFF/ADMIN antes y después del ajuste: `docs/screenshots/visual-*-before.jpg` y `docs/screenshots/visual-*-after.jpg`.
- Prueba de descripción larga en 320 px: `docs/screenshots/visual-task-long-mobile.jpg`.

No tratar la imagen `PlayStation 4 Ragnarök Gaming Bundle.png` en la raíz como referencia de interfaz: es una imagen ajena al proyecto.

## 12. Resumen para la siguiente IA

La aplicación está funcionalmente completa para el alcance del master prompt y fue auditada. El siguiente trabajo debe partir del código actual, respetar la separación entre UI, dominio y repositorio, y no asumir que los elementos provisionales o los límites locales son defectos. Si se solicita una ampliación, definir primero si pertenece a esta demo local o si exige una transición deliberada a arquitectura con backend, autenticación y sincronización.
