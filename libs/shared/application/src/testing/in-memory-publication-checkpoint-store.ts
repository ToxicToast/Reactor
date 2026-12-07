import type { Nullable } from '@toxictoast/shared-types';
import type {
  PublicationCheckpoint,
  PublicationCheckpointStore,
} from '../interfaces/index.js';

export class InMemoryPublicationCheckpointStore implements PublicationCheckpointStore {
  readonly items = new Map<string, PublicationCheckpoint>();

  async find(clipId: string): Promise<Nullable<PublicationCheckpoint>> {
    return this.items.get(clipId) ?? null;
  }

  async saveResumeToken(
    clipId: string,
    token: Nullable<string>,
  ): Promise<void> {
    this.items.set(clipId, { ...this.current(clipId), resume_token: token });
  }

  async saveRemoteId(clipId: string, remoteId: string): Promise<void> {
    this.items.set(clipId, { ...this.current(clipId), remote_id: remoteId });
  }

  private current(clipId: string): PublicationCheckpoint {
    return (
      this.items.get(clipId) ?? {
        clip_id: clipId,
        resume_token: null,
        remote_id: null,
      }
    );
  }
}
