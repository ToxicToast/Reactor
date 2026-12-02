import type { UseCase } from '@toxictoast/shared-application';
import { Result } from '@toxictoast/shared-kernel';
import type { PostRepository } from '@toxictoast/publisher-domain';
import type { ListPostReportsInput, PostReportPage } from '../data/index.js';
import { byReportValue } from '../functions/index.js';
import type { PostReportReader } from '../services/index.js';

/**
 * Beitragsliste und Ranking. Sortiert wird nach gerechneten Fenstern, also
 * erst nach dem Laden; bei einigen hundert Beiträgen kostet das nichts.
 */
export class ListPostReportsUseCase implements UseCase<
  ListPostReportsInput,
  PostReportPage
> {
  constructor(
    private readonly posts: PostRepository,
    private readonly reader: PostReportReader,
  ) {}

  async execute(input: ListPostReportsInput): Promise<Result<PostReportPage>> {
    const reports = await this.reader.reportsOf(
      await this.posts.matching(input.filter),
    );
    const ordered =
      input.sort === null
        ? reports
        : [...reports].sort(byReportValue(input.sort));
    return Result.ok({
      total: ordered.length,
      items: ordered.slice(input.offset, input.offset + input.limit),
    });
  }
}
