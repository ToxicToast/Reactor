import { Controller } from '@nestjs/common';
import {
  WebhookPermission,
  WebhookServiceControllerMethods,
  type CreateWebhookRequest,
  type CreateWebhookResponse,
  type DeleteWebhookRequest,
  type DeleteWebhookResponse,
  type ListWebhookDeliveriesRequest,
  type ListWebhookDeliveriesResponse,
  type ListWebhooksResponse,
  type RotateWebhookSecretRequest,
  type RotateWebhookSecretResponse,
  type UpdateWebhookRequest,
  type UpdateWebhookResponse,
  type WebhookServiceController,
} from '@toxictoast/contracts-grpc';
import {
  mapOptionalEnum,
  parseId,
  requirePermission,
  unwrap,
} from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';
import {
  CreateWebhookUseCase,
  DeleteWebhookUseCase,
  ListWebhookDeliveriesUseCase,
  ListWebhooksUseCase,
  RotateWebhookSecretUseCase,
  UpdateWebhookUseCase,
} from '@toxictoast/shared-webhooks-application';
import { WEBHOOK_DELIVERY_STATUS_FROM_PROTO } from '../constants/index.js';
import { WebhookGrpcMapper } from '../mappers/index.js';

/** Alles nur mit webhook.manage */
@Controller()
@WebhookServiceControllerMethods()
export class WebhookGrpcController implements WebhookServiceController {
  private readonly webhooks = new WebhookGrpcMapper();

  constructor(
    private readonly createWebhookUseCase: CreateWebhookUseCase,
    private readonly listWebhooksUseCase: ListWebhooksUseCase,
    private readonly updateWebhookUseCase: UpdateWebhookUseCase,
    private readonly deleteWebhookUseCase: DeleteWebhookUseCase,
    private readonly rotateWebhookSecretUseCase: RotateWebhookSecretUseCase,
    private readonly listWebhookDeliveriesUseCase: ListWebhookDeliveriesUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async createWebhook(
    request: CreateWebhookRequest,
  ): Promise<CreateWebhookResponse> {
    this.requireManage();
    const { webhook, secret } = unwrap(
      await this.createWebhookUseCase.execute({
        url: request.url,
        events: request.events,
        description: request.description,
        format: request.format,
      }),
    );
    return { webhook: this.webhooks.toWebhook(webhook), secret };
  }

  async listWebhooks(): Promise<ListWebhooksResponse> {
    this.requireManage();
    const webhooks = unwrap(await this.listWebhooksUseCase.execute());
    return {
      webhooks: webhooks.map((webhook) => this.webhooks.toWebhook(webhook)),
    };
  }

  async updateWebhook(
    request: UpdateWebhookRequest,
  ): Promise<UpdateWebhookResponse> {
    this.requireManage();
    const webhook = unwrap(
      await this.updateWebhookUseCase.execute({
        id: parseId<'Webhook'>(request.id),
        url: request.url,
        events: request.events,
        description: request.description,
        format: request.format,
        active: request.active,
      }),
    );
    return { webhook: this.webhooks.toWebhook(webhook) };
  }

  async deleteWebhook(
    request: DeleteWebhookRequest,
  ): Promise<DeleteWebhookResponse> {
    this.requireManage();
    const webhook = unwrap(
      await this.deleteWebhookUseCase.execute({
        id: parseId<'Webhook'>(request.id),
      }),
    );
    return { webhook: this.webhooks.toWebhook(webhook) };
  }

  async rotateWebhookSecret(
    request: RotateWebhookSecretRequest,
  ): Promise<RotateWebhookSecretResponse> {
    this.requireManage();
    const { webhook, secret } = unwrap(
      await this.rotateWebhookSecretUseCase.execute({
        id: parseId<'Webhook'>(request.id),
      }),
    );
    return { webhook: this.webhooks.toWebhook(webhook), secret };
  }

  async listWebhookDeliveries(
    request: ListWebhookDeliveriesRequest,
  ): Promise<ListWebhookDeliveriesResponse> {
    this.requireManage();
    const deliveries = unwrap(
      await this.listWebhookDeliveriesUseCase.execute({
        webhook_id: parseId<'Webhook'>(request.webhook_id, 'webhook_id'),
        status: mapOptionalEnum(
          WEBHOOK_DELIVERY_STATUS_FROM_PROTO,
          request.status,
          'status',
        ),
        limit: request.limit,
        offset: request.offset,
      }),
    );
    return {
      deliveries: deliveries.map((delivery) => {
        return this.webhooks.toDelivery(delivery);
      }),
    };
  }

  private requireManage(): void {
    requirePermission(this.actors.current(), WebhookPermission.MANAGE);
  }
}
