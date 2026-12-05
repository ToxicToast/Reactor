import type { Repository } from '@toxictoast/shared-kernel';
import type { ClipAnemic } from '../anemics/index.js';

export interface ClipRepository extends Repository<ClipAnemic> {
  /** Kandidaten mit mindestens einem fälligen Ziel, älteste publish_at zuerst; die Domain prüft nach */
  findDue(now: Date, limit: number): Promise<Array<ClipAnemic>>;
  /** Kandidaten, deren Datei gelöscht werden darf, älteste zuerst; die Domain prüft nach */
  findPurgeable(now: Date, limit: number): Promise<Array<ClipAnemic>>;
}
