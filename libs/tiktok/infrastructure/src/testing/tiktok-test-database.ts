import { PostgresTestDatabase } from '@toxictoast/shared-persistence/testing';
import { tiktokMigrations } from '../migrations/index.js';
import { tiktokSchemas } from '../schemas/index.js';

export class TikTokTestDatabase extends PostgresTestDatabase {
  constructor() {
    super({ schemas: tiktokSchemas, migrations: tiktokMigrations });
  }
}
