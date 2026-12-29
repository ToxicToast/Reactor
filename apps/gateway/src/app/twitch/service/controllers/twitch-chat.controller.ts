import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { map, type Observable } from 'rxjs';
import {
  ChannelIdParamDto,
  ChatMessageListResponseDto,
  ChatQueryDto,
} from '../dtos/index.js';
import {
  chatMessageListView,
  chatMessagesRequestOf,
} from '../functions/index.js';
import type { ChatMessageView } from '../interfaces/index.js';
import { TwitchServiceGateway } from '../twitch-service.gateway.js';

@ApiTags('Admin · Twitch')
@ApiBearerAuth()
@Controller('api/v1/admin/twitch/chat')
export class TwitchChatController {
  constructor(private readonly twitch: TwitchServiceGateway) {}

  @Get(':channel_id')
  @ApiOkResponse({ type: ChatMessageListResponseDto })
  list(
    @Param() { channel_id }: ChannelIdParamDto,
    @Query() query: ChatQueryDto,
  ): Observable<{ messages: Array<ChatMessageView> }> {
    return this.twitch
      .listChatMessages(chatMessagesRequestOf(channel_id, query))
      .pipe(map(chatMessageListView));
  }
}
