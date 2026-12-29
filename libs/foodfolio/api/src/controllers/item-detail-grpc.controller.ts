import { Controller } from '@nestjs/common';
import {
  FoodfolioPermission,
  ItemDetailServiceControllerMethods,
  type ConsumeItemDetailRequest,
  type ConsumeItemDetailResponse,
  type DeleteItemDetailRequest,
  type DeleteItemDetailResponse,
  type DiscardItemDetailRequest,
  type DiscardItemDetailResponse,
  type GetItemDetailRequest,
  type GetItemDetailResponse,
  type GetStockOverviewResponse,
  type ItemDetailServiceController,
  type ListItemStockRequest,
  type ListItemStockResponse,
  type OpenItemDetailRequest,
  type OpenItemDetailResponse,
  type PurchaseItemDetailsRequest,
  type PurchaseItemDetailsResponse,
  type RestoreItemDetailRequest,
  type RestoreItemDetailResponse,
  type TransferItemDetailRequest,
  type TransferItemDetailResponse,
  type WarnExpiringItemDetailsResponse,
} from '@toxictoast/contracts-grpc';
import {
  ConsumeItemDetailUseCase,
  DeleteItemDetailUseCase,
  DiscardItemDetailUseCase,
  GetItemDetailUseCase,
  GetStockOverviewUseCase,
  ListItemStockUseCase,
  OpenItemDetailUseCase,
  PurchaseItemDetailsUseCase,
  RestoreItemDetailUseCase,
  TransferItemDetailUseCase,
  WarnExpiringItemDetailsUseCase,
} from '@toxictoast/foodfolio-application';
import {
  hasPermission,
  parseDate,
  parseId,
  parseOptionalId,
  requirePermission,
  unwrap,
} from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';
import { itemDetailToProto } from '../functions/index.js';

@Controller()
@ItemDetailServiceControllerMethods()
export class ItemDetailGrpcController implements ItemDetailServiceController {
  constructor(
    private readonly purchaseItemDetailsUseCase: PurchaseItemDetailsUseCase,
    private readonly openItemDetailUseCase: OpenItemDetailUseCase,
    private readonly consumeItemDetailUseCase: ConsumeItemDetailUseCase,
    private readonly discardItemDetailUseCase: DiscardItemDetailUseCase,
    private readonly transferItemDetailUseCase: TransferItemDetailUseCase,
    private readonly deleteItemDetailUseCase: DeleteItemDetailUseCase,
    private readonly restoreItemDetailUseCase: RestoreItemDetailUseCase,
    private readonly getItemDetailUseCase: GetItemDetailUseCase,
    private readonly listItemStockUseCase: ListItemStockUseCase,
    private readonly warnExpiringItemDetailsUseCase: WarnExpiringItemDetailsUseCase,
    private readonly getStockOverviewUseCase: GetStockOverviewUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async purchaseItemDetails(
    request: PurchaseItemDetailsRequest,
  ): Promise<PurchaseItemDetailsResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.STOCK_WRITE);
    const details = unwrap(
      await this.purchaseItemDetailsUseCase.execute({
        item_id: parseId(request.item_id, 'item_id'),
        variant_id: parseId(request.variant_id, 'variant_id'),
        location_id: parseId(request.location_id, 'location_id'),
        warehouse_id: parseOptionalId(request.warehouse_id, 'warehouse_id'),
        price: request.price ?? null,
        art_no: request.art_no ?? null,
        returnable: request.returnable,
        purchased_at: parseDate(request.purchased_at, 'purchased_at'),
        expires_at: parseDate(request.expires_at, 'expires_at') ?? null,
        quantity: request.quantity,
      }),
    );
    return {
      item_details: details.map((detail) => itemDetailToProto(detail)),
    };
  }

  async openItemDetail(
    request: OpenItemDetailRequest,
  ): Promise<OpenItemDetailResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.STOCK_WRITE);
    const detail = unwrap(
      await this.openItemDetailUseCase.execute({ id: parseId(request.id) }),
    );
    return { item_detail: itemDetailToProto(detail) };
  }

  async consumeItemDetail(
    request: ConsumeItemDetailRequest,
  ): Promise<ConsumeItemDetailResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.STOCK_WRITE);
    const detail = unwrap(
      await this.consumeItemDetailUseCase.execute({ id: parseId(request.id) }),
    );
    return { item_detail: itemDetailToProto(detail) };
  }

  async discardItemDetail(
    request: DiscardItemDetailRequest,
  ): Promise<DiscardItemDetailResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.STOCK_WRITE);
    const detail = unwrap(
      await this.discardItemDetailUseCase.execute({ id: parseId(request.id) }),
    );
    return { item_detail: itemDetailToProto(detail) };
  }

  async transferItemDetail(
    request: TransferItemDetailRequest,
  ): Promise<TransferItemDetailResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.STOCK_WRITE);
    const detail = unwrap(
      await this.transferItemDetailUseCase.execute({
        id: parseId(request.id),
        location_id: parseId(request.location_id, 'location_id'),
      }),
    );
    return { item_detail: itemDetailToProto(detail) };
  }

  async deleteItemDetail(
    request: DeleteItemDetailRequest,
  ): Promise<DeleteItemDetailResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.STOCK_DELETE);
    const detail = unwrap(
      await this.deleteItemDetailUseCase.execute({ id: parseId(request.id) }),
    );
    return { item_detail: itemDetailToProto(detail) };
  }

  async restoreItemDetail(
    request: RestoreItemDetailRequest,
  ): Promise<RestoreItemDetailResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.STOCK_DELETE);
    const detail = unwrap(
      await this.restoreItemDetailUseCase.execute({ id: parseId(request.id) }),
    );
    return { item_detail: itemDetailToProto(detail) };
  }

  async getItemDetail(
    request: GetItemDetailRequest,
  ): Promise<GetItemDetailResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.STOCK_READ);
    const detail = unwrap(
      await this.getItemDetailUseCase.execute({
        id: parseId(request.id),
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return { item_detail: itemDetailToProto(detail) };
  }

  async listItemStock(
    request: ListItemStockRequest,
  ): Promise<ListItemStockResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.STOCK_READ);
    const details = unwrap(
      await this.listItemStockUseCase.execute({
        item_id: parseId(request.item_id, 'item_id'),
      }),
    );
    return {
      item_details: details.map((detail) => itemDetailToProto(detail)),
    };
  }

  /** der tägliche Lauf aus dem cronjob-service */
  async warnExpiringItemDetails(): Promise<WarnExpiringItemDetailsResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.STOCK_WRITE);
    const output = unwrap(await this.warnExpiringItemDetailsUseCase.execute());
    return { expiring: output.expiring, expired: output.expired };
  }

  async getStockOverview(): Promise<GetStockOverviewResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.STOCK_READ);
    const items = unwrap(await this.getStockOverviewUseCase.execute());
    return { items };
  }

  private withDeleted(requested: boolean): boolean {
    return (
      requested &&
      hasPermission(this.actors.current(), FoodfolioPermission.STOCK_DELETE)
    );
  }
}
