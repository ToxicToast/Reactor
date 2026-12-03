import { Controller } from '@nestjs/common';
import {
  YouTubePermission,
  YouTubeServiceControllerMethods,
  type CompleteYouTubeAuthorizationRequest,
  type CompleteYouTubeAuthorizationResponse,
  type DisconnectYouTubeChannelRequest,
  type DisconnectYouTubeChannelResponse,
  type ListYouTubeChannelsResponse,
  type PublishYouTubeVideoRequest,
  type PublishYouTubeVideoResponse,
  type StartYouTubeAuthorizationRequest,
  type StartYouTubeAuthorizationResponse,
  type SyncYouTubeAccountResponse,
  type SyncYouTubePostMetricsRequest,
  type SyncYouTubePostMetricsResponse,
  type SyncYouTubePostsResponse,
  type YouTubeServiceController,
} from '@toxictoast/contracts-grpc';
import { StartOAuthUseCase } from '@toxictoast/shared-application';
import { parseId, requirePermission, unwrap } from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';
import {
  CompleteYouTubeAuthorizationUseCase,
  DisconnectYouTubeChannelUseCase,
  ListYouTubeChannelsUseCase,
  PublishYouTubeVideoUseCase,
  SyncYouTubeAccountUseCase,
  SyncYouTubePostMetricsUseCase,
  SyncYouTubePostsUseCase,
} from '@toxictoast/youtube-application';
import { YouTubeChannelGrpcMapper } from '../mappers/index.js';

@Controller()
@YouTubeServiceControllerMethods()
export class YouTubeGrpcController implements YouTubeServiceController {
  private readonly mapper = new YouTubeChannelGrpcMapper();

  constructor(
    private readonly startAuthorizationUseCase: StartOAuthUseCase,
    private readonly completeAuthorizationUseCase: CompleteYouTubeAuthorizationUseCase,
    private readonly listChannelsUseCase: ListYouTubeChannelsUseCase,
    private readonly disconnectChannelUseCase: DisconnectYouTubeChannelUseCase,
    private readonly syncAccountUseCase: SyncYouTubeAccountUseCase,
    private readonly syncPostsUseCase: SyncYouTubePostsUseCase,
    private readonly syncPostMetricsUseCase: SyncYouTubePostMetricsUseCase,
    private readonly publishVideoUseCase: PublishYouTubeVideoUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async startYouTubeAuthorization(
    request: StartYouTubeAuthorizationRequest,
  ): Promise<StartYouTubeAuthorizationResponse> {
    requirePermission(this.actors.current(), YouTubePermission.CHANNEL_MANAGE);
    return unwrap(
      await this.startAuthorizationUseCase.execute({
        state: request.state,
        redirect_uri: request.redirect_uri,
      }),
    );
  }

  async completeYouTubeAuthorization(
    request: CompleteYouTubeAuthorizationRequest,
  ): Promise<CompleteYouTubeAuthorizationResponse> {
    requirePermission(this.actors.current(), YouTubePermission.CHANNEL_MANAGE);
    const channel = unwrap(
      await this.completeAuthorizationUseCase.execute({
        code: request.code,
        redirect_uri: request.redirect_uri,
      }),
    );
    return { channel: this.mapper.toProto(channel) };
  }

  async listYouTubeChannels(): Promise<ListYouTubeChannelsResponse> {
    requirePermission(this.actors.current(), YouTubePermission.CHANNEL_MANAGE);
    const channels = unwrap(await this.listChannelsUseCase.execute());
    return {
      channels: channels.map((channel) => this.mapper.toProto(channel)),
    };
  }

  async disconnectYouTubeChannel(
    request: DisconnectYouTubeChannelRequest,
  ): Promise<DisconnectYouTubeChannelResponse> {
    requirePermission(this.actors.current(), YouTubePermission.CHANNEL_MANAGE);
    const channel = unwrap(
      await this.disconnectChannelUseCase.execute({
        id: parseId<'YouTubeChannel'>(request.id),
      }),
    );
    return { channel: this.mapper.toProto(channel) };
  }

  async syncYouTubeAccount(): Promise<SyncYouTubeAccountResponse> {
    requirePermission(this.actors.current(), YouTubePermission.SYNC);
    return unwrap(await this.syncAccountUseCase.execute());
  }

  async syncYouTubePosts(): Promise<SyncYouTubePostsResponse> {
    requirePermission(this.actors.current(), YouTubePermission.SYNC);
    return unwrap(await this.syncPostsUseCase.execute());
  }

  async syncYouTubePostMetrics(
    request: SyncYouTubePostMetricsRequest,
  ): Promise<SyncYouTubePostMetricsResponse> {
    requirePermission(this.actors.current(), YouTubePermission.SYNC);
    return unwrap(
      await this.syncPostMetricsUseCase.execute({
        remote_ids: request.remote_ids,
      }),
    );
  }

  async publishYouTubeVideo(
    request: PublishYouTubeVideoRequest,
  ): Promise<PublishYouTubeVideoResponse> {
    requirePermission(this.actors.current(), YouTubePermission.PUBLISH);
    const output = unwrap(
      await this.publishVideoUseCase.execute({
        clip_id: parseId<'Clip'>(request.clip_id, 'clip_id'),
        title: request.title,
        description: request.description ?? null,
        privacy: request.privacy,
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
}
