import { Controller } from '@nestjs/common';
import {
  PublisherPermission,
  ReportServiceControllerMethods,
  type GetAccountTimelineRequest,
  type GetAccountTimelineResponse,
  type GetClipReportRequest,
  type GetClipReportResponse,
  type GetPostPatternsRequest,
  type GetPostPatternsResponse,
  type GetPostReportRequest,
  type GetPostReportResponse,
  type ListPostReportsRequest,
  type ListPostReportsResponse,
  type ListReportAccountsResponse,
  type ReportServiceController,
} from '@toxictoast/contracts-grpc';
import {
  GetAccountTimelineUseCase,
  GetClipReportUseCase,
  GetPostPatternsUseCase,
  GetPostReportUseCase,
  ListPostReportsUseCase,
  ListReportAccountsUseCase,
} from '@toxictoast/publisher-application';
import {
  invalidArgument,
  parseId,
  requirePermission,
  unwrap,
} from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';
import {
  postFilterOf,
  reportPageOf,
  reportPlatformOf,
  reportSortOf,
} from '../functions/index.js';
import { ReportGrpcMapper } from '../mappers/index.js';

@Controller()
@ReportServiceControllerMethods()
export class ReportGrpcController implements ReportServiceController {
  private readonly mapper = new ReportGrpcMapper();

  constructor(
    private readonly listAccountsUseCase: ListReportAccountsUseCase,
    private readonly accountTimelineUseCase: GetAccountTimelineUseCase,
    private readonly listPostsUseCase: ListPostReportsUseCase,
    private readonly postReportUseCase: GetPostReportUseCase,
    private readonly patternsUseCase: GetPostPatternsUseCase,
    private readonly clipReportUseCase: GetClipReportUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async listReportAccounts(): Promise<ListReportAccountsResponse> {
    requirePermission(this.actors.current(), PublisherPermission.REPORT_READ);
    const accounts = unwrap(await this.listAccountsUseCase.execute());
    return {
      accounts: accounts.map((report) => this.mapper.accountEntry(report)),
    };
  }

  async getAccountTimeline(
    request: GetAccountTimelineRequest,
  ): Promise<GetAccountTimelineResponse> {
    requirePermission(this.actors.current(), PublisherPermission.REPORT_READ);
    const timeline = unwrap(
      await this.accountTimelineUseCase.execute({
        platform: reportPlatformOf(request.platform, 'platform'),
        remote_id: request.remote_id,
      }),
    );
    return {
      account: this.mapper.account(timeline.account),
      snapshots: timeline.snapshots.map((snapshot) => {
        return this.mapper.accountSnapshot(snapshot);
      }),
    };
  }

  async listPostReports(
    request: ListPostReportsRequest,
  ): Promise<ListPostReportsResponse> {
    requirePermission(this.actors.current(), PublisherPermission.REPORT_READ);
    const page = unwrap(
      await this.listPostsUseCase.execute({
        filter: postFilterOf(request.filter),
        sort: reportSortOf(request.sort, 'sort'),
        ...reportPageOf(request.limit, request.offset),
      }),
    );
    return {
      total: page.total,
      items: page.items.map((report) => this.mapper.postEntry(report)),
    };
  }

  async getPostReport(
    request: GetPostReportRequest,
  ): Promise<GetPostReportResponse> {
    requirePermission(this.actors.current(), PublisherPermission.REPORT_READ);
    const detail = unwrap(
      await this.postReportUseCase.execute({
        platform: reportPlatformOf(request.platform, 'platform'),
        remote_id: request.remote_id,
      }),
    );
    return {
      report: this.mapper.postEntry(detail),
      snapshots: detail.snapshots.map((snapshot) => {
        return this.mapper.postSnapshot(snapshot);
      }),
    };
  }

  async getPostPatterns(
    request: GetPostPatternsRequest,
  ): Promise<GetPostPatternsResponse> {
    requirePermission(this.actors.current(), PublisherPermission.REPORT_READ);
    const measure = reportSortOf(request.measure, 'measure');
    if (measure === null) {
      throw invalidArgument('measure is required');
    }
    const patterns = unwrap(
      await this.patternsUseCase.execute({
        filter: postFilterOf(request.filter),
        measure,
      }),
    );
    return {
      weekday: patterns.weekday.map((bucket) => this.mapper.bucket(bucket)),
      hour: patterns.hour.map((bucket) => this.mapper.bucket(bucket)),
      text_length: patterns.text_length.map((bucket) => {
        return this.mapper.bucket(bucket);
      }),
      hashtag: patterns.hashtag.map((bucket) => this.mapper.bucket(bucket)),
    };
  }

  async getClipReport(
    request: GetClipReportRequest,
  ): Promise<GetClipReportResponse> {
    requirePermission(this.actors.current(), PublisherPermission.REPORT_READ);
    const report = unwrap(
      await this.clipReportUseCase.execute({
        id: parseId<'Clip'>(request.id),
      }),
    );
    return {
      id: report.clip.id,
      filename: report.clip.filename,
      publish_at: report.clip.publish_at.toISOString(),
      status: report.clip.status,
      targets: report.targets.map((target) => this.mapper.clipTarget(target)),
    };
  }
}
