import { Controller } from '@nestjs/common';
import {
  FoodfolioPermission,
  ShoppingServiceControllerMethods,
  type CheckShoppingEntryRequest,
  type CheckShoppingEntryResponse,
  type CreateShoppingEntryRequest,
  type CreateShoppingEntryResponse,
  type DeleteShoppingEntryRequest,
  type DeleteShoppingEntryResponse,
  type GetShoppingListResponse,
  type RestoreShoppingEntryRequest,
  type RestoreShoppingEntryResponse,
  type ShoppingServiceController,
  type UncheckShoppingEntryRequest,
  type UncheckShoppingEntryResponse,
  type UpdateShoppingEntryRequest,
  type UpdateShoppingEntryResponse,
} from '@toxictoast/contracts-grpc';
import {
  CheckShoppingEntryUseCase,
  CreateShoppingEntryUseCase,
  DeleteShoppingEntryUseCase,
  GetShoppingListUseCase,
  RestoreShoppingEntryUseCase,
  UncheckShoppingEntryUseCase,
  UpdateShoppingEntryUseCase,
} from '@toxictoast/foodfolio-application';
import { parseId, requirePermission, unwrap } from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';
import {
  shoppingEntryInputOf,
  shoppingEntryToProto,
} from '../functions/index.js';

@Controller()
@ShoppingServiceControllerMethods()
export class ShoppingGrpcController implements ShoppingServiceController {
  constructor(
    private readonly createShoppingEntryUseCase: CreateShoppingEntryUseCase,
    private readonly updateShoppingEntryUseCase: UpdateShoppingEntryUseCase,
    private readonly checkShoppingEntryUseCase: CheckShoppingEntryUseCase,
    private readonly uncheckShoppingEntryUseCase: UncheckShoppingEntryUseCase,
    private readonly deleteShoppingEntryUseCase: DeleteShoppingEntryUseCase,
    private readonly restoreShoppingEntryUseCase: RestoreShoppingEntryUseCase,
    private readonly getShoppingListUseCase: GetShoppingListUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async createShoppingEntry(
    request: CreateShoppingEntryRequest,
  ): Promise<CreateShoppingEntryResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.SHOPPING_WRITE,
    );
    const entry = unwrap(
      await this.createShoppingEntryUseCase.execute(
        shoppingEntryInputOf(request),
      ),
    );
    return { entry: shoppingEntryToProto(entry) };
  }

  async updateShoppingEntry(
    request: UpdateShoppingEntryRequest,
  ): Promise<UpdateShoppingEntryResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.SHOPPING_WRITE,
    );
    const entry = unwrap(
      await this.updateShoppingEntryUseCase.execute({
        ...shoppingEntryInputOf(request),
        id: parseId(request.id),
      }),
    );
    return { entry: shoppingEntryToProto(entry) };
  }

  async checkShoppingEntry(
    request: CheckShoppingEntryRequest,
  ): Promise<CheckShoppingEntryResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.SHOPPING_WRITE,
    );
    const entry = unwrap(
      await this.checkShoppingEntryUseCase.execute({ id: parseId(request.id) }),
    );
    return { entry: shoppingEntryToProto(entry) };
  }

  async uncheckShoppingEntry(
    request: UncheckShoppingEntryRequest,
  ): Promise<UncheckShoppingEntryResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.SHOPPING_WRITE,
    );
    const entry = unwrap(
      await this.uncheckShoppingEntryUseCase.execute({
        id: parseId(request.id),
      }),
    );
    return { entry: shoppingEntryToProto(entry) };
  }

  async deleteShoppingEntry(
    request: DeleteShoppingEntryRequest,
  ): Promise<DeleteShoppingEntryResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.SHOPPING_DELETE,
    );
    const entry = unwrap(
      await this.deleteShoppingEntryUseCase.execute({
        id: parseId(request.id),
      }),
    );
    return { entry: shoppingEntryToProto(entry) };
  }

  async restoreShoppingEntry(
    request: RestoreShoppingEntryRequest,
  ): Promise<RestoreShoppingEntryResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.SHOPPING_DELETE,
    );
    const entry = unwrap(
      await this.restoreShoppingEntryUseCase.execute({
        id: parseId(request.id),
      }),
    );
    return { entry: shoppingEntryToProto(entry) };
  }

  async getShoppingList(): Promise<GetShoppingListResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.SHOPPING_READ);
    const list = unwrap(await this.getShoppingListUseCase.execute());
    return {
      suggestions: [...list.suggestions],
      entries: list.entries.map((entry) => shoppingEntryToProto(entry)),
    };
  }
}
