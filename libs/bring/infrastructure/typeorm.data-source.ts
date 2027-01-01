import { dataSourceOptionsFromEnv } from '@toxictoast/shared-persistence';
import { DataSource } from 'typeorm';
import { bringMigrations } from './src/migrations/index.js';
import { bringSchemas } from './src/schemas/index.js';

export default new DataSource(
  dataSourceOptionsFromEnv({
    schemas: bringSchemas,
    migrations: bringMigrations,
  }),
);
