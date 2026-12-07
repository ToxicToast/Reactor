import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type {
  GetAccountTimelineResponse,
  GetClipReportResponse,
  GetPostPatternsResponse,
  GetPostReportResponse,
  ListPostReportsResponse,
  ListReportAccountsResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { IdParamDto } from '../../common/dtos/index.js';
import {
  AccountTimelineResponseDto,
  ClipReportResponseDto,
  ListPostReportsQueryDto,
  PostPatternsQueryDto,
  PostPatternsResponseDto,
  PostReportListResponseDto,
  PostReportResponseDto,
  ReportAccountListResponseDto,
  ReportRefParamDto,
} from '../dtos/index.js';
import { reportFilterOf, reportMeasureOf } from '../functions/index.js';
import { ReportsGateway } from '../reports.gateway';

@ApiTags('Admin · Reports')
@ApiBearerAuth()
@Controller('api/v1/admin/reports')
export class ReportsController {
  constructor(private readonly reports: ReportsGateway) {}

  @Get('accounts')
  @ApiOkResponse({ type: ReportAccountListResponseDto })
  accounts(): Observable<ListReportAccountsResponse> {
    return this.reports.listAccounts();
  }

  @Get('accounts/:platform/:remote_id/timeline')
  @ApiOkResponse({ type: AccountTimelineResponseDto })
  accountTimeline(
    @Param() param: ReportRefParamDto,
  ): Observable<GetAccountTimelineResponse> {
    return this.reports.accountTimeline({
      platform: param.platform,
      remote_id: param.remote_id,
    });
  }

  @Get('posts')
  @ApiOkResponse({ type: PostReportListResponseDto })
  posts(
    @Query() query: ListPostReportsQueryDto,
  ): Observable<ListPostReportsResponse> {
    return this.reports.listPosts({
      filter: reportFilterOf(query),
      sort: reportMeasureOf(query),
      limit: query.limit ?? 0,
      offset: query.offset ?? 0,
    });
  }

  @Get('posts/:platform/:remote_id')
  @ApiOkResponse({ type: PostReportResponseDto })
  post(@Param() param: ReportRefParamDto): Observable<GetPostReportResponse> {
    return this.reports.post({
      platform: param.platform,
      remote_id: param.remote_id,
    });
  }

  @Get('patterns')
  @ApiOkResponse({ type: PostPatternsResponseDto })
  patterns(
    @Query() query: PostPatternsQueryDto,
  ): Observable<GetPostPatternsResponse> {
    return this.reports.patterns({
      filter: reportFilterOf(query),
      measure: reportMeasureOf(query),
    });
  }

  @Get('clips/:id')
  @ApiOkResponse({ type: ClipReportResponseDto })
  clip(@Param() { id }: IdParamDto): Observable<GetClipReportResponse> {
    return this.reports.clip(id);
  }
}
