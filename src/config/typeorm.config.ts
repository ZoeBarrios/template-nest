import type { DataSourceOptions } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import { migrations } from '../migrations/index.js';
import { Task } from '../tasks/task.entity.js';
import { User } from '../users/user.entity.js';
import { type EnvVars, NodeEnv } from './env.validation.js';

type DbEnv = Pick<
  EnvVars,
  | 'NODE_ENV'
  | 'DB_HOST'
  | 'DB_PORT'
  | 'DB_USER'
  | 'DB_PASSWORD'
  | 'DB_NAME'
  | 'DB_SSL'
  | 'DB_ALLOW_PUBLIC_KEY_RETRIEVAL'
>;

export function buildDataSourceOptions(env: DbEnv): DataSourceOptions {
  return {
    type: 'mysql',
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    ssl: env.DB_SSL ? {} : undefined,
    extra: { allowPublicKeyRetrieval: env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL },
    namingStrategy: new SnakeNamingStrategy(),
    // Cada entidad nueva se agrega acá.
    entities: [User, Task],
    migrations,
    // El esquema cambia solo con migraciones, que se aplican al arrancar.
    synchronize: false,
    migrationsRun: true,
    timezone: 'Z',
    charset: 'utf8mb4_unicode_ci',
    logging:
      env.NODE_ENV === NodeEnv.Production ? ['error'] : ['error', 'warn'],
  };
}
