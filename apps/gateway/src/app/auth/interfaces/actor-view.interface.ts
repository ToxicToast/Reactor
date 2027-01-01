import type { Actor } from '@toxictoast/shared-kernel';

/** was über die angemeldete Person nach außen geht; ohne IP */
export interface ActorView {
  readonly type: Actor['type'];
  readonly id: Actor['id'];
  readonly permissions: Actor['permissions'];
}
