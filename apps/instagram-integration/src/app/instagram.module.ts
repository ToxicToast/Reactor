import { Logger, Module } from '@nestjs/common';
import { InstagramGrpcController } from '@toxictoast/instagram-api';
import {
  CompleteInstagramAuthorizationUseCase,
  DisconnectInstagramAccountUseCase,
  INSTAGRAM_SCOPES,
  ListInstagramAccountsUseCase,
  PublishInstagramReelUseCase,
  SyncInstagramAccountUseCase,
  SyncInstagramPostMetricsUseCase,
  SyncInstagramPostsUseCase,
  type InstagramAuthClient,
} from '@toxictoast/instagram-application';
import {
  InstagramAccountFactory,
  type InstagramAccountId,
} from '@toxictoast/instagram-domain';
import {
  InstagramConnection,
  instagramConfigFromEnv,
  InstagramPublicationSchema,
  InstagramTokenSchema,
  MetaGraphClient,
  MetaInstagramAccountSource,
  MetaInstagramAuthClient,
  MetaInstagramInsightsSource,
  MetaInstagramMediaSource,
  MetaInstagramReelPublisher,
  TypeOrmInstagramAccountRepository,
} from '@toxictoast/instagram-infrastructure';
import {
  DomainPersistence,
  StartOAuthUseCase,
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
import { DataSource } from 'typeorm';
import {
  INSTAGRAM_INTEGRATION_ENV,
  INSTAGRAM_INTEGRATION_TOKENS,
} from './constants/index.js';

const {
  INSTAGRAM_CONFIG,
  TOKEN_CIPHER,
  INSTAGRAM_ACCOUNT_REPOSITORY,
  INSTAGRAM_TOKEN_STORE,
  INSTAGRAM_AUTH_CLIENT,
  INSTAGRAM_ACCOUNT_SOURCE,
  INSTAGRAM_MEDIA_SOURCE,
  INSTAGRAM_INSIGHTS_SOURCE,
  INSTAGRAM_REEL_PUBLISHER,
  INSTAGRAM_PUBLICATION_STORE,
} = INSTAGRAM_INTEGRATION_TOKENS;
const { CLOCK, DOMAIN_CONTEXT, OUTBOX, UNIT_OF_WORK } = TOKENS;
const logger = new Logger('Instagram');
const logError = (error: unknown, context: string): void => {
  logger.error(context, describeError(error));
};

@Module({
  controllers: [InstagramGrpcController],
  providers: [
    // ── Configs ───────────────────────────────
    {
      provide: INSTAGRAM_CONFIG,
      useFactory: () => instagramConfigFromEnv(),
    },
    {
      provide: TOKEN_CIPHER,
      useFactory: () =>
        new SecretCipher(
          secretKeyringEnv(INSTAGRAM_INTEGRATION_ENV.TOKEN_KEYRING_PREFIX),
        ),
    },
    provideSecretRotation(TOKEN_CIPHER, InstagramTokenSchema, [
      'access_token',
      'refresh_token',
    ]),

    // ── Domain ──────────────────────────────────
    provideClass(InstagramAccountFactory, [DOMAIN_CONTEXT]),

    // ── Infrastructure ──────────────────────────
    provideClass(
      TypeOrmInstagramAccountRepository,
      DATABASE_INJECT,
      INSTAGRAM_ACCOUNT_REPOSITORY,
    ),
    {
      provide: INSTAGRAM_TOKEN_STORE,
      inject: [...DATABASE_INJECT, TOKEN_CIPHER, CLOCK],
      useFactory: (
        dataSource: DataSource,
        context: TransactionContext,
        cipher: SecretCipher,
        clock: Clock,
      ) => {
        return new TypeOrmOAuthTokenStore<InstagramAccountId>(
          dataSource,
          context,
          cipher,
          clock,
          InstagramTokenSchema,
        );
      },
    },
    {
      provide: INSTAGRAM_PUBLICATION_STORE,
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
          InstagramPublicationSchema,
        );
      },
    },
    provideClass(MetaGraphClient),
    provideClass(InstagramConnection, [INSTAGRAM_TOKEN_STORE]),
    provideClass(
      MetaInstagramAuthClient,
      [INSTAGRAM_CONFIG, MetaGraphClient, CLOCK],
      INSTAGRAM_AUTH_CLIENT,
    ),
    provideClass(
      MetaInstagramAccountSource,
      [InstagramConnection, MetaGraphClient],
      INSTAGRAM_ACCOUNT_SOURCE,
    ),
    provideClass(
      MetaInstagramMediaSource,
      [InstagramConnection, MetaGraphClient],
      INSTAGRAM_MEDIA_SOURCE,
    ),
    {
      provide: INSTAGRAM_INSIGHTS_SOURCE,
      inject: [InstagramConnection, MetaGraphClient],
      useFactory: (connection: InstagramConnection, graph: MetaGraphClient) => {
        return new MetaInstagramInsightsSource(connection, graph, logError);
      },
    },
    {
      provide: INSTAGRAM_REEL_PUBLISHER,
      inject: [InstagramConnection, MetaGraphClient],
      useFactory: (connection: InstagramConnection, graph: MetaGraphClient) => {
        return new MetaInstagramReelPublisher(connection, graph);
      },
    },

    // ── Use Cases ───────────────────────────────
    {
      provide: StartOAuthUseCase,
      inject: [INSTAGRAM_AUTH_CLIENT],
      useFactory: (auth: InstagramAuthClient) => {
        return new StartOAuthUseCase(auth, INSTAGRAM_SCOPES);
      },
    },
    provideClass(CompleteInstagramAuthorizationUseCase, [
      InstagramAccountFactory,
      INSTAGRAM_ACCOUNT_REPOSITORY,
      DomainPersistence,
      INSTAGRAM_AUTH_CLIENT,
      INSTAGRAM_TOKEN_STORE,
    ]),
    provideClass(ListInstagramAccountsUseCase, [INSTAGRAM_ACCOUNT_REPOSITORY]),
    provideClass(DisconnectInstagramAccountUseCase, [
      InstagramAccountFactory,
      INSTAGRAM_ACCOUNT_REPOSITORY,
      DomainPersistence,
      INSTAGRAM_TOKEN_STORE,
    ]),
    provideClass(SyncInstagramAccountUseCase, [
      INSTAGRAM_ACCOUNT_REPOSITORY,
      INSTAGRAM_ACCOUNT_SOURCE,
      OUTBOX,
      UNIT_OF_WORK,
      DOMAIN_CONTEXT,
    ]),
    provideClass(SyncInstagramPostsUseCase, [
      INSTAGRAM_ACCOUNT_REPOSITORY,
      INSTAGRAM_MEDIA_SOURCE,
      INSTAGRAM_INSIGHTS_SOURCE,
      OUTBOX,
      UNIT_OF_WORK,
      DOMAIN_CONTEXT,
    ]),
    provideClass(SyncInstagramPostMetricsUseCase, [
      INSTAGRAM_ACCOUNT_REPOSITORY,
      INSTAGRAM_MEDIA_SOURCE,
      INSTAGRAM_INSIGHTS_SOURCE,
      OUTBOX,
      UNIT_OF_WORK,
      DOMAIN_CONTEXT,
    ]),
    provideClass(PublishInstagramReelUseCase, [
      INSTAGRAM_ACCOUNT_REPOSITORY,
      INSTAGRAM_REEL_PUBLISHER,
      INSTAGRAM_PUBLICATION_STORE,
    ]),
  ],
})
export class InstagramModule {}
