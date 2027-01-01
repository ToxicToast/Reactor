import type { ClientGrpc } from '@nestjs/microservices';
import type { ShoppingNeedSource } from '@toxictoast/bring-application';
import type { ShoppingNeed } from '@toxictoast/bring-domain';
import {
  ITEM_SERVICE_NAME,
  PACKAGING_SERVICE_NAME,
  SHOPPING_SERVICE_NAME,
  type ItemServiceClient,
  type PackagingServiceClient,
  type ShoppingServiceClient,
} from '@toxictoast/contracts-grpc';
import {
  GrpcServiceClient,
  systemActorMetadata,
} from '@toxictoast/shared-nest';
import type { CorrelationContext } from '@toxictoast/shared-system';
import { firstValueFrom } from 'rxjs';
import { BRING_FOODFOLIO } from '../constants/index.js';
import { shoppingNeedsOf } from '../functions/index.js';

/** liest die Einkaufsliste mit dem eigenen System-Actor, nicht mit dem Actor des auslösenden Events */
export class FoodfolioShoppingNeedSource implements ShoppingNeedSource {
  private readonly shopping: GrpcServiceClient<ShoppingServiceClient>;
  private readonly items: GrpcServiceClient<ItemServiceClient>;
  private readonly packagings: GrpcServiceClient<PackagingServiceClient>;

  constructor(
    grpc: ClientGrpc,
    private readonly actorId: string,
    private readonly correlations: CorrelationContext,
  ) {
    this.shopping = new GrpcServiceClient<ShoppingServiceClient>(
      grpc,
      SHOPPING_SERVICE_NAME,
    );
    this.items = new GrpcServiceClient<ItemServiceClient>(
      grpc,
      ITEM_SERVICE_NAME,
    );
    this.packagings = new GrpcServiceClient<PackagingServiceClient>(
      grpc,
      PACKAGING_SERVICE_NAME,
    );
  }

  async needs(): Promise<Array<ShoppingNeed>> {
    const metadata = systemActorMetadata(
      this.actorId,
      BRING_FOODFOLIO.PERMISSIONS,
      this.correlations.current(),
    );
    const [list, items, packagings] = await Promise.all([
      firstValueFrom(this.shopping.service.getShoppingList({}, metadata)),
      firstValueFrom(
        this.items.service.listItems({ with_deleted: false }, metadata),
      ),
      firstValueFrom(
        this.packagings.service.listPackagings(
          { with_deleted: false },
          metadata,
        ),
      ),
    ]);
    return shoppingNeedsOf(list, items.items, packagings.packagings);
  }
}
