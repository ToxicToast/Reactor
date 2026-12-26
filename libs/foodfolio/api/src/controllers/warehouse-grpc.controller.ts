import { Controller } from '@nestjs/common';
import {
  FoodfolioPermission,
  WarehouseServiceControllerMethods,
  type CreateWarehouseRequest,
  type CreateWarehouseResponse,
  type DeleteWarehouseRequest,
  type DeleteWarehouseResponse,
  type GetWarehouseRequest,
  type GetWarehouseResponse,
  type ListWarehousesRequest,
  type ListWarehousesResponse,
  type RestoreWarehouseRequest,
  type RestoreWarehouseResponse,
  type UpdateWarehouseRequest,
  type UpdateWarehouseResponse,
  type WarehouseServiceController,
} from '@toxictoast/contracts-grpc';
import {
  CreateWarehouseUseCase,
  DeleteWarehouseUseCase,
  GetWarehouseUseCase,
  ListWarehousesUseCase,
  RestoreWarehouseUseCase,
  UpdateWarehouseUseCase,
} from '@toxictoast/foodfolio-application';
import {
  hasPermission,
  parseId,
  requirePermission,
  titledToProto,
  unwrap,
} from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';

@Controller()
@WarehouseServiceControllerMethods()
export class WarehouseGrpcController implements WarehouseServiceController {
  constructor(
    private readonly createWarehouseUseCase: CreateWarehouseUseCase,
    private readonly updateWarehouseUseCase: UpdateWarehouseUseCase,
    private readonly deleteWarehouseUseCase: DeleteWarehouseUseCase,
    private readonly restoreWarehouseUseCase: RestoreWarehouseUseCase,
    private readonly getWarehouseUseCase: GetWarehouseUseCase,
    private readonly listWarehousesUseCase: ListWarehousesUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async createWarehouse(
    request: CreateWarehouseRequest,
  ): Promise<CreateWarehouseResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.WAREHOUSE_WRITE,
    );
    const warehouse = unwrap(
      await this.createWarehouseUseCase.execute({ title: request.title }),
    );
    return { warehouse: titledToProto(warehouse) };
  }

  async updateWarehouse(
    request: UpdateWarehouseRequest,
  ): Promise<UpdateWarehouseResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.WAREHOUSE_WRITE,
    );
    const warehouse = unwrap(
      await this.updateWarehouseUseCase.execute({
        id: parseId(request.id),
        title: request.title,
      }),
    );
    return { warehouse: titledToProto(warehouse) };
  }

  async deleteWarehouse(
    request: DeleteWarehouseRequest,
  ): Promise<DeleteWarehouseResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.WAREHOUSE_DELETE,
    );
    const warehouse = unwrap(
      await this.deleteWarehouseUseCase.execute({ id: parseId(request.id) }),
    );
    return { warehouse: titledToProto(warehouse) };
  }

  async restoreWarehouse(
    request: RestoreWarehouseRequest,
  ): Promise<RestoreWarehouseResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.WAREHOUSE_DELETE,
    );
    const warehouse = unwrap(
      await this.restoreWarehouseUseCase.execute({ id: parseId(request.id) }),
    );
    return { warehouse: titledToProto(warehouse) };
  }

  async getWarehouse(
    request: GetWarehouseRequest,
  ): Promise<GetWarehouseResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.WAREHOUSE_READ,
    );
    const warehouse = unwrap(
      await this.getWarehouseUseCase.execute({
        id: parseId(request.id),
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return { warehouse: titledToProto(warehouse) };
  }

  async listWarehouses(
    request: ListWarehousesRequest,
  ): Promise<ListWarehousesResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.WAREHOUSE_READ,
    );
    const warehouses = unwrap(
      await this.listWarehousesUseCase.execute({
        limit: request.limit,
        offset: request.offset,
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return {
      warehouses: warehouses.map((warehouse) => titledToProto(warehouse)),
    };
  }

  private withDeleted(requested: boolean): boolean {
    return (
      requested &&
      hasPermission(this.actors.current(), FoodfolioPermission.WAREHOUSE_DELETE)
    );
  }
}
