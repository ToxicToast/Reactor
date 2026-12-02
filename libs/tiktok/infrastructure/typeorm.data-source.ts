import { dataSourceOptionsFromEnv } from '@toxictoast/shared-persistence';
import { DataSource } from 'typeorm';
import { tiktokMigrations } from './src/migrations/index.js';
import { tiktokSchemas } from './src/schemas/index.js';

export default new DataSource(
  dataSourceOptionsFromEnv({
    schemas: tiktokSchemas,
    migrations: tiktokMigrations,
  }),
);
