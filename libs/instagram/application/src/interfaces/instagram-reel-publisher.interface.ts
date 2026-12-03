import type { InstagramAccountAnemic } from '@toxictoast/instagram-domain';
import type { Nullable } from '@toxictoast/shared-types';
import type { InstagramContainerStatus } from './instagram-container-status.interface.js';

/** erwartbare Fehler wirft der Publisher als PublishError (shared-application) */
export interface InstagramReelPublisher {
  /** liefert die Container-ID */
  createContainer(
    account: InstagramAccountAnemic,
    mediaUrl: string,
    caption: Nullable<string>,
  ): Promise<string>;
  /** wartet, bis der Container nicht mehr in Verarbeitung ist; Zeitüberschreitung wirft */
  waitForContainer(
    account: InstagramAccountAnemic,
    containerId: string,
  ): Promise<InstagramContainerStatus>;
  /** liefert die Media-ID */
  publishContainer(
    account: InstagramAccountAnemic,
    containerId: string,
  ): Promise<string>;
}
