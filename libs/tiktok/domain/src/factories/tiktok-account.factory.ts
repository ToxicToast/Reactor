import {
  Result,
  type DomainContext,
  type Factory,
} from '@toxictoast/shared-kernel';
import type { TikTokAccountAnemic } from '../anemics/index.js';
import type { TikTokAccountData } from '../data/index.js';
import { TikTokAccountDomain } from '../domains/index.js';
import { normalizeTikTokAccountData } from '../functions/index.js';

export class TikTokAccountFactory implements Factory<
  TikTokAccountAnemic,
  TikTokAccountDomain,
  TikTokAccountData
> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: TikTokAccountAnemic): TikTokAccountDomain {
    return new TikTokAccountDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: TikTokAccountDomain): TikTokAccountAnemic {
    return domain.toAnemic();
  }

  createDomain(data: TikTokAccountData): Result<TikTokAccountDomain> {
    const normalized = normalizeTikTokAccountData(data);
    if (normalized.isFailure) {
      return Result.fail(normalized.error);
    }

    const domain = new TikTokAccountDomain(
      {
        id: this.ctx.id.generate<'TikTokAccount'>(),
        ...normalized.value,
        connected: true,
        created_at: this.ctx.date.now(),
        updated_at: null,
        deleted_at: null,
      },
      this.ctx,
    );
    domain.connect();
    return Result.ok(domain);
  }
}
