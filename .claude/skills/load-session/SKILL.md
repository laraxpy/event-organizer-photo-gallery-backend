---
name: load-session
description: Recupera el contexto de sesiones anteriores desde .claude/memory/sessions/ para continuar el trabajo sin que el usuario tenga que reexplicar todo. Usar al empezar una conversación nueva sobre este proyecto cuando el usuario pida "continuemos", "qué habíamos hablado", "carga el contexto", "recordá la sesión anterior" o similar.
---

# Cargar sesión

1. Listar los archivos en `.claude/memory/sessions/`.
2. Si existe un `compact-*.md`, leerlo primero (contiene el resumen de sesiones antiguas).
3. Leer los archivos `session-*.md` restantes, del más reciente al más antiguo.
4. Armar mentalmente el estado actual: qué se hizo, qué quedó pendiente, qué decisiones siguen vigentes.
5. Responder al usuario con un resumen breve (2-4 líneas) de dónde quedó el trabajo, no con el contenido crudo de los archivos.
6. Si no hay ninguna sesión guardada todavía, decirlo directamente en vez de inventar contexto.
