import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type {
  ListScheduledClipsResponse,
  RequestClipUploadResponse,
  ScheduledClipResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { IdParamDto } from '../../common/dtos/index.js';
import { pagingOf } from '../../common/functions/index.js';
import {
  AssignClipStreamDto,
  ClipListResponseDto,
  ClipResponseDto,
  ClipTargetParamDto,
  ClipUploadResponseDto,
  ListClipsQueryDto,
  RequestClipUploadDto,
  RescheduleClipDto,
  UpdateClipTargetsDto,
} from '../dtos/index.js';
import { PublishingGateway } from '../publishing.gateway.js';

@ApiTags('Admin · Clips')
@ApiBearerAuth()
@Controller('api/v1/admin/clips')
export class ClipsController {
  constructor(private readonly publishing: PublishingGateway) {}

  @Get()
  @ApiOkResponse({ type: ClipListResponseDto })
  list(
    @Query() query: ListClipsQueryDto,
  ): Observable<ListScheduledClipsResponse> {
    return this.publishing.list(pagingOf(query));
  }

  @Get(':id')
  @ApiOkResponse({ type: ClipResponseDto })
  get(@Param() { id }: IdParamDto): Observable<ScheduledClipResponse> {
    return this.publishing.get(id);
  }

  @Post()
  @ApiCreatedResponse({ type: ClipUploadResponseDto })
  requestUpload(
    @Body() body: RequestClipUploadDto,
  ): Observable<RequestClipUploadResponse> {
    return this.publishing.requestUpload(body);
  }

  @Post(':id/confirm')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ClipResponseDto })
  confirmUpload(
    @Param() { id }: IdParamDto,
  ): Observable<ScheduledClipResponse> {
    return this.publishing.confirmUpload(id);
  }

  @Post(':id/release')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ClipResponseDto })
  release(@Param() { id }: IdParamDto): Observable<ScheduledClipResponse> {
    return this.publishing.release(id);
  }

  @Patch(':id/schedule')
  @ApiOkResponse({ type: ClipResponseDto })
  reschedule(
    @Param() { id }: IdParamDto,
    @Body() { publish_at }: RescheduleClipDto,
  ): Observable<ScheduledClipResponse> {
    return this.publishing.reschedule({ id, publish_at });
  }

  @Put(':id/targets')
  @ApiOkResponse({ type: ClipResponseDto })
  updateTargets(
    @Param() { id }: IdParamDto,
    @Body() { targets }: UpdateClipTargetsDto,
  ): Observable<ScheduledClipResponse> {
    return this.publishing.updateTargets({ id, targets });
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ClipResponseDto })
  cancel(@Param() { id }: IdParamDto): Observable<ScheduledClipResponse> {
    return this.publishing.cancel(id);
  }

  @Post(':id/targets/:platform/retry')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ClipResponseDto })
  retryTarget(
    @Param() { id, platform }: ClipTargetParamDto,
  ): Observable<ScheduledClipResponse> {
    return this.publishing.retryTarget({ id, platform });
  }

  @Put(':id/stream')
  @ApiOkResponse({ type: ClipResponseDto })
  assignStream(
    @Param() { id }: IdParamDto,
    @Body() { twitch_stream_id }: AssignClipStreamDto,
  ): Observable<ScheduledClipResponse> {
    return this.publishing.assignStream({
      id,
      twitch_stream_id: twitch_stream_id ?? undefined,
    });
  }
}
