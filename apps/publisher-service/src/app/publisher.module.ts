import { Module } from '@nestjs/common';
import {
  PublishingGrpcController,
  ReportGrpcController,
  SocialAccountHandler,
  SocialPostGrpcController,
  SocialPostHandler,
} from '@toxictoast/publisher-api';
import {
  AssignClipStreamUseCase,
  CancelClipUseCase,
  ClaimDueTargetsUseCase,
  CompleteClipTargetUseCase,
  ConfirmClipUploadUseCase,
  FailClipTargetUseCase,
  GetAccountTimelineUseCase,
  GetClipReportUseCase,
  GetClipUseCase,
  GetPostPatternsUseCase,
  GetPostReportUseCase,
  LinkClipTargetUseCase,
  ListClipsUseCase,
  ListDuePostsUseCase,
  ListPostReportsUseCase,
  ListReportAccountsUseCase,
  ListUnlinkedTargetsUseCase,
  PostReportReader,
  PurgeClipFilesUseCase,
  RecordAccountUseCase,
  RecordPostFailureUseCase,
  RecordPostUseCase,
  ReleaseClipUseCase,
  RequestClipUploadUseCase,
  RescheduleClipUseCase,
  RetryClipTargetUseCase,
  UpdateClipTargetsUseCase,
} from '@toxictoast/publisher-application';
import { ClipFactory } from '@toxictoast/publisher-domain';
import {
  TypeOrmAccountRepository,
  TypeOrmAccountSnapshotRepository,
  TypeOrmClipRepository,
  TypeOrmPostCheckRepository,
  TypeOrmPostRepository,
  TypeOrmPostSnapshotRepository,
} from '@toxictoast/publisher-infrastructure';
import { DomainPersistence } from '@toxictoast/shared-application';
import { DATABASE_INJECT, provideClass, TOKENS } from '@toxictoast/shared-nest';
import { PUBLISHER_TOKENS } from './constants/index.js';

const {
  ACCOUNT_REPOSITORY,
  ACCOUNT_SNAPSHOT_REPOSITORY,
  POST_REPOSITORY,
  POST_SNAPSHOT_REPOSITORY,
  POST_CHECK_REPOSITORY,
  CLIP_REPOSITORY,
} = PUBLISHER_TOKENS;
const { DOMAIN_CONTEXT, FILE_STORAGE, UNIT_OF_WORK } = TOKENS;

@Module({
  controllers: [
    SocialPostGrpcController,
    ReportGrpcController,
    PublishingGrpcController,
  ],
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
    provideClass(TypeOrmClipRepository, DATABASE_INJECT, CLIP_REPOSITORY),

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
      CLIP_REPOSITORY,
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

    // ── Veröffentlichen ─────────────────────────
    provideClass(ClipFactory, [DOMAIN_CONTEXT]),
    provideClass(RequestClipUploadUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      FILE_STORAGE,
      DomainPersistence,
    ]),
    provideClass(ConfirmClipUploadUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      FILE_STORAGE,
      DomainPersistence,
    ]),
    provideClass(ReleaseClipUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(RescheduleClipUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(UpdateClipTargetsUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(CancelClipUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(RetryClipTargetUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(ListClipsUseCase, [CLIP_REPOSITORY]),
    provideClass(GetClipUseCase, [CLIP_REPOSITORY]),
    provideClass(ClaimDueTargetsUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      FILE_STORAGE,
      DomainPersistence,
      DOMAIN_CONTEXT,
    ]),
    provideClass(CompleteClipTargetUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      DomainPersistence,
      POST_REPOSITORY,
      DOMAIN_CONTEXT,
    ]),
    provideClass(FailClipTargetUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      DomainPersistence,
      DOMAIN_CONTEXT,
    ]),
    provideClass(PurgeClipFilesUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      FILE_STORAGE,
      DomainPersistence,
      DOMAIN_CONTEXT,
    ]),
    provideClass(ListUnlinkedTargetsUseCase, [CLIP_REPOSITORY, DOMAIN_CONTEXT]),
    provideClass(LinkClipTargetUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      DomainPersistence,
      POST_REPOSITORY,
    ]),
    provideClass(GetClipReportUseCase, [CLIP_REPOSITORY, GetPostReportUseCase]),
    provideClass(AssignClipStreamUseCase, [
      ClipFactory,
      CLIP_REPOSITORY,
      DomainPersistence,
    ]),

    // ── Consumers ───────────────────────────────
    SocialAccountHandler,
    SocialPostHandler,
  ],
  exports: [SocialAccountHandler, SocialPostHandler],
})
export class PublisherModule {}
