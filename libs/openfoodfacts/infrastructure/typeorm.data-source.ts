import { dataSourceOptionsFromEnv } from '@toxictoast/shared-persistence';
import { DataSource } from 'typeorm';
import { openfoodfactsMigrations } from './src/migrations/index.js';
import { openfoodfactsSchemas } from './src/schemas/index.js';

export default new DataSource(
  dataSourceOptionsFromEnv({
    schemas: openfoodfactsSchemas,
    migrations: openfoodfactsMigrations,
  }),
);
