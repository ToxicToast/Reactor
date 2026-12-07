import { Controller } from '@nestjs/common';
import {
  TikTokPermission,
  TikTokServiceControllerMethods,
  type CompleteTikTokAuthorizationRequest,
  type CompleteTikTokAuthorizationResponse,
  type DisconnectTikTokAccountRequest,
  type DisconnectTikTokAccountResponse,
  type ListTikTokAccountsResponse,
  type PublishTikTokDraftRequest,
  type PublishTikTokDraftResponse,
  type StartTikTokAuthorizationRequest,
  type StartTikTokAuthorizationResponse,
  type SyncTikTokAccountResponse,
  type SyncTikTokPostMetricsRequest,
  type SyncTikTokPostMetricsResponse,
  type SyncTikTokPostsResponse,
  type TikTokServiceController,
  type ResolveTikTokDraftsRequest,
  type ResolveTikTokDraftsResponse,
} from '@toxictoast/contracts-grpc';
import { StartOAuthUseCase } from '@toxictoast/shared-application';
import { parseId, requirePermission, unwrap } from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';
import {
  CompleteTikTokAuthorizationUseCase,
  DisconnectTikTokAccountUseCase,
  ListTikTokAccountsUseCase,
  PublishTikTokDraftUseCase,
  ResolveTikTokDraftsUseCase,
  SyncTikTokAccountUseCase,
  SyncTikTokPostMetricsUseCase,
  SyncTikTokPostsUseCase,
} from '@toxictoast/tiktok-application';
import { TikTokAccountGrpcMapper } from '../mappers/index.js';

@Controller()
@TikTokServiceControllerMethods()
export class TikTokGrpcController implements TikTokServiceController {
  private readonly mapper = new TikTokAccountGrpcMapper();

  constructor(
    private readonly startAuthorizationUseCase: StartOAuthUseCase,
    private readonly completeAuthorizationUseCase: CompleteTikTokAuthorizationUseCase,
    private readonly listAccountsUseCase: ListTikTokAccountsUseCase,
    private readonly disconnectAccountUseCase: DisconnectTikTokAccountUseCase,
    private readonly syncAccountUseCase: SyncTikTokAccountUseCase,
    private readonly syncPostsUseCase: SyncTikTokPostsUseCase,
    private readonly syncPostMetricsUseCase: SyncTikTokPostMetricsUseCase,
    private readonly publishDraftUseCase: PublishTikTokDraftUseCase,
    private readonly resolveDraftsUseCase: ResolveTikTokDraftsUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async startTikTokAuthorization(
    request: StartTikTokAuthorizationRequest,
  ): Promise<StartTikTokAuthorizationResponse> {
    requirePermission(this.actors.current(), TikTokPermission.ACCOUNT_MANAGE);
    return unwrap(
      await this.startAuthorizationUseCase.execute({
        state: request.state,
        redirect_uri: request.redirect_uri,
      }),
    );
  }

  async completeTikTokAuthorization(
    request: CompleteTikTokAuthorizationRequest,
  ): Promise<CompleteTikTokAuthorizationResponse> {
    requirePermission(this.actors.current(), TikTokPermission.ACCOUNT_MANAGE);
    const account = unwrap(
      await this.completeAuthorizationUseCase.execute({
        code: request.code,
        redirect_uri: request.redirect_uri,
      }),
    );
    return { account: this.mapper.toProto(account) };
  }

  async listTikTokAccounts(): Promise<ListTikTokAccountsResponse> {
    requirePermission(this.actors.current(), TikTokPermission.ACCOUNT_MANAGE);
    const accounts = unwrap(await this.listAccountsUseCase.execute());
    return {
      accounts: accounts.map((account) => this.mapper.toProto(account)),
    };
  }

  async disconnectTikTokAccount(
    request: DisconnectTikTokAccountRequest,
  ): Promise<DisconnectTikTokAccountResponse> {
    requirePermission(this.actors.current(), TikTokPermission.ACCOUNT_MANAGE);
    const account = unwrap(
      await this.disconnectAccountUseCase.execute({
        id: parseId<'TikTokAccount'>(request.id),
      }),
    );
    return { account: this.mapper.toProto(account) };
  }

  async syncTikTokAccount(): Promise<SyncTikTokAccountResponse> {
    requirePermission(this.actors.current(), TikTokPermission.SYNC);
    return unwrap(await this.syncAccountUseCase.execute());
  }

  async syncTikTokPosts(): Promise<SyncTikTokPostsResponse> {
    requirePermission(this.actors.current(), TikTokPermission.SYNC);
    return unwrap(await this.syncPostsUseCase.execute());
  }

  async syncTikTokPostMetrics(
    request: SyncTikTokPostMetricsRequest,
  ): Promise<SyncTikTokPostMetricsResponse> {
    requirePermission(this.actors.current(), TikTokPermission.SYNC);
    return unwrap(
      await this.syncPostMetricsUseCase.execute({
        remote_ids: request.remote_ids,
      }),
    );
  }

  async publishTikTokDraft(
    request: PublishTikTokDraftRequest,
  ): Promise<PublishTikTokDraftResponse> {
    requirePermission(this.actors.current(), TikTokPermission.PUBLISH);
    const output = unwrap(
      await this.publishDraftUseCase.execute({
        clip_id: parseId<'Clip'>(request.clip_id, 'clip_id'),
        mime_type: request.mime_type,
        size: request.size,
        media_url: request.media_url,
      }),
    );
    return {
      remote_id: output.remote_id ?? undefined,
      error: output.error ?? undefined,
      retryable: output.retryable,
    };
  }

  async resolveTikTokDrafts(
    request: ResolveTikTokDraftsRequest,
  ): Promise<ResolveTikTokDraftsResponse> {
    requirePermission(this.actors.current(), TikTokPermission.PUBLISH);
    const output = unwrap(
      await this.resolveDraftsUseCase.execute({
        publish_ids: request.publish_ids,
      }),
    );
    return {
      drafts: output.drafts.map((draft) => {
        return {
          publish_id: draft.publish_id,
          post_id: draft.post_id ?? undefined,
        };
      }),
    };
  }
}
