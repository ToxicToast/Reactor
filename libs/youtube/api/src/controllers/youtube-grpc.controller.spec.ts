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
  CompleteYouTubeAuthorizationUseCase,
  DisconnectYouTubeChannelUseCase,
  ListYouTubeChannelsUseCase,
  PublishYouTubeVideoUseCase,
  SyncYouTubeAccountUseCase,
  SyncYouTubePostMetricsUseCase,
  SyncYouTubePostsUseCase,
  YOUTUBE_SCOPES,
} from '@toxictoast/youtube-application';
import {
  createTestContext,
  FakeYouTubeAnalyticsSource,
  FakeYouTubeAuthClient,
  FakeYouTubeChannelSource,
  FakeYouTubeUploader,
  FakeYouTubeVideoSource,
  InMemoryYouTubeChannelRepository,
  YOUTUBE_ID,
  youtubeChannelAnemic,
} from '@toxictoast/youtube-application/testing';
import {
  YouTubeChannelFactory,
  type YouTubeChannelId,
} from '@toxictoast/youtube-domain';
import { YouTubeGrpcController } from './youtube-grpc.controller.js';

const CHANNEL_ID = '0192f3a0-0000-7000-8000-000000000a01';
const CLIP_ID = '0192f3a0-0000-7000-8000-000000000d01';
const OTHER_YOUTUBE_ID = 'UCzyxwvutsrqponmlkjihgfe';
const REDIRECT = 'http://localhost:4000/admin/youtube/callback';
const PUBLISH = {
  clip_id: CLIP_ID,
  title: 'Der Flamer',
  privacy: 'private',
  size: 1000,
  media_url: 'https://storage.test/download/clips/clip.mp4',
};

describe('YouTubeGrpcController', () => {
  let actors: TestActorProvider;
  let controller: YouTubeGrpcController;

  beforeEach(async () => {
    const ctx = createTestContext();
    const channels = new InMemoryYouTubeChannelRepository();
    const tokens = new InMemoryOAuthTokenStore<YouTubeChannelId>();
    const outbox = new InMemoryOutbox();
    const uow = new ImmediateUnitOfWork();
    const persistence = new DomainPersistence(outbox, uow);
    const factory = new YouTubeChannelFactory(ctx);
    const auth = new FakeYouTubeAuthClient();
    const videos = new FakeYouTubeVideoSource();
    const analytics = new FakeYouTubeAnalyticsSource();

    await channels.save(
      youtubeChannelAnemic(CHANNEL_ID, { youtube_id: OTHER_YOUTUBE_ID }),
    );

    actors = new TestActorProvider(testActor(['youtube.channel.manage']));
    controller = new YouTubeGrpcController(
      new StartOAuthUseCase(auth, YOUTUBE_SCOPES),
      new CompleteYouTubeAuthorizationUseCase(
        factory,
        channels,
        persistence,
        auth,
        tokens,
      ),
      new ListYouTubeChannelsUseCase(channels),
      new DisconnectYouTubeChannelUseCase(
        factory,
        channels,
        persistence,
        tokens,
      ),
      new SyncYouTubeAccountUseCase(
        channels,
        new FakeYouTubeChannelSource(),
        outbox,
        uow,
        ctx,
      ),
      new SyncYouTubePostsUseCase(
        channels,
        videos,
        analytics,
        outbox,
        uow,
        ctx,
      ),
      new SyncYouTubePostMetricsUseCase(
        channels,
        videos,
        analytics,
        outbox,
        uow,
        ctx,
      ),
      new PublishYouTubeVideoUseCase(
        channels,
        new FakeYouTubeUploader(),
        new InMemoryPublicationCheckpointStore(),
      ),
      actors,
    );
  });

  it('starts the authorization', async () => {
    const response = await controller.startYouTubeAuthorization({
      state: 'state-1',
      redirect_uri: REDIRECT,
    });

    expect(new URL(response.url).searchParams.get('state')).toBe('state-1');
  });

  it('completes the authorization and returns the channel', async () => {
    const response = await controller.completeYouTubeAuthorization({
      code: 'code-1',
      redirect_uri: REDIRECT,
    });

    expect(response.channel).toMatchObject({
      youtube_id: YOUTUBE_ID,
      handle: '@ToxicToastTTV',
      connected: true,
    });
  });

  it('lists the channels', async () => {
    const response = await controller.listYouTubeChannels();

    expect(response.channels).toEqual([
      expect.objectContaining({
        id: CHANNEL_ID,
        created_at: '2026-11-27T10:00:00.000Z',
      }),
    ]);
  });

  it('disconnects a channel', async () => {
    const response = await controller.disconnectYouTubeChannel({
      id: CHANNEL_ID,
    });

    expect(response.channel?.connected).toBe(false);
  });

  it('refuses an id that is not a uuid', async () => {
    await expect(
      grpcCode(controller.disconnectYouTubeChannel({ id: 'kaputt' })),
    ).resolves.toBe(status.INVALID_ARGUMENT);
  });

  it('requires the manage permission', async () => {
    actors.actor = testActor(['youtube.sync']);

    await expect(grpcCode(controller.listYouTubeChannels())).resolves.toBe(
      status.PERMISSION_DENIED,
    );
  });

  it('syncs with the sync permission only', async () => {
    await expect(grpcCode(controller.syncYouTubeAccount())).resolves.toBe(
      status.PERMISSION_DENIED,
    );

    actors.actor = testActor(['youtube.sync']);

    await expect(controller.syncYouTubeAccount()).resolves.toEqual({
      observed: 1,
    });
    await expect(controller.syncYouTubePosts()).resolves.toEqual({
      observed: 0,
    });
    await expect(
      controller.syncYouTubePostMetrics({ remote_ids: ['missing'] }),
    ).resolves.toEqual({ observed: 0, failed: 1 });
  });

  it('publishes with the publish permission only', async () => {
    await expect(
      grpcCode(controller.publishYouTubeVideo(PUBLISH)),
    ).resolves.toBe(status.PERMISSION_DENIED);

    actors.actor = testActor(['youtube.publish']);

    await expect(controller.publishYouTubeVideo(PUBLISH)).resolves.toEqual({
      remote_id: 'video-1',
      error: undefined,
      retryable: false,
    });
  });

  it('refuses a clip id that is not a uuid', async () => {
    actors.actor = testActor(['youtube.publish']);

    await expect(
      grpcCode(
        controller.publishYouTubeVideo({ ...PUBLISH, clip_id: 'kaputt' }),
      ),
    ).resolves.toBe(status.INVALID_ARGUMENT);
  });
});
