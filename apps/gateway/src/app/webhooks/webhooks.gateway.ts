import type { ClientGrpc } from '@nestjs/microservices';
import {
  WEBHOOK_SERVICE_NAME,
  type CreateWebhookRequest,
  type CreateWebhookResponse,
  type DeleteWebhookResponse,
  type ListWebhookDeliveriesRequest,
  type ListWebhookDeliveriesResponse,
  type ListWebhooksResponse,
  type RotateWebhookSecretResponse,
  type UpdateWebhookRequest,
  type UpdateWebhookResponse,
  type WebhookServiceClient,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../grpc/abstracts/index.js';
import type { RequestMetadata } from '../grpc/services/index.js';

export class WebhooksGateway extends GrpcGateway<WebhookServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, WEBHOOK_SERVICE_NAME, metadata);
  }

  create(request: CreateWebhookRequest): Observable<CreateWebhookResponse> {
    return this.service.createWebhook(request, this.metadata());
  }

  list(): Observable<ListWebhooksResponse> {
    return this.service.listWebhooks({}, this.metadata());
  }

  update(request: UpdateWebhookRequest): Observable<UpdateWebhookResponse> {
    return this.service.updateWebhook(request, this.metadata());
  }

  delete(id: string): Observable<DeleteWebhookResponse> {
    return this.service.deleteWebhook({ id }, this.metadata());
  }

  rotateSecret(id: string): Observable<RotateWebhookSecretResponse> {
    return this.service.rotateWebhookSecret({ id }, this.metadata());
  }

  listDeliveries(
    request: ListWebhookDeliveriesRequest,
  ): Observable<ListWebhookDeliveriesResponse> {
    return this.service.listWebhookDeliveries(request, this.metadata());
  }
}
