import type { Nullable } from '@toxictoast/shared-types';
import type { PublicationCheckpoint } from './publication-checkpoint.interface.js';

/** je Clip ein Eintrag; jede Methode schreibt nur ihre eigene Spalte */
export interface PublicationCheckpointStore {
  find(clipId: string): Promise<Nullable<PublicationCheckpoint>>;
  /** null leert den Zwischenstand, etwa wenn eine Upload-Session abgelaufen ist */
  saveResumeToken(clipId: string, token: Nullable<string>): Promise<void>;
  saveRemoteId(clipId: string, remoteId: string): Promise<void>;
}
