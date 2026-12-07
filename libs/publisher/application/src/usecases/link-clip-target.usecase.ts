import type {
  AggregateEditor,
  DomainPersistence,
  UseCase,
} from '@toxictoast/shared-application';
import type { Result } from '@toxictoast/shared-kernel';
import type {
  ClipAnemic,
  ClipDomain,
  ClipFactory,
  ClipRepository,
  PostRepository,
} from '@toxictoast/publisher-domain';
import type { LinkClipTargetInput } from '../data/index.js';
import { createClipEditor } from '../functions/index.js';

/** gibt es den Post aus dem Sync schon, wird er als vom Publisher veröffentlicht markiert */
export class LinkClipTargetUseCase implements UseCase<
  LinkClipTargetInput,
  ClipAnemic
> {
  private readonly editor: AggregateEditor<ClipAnemic, ClipDomain>;

  constructor(
    factory: ClipFactory,
    repository: ClipRepository,
    persistence: DomainPersistence,
    private readonly posts: PostRepository,
  ) {
    this.editor = createClipEditor(factory, repository, persistence);
  }

  async execute(input: LinkClipTargetInput): Promise<Result<ClipAnemic>> {
    const result = await this.editor.change(input.id, (clip) => {
      return clip.linkPost(input.platform, input.post_remote_id);
    });
    if (result.isSuccess) {
      await this.posts.markPublished({
        platform: input.platform,
        remote_id: input.post_remote_id,
      });
    }
    return result;
  }
}
