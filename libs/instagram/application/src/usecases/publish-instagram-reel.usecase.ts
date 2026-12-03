import type { InstagramAccountRepository } from '@toxictoast/instagram-domain';
import {
  failedOutcome,
  failedOutcomeOf,
  publishedOutcome,
  type PublicationCheckpointStore,
  type PublicationOutcome,
  type UseCase,
} from '@toxictoast/shared-application';
import { Result } from '@toxictoast/shared-kernel';
import {
  INSTAGRAM_PUBLISH_MESSAGES,
  InstagramContainerStates,
} from '../constants/index.js';
import type { PublishInstagramReelInput } from '../data/index.js';
import type { InstagramReelPublisher } from '../interfaces/index.js';

/**
 * Wiederaufnehmbar: erst die gespeicherte Media-ID, dann der gespeicherte
 * Container, erst dann ein neuer. Der Container wird gespeichert, bevor auf
 * ihn gewartet wird; ein zweiter Container wäre ein zweites Reel.
 */
export class PublishInstagramReelUseCase implements UseCase<
  PublishInstagramReelInput,
  PublicationOutcome
> {
  constructor(
    private readonly accounts: InstagramAccountRepository,
    private readonly publisher: InstagramReelPublisher,
    private readonly checkpoints: PublicationCheckpointStore,
  ) {}

  async execute(
    input: PublishInstagramReelInput,
  ): Promise<Result<PublicationOutcome>> {
    const [account] = await this.accounts.findConnected();
    if (!account) {
      return Result.ok(
        failedOutcome(INSTAGRAM_PUBLISH_MESSAGES.NO_ACCOUNT, false),
      );
    }

    try {
      const checkpoint = await this.checkpoints.find(input.clip_id);
      if (checkpoint?.remote_id) {
        return Result.ok(publishedOutcome(checkpoint.remote_id));
      }

      let container = checkpoint?.resume_token ?? null;
      if (container === null) {
        container = await this.publisher.createContainer(
          account,
          input.media_url,
          input.caption,
        );
        await this.checkpoints.saveResumeToken(input.clip_id, container);
      }

      const status = await this.publisher.waitForContainer(account, container);
      if (status.state === InstagramContainerStates.PUBLISHED) {
        return Result.ok(
          failedOutcome(
            `${INSTAGRAM_PUBLISH_MESSAGES.PUBLISHED_WITHOUT_ID} (${container})`,
            false,
          ),
        );
      }
      if (status.state === InstagramContainerStates.FAILED) {
        await this.checkpoints.saveResumeToken(input.clip_id, null);
        return Result.ok(
          failedOutcome(
            `${INSTAGRAM_PUBLISH_MESSAGES.CONTAINER_FAILED}: ${status.detail ?? container}`,
            true,
          ),
        );
      }

      const mediaId = await this.publisher.publishContainer(account, container);
      await this.checkpoints.saveRemoteId(input.clip_id, mediaId);
      return Result.ok(publishedOutcome(mediaId));
    } catch (error: unknown) {
      return Result.ok(failedOutcomeOf(error));
    }
  }
}
