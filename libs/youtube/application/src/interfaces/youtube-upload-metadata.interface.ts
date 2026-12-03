import type { Nullable } from '@toxictoast/shared-types';

export interface YouTubeUploadMetadata {
  readonly title: string;
  readonly description: Nullable<string>;
  /** private, unlisted oder public; geprüft im publisher-service */
  readonly privacy: string;
}
