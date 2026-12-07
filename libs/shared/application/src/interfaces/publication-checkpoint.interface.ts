import type { Nullable } from '@toxictoast/shared-types';

/** wie weit eine Integration beim Veröffentlichen eines Clips gekommen ist */
export interface PublicationCheckpoint {
  readonly clip_id: string;
  /** Zwischenstand der Plattform, z. B. Upload-Session, Container-ID oder publish_id */
  readonly resume_token: Nullable<string>;
  /** gesetzt, sobald die Plattform den Beitrag kennt; danach wird nichts mehr hochgeladen */
  readonly remote_id: Nullable<string>;
}
