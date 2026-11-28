import {
  TypeOrmRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { Nullable } from '@toxictoast/shared-types';
import type {
  YouTubeChannelAnemic,
  YouTubeChannelRepository,
} from '@toxictoast/youtube-domain';
import type { DataSource } from 'typeorm';
import type { YouTubeChannelRow } from '../interfaces/index.js';
import { YouTubeChannelMapper } from '../mappers/index.js';
import { YouTubeChannelSchema } from '../schemas/index.js';

export class TypeOrmYouTubeChannelRepository
  extends TypeOrmRepository<YouTubeChannelAnemic, YouTubeChannelRow>
  implements YouTubeChannelRepository
{
  constructor(dataSource: DataSource, context: TransactionContext) {
    super(
      dataSource,
      context,
      YouTubeChannelSchema,
      new YouTubeChannelMapper(),
    );
  }

  findByYouTubeId(youtubeId: string): Promise<Nullable<YouTubeChannelAnemic>> {
    return this.one(
      this.query().andWhere('e.youtube_id = :youtubeId', { youtubeId }),
    );
  }

  findConnected(): Promise<Array<YouTubeChannelAnemic>> {
    return this.many(
      this.query()
        .andWhere('e.connected = true')
        .orderBy('e.created_at', 'ASC'),
    );
  }
}
