import { InMemoryConnectedAccountRepository } from '@toxictoast/shared-application/testing';
import type { Nullable } from '@toxictoast/shared-types';
import type {
  TikTokAccountAnemic,
  TikTokAccountRepository,
} from '@toxictoast/tiktok-domain';

export class InMemoryTikTokAccountRepository
  extends InMemoryConnectedAccountRepository<TikTokAccountAnemic>
  implements TikTokAccountRepository
{
  async findByOpenId(openId: string): Promise<Nullable<TikTokAccountAnemic>> {
    return this.findOne((account) => {
      return account.open_id === openId;
    });
  }
}
