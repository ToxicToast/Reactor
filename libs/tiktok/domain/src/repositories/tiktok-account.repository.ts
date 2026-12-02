import type { Repository } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { TikTokAccountAnemic } from '../anemics/index.js';

export interface TikTokAccountRepository extends Repository<TikTokAccountAnemic> {
  findByOpenId(openId: string): Promise<Nullable<TikTokAccountAnemic>>;
  findConnected(): Promise<Array<TikTokAccountAnemic>>;
}
