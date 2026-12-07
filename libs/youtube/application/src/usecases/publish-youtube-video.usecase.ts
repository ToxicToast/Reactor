import {
  failedOutcome,
  failedOutcomeOf,
  publishedOutcome,
  type PublicationCheckpointStore,
  type PublicationOutcome,
  type UseCase,
} from '@toxictoast/shared-application';
import { Result } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { YouTubeChannelRepository } from '@toxictoast/youtube-domain';
import {
  YOUTUBE_PUBLISH_MESSAGES,
  YouTubeUploadStates,
} from '../constants/index.js';
import type { PublishYouTubeVideoInput } from '../data/index.js';
import type { YouTubeUploader } from '../interfaces/index.js';

/**
 * Wiederaufnehmbar: erst die gespeicherte Video-ID, dann die gespeicherte
 * Session, erst dann eine neue Session. Die Session wird gespeichert, bevor
 * das erste Byte fließt; so legt ein Neustart nie ein zweites Video an.
 */
export class PublishYouTubeVideoUseCase implements UseCase<
  PublishYouTubeVideoInput,
  PublicationOutcome
> {
  constructor(
    private readonly channels: YouTubeChannelRepository,
    private readonly uploader: YouTubeUploader,
    private readonly checkpoints: PublicationCheckpointStore,
  ) {}

  async execute(
    input: PublishYouTubeVideoInput,
  ): Promise<Result<PublicationOutcome>> {
    const [channel] = await this.channels.findConnected();
    if (!channel) {
      return Result.ok(
        failedOutcome(YOUTUBE_PUBLISH_MESSAGES.NO_CHANNEL, false),
      );
    }

    try {
      const checkpoint = await this.checkpoints.find(input.clip_id);
      if (checkpoint?.remote_id) {
        return Result.ok(publishedOutcome(checkpoint.remote_id));
      }

      let session: Nullable<string> = checkpoint?.resume_token ?? null;
      let offset = 0;
      if (session !== null) {
        const state = await this.uploader.querySession(
          channel,
          session,
          input.size,
        );
        if (state.state === YouTubeUploadStates.COMPLETE && state.video_id) {
          await this.checkpoints.saveRemoteId(input.clip_id, state.video_id);
          return Result.ok(publishedOutcome(state.video_id));
        }
        if (state.state === YouTubeUploadStates.INCOMPLETE) {
          offset = state.next_offset;
        } else {
          session = null;
          await this.checkpoints.saveResumeToken(input.clip_id, null);
        }
      }

      if (session === null) {
        session = await this.uploader.createSession(
          channel,
          {
            title: input.title,
            description: input.description,
            privacy: input.privacy,
          },
          input.size,
        );
        await this.checkpoints.saveResumeToken(input.clip_id, session);
      }

      const videoId = await this.uploader.upload(
        channel,
        session,
        input.media_url,
        offset,
        input.size,
      );
      await this.checkpoints.saveRemoteId(input.clip_id, videoId);
      return Result.ok(publishedOutcome(videoId));
    } catch (error: unknown) {
      return Result.ok(failedOutcomeOf(error));
    }
  }
}
