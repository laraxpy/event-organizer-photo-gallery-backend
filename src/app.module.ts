import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, seconds } from '@nestjs/throttler';
import { configs, validationSchema } from '@/core/config';
import { PrismaModule } from '@/core/database/prisma.module';
import { HealthModule } from '@/health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: configs,
      validationSchema,
      validationOptions: {
        abortEarly: false,
      },
    }),
    ThrottlerModule.forRoot([{ name: 'default', ttl: seconds(60), limit: 20 }]),
    PrismaModule,
    HealthModule,
  ],
})
export class AppModule {}
