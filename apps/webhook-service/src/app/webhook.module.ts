import { Module } from '@nestjs/common';
import {
  WebhookEventHandler,
  WebhookGrpcController,
} from '@toxictoast/webhook-api';

/** Use Cases und Relay kommen global aus dem WebhooksModule */
@Module({
  controllers: [WebhookGrpcController],
  providers: [WebhookEventHandler],
  exports: [WebhookEventHandler],
})
export class WebhookModule {}
