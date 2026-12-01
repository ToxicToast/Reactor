import { Controller, Delete, Get, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type {
  DisconnectInstagramAccountResponse,
  ListInstagramAccountsResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { IdParamDto } from '../../common/dtos/index.js';
import {
  InstagramAccountListResponseDto,
  InstagramAccountResponseDto,
} from '../dtos/index.js';
import { InstagramGateway } from '../instagram.gateway.js';

@ApiTags('Admin · Instagram')
@ApiBearerAuth()
@Controller('api/v1/admin/instagram/accounts')
export class InstagramAccountsController {
  constructor(private readonly instagram: InstagramGateway) {}

  @Get()
  @ApiOkResponse({ type: InstagramAccountListResponseDto })
  list(): Observable<ListInstagramAccountsResponse> {
    return this.instagram.listAccounts();
  }

  @Delete(':id')
  @ApiOkResponse({ type: InstagramAccountResponseDto })
  disconnect(
    @Param() { id }: IdParamDto,
  ): Observable<DisconnectInstagramAccountResponse> {
    return this.instagram.disconnectAccount(id);
  }
}
