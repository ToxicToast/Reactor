import type { ClientGrpc } from '@nestjs/microservices';
import {
  TIK_TOK_SERVICE_NAME,
  type CompleteTikTokAuthorizationRequest,
  type CompleteTikTokAuthorizationResponse,
  type DisconnectTikTokAccountResponse,
  type ListTikTokAccountsResponse,
  type StartTikTokAuthorizationRequest,
  type StartTikTokAuthorizationResponse,
  type TikTokServiceClient,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../grpc/abstracts/index.js';
import type { RequestMetadata } from '../grpc/services/index.js';

export class TikTokGateway extends GrpcGateway<TikTokServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, TIK_TOK_SERVICE_NAME, metadata);
  }

  startAuthorization(
    request: StartTikTokAuthorizationRequest,
  ): Observable<StartTikTokAuthorizationResponse> {
    return this.service.startTikTokAuthorization(request, this.metadata());
  }

  completeAuthorization(
    request: CompleteTikTokAuthorizationRequest,
  ): Observable<CompleteTikTokAuthorizationResponse> {
    return this.service.completeTikTokAuthorization(request, this.metadata());
  }

  listAccounts(): Observable<ListTikTokAccountsResponse> {
    return this.service.listTikTokAccounts({}, this.metadata());
  }

  disconnectAccount(id: string): Observable<DisconnectTikTokAccountResponse> {
    return this.service.disconnectTikTokAccount({ id }, this.metadata());
  }
}
