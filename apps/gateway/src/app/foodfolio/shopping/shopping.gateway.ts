import type { ClientGrpc } from '@nestjs/microservices';
import {
  SHOPPING_SERVICE_NAME,
  type CheckShoppingEntryResponse,
  type CreateShoppingEntryRequest,
  type CreateShoppingEntryResponse,
  type DeleteShoppingEntryResponse,
  type GetShoppingListResponse,
  type RestoreShoppingEntryResponse,
  type ShoppingServiceClient,
  type UncheckShoppingEntryResponse,
  type UpdateShoppingEntryRequest,
  type UpdateShoppingEntryResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../../grpc/abstracts/index.js';
import type { RequestMetadata } from '../../grpc/services/index.js';

export class ShoppingGateway extends GrpcGateway<ShoppingServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, SHOPPING_SERVICE_NAME, metadata);
  }

  list(): Observable<GetShoppingListResponse> {
    return this.service.getShoppingList({}, this.metadata());
  }

  create(
    request: CreateShoppingEntryRequest,
  ): Observable<CreateShoppingEntryResponse> {
    return this.service.createShoppingEntry(request, this.metadata());
  }

  update(
    request: UpdateShoppingEntryRequest,
  ): Observable<UpdateShoppingEntryResponse> {
    return this.service.updateShoppingEntry(request, this.metadata());
  }

  check(id: string): Observable<CheckShoppingEntryResponse> {
    return this.service.checkShoppingEntry({ id }, this.metadata());
  }

  uncheck(id: string): Observable<UncheckShoppingEntryResponse> {
    return this.service.uncheckShoppingEntry({ id }, this.metadata());
  }

  delete(id: string): Observable<DeleteShoppingEntryResponse> {
    return this.service.deleteShoppingEntry({ id }, this.metadata());
  }

  restore(id: string): Observable<RestoreShoppingEntryResponse> {
    return this.service.restoreShoppingEntry({ id }, this.metadata());
  }
}
