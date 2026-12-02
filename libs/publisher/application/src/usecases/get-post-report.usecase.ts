import type { UseCase } from '@toxictoast/shared-application';
import { NotFoundError, Result } from '@toxictoast/shared-kernel';
import {
  windowsOf,
  type PostCheckRepository,
  type PostRef,
  type PostRepository,
  type PostSnapshotRepository,
} from '@toxictoast/publisher-domain';
import { REPORT_NAMES } from '../constants/index.js';
import type { PostReportDetail } from '../data/index.js';

export class GetPostReportUseCase implements UseCase<
  PostRef,
  PostReportDetail
> {
  constructor(
    private readonly posts: PostRepository,
    private readonly snapshots: PostSnapshotRepository,
    private readonly checks: PostCheckRepository,
  ) {}

  async execute(input: PostRef): Promise<Result<PostReportDetail>> {
    const post = await this.posts.find(input);
    if (!post) {
      return Result.fail(new NotFoundError(REPORT_NAMES.POST, input.remote_id));
    }
    const snapshots = await this.snapshots.history([input]);
    const check = await this.checks.find(input);
    return Result.ok({
      post,
      windows: windowsOf(post, snapshots, check),
      check,
      snapshots,
    });
  }
}
