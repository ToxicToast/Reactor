import type { ClientGrpc } from '@nestjs/microservices';
import {
  ITEM_SERVICE_NAME,
  type AddItemVariantRequest,
  type AddItemVariantResponse,
  type ChangeItemCategoryRequest,
  type ChangeItemCategoryResponse,
  type CreateItemRequest,
  type CreateItemResponse,
  type DeleteItemResponse,
  type FindItemByEanResponse,
  type GetItemRequest,
  type GetItemResponse,
  type ItemServiceClient,
  type ListItemsRequest,
  type ListItemsResponse,
  type RemoveItemVariantRequest,
  type RemoveItemVariantResponse,
  type RestoreItemResponse,
  type RestoreItemVariantRequest,
  type RestoreItemVariantResponse,
  type SetItemStockLimitsRequest,
  type SetItemStockLimitsResponse,
  type UpdateItemRequest,
  type UpdateItemResponse,
  type UpdateItemVariantRequest,
  type UpdateItemVariantResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../../grpc/abstracts/index.js';
import type { RequestMetadata } from '../../grpc/services/index.js';

export class ItemGateway extends GrpcGateway<ItemServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, ITEM_SERVICE_NAME, metadata);
  }

  create(request: CreateItemRequest): Observable<CreateItemResponse> {
    return this.service.createItem(request, this.metadata());
  }

  update(request: UpdateItemRequest): Observable<UpdateItemResponse> {
    return this.service.updateItem(request, this.metadata());
  }

  changeCategory(
    request: ChangeItemCategoryRequest,
  ): Observable<ChangeItemCategoryResponse> {
    return this.service.changeItemCategory(request, this.metadata());
  }

  setStockLimits(
    request: SetItemStockLimitsRequest,
  ): Observable<SetItemStockLimitsResponse> {
    return this.service.setItemStockLimits(request, this.metadata());
  }

  delete(id: string): Observable<DeleteItemResponse> {
    return this.service.deleteItem({ id }, this.metadata());
  }

  restore(id: string): Observable<RestoreItemResponse> {
    return this.service.restoreItem({ id }, this.metadata());
  }

  get(request: GetItemRequest): Observable<GetItemResponse> {
    return this.service.getItem(request, this.metadata());
  }

  list(request: ListItemsRequest): Observable<ListItemsResponse> {
    return this.service.listItems(request, this.metadata());
  }

  addVariant(
    request: AddItemVariantRequest,
  ): Observable<AddItemVariantResponse> {
    return this.service.addItemVariant(request, this.metadata());
  }

  updateVariant(
    request: UpdateItemVariantRequest,
  ): Observable<UpdateItemVariantResponse> {
    return this.service.updateItemVariant(request, this.metadata());
  }

  removeVariant(
    request: RemoveItemVariantRequest,
  ): Observable<RemoveItemVariantResponse> {
    return this.service.removeItemVariant(request, this.metadata());
  }

  restoreVariant(
    request: RestoreItemVariantRequest,
  ): Observable<RestoreItemVariantResponse> {
    return this.service.restoreItemVariant(request, this.metadata());
  }

  findByEan(ean: string): Observable<FindItemByEanResponse> {
    return this.service.findItemByEan({ ean }, this.metadata());
  }
}
