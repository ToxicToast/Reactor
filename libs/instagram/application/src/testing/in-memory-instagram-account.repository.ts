import { InMemoryConnectedAccountRepository } from '@toxictoast/shared-application/testing';
import type {
  InstagramAccountAnemic,
  InstagramAccountRepository,
} from '@toxictoast/instagram-domain';
import type { Nullable } from '@toxictoast/shared-types';

export class InMemoryInstagramAccountRepository
  extends InMemoryConnectedAccountRepository<InstagramAccountAnemic>
  implements InstagramAccountRepository
{
  async findByInstagramId(
    instagramId: string,
  ): Promise<Nullable<InstagramAccountAnemic>> {
    return this.findOne((account) => {
      return account.instagram_id === instagramId;
    });
  }
}
