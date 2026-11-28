import { Controller, Delete, Get, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type {
  DisconnectYouTubeChannelResponse,
  ListYouTubeChannelsResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { IdParamDto } from '../../common/dtos/index.js';
import {
  YouTubeChannelListResponseDto,
  YouTubeChannelResponseDto,
} from '../dtos/index.js';
import { YouTubeGateway } from '../youtube.gateway.js';

@ApiTags('Admin · YouTube')
@ApiBearerAuth()
@Controller('api/v1/admin/youtube/channels')
export class YouTubeChannelsController {
  constructor(private readonly youtube: YouTubeGateway) {}

  @Get()
  @ApiOkResponse({ type: YouTubeChannelListResponseDto })
  list(): Observable<ListYouTubeChannelsResponse> {
    return this.youtube.listChannels();
  }

  @Delete(':id')
  @ApiOkResponse({ type: YouTubeChannelResponseDto })
  disconnect(
    @Param() { id }: IdParamDto,
  ): Observable<DisconnectYouTubeChannelResponse> {
    return this.youtube.disconnectChannel(id);
  }
}
