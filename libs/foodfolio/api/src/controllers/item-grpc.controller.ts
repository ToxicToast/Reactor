import { Controller } from '@nestjs/common';
import {
  FoodfolioPermission,
  ItemServiceControllerMethods,
  type AddItemVariantRequest,
  type AddItemVariantResponse,
  type ChangeItemCategoryRequest,
  type ChangeItemCategoryResponse,
  type CreateItemRequest,
  type CreateItemResponse,
  type DeleteItemRequest,
  type DeleteItemResponse,
  type FindItemByEanRequest,
  type FindItemByEanResponse,
  type GetItemRequest,
  type GetItemResponse,
  type ItemServiceController,
  type ListItemsRequest,
  type ListItemsResponse,
  type RemoveItemVariantRequest,
  type RemoveItemVariantResponse,
  type RestoreItemRequest,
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
import {
  AddItemVariantUseCase,
  ChangeItemCategoryUseCase,
  CreateItemUseCase,
  DeleteItemUseCase,
  FindItemByEanUseCase,
  GetItemUseCase,
  ListItemsUseCase,
  RemoveItemVariantUseCase,
  RestoreItemUseCase,
  RestoreItemVariantUseCase,
  SetItemStockLimitsUseCase,
  UpdateItemUseCase,
  UpdateItemVariantUseCase,
} from '@toxictoast/foodfolio-application';
import {
  hasPermission,
  parseId,
  requirePermission,
  unwrap,
} from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';
import { itemToProto, itemVariantInputOf } from '../functions/index.js';

@Controller()
@ItemServiceControllerMethods()
export class ItemGrpcController implements ItemServiceController {
  constructor(
    private readonly createItemUseCase: CreateItemUseCase,
    private readonly updateItemUseCase: UpdateItemUseCase,
    private readonly changeItemCategoryUseCase: ChangeItemCategoryUseCase,
    private readonly setItemStockLimitsUseCase: SetItemStockLimitsUseCase,
    private readonly deleteItemUseCase: DeleteItemUseCase,
    private readonly restoreItemUseCase: RestoreItemUseCase,
    private readonly getItemUseCase: GetItemUseCase,
    private readonly listItemsUseCase: ListItemsUseCase,
    private readonly addItemVariantUseCase: AddItemVariantUseCase,
    private readonly updateItemVariantUseCase: UpdateItemVariantUseCase,
    private readonly removeItemVariantUseCase: RemoveItemVariantUseCase,
    private readonly restoreItemVariantUseCase: RestoreItemVariantUseCase,
    private readonly findItemByEanUseCase: FindItemByEanUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async createItem(request: CreateItemRequest): Promise<CreateItemResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_WRITE);
    const item = unwrap(
      await this.createItemUseCase.execute({
        title: request.title,
        category_id: parseId(request.category_id, 'category_id'),
        min_sku: request.min_sku,
        max_sku: request.max_sku,
      }),
    );
    return { item: itemToProto(item) };
  }

  async updateItem(request: UpdateItemRequest): Promise<UpdateItemResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_WRITE);
    const item = unwrap(
      await this.updateItemUseCase.execute({
        id: parseId(request.id),
        title: request.title,
      }),
    );
    return { item: itemToProto(item) };
  }

  async changeItemCategory(
    request: ChangeItemCategoryRequest,
  ): Promise<ChangeItemCategoryResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_WRITE);
    const item = unwrap(
      await this.changeItemCategoryUseCase.execute({
        id: parseId(request.id),
        category_id: parseId(request.category_id, 'category_id'),
      }),
    );
    return { item: itemToProto(item) };
  }

  async setItemStockLimits(
    request: SetItemStockLimitsRequest,
  ): Promise<SetItemStockLimitsResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_WRITE);
    const item = unwrap(
      await this.setItemStockLimitsUseCase.execute({
        id: parseId(request.id),
        min_sku: request.min_sku,
        max_sku: request.max_sku,
      }),
    );
    return { item: itemToProto(item) };
  }

  async deleteItem(request: DeleteItemRequest): Promise<DeleteItemResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_DELETE);
    const item = unwrap(
      await this.deleteItemUseCase.execute({ id: parseId(request.id) }),
    );
    return { item: itemToProto(item) };
  }

  async restoreItem(request: RestoreItemRequest): Promise<RestoreItemResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_DELETE);
    const item = unwrap(
      await this.restoreItemUseCase.execute({ id: parseId(request.id) }),
    );
    return { item: itemToProto(item) };
  }

  async getItem(request: GetItemRequest): Promise<GetItemResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_READ);
    const item = unwrap(
      await this.getItemUseCase.execute({
        id: parseId(request.id),
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return { item: itemToProto(item) };
  }

  async listItems(request: ListItemsRequest): Promise<ListItemsResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_READ);
    const items = unwrap(
      await this.listItemsUseCase.execute({
        limit: request.limit,
        offset: request.offset,
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return { items: items.map((item) => itemToProto(item)) };
  }

  async addItemVariant(
    request: AddItemVariantRequest,
  ): Promise<AddItemVariantResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_WRITE);
    const item = unwrap(
      await this.addItemVariantUseCase.execute(itemVariantInputOf(request)),
    );
    return { item: itemToProto(item) };
  }

  async updateItemVariant(
    request: UpdateItemVariantRequest,
  ): Promise<UpdateItemVariantResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_WRITE);
    const item = unwrap(
      await this.updateItemVariantUseCase.execute({
        ...itemVariantInputOf(request),
        variant_id: parseId(request.variant_id, 'variant_id'),
      }),
    );
    return { item: itemToProto(item) };
  }

  async removeItemVariant(
    request: RemoveItemVariantRequest,
  ): Promise<RemoveItemVariantResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_DELETE);
    const item = unwrap(
      await this.removeItemVariantUseCase.execute({
        item_id: parseId(request.item_id, 'item_id'),
        variant_id: parseId(request.variant_id, 'variant_id'),
      }),
    );
    return { item: itemToProto(item) };
  }

  async restoreItemVariant(
    request: RestoreItemVariantRequest,
  ): Promise<RestoreItemVariantResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_DELETE);
    const item = unwrap(
      await this.restoreItemVariantUseCase.execute({
        item_id: parseId(request.item_id, 'item_id'),
        variant_id: parseId(request.variant_id, 'variant_id'),
      }),
    );
    return { item: itemToProto(item) };
  }

  async findItemByEan(
    request: FindItemByEanRequest,
  ): Promise<FindItemByEanResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.ITEM_READ);
    const item = unwrap(
      await this.findItemByEanUseCase.execute({ ean: request.ean }),
    );
    return { item: itemToProto(item) };
  }

  private withDeleted(requested: boolean): boolean {
    return (
      requested &&
      hasPermission(this.actors.current(), FoodfolioPermission.ITEM_DELETE)
    );
  }
}
