import type { ClientGrpc } from '@nestjs/microservices';
import {
  INSTAGRAM_SERVICE_NAME,
  type CompleteInstagramAuthorizationRequest,
  type CompleteInstagramAuthorizationResponse,
  type DisconnectInstagramAccountResponse,
  type InstagramServiceClient,
  type ListInstagramAccountsResponse,
  type StartInstagramAuthorizationRequest,
  type StartInstagramAuthorizationResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../grpc/abstracts/index.js';
import type { RequestMetadata } from '../grpc/services/index.js';

export class InstagramGateway extends GrpcGateway<InstagramServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, INSTAGRAM_SERVICE_NAME, metadata);
  }

  startAuthorization(
    request: StartInstagramAuthorizationRequest,
  ): Observable<StartInstagramAuthorizationResponse> {
    return this.service.startInstagramAuthorization(request, this.metadata());
  }

  completeAuthorization(
    request: CompleteInstagramAuthorizationRequest,
  ): Observable<CompleteInstagramAuthorizationResponse> {
    return this.service.completeInstagramAuthorization(
      request,
      this.metadata(),
    );
  }

  listAccounts(): Observable<ListInstagramAccountsResponse> {
    return this.service.listInstagramAccounts({}, this.metadata());
  }

  disconnectAccount(
    id: string,
  ): Observable<DisconnectInstagramAccountResponse> {
    return this.service.disconnectInstagramAccount({ id }, this.metadata());
  }
}
