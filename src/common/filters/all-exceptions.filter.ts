import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Prisma } from '@prisma/client';

interface ResolvedError {
  statusCode: number;
  payload: Record<string, unknown>;
}

const DEFAULT_MESSAGE = 'Internal server error';

/**
 * Único punto de salida de errores hacia el cliente. Los `HttpException` pasan
 * su propio body tal cual (son payloads que la app arma a propósito: errores de
 * validación, resultados de health check, etc.). Todo lo demás (errores no
 * controlados, Prisma, excepciones nativas) se aplana a un 500 genérico —
 * nunca se manda stack trace ni el mensaje crudo del driver al cliente.
 * El log de acceso (path/status/ms) lo maneja morgan en main.ts, no este filtro.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { statusCode, payload } = this.resolve(exception);

    response.status(statusCode).json({
      ...payload,
      statusCode,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }

  private resolve(exception: unknown): ResolvedError {
    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      const payload =
        typeof body === 'string'
          ? { message: body }
          : (body as Record<string, unknown>);
      return { statusCode: exception.getStatus(), payload };
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      return this.resolvePrismaError(exception);
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      payload: { message: DEFAULT_MESSAGE },
    };
  }

  private resolvePrismaError(
    exception: Prisma.PrismaClientKnownRequestError,
  ): ResolvedError {
    switch (exception.code) {
      case 'P2002':
        return {
          statusCode: HttpStatus.CONFLICT,
          payload: { message: 'Resource already exists' },
        };
      case 'P2025':
        return {
          statusCode: HttpStatus.NOT_FOUND,
          payload: { message: 'Resource not found' },
        };
      default:
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          payload: { message: DEFAULT_MESSAGE },
        };
    }
  }
}
