import { Injectable, Logger } from '@nestjs/common';
import { DispatchWebhookEventUseCase } from '@toxictoast/shared-webhooks-application';
import { webhookEventOf } from '../functions/index.js';

/** Jedes Kafka-Event kann einen Webhook auslösen; doppelte Events fängt die Eindeutigkeit je Webhook und Event ab. */
@Injectable()
export class WebhookEventHandler {
  private readonly logger = new Logger(WebhookEventHandler.name);

  constructor(
    private readonly dispatchWebhookEventUseCase: DispatchWebhookEventUseCase,
  ) {}

  async handle(event: unknown): Promise<void> {
    const input = webhookEventOf(event);
    if (input.isFailure) {
      this.logger.warn(
        `Ignoring an event without webhook data: ${input.error.message}`,
      );
      return;
    }

    const result = await this.dispatchWebhookEventUseCase.execute(input.value);
    if (result.isFailure) {
      this.logger.warn(
        `${input.value.event_key} ${input.value.event_id} not dispatched: ${result.error.message}`,
      );
    }
  }
}
