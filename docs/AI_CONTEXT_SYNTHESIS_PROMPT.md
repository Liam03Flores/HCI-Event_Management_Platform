# Prompt para consolidar el contexto con otra IA

Copia el bloque siguiente en el nuevo chat. Adjunta o comparte el repositorio y pide a la IA que lea primero `docs/AI_HANDOFF.md`.

```text
Necesito que consolides el contexto de este proyecto antes de proponer o implementar cambios. Trabaja sobre el repositorio compartido y trata el código actual como la fuente de verdad operativa.

Primero lee, en este orden:
1. docs/AI_HANDOFF.md
2. docs/MASTER_PROMPT.md
3. docs/FUNCTIONAL_AUDIT.md
4. docs/UI_COMPARISON.md
5. README.md
6. Los archivos fuente y pruebas que esas guías señalen como relevantes.

Contexto adicional de este chat: la aplicación Event Management Platform ya fue construida, sometida a una auditoría funcional y ajustada visualmente. Es una demo local React + TypeScript + Vite que usa localStorage; no tiene backend ni autenticación real. Hay reglas de permisos y persistencia que deben conservarse. Las rutas Walkie Talkie, Extra y Map deben permanecer como 404 provisionales salvo una instrucción explícita nueva.

Tu tarea ahora es producir un único documento definitivo de contexto y explicación del proyecto. No modifiques el código de la aplicación, no instales dependencias y no restablezcas localStorage. Puedes hacer inspecciones y comprobaciones de solo lectura si son necesarias para verificar que el documento refleja el repositorio actual.

El documento debe:
- Estar en español claro, dirigido a una persona o IA que continuará el proyecto.
- Explicar propósito, usuarios, alcance incluido y exclusiones deliberadas.
- Describir arquitectura, tecnologías, estructura de carpetas, modelo de datos, persistencia, rutas y reglas de permisos.
- Diferenciar los comportamientos de ADMIN, TEAM_LEADER y STAFF.
- Resumir las decisiones relevantes de UI para ADMIN y STAFF, incluyendo los elementos provisionales.
- Registrar las correcciones y auditorías ya realizadas, sin atribuir pruebas que no se hayan ejecutado.
- Distinguir con precisión entre evidencia ejecutada, revisión estática y pendientes/limitaciones.
- Incluir comandos para ejecutar, probar, compilar y dar formato, indicando para qué sirve cada uno.
- Incluir una sección “Guía para continuar” con precauciones para no romper reglas de dominio, persistencia ni pruebas.
- Resolver contradicciones con esta prioridad: código y pruebas actuales > MASTER_PROMPT.md > documentos de auditoría/implementación > bocetos y reportes HCI. Si detectas una discrepancia, descríbela en vez de inventar una respuesta.
- No afirmar que hay backend, autenticación segura, sincronización, soporte offline real, dispositivos físicos probados o conformidad WCAG si no hay evidencia en el repositorio.

Entrega el documento como docs/PROJECT_CONTEXT_FINAL.md. Al final de tu respuesta, resume brevemente qué fuentes revisaste, qué verificaste directamente y qué puntos siguen siendo supuestos o pendientes. Si el repositorio no está disponible, no inventes detalles: pide los archivos mínimos necesarios.
```

El prompt no pretende fusionar técnicamente historiales de chat: da a la otra IA una fuente verificable para reconstruir el contexto y producir un único documento definitivo.
