import { Module } from '@nestjs/common';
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
import { SecretCipher, secretKeyringEnv } from '@toxictoast/shared-system';
import { TikTokGrpcController } from '@toxictoast/tiktok-api';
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
  type TikTokAuthClient,
} from '@toxictoast/tiktok-application';
import {
  TikTokAccountFactory,
  type TikTokAccountId,
} from '@toxictoast/tiktok-domain';
import {
  TikTokApiAccountSource,
  TikTokApiClient,
  TikTokApiVideoSource,
  tiktokConfigFromEnv,
  TikTokConnection,
  TikTokInboxDraftUploader,
  TikTokLoginKitAuthClient,
  TikTokPublicationSchema,
  TikTokTokenSchema,
  TypeOrmTikTokAccountRepository,
} from '@toxictoast/tiktok-infrastructure';
import { DataSource } from 'typeorm';
import {
  TIKTOK_INTEGRATION_ENV,
  TIKTOK_INTEGRATION_TOKENS,
} from './constants/index.js';

const {
  TIKTOK_CONFIG,
  TOKEN_CIPHER,
  TIKTOK_ACCOUNT_REPOSITORY,
  TIKTOK_TOKEN_STORE,
  TIKTOK_AUTH_CLIENT,
  TIKTOK_ACCOUNT_SOURCE,
  TIKTOK_VIDEO_SOURCE,
  TIKTOK_DRAFT_UPLOADER,
  TIKTOK_PUBLICATION_STORE,
} = TIKTOK_INTEGRATION_TOKENS;
const { CLOCK, DOMAIN_CONTEXT, OUTBOX, UNIT_OF_WORK } = TOKENS;

@Module({
  controllers: [TikTokGrpcController],
  providers: [
    // ── Configs ───────────────────────────────
    {
      provide: TIKTOK_CONFIG,
      useFactory: () => tiktokConfigFromEnv(),
    },
    {
      provide: TOKEN_CIPHER,
      useFactory: () =>
        new SecretCipher(
          secretKeyringEnv(TIKTOK_INTEGRATION_ENV.TOKEN_KEYRING_PREFIX),
        ),
    },
    provideSecretRotation(TOKEN_CIPHER, TikTokTokenSchema, [
      'access_token',
      'refresh_token',
    ]),

    // ── Domain ──────────────────────────────────
    provideClass(TikTokAccountFactory, [DOMAIN_CONTEXT]),

    // ── Infrastructure ──────────────────────────
    provideClass(
      TypeOrmTikTokAccountRepository,
      DATABASE_INJECT,
      TIKTOK_ACCOUNT_REPOSITORY,
    ),
    {
      provide: TIKTOK_TOKEN_STORE,
      inject: [...DATABASE_INJECT, TOKEN_CIPHER, CLOCK],
      useFactory: (
        dataSource: DataSource,
        context: TransactionContext,
        cipher: SecretCipher,
        clock: Clock,
      ) => {
        return new TypeOrmOAuthTokenStore<TikTokAccountId>(
          dataSource,
          context,
          cipher,
          clock,
          TikTokTokenSchema,
        );
      },
    },
    {
      provide: TIKTOK_PUBLICATION_STORE,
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
          TikTokPublicationSchema,
        );
      },
    },
    provideClass(TikTokApiClient),
    provideClass(
      TikTokLoginKitAuthClient,
      [TIKTOK_CONFIG, TikTokApiClient, CLOCK],
      TIKTOK_AUTH_CLIENT,
    ),
    /** der Auth-Client ist zugleich der Refresher; eine Instanz für beides */
    provideClass(TikTokConnection, [
      TIKTOK_TOKEN_STORE,
      TIKTOK_AUTH_CLIENT,
      CLOCK,
    ]),
    provideClass(
      TikTokApiAccountSource,
      [TikTokConnection, TikTokApiClient],
      TIKTOK_ACCOUNT_SOURCE,
    ),
    provideClass(
      TikTokApiVideoSource,
      [TikTokConnection, TikTokApiClient],
      TIKTOK_VIDEO_SOURCE,
    ),
    {
      provide: TIKTOK_DRAFT_UPLOADER,
      inject: [TikTokConnection, TikTokApiClient],
      useFactory: (connection: TikTokConnection, api: TikTokApiClient) => {
        return new TikTokInboxDraftUploader(connection, api);
      },
    },

    // ── Use Cases ───────────────────────────────
    {
      provide: StartOAuthUseCase,
      inject: [TIKTOK_AUTH_CLIENT],
      useFactory: (auth: TikTokAuthClient) => {
        return new StartOAuthUseCase(auth, TIKTOK_SCOPES);
      },
    },
    provideClass(CompleteTikTokAuthorizationUseCase, [
      TikTokAccountFactory,
      TIKTOK_ACCOUNT_REPOSITORY,
      DomainPersistence,
      TIKTOK_AUTH_CLIENT,
      TIKTOK_TOKEN_STORE,
    ]),
    provideClass(ListTikTokAccountsUseCase, [TIKTOK_ACCOUNT_REPOSITORY]),
    provideClass(DisconnectTikTokAccountUseCase, [
      TikTokAccountFactory,
      TIKTOK_ACCOUNT_REPOSITORY,
      DomainPersistence,
      TIKTOK_TOKEN_STORE,
    ]),
    provideClass(SyncTikTokAccountUseCase, [
      TIKTOK_ACCOUNT_REPOSITORY,
      TIKTOK_ACCOUNT_SOURCE,
      OUTBOX,
      UNIT_OF_WORK,
      DOMAIN_CONTEXT,
    ]),
    provideClass(SyncTikTokPostsUseCase, [
      TIKTOK_ACCOUNT_REPOSITORY,
      TIKTOK_VIDEO_SOURCE,
      OUTBOX,
      UNIT_OF_WORK,
      DOMAIN_CONTEXT,
    ]),
    provideClass(SyncTikTokPostMetricsUseCase, [
      TIKTOK_ACCOUNT_REPOSITORY,
      TIKTOK_VIDEO_SOURCE,
      OUTBOX,
      UNIT_OF_WORK,
      DOMAIN_CONTEXT,
    ]),
    provideClass(PublishTikTokDraftUseCase, [
      TIKTOK_ACCOUNT_REPOSITORY,
      TIKTOK_DRAFT_UPLOADER,
      TIKTOK_PUBLICATION_STORE,
    ]),
    provideClass(ResolveTikTokDraftsUseCase, [
      TIKTOK_ACCOUNT_REPOSITORY,
      TIKTOK_DRAFT_UPLOADER,
    ]),
  ],
})
export class TikTokModule {}
