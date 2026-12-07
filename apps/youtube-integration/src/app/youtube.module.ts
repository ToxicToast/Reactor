import { Logger, Module } from '@nestjs/common';
import {
  DomainPersistence,
  StartOAuthUseCase,
  type OAuthTokenStore,
} from '@toxictoast/shared-application';
import type { Clock } from '@toxictoast/shared-kernel';
import {
  DATABASE_INJECT,
  provideClass,
  provideSecretRotation,
  TOKENS,
} from '@toxictoast/shared-nest';
import {
  TransactionContext,
  TypeOrmOAuthTokenStore,
  TypeOrmPublicationCheckpointStore,
} from '@toxictoast/shared-persistence';
import {
  describeError,
  SecretCipher,
  secretKeyringEnv,
} from '@toxictoast/shared-system';
import { YouTubeGrpcController } from '@toxictoast/youtube-api';
import {
  CompleteYouTubeAuthorizationUseCase,
  DisconnectYouTubeChannelUseCase,
  ListYouTubeChannelsUseCase,
  PublishYouTubeVideoUseCase,
  SyncYouTubeAccountUseCase,
  SyncYouTubePostMetricsUseCase,
  SyncYouTubePostsUseCase,
  YOUTUBE_SCOPES,
  type YouTubeAuthClient,
} from '@toxictoast/youtube-application';
import {
  YouTubeChannelFactory,
  type YouTubeChannelId,
} from '@toxictoast/youtube-domain';
import {
  GoogleYouTubeAnalyticsSource,
  GoogleYouTubeAuthClient,
  GoogleYouTubeChannelSource,
  GoogleYouTubeUploader,
  GoogleYouTubeVideoSource,
  TypeOrmYouTubeChannelRepository,
  YouTubeConnection,
  youtubeConfigFromEnv,
  YouTubePublicationSchema,
  YouTubeTokenSchema,
  type YouTubeConfig,
} from '@toxictoast/youtube-infrastructure';
import { DataSource } from 'typeorm';
import {
  YOUTUBE_INTEGRATION_ENV,
  YOUTUBE_INTEGRATION_TOKENS,
} from './constants/index.js';

const {
  YOUTUBE_CONFIG,
  TOKEN_CIPHER,
  YOUTUBE_CHANNEL_REPOSITORY,
  YOUTUBE_TOKEN_STORE,
  YOUTUBE_AUTH_CLIENT,
  YOUTUBE_CHANNEL_SOURCE,
  YOUTUBE_VIDEO_SOURCE,
  YOUTUBE_ANALYTICS_SOURCE,
  YOUTUBE_UPLOADER,
  YOUTUBE_PUBLICATION_STORE,
} = YOUTUBE_INTEGRATION_TOKENS;
const { CLOCK, DOMAIN_CONTEXT, OUTBOX, UNIT_OF_WORK } = TOKENS;
const logger = new Logger('YouTube');
const logError = (error: unknown, context: string): void => {
  logger.error(context, describeError(error));
};

@Module({
  controllers: [YouTubeGrpcController],
  providers: [
    // ── Configs ───────────────────────────────
    {
      provide: YOUTUBE_CONFIG,
      useFactory: () => youtubeConfigFromEnv(),
    },
    {
      provide: TOKEN_CIPHER,
      useFactory: () =>
        new SecretCipher(
          secretKeyringEnv(YOUTUBE_INTEGRATION_ENV.TOKEN_KEYRING_PREFIX),
        ),
    },
    provideSecretRotation(TOKEN_CIPHER, YouTubeTokenSchema, [
      'access_token',
      'refresh_token',
    ]),

    // ── Domain ──────────────────────────────────
    provideClass(YouTubeChannelFactory, [DOMAIN_CONTEXT]),

    // ── Infrastructure ──────────────────────────
    provideClass(
      TypeOrmYouTubeChannelRepository,
      DATABASE_INJECT,
      YOUTUBE_CHANNEL_REPOSITORY,
    ),
    {
      provide: YOUTUBE_TOKEN_STORE,
      inject: [...DATABASE_INJECT, TOKEN_CIPHER, CLOCK],
      useFactory: (
        dataSource: DataSource,
        context: TransactionContext,
        cipher: SecretCipher,
        clock: Clock,
      ) => {
        return new TypeOrmOAuthTokenStore<YouTubeChannelId>(
          dataSource,
          context,
          cipher,
          clock,
          YouTubeTokenSchema,
        );
      },
    },
    {
      provide: YOUTUBE_PUBLICATION_STORE,
      inject: [...DATABASE_INJECT, CLOCK],
      useFactory: (
        dataSource: DataSource,
        context: TransactionContext,
        clock: Clock,
      ) => {
        return new TypeOrmPublicationCheckpointStore(
          dataSource,
          context,
          clock,
          YouTubePublicationSchema,
        );
      },
    },
    {
      provide: YouTubeConnection,
      inject: [YOUTUBE_CONFIG, YOUTUBE_TOKEN_STORE, CLOCK],
      useFactory: (
        config: YouTubeConfig,
        tokens: OAuthTokenStore<YouTubeChannelId>,
        clock: Clock,
      ) => {
        return new YouTubeConnection(config, tokens, clock, logError);
      },
    },
    provideClass(
      GoogleYouTubeAuthClient,
      [YouTubeConnection, CLOCK],
      YOUTUBE_AUTH_CLIENT,
    ),
    provideClass(
      GoogleYouTubeChannelSource,
      [YouTubeConnection],
      YOUTUBE_CHANNEL_SOURCE,
    ),
    provideClass(
      GoogleYouTubeVideoSource,
      [YouTubeConnection],
      YOUTUBE_VIDEO_SOURCE,
    ),
    {
      provide: YOUTUBE_ANALYTICS_SOURCE,
      inject: [YouTubeConnection, CLOCK],
      useFactory: (connection: YouTubeConnection, clock: Clock) => {
        return new GoogleYouTubeAnalyticsSource(connection, clock, logError);
      },
    },
    {
      provide: YOUTUBE_UPLOADER,
      inject: [YouTubeConnection],
      useFactory: (connection: YouTubeConnection) => {
        return new GoogleYouTubeUploader(connection);
      },
    },

    // ── Use Cases ───────────────────────────────
    {
      provide: StartOAuthUseCase,
      inject: [YOUTUBE_AUTH_CLIENT],
      useFactory: (auth: YouTubeAuthClient) => {
        return new StartOAuthUseCase(auth, YOUTUBE_SCOPES);
      },
    },
    provideClass(CompleteYouTubeAuthorizationUseCase, [
      YouTubeChannelFactory,
      YOUTUBE_CHANNEL_REPOSITORY,
      DomainPersistence,
      YOUTUBE_AUTH_CLIENT,
      YOUTUBE_TOKEN_STORE,
    ]),
    provideClass(ListYouTubeChannelsUseCase, [YOUTUBE_CHANNEL_REPOSITORY]),
    provideClass(DisconnectYouTubeChannelUseCase, [
      YouTubeChannelFactory,
      YOUTUBE_CHANNEL_REPOSITORY,
      DomainPersistence,
      YOUTUBE_TOKEN_STORE,
    ]),
    provideClass(SyncYouTubeAccountUseCase, [
      YOUTUBE_CHANNEL_REPOSITORY,
      YOUTUBE_CHANNEL_SOURCE,
      OUTBOX,
      UNIT_OF_WORK,
      DOMAIN_CONTEXT,
    ]),
    provideClass(SyncYouTubePostsUseCase, [
      YOUTUBE_CHANNEL_REPOSITORY,
      YOUTUBE_VIDEO_SOURCE,
      YOUTUBE_ANALYTICS_SOURCE,
      OUTBOX,
      UNIT_OF_WORK,
      DOMAIN_CONTEXT,
    ]),
    provideClass(SyncYouTubePostMetricsUseCase, [
      YOUTUBE_CHANNEL_REPOSITORY,
      YOUTUBE_VIDEO_SOURCE,
      YOUTUBE_ANALYTICS_SOURCE,
      OUTBOX,
      UNIT_OF_WORK,
      DOMAIN_CONTEXT,
    ]),
    provideClass(PublishYouTubeVideoUseCase, [
      YOUTUBE_CHANNEL_REPOSITORY,
      YOUTUBE_UPLOADER,
      YOUTUBE_PUBLICATION_STORE,
    ]),
  ],
})
export class YouTubeModule {}
