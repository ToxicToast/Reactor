import type { Nullable } from '@toxictoast/shared-types';
import type { YouTubeUploadStates } from '../constants/index.js';

export interface YouTubeUploadSession {
  readonly state: (typeof YouTubeUploadStates)[keyof typeof YouTubeUploadStates];
  /** bei incomplete: ab diesem Byte weiter */
  readonly next_offset: number;
  /** bei complete */
  readonly video_id: Nullable<string>;
}
