import { dataSourceOptionsFromEnv } from '@toxictoast/shared-persistence';
import { DataSource } from 'typeorm';
import { webhookMigrations } from './src/migrations/index.js';
import { webhookServiceSchemas } from './src/schemas/index.js';

export default new DataSource(
  dataSourceOptionsFromEnv({
    schemas: webhookServiceSchemas,
    migrations: webhookMigrations,
  }),
);
