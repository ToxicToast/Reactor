import type { UseCase } from '@toxictoast/shared-application';
import { Result } from '@toxictoast/shared-kernel';
import type { TikTokAccountRepository } from '@toxictoast/tiktok-domain';
import type {
  ResolvedTikTokDraft,
  ResolveTikTokDraftsInput,
  ResolveTikTokDraftsOutput,
} from '../data/index.js';
import type { TikTokDraftUploader } from '../interfaces/index.js';

/** ohne verbundenes Konto bleibt jeder Entwurf offen; der nächste Lauf fragt wieder */
export class ResolveTikTokDraftsUseCase implements UseCase<
  ResolveTikTokDraftsInput,
  ResolveTikTokDraftsOutput
> {
  constructor(
    private readonly accounts: TikTokAccountRepository,
    private readonly uploader: TikTokDraftUploader,
  ) {}

  async execute(
    input: ResolveTikTokDraftsInput,
  ): Promise<Result<ResolveTikTokDraftsOutput>> {
    const [account] = await this.accounts.findConnected();
    const drafts: Array<ResolvedTikTokDraft> = [];
    for (const publishId of input.publish_ids) {
      drafts.push({
        publish_id: publishId,
        post_id: account
          ? await this.uploader.postIdOf(account, publishId)
          : null,
      });
    }
    return Result.ok({ drafts });
  }
}
