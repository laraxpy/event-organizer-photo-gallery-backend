---
name: backend-best-practices
description: Buenas prácticas de backend para este starter NestJS — aplica DRY, KISS y YAGNI al escribir, refactorizar o revisar código (controllers, services, modules, DTOs, Prisma). Usar al implementar features nuevas, al revisar un diff antes de commitear, o cuando el usuario pida "buenas prácticas", "revisa esto", "simplifica" o "refactoriza".
---

# Buenas prácticas de backend (NestJS)

Checklist para aplicar al escribir o revisar código en este proyecto. El objetivo es código simple, sin duplicación y sin trabajo especulativo — no es una guía de estilo general.

## DRY (Don't Repeat Yourself)

- Antes de escribir una validación, query de Prisma o transformación de datos, buscar si ya existe algo equivalente (otro service, un pipe, un decorator) y reutilizarlo en vez de copiar.
- Lógica de validación va en el DTO (`class-validator`), no repetida a mano dentro del service.
- Si la misma query de Prisma aparece en 2+ services, extraerla a un método del repository/service correspondiente — pero no antes de la segunda repetición real (ver YAGNI).
- Errores repetidos (ej. `NotFoundException` con el mismo formato) van en un helper o exception filter común, no copy-pasteados.

## KISS (Keep It Simple, Stupid)

- Preferir la estructura estándar de Nest (`module` → `controller` → `service` → `dto`) antes que capas extra (interfaces genéricas, factories, wrappers) para un solo caso de uso.
- No introducir un patrón (repository, strategy, adapter) si un service directo con Prisma resuelve el problema igual de bien.
- Controllers finos: solo mapean HTTP ↔ DTO ↔ service. La lógica de negocio vive en el service.
- Si una función necesita un comentario para explicar "qué hace", probablemente se puede simplificar o renombrar en vez de comentar.

## YAGNI (You Aren't Gonna Need It)

- No agregar opciones de configuración, flags, o parámetros "por si después se necesitan". Implementar solo lo que el requerimiento actual pide.
- No crear abstracciones (interfaces, tokens de DI intercambiables) para una única implementación esperando "cambiar de proveedor en el futuro" a menos que ya esté planeado.
- No dejar código, endpoints o campos de DTO sin usar "para completar el CRUD" si no fueron pedidos.
- Migraciones de Prisma: agregar solo las columnas/tablas que el feature actual necesita.

## Bootstrap (`main.ts`)

- Prefijo global `/api` + versionado URI (`enableVersioning`, `defaultVersion: '1'`) — cualquier controller nuevo cuelga en `/api/v1/...` automáticamente, no hace falta poner el prefijo a mano en el `@Controller()`.
- `ValidationPipe` global con `whitelist + forbidNonWhitelisted + transform` — cualquier DTO con `class-validator` se valida solo; una propiedad que no está en el DTO hace que la request falle en vez de pasar silenciosamente.
- `helmet()` y `enableCors()` ya están activos globalmente — no los reactives por módulo.
- Antes de commitear: husky + lint-staged corren `eslint --fix` y `prettier` sobre los `.ts` en stage. Un `any` o error de lint bloquea el commit — no usar `--no-verify` para saltearlo, corregir el código.

## Rate limiting — opt-in con `@RateLimit()`

- No hay guard global de throttling — por defecto ningún endpoint está limitado.
- Para activarlo en un controller o handler puntual (login, signup, recuperar contraseña, endpoints costosos), decorar con `@RateLimit()` (`@/common/decorators`). Sin argumentos usa el throttler `default` configurado en `AppModule` (`ThrottlerModule.forRoot`, 20 req/min).
- Para pisar el límite/ventana de ese endpoint: `@RateLimit({ limit: 5, ttlSeconds: 60 })`.
- No decorar endpoints de infraestructura (`/health`, métricas) — los pega un prober/orquestador seguido y no deben limitarse.

## Imports — usar el alias `@/`

- `@/*` apunta a `src/*` (configurado en `tsconfig.json`, `paths`; reescrito automáticamente a rutas relativas por el compilador de Nest en build/dev, y mapeado en Jest vía `moduleNameMapper`).
- Import a un archivo en **otra carpeta** → usar `@/...` (ej. `import { AllExceptionsFilter } from '@/common/filters'`). Nunca `'../../../../algo'`.
- Import a un archivo **en la misma carpeta** → mantener relativo (`./algo`), no forzar el alias ahí.

## TypeScript estricto — nunca `any`

- `strict: true` en `tsconfig.json` y `@typescript-eslint/no-explicit-any` en `error`. No desactivar ni bajar a `warn`.
- **Prohibido usar `any` bajo cualquier concepto** — ni como tipo explícito, ni como cast (`as any`), ni implícito. Si el tipo real no se conoce todavía, usar `unknown` y angostarlo (type guard, `zod`/`class-validator`, etc.) antes de operar sobre el valor.
- Datos externos (body de request, respuesta de una API externa, `JSON.parse`) entran como `unknown`, nunca como `any` — tipar con el DTO o validar antes de usarlos.
- Si una librería de terceros no tiene tipos, escribir una declaración mínima (`.d.ts`) en vez de tipar el uso como `any`.
- Un PR que introduce `any` (explícito o vía `as any`) no pasa revisión — corregir el tipo en vez de silenciar el error.

## Al revisar un diff

1. ¿Hay lógica duplicada que ya existía en otro archivo? → extraer o reusar.
2. ¿Hay una capa/abstracción que solo tiene un usuario? → aplanar.
3. ¿Hay código para un caso que nadie pidió todavía? → eliminar.
4. ¿El nombre de la función/variable ya explica qué hace, sin comentarios extra?
