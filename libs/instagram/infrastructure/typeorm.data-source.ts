import { dataSourceOptionsFromEnv } from '@toxictoast/shared-persistence';
import { DataSource } from 'typeorm';
import { instagramMigrations } from './src/migrations/index.js';
import { instagramSchemas } from './src/schemas/index.js';

export default new DataSource(
  dataSourceOptionsFromEnv({
    schemas: instagramSchemas,
    migrations: instagramMigrations,
  }),
);
