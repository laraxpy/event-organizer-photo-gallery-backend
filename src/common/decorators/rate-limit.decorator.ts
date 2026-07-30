import { applyDecorators, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard, seconds } from '@nestjs/throttler';

export interface RateLimitOptions {
  limit: number;
  ttlSeconds: number;
}

/**
 * El throttling está desactivado por defecto en toda la app (no hay guard
 * global). Este decorador es el único punto para activarlo en un controller
 * o handler puntual, y opcionalmente pisar el límite/ventana del throttler
 * "default" configurado en ThrottlerModule.forRoot (AppModule).
 */
export function RateLimit(
  options?: RateLimitOptions,
): MethodDecorator & ClassDecorator {
  if (!options) {
    return applyDecorators(UseGuards(ThrottlerGuard));
  }

  return applyDecorators(
    UseGuards(ThrottlerGuard),
    Throttle({
      default: { limit: options.limit, ttl: seconds(options.ttlSeconds) },
    }),
  );
}
