import type { Actor } from '@toxictoast/shared-kernel';
import type { ActorView } from '../interfaces/index.js';

export const actorViewOf = (actor: Actor): ActorView => {
  return {
    type: actor.type,
    id: actor.id,
    permissions: actor.permissions,
  };
};
