import { PostgresTestDatabase } from '@toxictoast/shared-persistence/testing';
import { instagramMigrations } from '../migrations/index.js';
import { instagramSchemas } from '../schemas/index.js';

export class InstagramTestDatabase extends PostgresTestDatabase {
  constructor() {
    super({ schemas: instagramSchemas, migrations: instagramMigrations });
  }
}
