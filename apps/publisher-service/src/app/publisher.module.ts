import { Module } from '@nestjs/common';
import {
  ReportGrpcController,
  SocialAccountHandler,
  SocialPostGrpcController,
  SocialPostHandler,
} from '@toxictoast/publisher-api';
import {
  GetAccountTimelineUseCase,
  GetPostPatternsUseCase,
  GetPostReportUseCase,
  ListDuePostsUseCase,
  ListPostReportsUseCase,
  ListReportAccountsUseCase,
  PostReportReader,
  RecordAccountUseCase,
  RecordPostFailureUseCase,
  RecordPostUseCase,
} from '@toxictoast/publisher-application';
import {
  TypeOrmAccountRepository,
  TypeOrmAccountSnapshotRepository,
  TypeOrmPostCheckRepository,
  TypeOrmPostRepository,
  TypeOrmPostSnapshotRepository,
} from '@toxictoast/publisher-infrastructure';
import { DATABASE_INJECT, provideClass, TOKENS } from '@toxictoast/shared-nest';
import { PUBLISHER_TOKENS } from './constants/index.js';

const {
  ACCOUNT_REPOSITORY,
  ACCOUNT_SNAPSHOT_REPOSITORY,
  POST_REPOSITORY,
  POST_SNAPSHOT_REPOSITORY,
  POST_CHECK_REPOSITORY,
} = PUBLISHER_TOKENS;
const { DOMAIN_CONTEXT, UNIT_OF_WORK } = TOKENS;

@Module({
  controllers: [SocialPostGrpcController, ReportGrpcController],
  providers: [
    // ── Repositories ────────────────────────────
    provideClass(TypeOrmAccountRepository, DATABASE_INJECT, ACCOUNT_REPOSITORY),
    provideClass(
      TypeOrmAccountSnapshotRepository,
      DATABASE_INJECT,
      ACCOUNT_SNAPSHOT_REPOSITORY,
    ),
    provideClass(TypeOrmPostRepository, DATABASE_INJECT, POST_REPOSITORY),
    provideClass(
      TypeOrmPostSnapshotRepository,
      DATABASE_INJECT,
      POST_SNAPSHOT_REPOSITORY,
    ),
    provideClass(
      TypeOrmPostCheckRepository,
      DATABASE_INJECT,
      POST_CHECK_REPOSITORY,
    ),

    // ── Erfassung ───────────────────────────────
    provideClass(RecordAccountUseCase, [
      ACCOUNT_REPOSITORY,
      ACCOUNT_SNAPSHOT_REPOSITORY,
      UNIT_OF_WORK,
    ]),
    provideClass(RecordPostUseCase, [
      POST_REPOSITORY,
      POST_SNAPSHOT_REPOSITORY,
      POST_CHECK_REPOSITORY,
      UNIT_OF_WORK,
    ]),
    provideClass(RecordPostFailureUseCase, [POST_CHECK_REPOSITORY]),
    provideClass(ListDuePostsUseCase, [POST_CHECK_REPOSITORY, DOMAIN_CONTEXT]),

    // ── Auswertung ──────────────────────────────
    provideClass(PostReportReader, [
      POST_SNAPSHOT_REPOSITORY,
      POST_CHECK_REPOSITORY,
    ]),
    provideClass(ListReportAccountsUseCase, [
      ACCOUNT_REPOSITORY,
      ACCOUNT_SNAPSHOT_REPOSITORY,
    ]),
    provideClass(GetAccountTimelineUseCase, [
      ACCOUNT_REPOSITORY,
      ACCOUNT_SNAPSHOT_REPOSITORY,
    ]),
    provideClass(ListPostReportsUseCase, [POST_REPOSITORY, PostReportReader]),
    provideClass(GetPostReportUseCase, [
      POST_REPOSITORY,
      POST_SNAPSHOT_REPOSITORY,
      POST_CHECK_REPOSITORY,
    ]),
    provideClass(GetPostPatternsUseCase, [POST_REPOSITORY, PostReportReader]),

    // ── Consumers ───────────────────────────────
    SocialAccountHandler,
    SocialPostHandler,
  ],
  exports: [SocialAccountHandler, SocialPostHandler],
})
export class PublisherModule {}
