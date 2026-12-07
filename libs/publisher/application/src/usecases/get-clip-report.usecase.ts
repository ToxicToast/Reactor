import type { UseCase } from '@toxictoast/shared-application';
import { NotFoundError, Result } from '@toxictoast/shared-kernel';
import type { ClipRepository } from '@toxictoast/publisher-domain';
import { PUBLISHING_MESSAGES } from '../constants/index.js';
import type {
  ClipIdInput,
  ClipReport,
  ClipTargetReport,
} from '../data/index.js';
import type { GetPostReportUseCase } from './get-post-report.usecase.js';

/** je Ziel der Post-Report; GetPostReport scheitert nur, wenn der Post fehlt */
export class GetClipReportUseCase implements UseCase<ClipIdInput, ClipReport> {
  constructor(
    private readonly clips: ClipRepository,
    private readonly postReports: GetPostReportUseCase,
  ) {}

  async execute(input: ClipIdInput): Promise<Result<ClipReport>> {
    const clip = await this.clips.findById(input.id);
    if (!clip) {
      return Result.fail(new NotFoundError(PUBLISHING_MESSAGES.CLIP, input.id));
    }

    const targets: Array<ClipTargetReport> = [];
    for (const target of clip.targets) {
      let report: ClipTargetReport['report'] = null;
      if (target.post_remote_id !== null) {
        const found = await this.postReports.execute({
          platform: target.platform,
          remote_id: target.post_remote_id,
        });
        report = found.isSuccess ? found.value : null;
      }
      targets.push({
        platform: target.platform,
        status: target.status,
        post_remote_id: target.post_remote_id,
        report,
      });
    }
    return Result.ok({ clip, targets });
  }
}
