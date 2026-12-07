import {
  failedOutcome,
  failedOutcomeOf,
  publishedOutcome,
  type PublicationCheckpointStore,
  type PublicationOutcome,
  type UseCase,
} from '@toxictoast/shared-application';
import { Result } from '@toxictoast/shared-kernel';
import type { TikTokAccountRepository } from '@toxictoast/tiktok-domain';
import {
  TIKTOK_PUBLISH_MESSAGES,
  TikTokDraftStates,
} from '../constants/index.js';
import type { PublishTikTokDraftInput } from '../data/index.js';
import type { TikTokDraftUploader } from '../interfaces/index.js';

/**
 * Die publish_id wird erst nach dem letzten Stück gespeichert: TikTok kann
 * einen abgebrochenen Upload nicht fortsetzen, eine gespeicherte ID steht
 * also immer für eine vollständig hochgeladene Datei. Ein Neustart wartet
 * dann nur noch auf sie, statt einen zweiten Entwurf anzulegen.
 */
export class PublishTikTokDraftUseCase implements UseCase<
  PublishTikTokDraftInput,
  PublicationOutcome
> {
  constructor(
    private readonly accounts: TikTokAccountRepository,
    private readonly uploader: TikTokDraftUploader,
    private readonly checkpoints: PublicationCheckpointStore,
  ) {}

  async execute(
    input: PublishTikTokDraftInput,
  ): Promise<Result<PublicationOutcome>> {
    const [account] = await this.accounts.findConnected();
    if (!account) {
      return Result.ok(
        failedOutcome(TIKTOK_PUBLISH_MESSAGES.NO_ACCOUNT, false),
      );
    }

    try {
      const checkpoint = await this.checkpoints.find(input.clip_id);
      if (checkpoint?.remote_id) {
        return Result.ok(publishedOutcome(checkpoint.remote_id));
      }

      let publishId = checkpoint?.resume_token ?? null;
      if (publishId === null) {
        publishId = await this.uploader.upload(
          account,
          input.media_url,
          input.mime_type,
          input.size,
        );
        await this.checkpoints.saveResumeToken(input.clip_id, publishId);
      }

      const status = await this.uploader.waitForInbox(account, publishId);
      if (status.state === TikTokDraftStates.FAILED) {
        await this.checkpoints.saveResumeToken(input.clip_id, null);
        return Result.ok(
          failedOutcome(
            `${TIKTOK_PUBLISH_MESSAGES.DRAFT_FAILED}: ${status.detail ?? publishId}`,
            status.retryable,
          ),
        );
      }

      await this.checkpoints.saveRemoteId(input.clip_id, publishId);
      return Result.ok(publishedOutcome(publishId));
    } catch (error: unknown) {
      return Result.ok(failedOutcomeOf(error));
    }
  }
}
