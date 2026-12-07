import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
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
  CreateWebhookResponse,
  DeleteWebhookResponse,
  ListWebhooksResponse,
  RotateWebhookSecretResponse,
  UpdateWebhookResponse,
} from '@toxictoast/contracts-grpc';
import { map, type Observable } from 'rxjs';
import { IdParamDto } from '../../common/dtos/index.js';
import {
  CreateWebhookDto,
  UpdateWebhookDto,
  WebhookDeliveriesQueryDto,
  WebhookDeliveryListResponseDto,
  WebhookListResponseDto,
  WebhookResponseDto,
  WebhookSecretResponseDto,
} from '../dtos/index.js';
import { webhookDeliveryView } from '../functions/index.js';
import type { WebhookDeliveryView } from '../interfaces/index.js';
import { WebhooksGateway } from '../webhooks.gateway.js';

@ApiTags('Admin · Webhooks')
@ApiBearerAuth()
@Controller('api/v1/admin/webhooks')
export class WebhooksController {
  constructor(private readonly webhooks: WebhooksGateway) {}

  @Get()
  @ApiOkResponse({ type: WebhookListResponseDto })
  list(): Observable<ListWebhooksResponse> {
    return this.webhooks.list();
  }

  @Post()
  @ApiCreatedResponse({ type: WebhookSecretResponseDto })
  create(@Body() body: CreateWebhookDto): Observable<CreateWebhookResponse> {
    return this.webhooks.create(body);
  }

  @Put(':id')
  @ApiOkResponse({ type: WebhookResponseDto })
  update(
    @Param() { id }: IdParamDto,
    @Body() body: UpdateWebhookDto,
  ): Observable<UpdateWebhookResponse> {
    return this.webhooks.update({ id, ...body });
  }

  @Delete(':id')
  @ApiOkResponse({ type: WebhookResponseDto })
  delete(@Param() { id }: IdParamDto): Observable<DeleteWebhookResponse> {
    return this.webhooks.delete(id);
  }

  @Post(':id/rotate-secret')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: WebhookSecretResponseDto })
  rotateSecret(
    @Param() { id }: IdParamDto,
  ): Observable<RotateWebhookSecretResponse> {
    return this.webhooks.rotateSecret(id);
  }

  @Get(':id/deliveries')
  @ApiOkResponse({ type: WebhookDeliveryListResponseDto })
  deliveries(
    @Param() { id }: IdParamDto,
    @Query() query: WebhookDeliveriesQueryDto,
  ): Observable<{ deliveries: Array<WebhookDeliveryView> }> {
    return this.webhooks.listDeliveries({ webhook_id: id, ...query }).pipe(
      map((response) => {
        return { deliveries: response.deliveries.map(webhookDeliveryView) };
      }),
    );
  }
}
