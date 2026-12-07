import type { ClientGrpc } from '@nestjs/microservices';
import {
  REPORT_SERVICE_NAME,
  type GetAccountTimelineRequest,
  type GetAccountTimelineResponse,
  type GetClipReportResponse,
  type GetPostPatternsRequest,
  type GetPostPatternsResponse,
  type GetPostReportRequest,
  type GetPostReportResponse,
  type ListPostReportsRequest,
  type ListPostReportsResponse,
  type ListReportAccountsResponse,
  type ReportServiceClient,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../grpc/abstracts/index.js';
import type { RequestMetadata } from '../grpc/services/index.js';

export class ReportsGateway extends GrpcGateway<ReportServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, REPORT_SERVICE_NAME, metadata);
  }

  listAccounts(): Observable<ListReportAccountsResponse> {
    return this.service.listReportAccounts({}, this.metadata());
  }

  accountTimeline(
    request: GetAccountTimelineRequest,
  ): Observable<GetAccountTimelineResponse> {
    return this.service.getAccountTimeline(request, this.metadata());
  }

  listPosts(
    request: ListPostReportsRequest,
  ): Observable<ListPostReportsResponse> {
    return this.service.listPostReports(request, this.metadata());
  }

  post(request: GetPostReportRequest): Observable<GetPostReportResponse> {
    return this.service.getPostReport(request, this.metadata());
  }

  patterns(
    request: GetPostPatternsRequest,
  ): Observable<GetPostPatternsResponse> {
    return this.service.getPostPatterns(request, this.metadata());
  }

  clip(id: string): Observable<GetClipReportResponse> {
    return this.service.getClipReport({ id }, this.metadata());
  }
}
