import { dataSourceOptionsFromEnv } from '@toxictoast/shared-persistence';
import { DataSource } from 'typeorm';
import { youtubeMigrations } from './src/migrations/index.js';
import { youtubeSchemas } from './src/schemas/index.js';

export default new DataSource(
  dataSourceOptionsFromEnv({
    schemas: youtubeSchemas,
    migrations: youtubeMigrations,
  }),
);
