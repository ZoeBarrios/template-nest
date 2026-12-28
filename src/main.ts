import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { setupApp } from './app.setup.js';
import { SESSION_COOKIE } from './auth/auth.types.js';
import { type EnvVars, NodeEnv } from './config/env.validation.js';

const app = await NestFactory.create(AppModule);
const config = app.get<ConfigService<EnvVars, true>>(ConfigService);

setupApp(app);
app.enableShutdownHooks();

if (config.get('NODE_ENV', { infer: true }) !== NodeEnv.Production) {
  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('Template Nest')
      .addCookieAuth(SESSION_COOKIE)
      .addBearerAuth()
      .build(),
  );
  SwaggerModule.setup('docs', app, document);
}

const port = config.get('PORT', { infer: true });
await app.listen(port);
Logger.log(`API lista en http://localhost:${port}`, 'Bootstrap');
