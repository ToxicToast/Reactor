import type { ClientGrpc } from '@nestjs/microservices';
import {
  BRING_SERVICE_NAME,
  type BringServiceClient,
  type SyncBringResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../grpc/abstracts/index.js';
import type { RequestMetadata } from '../grpc/services/index.js';

export class BringGateway extends GrpcGateway<BringServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, BRING_SERVICE_NAME, metadata);
  }

  sync(): Observable<SyncBringResponse> {
    return this.service.syncBring({}, this.metadata());
  }
}
