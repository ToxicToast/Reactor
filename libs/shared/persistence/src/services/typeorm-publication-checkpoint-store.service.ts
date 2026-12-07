import type {
  PublicationCheckpoint,
  PublicationCheckpointStore,
} from '@toxictoast/shared-application';
import type { Clock } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { DataSource, EntitySchema } from 'typeorm';
import { TypeOrmTableRepository } from '../abstracts/index.js';
import type { TransactionContext } from '../classes/index.js';
import type { PublicationCheckpointRow } from '../interfaces/index.js';

/** upsert nur der übergebenen Spalten: ein neuer Zwischenstand löscht nie eine bekannte remote_id */
export class TypeOrmPublicationCheckpointStore
  extends TypeOrmTableRepository<PublicationCheckpointRow>
  implements PublicationCheckpointStore
{
  constructor(
    dataSource: DataSource,
    context: TransactionContext,
    private readonly clock: Clock,
    schema: EntitySchema<PublicationCheckpointRow>,
  ) {
    super(dataSource, context, schema);
  }

  async find(clipId: string): Promise<Nullable<PublicationCheckpoint>> {
    const row = await this.repository().findOneBy({ clip_id: clipId });
    if (!row) {
      return null;
    }
    return {
      clip_id: row.clip_id,
      resume_token: row.resume_token,
      remote_id: row.remote_id,
    };
  }

  async saveResumeToken(
    clipId: string,
    token: Nullable<string>,
  ): Promise<void> {
    await this.repository().upsert(
      { clip_id: clipId, resume_token: token, updated_at: this.clock.now() },
      ['clip_id'],
    );
  }

  async saveRemoteId(clipId: string, remoteId: string): Promise<void> {
    await this.repository().upsert(
      { clip_id: clipId, remote_id: remoteId, updated_at: this.clock.now() },
      ['clip_id'],
    );
  }
}
