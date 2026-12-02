import {
  Result,
  type DomainContext,
  type Factory,
} from '@toxictoast/shared-kernel';
import type { InstagramAccountAnemic } from '../anemics/index.js';
import type { InstagramAccountData } from '../data/index.js';
import { InstagramAccountDomain } from '../domains/index.js';
import { normalizeInstagramAccountData } from '../functions/index.js';

export class InstagramAccountFactory implements Factory<
  InstagramAccountAnemic,
  InstagramAccountDomain,
  InstagramAccountData
> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: InstagramAccountAnemic): InstagramAccountDomain {
    return new InstagramAccountDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: InstagramAccountDomain): InstagramAccountAnemic {
    return domain.toAnemic();
  }

  createDomain(data: InstagramAccountData): Result<InstagramAccountDomain> {
    const normalized = normalizeInstagramAccountData(data);
    if (normalized.isFailure) {
      return Result.fail(normalized.error);
    }

    const domain = new InstagramAccountDomain(
      {
        id: this.ctx.id.generate<'InstagramAccount'>(),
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
