import { Controller } from '@nestjs/common';
import {
  FoodfolioCategoryServiceControllerMethods,
  FoodfolioPermission,
  type ChangeFoodfolioCategoryParentRequest,
  type ChangeFoodfolioCategoryParentResponse,
  type CreateFoodfolioCategoryRequest,
  type CreateFoodfolioCategoryResponse,
  type DeleteFoodfolioCategoryRequest,
  type DeleteFoodfolioCategoryResponse,
  type FoodfolioCategoryServiceController,
  type GetFoodfolioCategoryRequest,
  type GetFoodfolioCategoryResponse,
  type ListFoodfolioCategoriesRequest,
  type ListFoodfolioCategoriesResponse,
  type RestoreFoodfolioCategoryRequest,
  type RestoreFoodfolioCategoryResponse,
  type UpdateFoodfolioCategoryRequest,
  type UpdateFoodfolioCategoryResponse,
} from '@toxictoast/contracts-grpc';
import {
  CreateCategoryUseCase,
  DeleteCategoryUseCase,
  GetCategoryUseCase,
  ListCategoriesUseCase,
  ChangeCategoryParentUseCase,
  RestoreCategoryUseCase,
  UpdateCategoryUseCase,
} from '@toxictoast/foodfolio-application';
import {
  hasPermission,
  parseId,
  parseOptionalId,
  requirePermission,
  titledTreeToProto,
  unwrap,
} from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';

@Controller()
@FoodfolioCategoryServiceControllerMethods()
export class CategoryGrpcController implements FoodfolioCategoryServiceController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly changeCategoryParentUseCase: ChangeCategoryParentUseCase,
    private readonly deleteCategoryUseCase: DeleteCategoryUseCase,
    private readonly restoreCategoryUseCase: RestoreCategoryUseCase,
    private readonly getCategoryUseCase: GetCategoryUseCase,
    private readonly listCategoriesUseCase: ListCategoriesUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async createFoodfolioCategory(
    request: CreateFoodfolioCategoryRequest,
  ): Promise<CreateFoodfolioCategoryResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.CATEGORY_WRITE,
    );
    const category = unwrap(
      await this.createCategoryUseCase.execute({
        title: request.title,
        parent_id: parseOptionalId(request.parent_id, 'parent_id'),
      }),
    );
    return { category: titledTreeToProto(category) };
  }

  async updateFoodfolioCategory(
    request: UpdateFoodfolioCategoryRequest,
  ): Promise<UpdateFoodfolioCategoryResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.CATEGORY_WRITE,
    );
    const category = unwrap(
      await this.updateCategoryUseCase.execute({
        id: parseId(request.id),
        title: request.title,
      }),
    );
    return { category: titledTreeToProto(category) };
  }

  async changeFoodfolioCategoryParent(
    request: ChangeFoodfolioCategoryParentRequest,
  ): Promise<ChangeFoodfolioCategoryParentResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.CATEGORY_WRITE,
    );
    const category = unwrap(
      await this.changeCategoryParentUseCase.execute({
        id: parseId(request.id),
        parent_id: parseOptionalId(request.parent_id, 'parent_id'),
      }),
    );
    return { category: titledTreeToProto(category) };
  }

  async deleteFoodfolioCategory(
    request: DeleteFoodfolioCategoryRequest,
  ): Promise<DeleteFoodfolioCategoryResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.CATEGORY_DELETE,
    );
    const category = unwrap(
      await this.deleteCategoryUseCase.execute({ id: parseId(request.id) }),
    );
    return { category: titledTreeToProto(category) };
  }

  async restoreFoodfolioCategory(
    request: RestoreFoodfolioCategoryRequest,
  ): Promise<RestoreFoodfolioCategoryResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.CATEGORY_DELETE,
    );
    const category = unwrap(
      await this.restoreCategoryUseCase.execute({ id: parseId(request.id) }),
    );
    return { category: titledTreeToProto(category) };
  }

  async getFoodfolioCategory(
    request: GetFoodfolioCategoryRequest,
  ): Promise<GetFoodfolioCategoryResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.CATEGORY_READ);
    const category = unwrap(
      await this.getCategoryUseCase.execute({
        id: parseId(request.id),
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return { category: titledTreeToProto(category) };
  }

  async listFoodfolioCategories(
    request: ListFoodfolioCategoriesRequest,
  ): Promise<ListFoodfolioCategoriesResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.CATEGORY_READ);
    const categories = unwrap(
      await this.listCategoriesUseCase.execute({
        limit: request.limit,
        offset: request.offset,
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return {
      categories: categories.map((category) => titledTreeToProto(category)),
    };
  }

  private withDeleted(requested: boolean): boolean {
    return (
      requested &&
      hasPermission(this.actors.current(), FoodfolioPermission.CATEGORY_DELETE)
    );
  }
}
