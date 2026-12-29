import type { ClientGrpc } from '@nestjs/microservices';
import {
  ITEM_DETAIL_SERVICE_NAME,
  type ConsumeItemDetailResponse,
  type DeleteItemDetailResponse,
  type DiscardItemDetailResponse,
  type GetItemDetailRequest,
  type GetItemDetailResponse,
  type GetStockOverviewResponse,
  type ItemDetailServiceClient,
  type ListItemStockResponse,
  type OpenItemDetailResponse,
  type PurchaseItemDetailsRequest,
  type PurchaseItemDetailsResponse,
  type RestoreItemDetailResponse,
  type TransferItemDetailRequest,
  type TransferItemDetailResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../../grpc/abstracts/index.js';
import type { RequestMetadata } from '../../grpc/services/index.js';

export class ItemDetailGateway extends GrpcGateway<ItemDetailServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, ITEM_DETAIL_SERVICE_NAME, metadata);
  }

  purchase(
    request: PurchaseItemDetailsRequest,
  ): Observable<PurchaseItemDetailsResponse> {
    return this.service.purchaseItemDetails(request, this.metadata());
  }

  open(id: string): Observable<OpenItemDetailResponse> {
    return this.service.openItemDetail({ id }, this.metadata());
  }

  consume(id: string): Observable<ConsumeItemDetailResponse> {
    return this.service.consumeItemDetail({ id }, this.metadata());
  }

  discard(id: string): Observable<DiscardItemDetailResponse> {
    return this.service.discardItemDetail({ id }, this.metadata());
  }

  transfer(
    request: TransferItemDetailRequest,
  ): Observable<TransferItemDetailResponse> {
    return this.service.transferItemDetail(request, this.metadata());
  }

  delete(id: string): Observable<DeleteItemDetailResponse> {
    return this.service.deleteItemDetail({ id }, this.metadata());
  }

  restore(id: string): Observable<RestoreItemDetailResponse> {
    return this.service.restoreItemDetail({ id }, this.metadata());
  }

  get(request: GetItemDetailRequest): Observable<GetItemDetailResponse> {
    return this.service.getItemDetail(request, this.metadata());
  }

  listStock(itemId: string): Observable<ListItemStockResponse> {
    return this.service.listItemStock({ item_id: itemId }, this.metadata());
  }

  overview(): Observable<GetStockOverviewResponse> {
    return this.service.getStockOverview({}, this.metadata());
  }
}
