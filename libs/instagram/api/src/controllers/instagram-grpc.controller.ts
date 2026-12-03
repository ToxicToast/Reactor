import { Controller } from '@nestjs/common';
import {
  InstagramPermission,
  InstagramServiceControllerMethods,
  type CompleteInstagramAuthorizationRequest,
  type CompleteInstagramAuthorizationResponse,
  type DisconnectInstagramAccountRequest,
  type DisconnectInstagramAccountResponse,
  type InstagramServiceController,
  type ListInstagramAccountsResponse,
  type PublishInstagramReelRequest,
  type PublishInstagramReelResponse,
  type StartInstagramAuthorizationRequest,
  type StartInstagramAuthorizationResponse,
  type SyncInstagramAccountResponse,
  type SyncInstagramPostMetricsRequest,
  type SyncInstagramPostMetricsResponse,
  type SyncInstagramPostsResponse,
} from '@toxictoast/contracts-grpc';
import {
  CompleteInstagramAuthorizationUseCase,
  DisconnectInstagramAccountUseCase,
  ListInstagramAccountsUseCase,
  PublishInstagramReelUseCase,
  SyncInstagramAccountUseCase,
  SyncInstagramPostMetricsUseCase,
  SyncInstagramPostsUseCase,
} from '@toxictoast/instagram-application';
import { StartOAuthUseCase } from '@toxictoast/shared-application';
import { parseId, requirePermission, unwrap } from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';
import { InstagramAccountGrpcMapper } from '../mappers/index.js';

@Controller()
@InstagramServiceControllerMethods()
export class InstagramGrpcController implements InstagramServiceController {
  private readonly mapper = new InstagramAccountGrpcMapper();

  constructor(
    private readonly startAuthorizationUseCase: StartOAuthUseCase,
    private readonly completeAuthorizationUseCase: CompleteInstagramAuthorizationUseCase,
    private readonly listAccountsUseCase: ListInstagramAccountsUseCase,
    private readonly disconnectAccountUseCase: DisconnectInstagramAccountUseCase,
    private readonly syncAccountUseCase: SyncInstagramAccountUseCase,
    private readonly syncPostsUseCase: SyncInstagramPostsUseCase,
    private readonly syncPostMetricsUseCase: SyncInstagramPostMetricsUseCase,
    private readonly publishReelUseCase: PublishInstagramReelUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async startInstagramAuthorization(
    request: StartInstagramAuthorizationRequest,
  ): Promise<StartInstagramAuthorizationResponse> {
    requirePermission(
      this.actors.current(),
      InstagramPermission.ACCOUNT_MANAGE,
    );
    return unwrap(
      await this.startAuthorizationUseCase.execute({
        state: request.state,
        redirect_uri: request.redirect_uri,
      }),
    );
  }

  async completeInstagramAuthorization(
    request: CompleteInstagramAuthorizationRequest,
  ): Promise<CompleteInstagramAuthorizationResponse> {
    requirePermission(
      this.actors.current(),
      InstagramPermission.ACCOUNT_MANAGE,
    );
    const account = unwrap(
      await this.completeAuthorizationUseCase.execute({
        code: request.code,
        redirect_uri: request.redirect_uri,
      }),
    );
    return { account: this.mapper.toProto(account) };
  }

  async listInstagramAccounts(): Promise<ListInstagramAccountsResponse> {
    requirePermission(
      this.actors.current(),
      InstagramPermission.ACCOUNT_MANAGE,
    );
    const accounts = unwrap(await this.listAccountsUseCase.execute());
    return {
      accounts: accounts.map((account) => this.mapper.toProto(account)),
    };
  }

  async disconnectInstagramAccount(
    request: DisconnectInstagramAccountRequest,
  ): Promise<DisconnectInstagramAccountResponse> {
    requirePermission(
      this.actors.current(),
      InstagramPermission.ACCOUNT_MANAGE,
    );
    const account = unwrap(
      await this.disconnectAccountUseCase.execute({
        id: parseId<'InstagramAccount'>(request.id),
      }),
    );
    return { account: this.mapper.toProto(account) };
  }

  async syncInstagramAccount(): Promise<SyncInstagramAccountResponse> {
    requirePermission(this.actors.current(), InstagramPermission.SYNC);
    return unwrap(await this.syncAccountUseCase.execute());
  }

  async syncInstagramPosts(): Promise<SyncInstagramPostsResponse> {
    requirePermission(this.actors.current(), InstagramPermission.SYNC);
    return unwrap(await this.syncPostsUseCase.execute());
  }

  async syncInstagramPostMetrics(
    request: SyncInstagramPostMetricsRequest,
  ): Promise<SyncInstagramPostMetricsResponse> {
    requirePermission(this.actors.current(), InstagramPermission.SYNC);
    return unwrap(
      await this.syncPostMetricsUseCase.execute({
        remote_ids: request.remote_ids,
      }),
    );
  }

  async publishInstagramReel(
    request: PublishInstagramReelRequest,
  ): Promise<PublishInstagramReelResponse> {
    requirePermission(this.actors.current(), InstagramPermission.PUBLISH);
    const output = unwrap(
      await this.publishReelUseCase.execute({
        clip_id: parseId<'Clip'>(request.clip_id, 'clip_id'),
        caption: request.caption ?? null,
        media_url: request.media_url,
      }),
    );
    return {
      remote_id: output.remote_id ?? undefined,
      error: output.error ?? undefined,
      retryable: output.retryable,
    };
  }
}
