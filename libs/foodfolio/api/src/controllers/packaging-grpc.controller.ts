import { Controller } from '@nestjs/common';
import {
  FoodfolioPermission,
  PackagingServiceControllerMethods,
  type CreatePackagingRequest,
  type CreatePackagingResponse,
  type DeletePackagingRequest,
  type DeletePackagingResponse,
  type GetPackagingRequest,
  type GetPackagingResponse,
  type ListPackagingsRequest,
  type ListPackagingsResponse,
  type PackagingServiceController,
  type RestorePackagingRequest,
  type RestorePackagingResponse,
  type UpdatePackagingRequest,
  type UpdatePackagingResponse,
} from '@toxictoast/contracts-grpc';
import {
  CreatePackagingUseCase,
  DeletePackagingUseCase,
  GetPackagingUseCase,
  ListPackagingsUseCase,
  RestorePackagingUseCase,
  UpdatePackagingUseCase,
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
@PackagingServiceControllerMethods()
export class PackagingGrpcController implements PackagingServiceController {
  constructor(
    private readonly createPackagingUseCase: CreatePackagingUseCase,
    private readonly updatePackagingUseCase: UpdatePackagingUseCase,
    private readonly deletePackagingUseCase: DeletePackagingUseCase,
    private readonly restorePackagingUseCase: RestorePackagingUseCase,
    private readonly getPackagingUseCase: GetPackagingUseCase,
    private readonly listPackagingsUseCase: ListPackagingsUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async createPackaging(
    request: CreatePackagingRequest,
  ): Promise<CreatePackagingResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.PACKAGING_WRITE,
    );
    const packaging = unwrap(
      await this.createPackagingUseCase.execute({ title: request.title }),
    );
    return { packaging: titledToProto(packaging) };
  }

  async updatePackaging(
    request: UpdatePackagingRequest,
  ): Promise<UpdatePackagingResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.PACKAGING_WRITE,
    );
    const packaging = unwrap(
      await this.updatePackagingUseCase.execute({
        id: parseId(request.id),
        title: request.title,
      }),
    );
    return { packaging: titledToProto(packaging) };
  }

  async deletePackaging(
    request: DeletePackagingRequest,
  ): Promise<DeletePackagingResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.PACKAGING_DELETE,
    );
    const packaging = unwrap(
      await this.deletePackagingUseCase.execute({ id: parseId(request.id) }),
    );
    return { packaging: titledToProto(packaging) };
  }

  async restorePackaging(
    request: RestorePackagingRequest,
  ): Promise<RestorePackagingResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.PACKAGING_DELETE,
    );
    const packaging = unwrap(
      await this.restorePackagingUseCase.execute({ id: parseId(request.id) }),
    );
    return { packaging: titledToProto(packaging) };
  }

  async getPackaging(
    request: GetPackagingRequest,
  ): Promise<GetPackagingResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.PACKAGING_READ,
    );
    const packaging = unwrap(
      await this.getPackagingUseCase.execute({
        id: parseId(request.id),
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return { packaging: titledToProto(packaging) };
  }

  async listPackagings(
    request: ListPackagingsRequest,
  ): Promise<ListPackagingsResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.PACKAGING_READ,
    );
    const packagings = unwrap(
      await this.listPackagingsUseCase.execute({
        limit: request.limit,
        offset: request.offset,
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return {
      packagings: packagings.map((packaging) => titledToProto(packaging)),
    };
  }

  private withDeleted(requested: boolean): boolean {
    return (
      requested &&
      hasPermission(this.actors.current(), FoodfolioPermission.PACKAGING_DELETE)
    );
  }
}
