import { Result } from '@toxictoast/shared-kernel';
import type { DispatchWebhookEventUseCase } from '@toxictoast/shared-webhooks-application';
import { WebhookEventHandler } from './webhook-event.handler.js';

const EVENT_ID = '0192F3A0-0000-7000-8000-00000000E001';

describe('WebhookEventHandler', () => {
  let execute: jest.Mock;
  let handler: WebhookEventHandler;

  beforeEach(() => {
    execute = jest.fn().mockResolvedValue(Result.ok(1));
    handler = new WebhookEventHandler({
      execute,
    } as unknown as DispatchWebhookEventUseCase);
  });

  it('dispatches any event under its namespace and name', async () => {
    await handler.handle({
      event_id: EVENT_ID,
      event_namespace: 'blog.post',
      event_name: 'published',
      occurred_at: '2026-12-07T18:00:00.000Z',
      payload: { slug: 'hallo' },
    });

    expect(execute).toHaveBeenCalledWith({
      event_id: EVENT_ID.toLowerCase(),
      event_key: 'blog.post.published',
      occurred_at: new Date('2026-12-07T18:00:00.000Z'),
      payload: { slug: 'hallo' },
    });
  });

  it('ignores events without an envelope', async () => {
    await handler.handle({ event_name: 'published' });

    expect(execute).not.toHaveBeenCalled();
  });
});
