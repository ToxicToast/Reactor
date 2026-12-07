import { status } from '@grpc/grpc-js';
import {
  DomainPersistence,
  StartOAuthUseCase,
} from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOAuthTokenStore,
  InMemoryOutbox,
  InMemoryPublicationCheckpointStore,
} from '@toxictoast/shared-application/testing';
import {
  grpcCode,
  TestActorProvider,
  testActor,
} from '@toxictoast/shared-grpc/testing';
import {
  CompleteTikTokAuthorizationUseCase,
  DisconnectTikTokAccountUseCase,
  ListTikTokAccountsUseCase,
  PublishTikTokDraftUseCase,
  ResolveTikTokDraftsUseCase,
  SyncTikTokAccountUseCase,
  SyncTikTokPostMetricsUseCase,
  SyncTikTokPostsUseCase,
  TIKTOK_SCOPES,
} from '@toxictoast/tiktok-application';
import {
  createTestContext,
  FakeTikTokAccountSource,
  FakeTikTokAuthClient,
  FakeTikTokDraftUploader,
  FakeTikTokVideoSource,
  InMemoryTikTokAccountRepository,
  OPEN_ID,
  tiktokAccountAnemic,
} from '@toxictoast/tiktok-application/testing';
import {
  TikTokAccountFactory,
  type TikTokAccountId,
} from '@toxictoast/tiktok-domain';
import { TikTokGrpcController } from './tiktok-grpc.controller.js';

const ACCOUNT_ID = '0192f3a0-0000-7000-8000-000000000c01';
const CLIP_ID = '0192f3a0-0000-7000-8000-000000000d01';
const OTHER_OPEN_ID = 'another-open-id';
const REDIRECT = 'http://localhost:4000/admin/tiktok/callback';
const PUBLISH = {
  clip_id: CLIP_ID,
  mime_type: 'video/mp4',
  size: 8_605_316,
  media_url: 'https://storage.test/download/clips/clip.mp4',
};

describe('TikTokGrpcController', () => {
  let actors: TestActorProvider;
  let controller: TikTokGrpcController;

  beforeEach(async () => {
    const ctx = createTestContext();
    const accounts = new InMemoryTikTokAccountRepository();
    const tokens = new InMemoryOAuthTokenStore<TikTokAccountId>();
    const outbox = new InMemoryOutbox();
    const uow = new ImmediateUnitOfWork();
    const persistence = new DomainPersistence(outbox, uow);
    const factory = new TikTokAccountFactory(ctx);
    const auth = new FakeTikTokAuthClient();
    const videos = new FakeTikTokVideoSource();
    const uploader = new FakeTikTokDraftUploader();
    uploader.posted.set('v_inbox_file~v2.1', '7512345678901234567');

    await accounts.save(
      tiktokAccountAnemic(ACCOUNT_ID, { open_id: OTHER_OPEN_ID }),
    );

    actors = new TestActorProvider(testActor(['tiktok.account.manage']));
    controller = new TikTokGrpcController(
      new StartOAuthUseCase(auth, TIKTOK_SCOPES),
      new CompleteTikTokAuthorizationUseCase(
        factory,
        accounts,
        persistence,
        auth,
        tokens,
      ),
      new ListTikTokAccountsUseCase(accounts),
      new DisconnectTikTokAccountUseCase(
        factory,
        accounts,
        persistence,
        tokens,
      ),
      new SyncTikTokAccountUseCase(
        accounts,
        new FakeTikTokAccountSource(),
        outbox,
        uow,
        ctx,
      ),
      new SyncTikTokPostsUseCase(accounts, videos, outbox, uow, ctx),
      new SyncTikTokPostMetricsUseCase(accounts, videos, outbox, uow, ctx),
      new PublishTikTokDraftUseCase(
        accounts,
        uploader,
        new InMemoryPublicationCheckpointStore(),
      ),
      new ResolveTikTokDraftsUseCase(accounts, uploader),
      actors,
    );
  });

  it('starts the authorization', async () => {
    const response = await controller.startTikTokAuthorization({
      state: 'state-1',
      redirect_uri: REDIRECT,
    });

    expect(new URL(response.url).searchParams.get('state')).toBe('state-1');
  });

  it('completes the authorization and returns the account', async () => {
    const response = await controller.completeTikTokAuthorization({
      code: 'code-1',
      redirect_uri: REDIRECT,
    });

    expect(response.account).toMatchObject({
      open_id: OPEN_ID,
      username: 'toxictoast',
      connected: true,
    });
  });

  it('lists the accounts', async () => {
    const response = await controller.listTikTokAccounts();

    expect(response.accounts).toEqual([
      expect.objectContaining({
        id: ACCOUNT_ID,
        created_at: '2026-12-01T10:00:00.000Z',
      }),
    ]);
  });

  it('disconnects an account', async () => {
    const response = await controller.disconnectTikTokAccount({
      id: ACCOUNT_ID,
    });

    expect(response.account?.connected).toBe(false);
  });

  it('refuses an id that is not a uuid', async () => {
    await expect(
      grpcCode(controller.disconnectTikTokAccount({ id: 'kaputt' })),
    ).resolves.toBe(status.INVALID_ARGUMENT);
  });

  it('requires the manage permission', async () => {
    actors.actor = testActor(['tiktok.sync']);

    await expect(grpcCode(controller.listTikTokAccounts())).resolves.toBe(
      status.PERMISSION_DENIED,
    );
  });

  it('syncs with the sync permission only', async () => {
    await expect(grpcCode(controller.syncTikTokAccount())).resolves.toBe(
      status.PERMISSION_DENIED,
    );

    actors.actor = testActor(['tiktok.sync']);

    await expect(controller.syncTikTokAccount()).resolves.toEqual({
      observed: 1,
    });
    await expect(controller.syncTikTokPosts()).resolves.toEqual({
      observed: 0,
    });
    await expect(
      controller.syncTikTokPostMetrics({ remote_ids: ['missing'] }),
    ).resolves.toEqual({ observed: 0, failed: 1 });
  });

  it('publishes with the publish permission only', async () => {
    await expect(
      grpcCode(controller.publishTikTokDraft(PUBLISH)),
    ).resolves.toBe(status.PERMISSION_DENIED);

    actors.actor = testActor(['tiktok.publish']);

    await expect(controller.publishTikTokDraft(PUBLISH)).resolves.toEqual({
      remote_id: 'v_inbox_file~v2.1',
      error: undefined,
      retryable: false,
    });
  });

  it('refuses a clip id that is not a uuid', async () => {
    actors.actor = testActor(['tiktok.publish']);

    await expect(
      grpcCode(
        controller.publishTikTokDraft({ ...PUBLISH, clip_id: 'kaputt' }),
      ),
    ).resolves.toBe(status.INVALID_ARGUMENT);
  });

  it('resolves drafts with the publish permission only', async () => {
    await expect(
      grpcCode(
        controller.resolveTikTokDrafts({ publish_ids: ['v_inbox_file~v2.1'] }),
      ),
    ).resolves.toBe(status.PERMISSION_DENIED);

    actors.actor = testActor(['tiktok.publish']);

    await expect(
      controller.resolveTikTokDrafts({
        publish_ids: ['v_inbox_file~v2.1', 'v_inbox_file~v2.2'],
      }),
    ).resolves.toEqual({
      drafts: [
        { publish_id: 'v_inbox_file~v2.1', post_id: '7512345678901234567' },
        { publish_id: 'v_inbox_file~v2.2', post_id: undefined },
      ],
    });
  });
});
