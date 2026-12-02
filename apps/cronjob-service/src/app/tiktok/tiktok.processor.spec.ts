import type { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import type { DomainContext } from '@toxictoast/shared-kernel';
import { CorrelationContext } from '@toxictoast/shared-system';
import { UnrecoverableError, type Job } from 'bullmq';
import { of } from 'rxjs';
import { TikTokProcessor } from './tiktok.processor.js';

const ACTOR_ID = '0192f3a0-0000-7000-8000-0000000000c0';
const CID = '01a16a00-0000-7000-8000-000000000001';

describe('TikTokProcessor', () => {
  let syncTikTokAccount: jest.Mock;
  let syncTikTokPosts: jest.Mock;
  let processor: TikTokProcessor;

  beforeEach(() => {
    syncTikTokAccount = jest.fn().mockReturnValue(of({ observed: 1 }));
    syncTikTokPosts = jest.fn().mockReturnValue(of({ observed: 25 }));
    const client = {
      getService: () => ({ syncTikTokAccount, syncTikTokPosts }),
    } as unknown as ClientGrpc;
    const ctx = { id: { generate: () => CID } } as unknown as DomainContext;
    processor = new TikTokProcessor(
      client,
      ACTOR_ID,
      ctx,
      new CorrelationContext(),
    );
  });

  it('syncs the account', async () => {
    const result = await processor.process({ name: 'account.sync' } as Job);

    expect(result).toEqual({ observed: 1 });
  });

  it('syncs the videos', async () => {
    const result = await processor.process({ name: 'posts.sync' } as Job);

    expect(result).toEqual({ observed: 25 });
  });

  it('calls tiktok as system actor with only the sync permission', async () => {
    await processor.process({ name: 'account.sync' } as Job);

    const metadata = syncTikTokAccount.mock.calls[0][1] as Metadata;
    expect(metadata.get('x-actor-type')).toEqual(['system']);
    expect(metadata.get('x-actor-id')).toEqual([ACTOR_ID]);
    expect(metadata.get('x-actor-permissions')).toEqual(['tiktok.sync']);
    expect(metadata.get('x-correlation-id')).toEqual([CID]);
  });

  it('does not retry unknown jobs', async () => {
    await expect(
      processor.process({ name: 'unknown' } as Job),
    ).rejects.toBeInstanceOf(UnrecoverableError);
  });
});
