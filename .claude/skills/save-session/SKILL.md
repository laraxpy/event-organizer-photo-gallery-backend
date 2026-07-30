---
name: save-session
description: Guarda un resumen de la conversación actual como sesión en .claude/memory/sessions/ para mantener contexto entre conversaciones futuras. Usar cuando el usuario pida "guardar sesión", "guardar contexto", "guarda esto para después", "recuerda esta conversación" o similar. Mantiene máximo 5 sesiones guardadas; si se supera el límite, delega la compactación/resumen de las sesiones más antiguas al modelo Haiku.
---

# Guardar sesión

Objetivo: dejar un registro compacto de la conversación actual en `.claude/memory/sessions/`, para que una conversación futura (ver skill `load-session`) pueda recuperar contexto sin que el usuario tenga que reexplicar todo.

No guardar el historial completo ni código ya versionado en git — solo lo que no se puede derivar del repo.

## Pasos

1. **Escribir el resumen de la sesión actual.**
   - Archivo: `.claude/memory/sessions/session-{YYYY-MM-DD}-{HHmm}.md` (usar fecha/hora actual, hora local).
   - Contenido (breve, no verboso):
     ```markdown
     ---
     date: {YYYY-MM-DD HH:mm}
     topic: {resumen de una línea}
     ---

     ## Qué se hizo
     - ...

     ## Decisiones tomadas
     - ... (y el por qué, si no es obvio)

     ## Pendiente / próximos pasos
     - ...

     ## Archivos relevantes
     - path/al/archivo.ts
     ```
   - No repetir información que ya está en memoria de usuario (`~/.claude/.../memory/`) ni en `CLAUDE.md` — esas ya persisten.

2. **Contar las sesiones existentes.**
   - Contar los archivos `session-*.md` en `.claude/memory/sessions/` (ignorar archivos `compact-*.md`).

3. **Si hay 5 o menos sesiones `session-*.md`**: terminar aquí, no hace falta compactar.

4. **Si al guardar esta sesión se supera el límite de 5 sesiones `session-*.md`**:
   - Delegar la compactación al modelo Haiku usando el tool `Agent`, con `subagent_type: "general-purpose"` y `model: "haiku"`.
   - El prompt para ese agente debe indicar explícitamente:
     - Leer todas las sesiones `session-*.md` en `.claude/memory/sessions/` excepto las 4 más recientes.
     - Fusionar esas sesiones antiguas en un único archivo `compact-{fecha-más-antigua}_a_{fecha-más-reciente}.md`, resumiendo (no listando todo palabra por palabra): decisiones importantes que siguen vigentes, pendientes que no se resolvieron, contexto de proyecto que siga siendo relevante hoy. Descartar detalles ya obsoletos o resueltos.
     - Si ya existe un `compact-*.md` previo, fusionarlo también dentro del nuevo compact (no acumular varios compacts sueltos — debe quedar uno solo).
     - Borrar los archivos `session-*.md` originales que quedaron fusionados (y el `compact-*.md` viejo si lo reemplazó) una vez escrito el nuevo compact.
     - Al terminar, en `.claude/memory/sessions/` debe quedar: 1 archivo `compact-*.md` (opcional, solo si hubo algo que compactar) + como máximo 4 archivos `session-*.md` recientes.
   - Correr este agente en background (no bloquea la conversación actual); no hace falta esperar el resultado para seguir trabajando.

5. Confirmar al usuario en una frase que la sesión quedó guardada (y, si aplica, que se disparó la compactación en background).
