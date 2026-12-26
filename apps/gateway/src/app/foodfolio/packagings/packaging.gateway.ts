import type { ClientGrpc } from '@nestjs/microservices';
import {
  PACKAGING_SERVICE_NAME,
  type CreatePackagingRequest,
  type CreatePackagingResponse,
  type DeletePackagingResponse,
  type GetPackagingRequest,
  type GetPackagingResponse,
  type ListPackagingsRequest,
  type ListPackagingsResponse,
  type PackagingServiceClient,
  type RestorePackagingResponse,
  type UpdatePackagingRequest,
  type UpdatePackagingResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../../grpc/abstracts/index.js';
import type { RequestMetadata } from '../../grpc/services/index.js';

export class PackagingGateway extends GrpcGateway<PackagingServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, PACKAGING_SERVICE_NAME, metadata);
  }

  create(request: CreatePackagingRequest): Observable<CreatePackagingResponse> {
    return this.service.createPackaging(request, this.metadata());
  }

  update(request: UpdatePackagingRequest): Observable<UpdatePackagingResponse> {
    return this.service.updatePackaging(request, this.metadata());
  }

  delete(id: string): Observable<DeletePackagingResponse> {
    return this.service.deletePackaging({ id }, this.metadata());
  }

  restore(id: string): Observable<RestorePackagingResponse> {
    return this.service.restorePackaging({ id }, this.metadata());
  }

  get(request: GetPackagingRequest): Observable<GetPackagingResponse> {
    return this.service.getPackaging(request, this.metadata());
  }

  list(request: ListPackagingsRequest): Observable<ListPackagingsResponse> {
    return this.service.listPackagings(request, this.metadata());
  }
}
