import { Controller, Delete, Get, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type {
  DisconnectTikTokAccountResponse,
  ListTikTokAccountsResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { IdParamDto } from '../../common/dtos/index.js';
import {
  TikTokAccountListResponseDto,
  TikTokAccountResponseDto,
} from '../dtos/index.js';
import { TikTokGateway } from '../tiktok.gateway.js';

@ApiTags('Admin · TikTok')
@ApiBearerAuth()
@Controller('api/v1/admin/tiktok/accounts')
export class TikTokAccountsController {
  constructor(private readonly tiktok: TikTokGateway) {}

  @Get()
  @ApiOkResponse({ type: TikTokAccountListResponseDto })
  list(): Observable<ListTikTokAccountsResponse> {
    return this.tiktok.listAccounts();
  }

  @Delete(':id')
  @ApiOkResponse({ type: TikTokAccountResponseDto })
  disconnect(
    @Param() { id }: IdParamDto,
  ): Observable<DisconnectTikTokAccountResponse> {
    return this.tiktok.disconnectAccount(id);
  }
}
