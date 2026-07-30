import { registerAs } from '@nestjs/config';

export const appConfig = registerAs('app', () => ({
  name: process.env.APP_NAME!,
  port: Number(process.env.APP_PORT!),
}));
