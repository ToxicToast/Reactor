import type {
  InstagramAccountAnemic,
  InstagramAccountId,
} from '@toxictoast/instagram-domain';
import type { Mapper } from '@toxictoast/shared-persistence';
import type { InstagramAccountRow } from '../interfaces/index.js';

export class InstagramAccountMapper implements Mapper<
  InstagramAccountAnemic,
  InstagramAccountRow
> {
  toAnemic(row: InstagramAccountRow): InstagramAccountAnemic {
    return {
      id: row.id as InstagramAccountId,
      instagram_id: row.instagram_id,
      username: row.username,
      page_id: row.page_id,
      scopes: [...row.scopes],
      connected: row.connected,
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    };
  }

  toRow(anemic: InstagramAccountAnemic): InstagramAccountRow {
    return {
      id: anemic.id,
      instagram_id: anemic.instagram_id,
      username: anemic.username,
      page_id: anemic.page_id,
      scopes: [...anemic.scopes],
      connected: anemic.connected,
      created_at: anemic.created_at,
      updated_at: anemic.updated_at,
      deleted_at: anemic.deleted_at,
    };
  }
}
