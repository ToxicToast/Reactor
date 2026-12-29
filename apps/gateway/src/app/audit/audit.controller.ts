import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { map, type Observable } from 'rxjs';
import { AuditGateway } from './audit.gateway.js';
import {
  AuditEventListResponseDto,
  ListAuditEventsQueryDto,
} from './dtos/index.js';
import { auditEventListView, auditEventsRequestOf } from './functions/index.js';
import type { AuditEventView } from './interfaces/index.js';

@ApiTags('Admin · Audit')
@ApiBearerAuth()
@Controller('api/v1/admin/audit')
export class AuditController {
  constructor(private readonly audit: AuditGateway) {}

  @Get()
  @ApiOkResponse({ type: AuditEventListResponseDto })
  list(
    @Query() query: ListAuditEventsQueryDto,
  ): Observable<{ events: Array<AuditEventView> }> {
    return this.audit
      .list(auditEventsRequestOf(query))
      .pipe(map(auditEventListView));
  }
}
