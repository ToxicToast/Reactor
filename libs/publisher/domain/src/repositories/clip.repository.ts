import type { Repository } from '@toxictoast/shared-kernel';
import type { ClipAnemic } from '../anemics/index.js';
import type { PostRef } from '../interfaces/index.js';

export interface ClipRepository extends Repository<ClipAnemic> {
  /** Kandidaten mit mindestens einem fälligen Ziel, älteste publish_at zuerst; die Domain prüft nach */
  findDue(now: Date, limit: number): Promise<Array<ClipAnemic>>;
  /** Kandidaten, deren Datei gelöscht werden darf, älteste zuerst; die Domain prüft nach */
  findPurgeable(now: Date, limit: number): Promise<Array<ClipAnemic>>;
  /** zeigt ein Ziel auf diesen Post? */
  hasPost(ref: PostRef): Promise<boolean>;
}
