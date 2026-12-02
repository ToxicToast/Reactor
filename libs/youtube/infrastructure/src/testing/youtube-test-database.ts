import { PostgresTestDatabase } from '@toxictoast/shared-persistence/testing';
import { youtubeMigrations } from '../migrations/index.js';
import { youtubeSchemas } from '../schemas/index.js';

export class YouTubeTestDatabase extends PostgresTestDatabase {
  constructor() {
    super({ schemas: youtubeSchemas, migrations: youtubeMigrations });
  }
}
