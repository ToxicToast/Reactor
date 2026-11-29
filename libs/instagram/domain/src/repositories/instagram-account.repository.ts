import type { Repository } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { InstagramAccountAnemic } from '../anemics/index.js';

export interface InstagramAccountRepository extends Repository<InstagramAccountAnemic> {
  findByInstagramId(
    instagramId: string,
  ): Promise<Nullable<InstagramAccountAnemic>>;
  findConnected(): Promise<Array<InstagramAccountAnemic>>;
}
