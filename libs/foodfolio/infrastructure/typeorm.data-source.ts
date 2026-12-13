import { dataSourceOptionsFromEnv } from '@toxictoast/shared-persistence';
import { DataSource } from 'typeorm';
import { foodfolioMigrations } from './src/migrations/index.js';
import { foodfolioSchemas } from './src/schemas/index.js';

export default new DataSource(
  dataSourceOptionsFromEnv({
    schemas: foodfolioSchemas,
    migrations: foodfolioMigrations,
  }),
);
