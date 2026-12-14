import { Controller } from '@nestjs/common';
import {
  FoodfolioPermission,
  LocationServiceControllerMethods,
  type ChangeLocationParentRequest,
  type ChangeLocationParentResponse,
  type CreateLocationRequest,
  type CreateLocationResponse,
  type DeleteLocationRequest,
  type DeleteLocationResponse,
  type GetLocationRequest,
  type GetLocationResponse,
  type ListLocationsRequest,
  type ListLocationsResponse,
  type LocationServiceController,
  type RestoreLocationRequest,
  type RestoreLocationResponse,
  type SetLocationFreezerRequest,
  type SetLocationFreezerResponse,
  type UpdateLocationRequest,
  type UpdateLocationResponse,
} from '@toxictoast/contracts-grpc';
import {
  CreateLocationUseCase,
  DeleteLocationUseCase,
  GetLocationUseCase,
  ListLocationsUseCase,
  ChangeLocationParentUseCase,
  RestoreLocationUseCase,
  SetLocationFreezerUseCase,
  UpdateLocationUseCase,
} from '@toxictoast/foodfolio-application';
import {
  hasPermission,
  parseId,
  parseOptionalId,
  requirePermission,
  unwrap,
} from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';
import { locationToProto } from '../functions/index.js';

@Controller()
@LocationServiceControllerMethods()
export class LocationGrpcController implements LocationServiceController {
  constructor(
    private readonly createLocationUseCase: CreateLocationUseCase,
    private readonly updateLocationUseCase: UpdateLocationUseCase,
    private readonly changeLocationParentUseCase: ChangeLocationParentUseCase,
    private readonly setLocationFreezerUseCase: SetLocationFreezerUseCase,
    private readonly deleteLocationUseCase: DeleteLocationUseCase,
    private readonly restoreLocationUseCase: RestoreLocationUseCase,
    private readonly getLocationUseCase: GetLocationUseCase,
    private readonly listLocationsUseCase: ListLocationsUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async createLocation(
    request: CreateLocationRequest,
  ): Promise<CreateLocationResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.LOCATION_WRITE,
    );
    const location = unwrap(
      await this.createLocationUseCase.execute({
        title: request.title,
        parent_id: parseOptionalId(request.parent_id, 'parent_id'),
        freezer: request.freezer,
      }),
    );
    return { location: locationToProto(location) };
  }

  async updateLocation(
    request: UpdateLocationRequest,
  ): Promise<UpdateLocationResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.LOCATION_WRITE,
    );
    const location = unwrap(
      await this.updateLocationUseCase.execute({
        id: parseId(request.id),
        title: request.title,
      }),
    );
    return { location: locationToProto(location) };
  }

  async changeLocationParent(
    request: ChangeLocationParentRequest,
  ): Promise<ChangeLocationParentResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.LOCATION_WRITE,
    );
    const location = unwrap(
      await this.changeLocationParentUseCase.execute({
        id: parseId(request.id),
        parent_id: parseOptionalId(request.parent_id, 'parent_id'),
      }),
    );
    return { location: locationToProto(location) };
  }

  async setLocationFreezer(
    request: SetLocationFreezerRequest,
  ): Promise<SetLocationFreezerResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.LOCATION_WRITE,
    );
    const location = unwrap(
      await this.setLocationFreezerUseCase.execute({
        id: parseId(request.id),
        freezer: request.freezer,
      }),
    );
    return { location: locationToProto(location) };
  }

  async deleteLocation(
    request: DeleteLocationRequest,
  ): Promise<DeleteLocationResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.LOCATION_DELETE,
    );
    const location = unwrap(
      await this.deleteLocationUseCase.execute({ id: parseId(request.id) }),
    );
    return { location: locationToProto(location) };
  }

  async restoreLocation(
    request: RestoreLocationRequest,
  ): Promise<RestoreLocationResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.LOCATION_DELETE,
    );
    const location = unwrap(
      await this.restoreLocationUseCase.execute({ id: parseId(request.id) }),
    );
    return { location: locationToProto(location) };
  }

  async getLocation(request: GetLocationRequest): Promise<GetLocationResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.LOCATION_READ);
    const location = unwrap(
      await this.getLocationUseCase.execute({
        id: parseId(request.id),
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return { location: locationToProto(location) };
  }

  async listLocations(
    request: ListLocationsRequest,
  ): Promise<ListLocationsResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.LOCATION_READ);
    const locations = unwrap(
      await this.listLocationsUseCase.execute({
        limit: request.limit,
        offset: request.offset,
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return {
      locations: locations.map((location) => locationToProto(location)),
    };
  }

  private withDeleted(requested: boolean): boolean {
    return (
      requested &&
      hasPermission(this.actors.current(), FoodfolioPermission.LOCATION_DELETE)
    );
  }
}
