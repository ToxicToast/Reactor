import type { ClientGrpc } from '@nestjs/microservices';
import {
  YOU_TUBE_SERVICE_NAME,
  type CompleteYouTubeAuthorizationRequest,
  type CompleteYouTubeAuthorizationResponse,
  type DisconnectYouTubeChannelResponse,
  type ListYouTubeChannelsResponse,
  type StartYouTubeAuthorizationRequest,
  type StartYouTubeAuthorizationResponse,
  type YouTubeServiceClient,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../grpc/abstracts/index.js';
import type { RequestMetadata } from '../grpc/services/index.js';

export class YouTubeGateway extends GrpcGateway<YouTubeServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, YOU_TUBE_SERVICE_NAME, metadata);
  }

  startAuthorization(
    request: StartYouTubeAuthorizationRequest,
  ): Observable<StartYouTubeAuthorizationResponse> {
    return this.service.startYouTubeAuthorization(request, this.metadata());
  }

  completeAuthorization(
    request: CompleteYouTubeAuthorizationRequest,
  ): Observable<CompleteYouTubeAuthorizationResponse> {
    return this.service.completeYouTubeAuthorization(request, this.metadata());
  }

  listChannels(): Observable<ListYouTubeChannelsResponse> {
    return this.service.listYouTubeChannels({}, this.metadata());
  }

  disconnectChannel(id: string): Observable<DisconnectYouTubeChannelResponse> {
    return this.service.disconnectYouTubeChannel({ id }, this.metadata());
  }
}
