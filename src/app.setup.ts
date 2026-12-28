import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import { appValidationPipe } from './common/pipes/validation.pipe.js';
import type { EnvVars } from './config/env.validation.js';

/** Configuración global, compartida por `main.ts` y los tests e2e. */
export function setupApp(app: INestApplication) {
  const config = app.get<ConfigService<EnvVars, true>>(ConfigService);
  const origins = config.get('CORS_ORIGIN', { infer: true });

  app.use(cookieParser());
  app.enableCors({
    origin: origins ? origins.split(',').map((o) => o.trim()) : false,
    credentials: true,
  });
  app.useGlobalPipes(appValidationPipe);
  app.useGlobalFilters(new AllExceptionsFilter());
}
