import { status } from '@grpc/grpc-js';
import {
  CompleteInstagramAuthorizationUseCase,
  DisconnectInstagramAccountUseCase,
  INSTAGRAM_SCOPES,
  ListInstagramAccountsUseCase,
  PublishInstagramReelUseCase,
  SyncInstagramAccountUseCase,
  SyncInstagramPostMetricsUseCase,
  SyncInstagramPostsUseCase,
} from '@toxictoast/instagram-application';
import {
  createTestContext,
  FakeInstagramAccountSource,
  FakeInstagramAuthClient,
  FakeInstagramInsightsSource,
  FakeInstagramMediaSource,
  FakeInstagramReelPublisher,
  INSTAGRAM_ID,
  instagramAccountAnemic,
  InMemoryInstagramAccountRepository,
} from '@toxictoast/instagram-application/testing';
import {
  InstagramAccountFactory,
  type InstagramAccountId,
} from '@toxictoast/instagram-domain';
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
import { InstagramGrpcController } from './instagram-grpc.controller.js';

const ACCOUNT_ID = '0192f3a0-0000-7000-8000-000000000b01';
const CLIP_ID = '0192f3a0-0000-7000-8000-000000000d01';
const OTHER_INSTAGRAM_ID = '17841400000000000';
const REDIRECT = 'http://localhost:4000/admin/instagram/callback';
const PUBLISH = {
  clip_id: CLIP_ID,
  caption: 'Der Flamer #wow',
  media_url: 'https://storage.test/download/clips/clip.mp4',
};

describe('InstagramGrpcController', () => {
  let actors: TestActorProvider;
  let controller: InstagramGrpcController;

  beforeEach(async () => {
    const ctx = createTestContext();
    const accounts = new InMemoryInstagramAccountRepository();
    const tokens = new InMemoryOAuthTokenStore<InstagramAccountId>();
    const outbox = new InMemoryOutbox();
    const uow = new ImmediateUnitOfWork();
    const persistence = new DomainPersistence(outbox, uow);
    const factory = new InstagramAccountFactory(ctx);
    const auth = new FakeInstagramAuthClient();
    const media = new FakeInstagramMediaSource();
    const insights = new FakeInstagramInsightsSource();

    await accounts.save(
      instagramAccountAnemic(ACCOUNT_ID, { instagram_id: OTHER_INSTAGRAM_ID }),
    );

    actors = new TestActorProvider(testActor(['instagram.account.manage']));
    controller = new InstagramGrpcController(
      new StartOAuthUseCase(auth, INSTAGRAM_SCOPES),
      new CompleteInstagramAuthorizationUseCase(
        factory,
        accounts,
        persistence,
        auth,
        tokens,
      ),
      new ListInstagramAccountsUseCase(accounts),
      new DisconnectInstagramAccountUseCase(
        factory,
        accounts,
        persistence,
        tokens,
      ),
      new SyncInstagramAccountUseCase(
        accounts,
        new FakeInstagramAccountSource(),
        outbox,
        uow,
        ctx,
      ),
      new SyncInstagramPostsUseCase(
        accounts,
        media,
        insights,
        outbox,
        uow,
        ctx,
      ),
      new SyncInstagramPostMetricsUseCase(
        accounts,
        media,
        insights,
        outbox,
        uow,
        ctx,
      ),
      new PublishInstagramReelUseCase(
        accounts,
        new FakeInstagramReelPublisher(),
        new InMemoryPublicationCheckpointStore(),
      ),
      actors,
    );
  });

  it('starts the authorization', async () => {
    const response = await controller.startInstagramAuthorization({
      state: 'state-1',
      redirect_uri: REDIRECT,
    });

    expect(new URL(response.url).searchParams.get('state')).toBe('state-1');
  });

  it('completes the authorization and returns the account', async () => {
    const response = await controller.completeInstagramAuthorization({
      code: 'code-1',
      redirect_uri: REDIRECT,
    });

    expect(response.account).toMatchObject({
      instagram_id: INSTAGRAM_ID,
      username: 'toxictoastttv',
      connected: true,
    });
  });

  it('lists the accounts', async () => {
    const response = await controller.listInstagramAccounts();

    expect(response.accounts).toEqual([
      expect.objectContaining({
        id: ACCOUNT_ID,
        created_at: '2026-11-29T10:00:00.000Z',
      }),
    ]);
  });

  it('disconnects an account', async () => {
    const response = await controller.disconnectInstagramAccount({
      id: ACCOUNT_ID,
    });

    expect(response.account?.connected).toBe(false);
  });

  it('refuses an id that is not a uuid', async () => {
    await expect(
      grpcCode(controller.disconnectInstagramAccount({ id: 'kaputt' })),
    ).resolves.toBe(status.INVALID_ARGUMENT);
  });

  it('requires the manage permission', async () => {
    actors.actor = testActor(['instagram.sync']);

    await expect(grpcCode(controller.listInstagramAccounts())).resolves.toBe(
      status.PERMISSION_DENIED,
    );
  });

  it('syncs with the sync permission only', async () => {
    await expect(grpcCode(controller.syncInstagramAccount())).resolves.toBe(
      status.PERMISSION_DENIED,
    );

    actors.actor = testActor(['instagram.sync']);

    await expect(controller.syncInstagramAccount()).resolves.toEqual({
      observed: 1,
    });
    await expect(controller.syncInstagramPosts()).resolves.toEqual({
      observed: 0,
    });
    await expect(
      controller.syncInstagramPostMetrics({ remote_ids: ['missing'] }),
    ).resolves.toEqual({ observed: 0, failed: 1 });
  });

  it('publishes with the publish permission only', async () => {
    await expect(
      grpcCode(controller.publishInstagramReel(PUBLISH)),
    ).resolves.toBe(status.PERMISSION_DENIED);

    actors.actor = testActor(['instagram.publish']);

    await expect(controller.publishInstagramReel(PUBLISH)).resolves.toEqual({
      remote_id: 'media-1',
      error: undefined,
      retryable: false,
    });
  });

  it('refuses a clip id that is not a uuid', async () => {
    actors.actor = testActor(['instagram.publish']);

    await expect(
      grpcCode(
        controller.publishInstagramReel({ ...PUBLISH, clip_id: 'kaputt' }),
      ),
    ).resolves.toBe(status.INVALID_ARGUMENT);
  });
});
