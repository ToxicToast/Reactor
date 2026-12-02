import type { UseCase } from '@toxictoast/shared-application';
import { Result } from '@toxictoast/shared-kernel';
import {
  patternsOf,
  reportValueOf,
  type PostPatterns,
  type PostRepository,
} from '@toxictoast/publisher-domain';
import type { GetPostPatternsInput } from '../data/index.js';
import type { PostReportReader } from '../services/index.js';

/** Wochentag, Uhrzeit, Textlänge und Hashtags für eine Kennzahl in einem Fenster */
export class GetPostPatternsUseCase implements UseCase<
  GetPostPatternsInput,
  PostPatterns
> {
  constructor(
    private readonly posts: PostRepository,
    private readonly reader: PostReportReader,
  ) {}

  async execute(input: GetPostPatternsInput): Promise<Result<PostPatterns>> {
    const reports = await this.reader.reportsOf(
      await this.posts.matching(input.filter),
    );
    return Result.ok(
      patternsOf(
        reports.map((report) => {
          return {
            post: report.post,
            value: reportValueOf(report.windows, input.measure),
          };
        }),
      ),
    );
  }
}
