import type { Metadata } from '@grpc/grpc-js';
import { ActorType } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import { actorToMetadata } from './actor-to-metadata.function.js';
import { addCorrelationMetadata } from './add-correlation-metadata.function.js';

/** für gRPC-Aufrufe, die ein Dienst selbst auslöst (Cronjob, Integration): ein System-Actor mit genau den nötigen Rechten */
export const systemActorMetadata = (
  actorId: string,
  permissions: ReadonlyArray<string>,
  correlationId: Nullable<string>,
): Metadata => {
  return addCorrelationMetadata(
    actorToMetadata({
      type: ActorType.SYSTEM,
      id: actorId,
      ip: null,
      permissions,
    }),
    correlationId,
  );
};
