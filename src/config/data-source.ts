// DataSource que usa solo la CLI de TypeORM (migraciones).
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { validateEnv } from './env.validation.js';
import { buildDataSourceOptions } from './typeorm.config.js';

export default new DataSource({
  ...buildDataSourceOptions(validateEnv(process.env)),
  migrationsRun: false,
});
