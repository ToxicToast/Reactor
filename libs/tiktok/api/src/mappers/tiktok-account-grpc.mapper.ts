import type { TikTokAccount } from '@toxictoast/contracts-grpc';
import { toIso } from '@toxictoast/shared-grpc';
import type { TikTokAccountAnemic } from '@toxictoast/tiktok-domain';

export class TikTokAccountGrpcMapper {
  toProto(anemic: TikTokAccountAnemic): TikTokAccount {
    return {
      id: anemic.id,
      open_id: anemic.open_id,
      username: anemic.username,
      scopes: [...anemic.scopes],
      connected: anemic.connected,
      created_at: anemic.created_at.toISOString(),
      updated_at: toIso(anemic.updated_at),
    };
  }
}
