import type { InstagramAccount } from '@toxictoast/contracts-grpc';
import type { InstagramAccountAnemic } from '@toxictoast/instagram-domain';
import { toIso } from '@toxictoast/shared-grpc';

export class InstagramAccountGrpcMapper {
  toProto(anemic: InstagramAccountAnemic): InstagramAccount {
    return {
      id: anemic.id,
      instagram_id: anemic.instagram_id,
      username: anemic.username,
      page_id: anemic.page_id,
      scopes: [...anemic.scopes],
      connected: anemic.connected,
      created_at: anemic.created_at.toISOString(),
      updated_at: toIso(anemic.updated_at),
    };
  }
}
