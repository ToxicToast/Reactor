import type { Mapper } from '@toxictoast/shared-persistence';
import type {
  TikTokAccountAnemic,
  TikTokAccountId,
} from '@toxictoast/tiktok-domain';
import type { TikTokAccountRow } from '../interfaces/index.js';

export class TikTokAccountMapper implements Mapper<
  TikTokAccountAnemic,
  TikTokAccountRow
> {
  toAnemic(row: TikTokAccountRow): TikTokAccountAnemic {
    return {
      id: row.id as TikTokAccountId,
      open_id: row.open_id,
      username: row.username,
      scopes: [...row.scopes],
      connected: row.connected,
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    };
  }

  toRow(anemic: TikTokAccountAnemic): TikTokAccountRow {
    return {
      id: anemic.id,
      open_id: anemic.open_id,
      username: anemic.username,
      scopes: [...anemic.scopes],
      connected: anemic.connected,
      created_at: anemic.created_at,
      updated_at: anemic.updated_at,
      deleted_at: anemic.deleted_at,
    };
  }
}
