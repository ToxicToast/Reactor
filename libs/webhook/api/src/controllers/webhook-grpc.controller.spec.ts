import { status } from '@grpc/grpc-js';
import { WebhookPermission } from '@toxictoast/contracts-grpc';
import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import {
  anonymousTestActor,
  grpcCode,
  TestActorProvider,
  testActor,
} from '@toxictoast/shared-grpc/testing';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import {
  CreateWebhookUseCase,
  DeleteWebhookUseCase,
  ListWebhookDeliveriesUseCase,
  ListWebhooksUseCase,
  RotateWebhookSecretUseCase,
  UpdateWebhookUseCase,
} from '@toxictoast/shared-webhooks-application';
import {
  FixedWebhookSecretGenerator,
  InMemoryWebhookDeliveryRepository,
  InMemoryWebhookRepository,
} from '@toxictoast/shared-webhooks-application/testing';
import { WebhookFactory } from '@toxictoast/shared-webhooks-domain';
import { WebhookGrpcController } from './webhook-grpc.controller.js';

describe('WebhookGrpcController', () => {
  let actors: TestActorProvider;
  let controller: WebhookGrpcController;

  beforeEach(() => {
    actors = new TestActorProvider(anonymousTestActor());
    const factory = new WebhookFactory(
      createUuidTestContext(new Date('2026-12-07T18:00:00Z')),
    );
    const webhooks = new InMemoryWebhookRepository();
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    const secrets = new FixedWebhookSecretGenerator();

    controller = new WebhookGrpcController(
      new CreateWebhookUseCase(factory, webhooks, persistence, secrets),
      new ListWebhooksUseCase(webhooks),
      new UpdateWebhookUseCase(factory, webhooks, persistence),
      new DeleteWebhookUseCase(factory, webhooks, persistence),
      new RotateWebhookSecretUseCase(factory, webhooks, persistence, secrets),
      new ListWebhookDeliveriesUseCase(
        webhooks,
        new InMemoryWebhookDeliveryRepository(),
      ),
      actors,
    );
  });

  it('requires the webhook permission', async () => {
    expect(await grpcCode(controller.listWebhooks())).toBe(
      status.UNAUTHENTICATED,
    );

    actors.actor = testActor();
    expect(await grpcCode(controller.listWebhooks())).toBe(
      status.PERMISSION_DENIED,
    );
  });

  it('returns the secret only on create and rotate', async () => {
    actors.actor = testActor([WebhookPermission.MANAGE]);

    const created = await controller.createWebhook({
      url: 'https://hooks.example.com/all',
      events: ['blog.post.*', 'twitch.stream.*'],
    });
    const rotated = await controller.rotateWebhookSecret({
      id: created.webhook?.id ?? '',
    });
    const listed = await controller.listWebhooks();

    expect(created.secret).toBe('whsec_1');
    expect(rotated.secret).toBe('whsec_2');
    expect(listed.webhooks).toHaveLength(1);
    expect(listed.webhooks[0]).not.toHaveProperty('secret');
  });

  it('creates discord webhooks and rejects unknown formats', async () => {
    actors.actor = testActor([WebhookPermission.MANAGE]);

    const created = await controller.createWebhook({
      url: 'https://discord.com/api/webhooks/1/abc',
      events: ['publisher.clip.target_published'],
      format: 'discord',
    });

    expect(created.webhook?.format).toBe('discord');
    expect(
      await grpcCode(
        controller.createWebhook({
          url: 'https://hooks.example.com',
          events: ['*'],
          format: 'xml',
        }),
      ),
    ).toBe(status.INVALID_ARGUMENT);
  });
});
