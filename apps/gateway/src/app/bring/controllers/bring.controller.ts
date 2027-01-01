import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { SyncBringResponse } from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { BringGateway } from '../bring.gateway.js';
import { SyncBringResponseDto } from '../dtos/index.js';

@ApiTags('Bring!')
@ApiBearerAuth()
@Controller('api/v1/bring')
export class BringController {
  constructor(private readonly bring: BringGateway) {}

  @Post('sync')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: SyncBringResponseDto })
  sync(): Observable<SyncBringResponse> {
    return this.bring.sync();
  }
}
