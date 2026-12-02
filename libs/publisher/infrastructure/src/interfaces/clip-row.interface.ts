import type {
  ClipStatus,
  ClipUploadStatus,
} from '@toxictoast/publisher-domain';
import type { AnemicRow } from '@toxictoast/shared-persistence';

export interface ClipRow extends AnemicRow {
  object_key: string;
  filename: string;
  mime_type: string;
  size: number;
  upload_status: ClipUploadStatus;
  publish_at: Date;
  status: ClipStatus;
}
