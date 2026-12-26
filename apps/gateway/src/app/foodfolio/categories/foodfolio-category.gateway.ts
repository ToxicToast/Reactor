import type { ClientGrpc } from '@nestjs/microservices';
import {
  FOODFOLIO_CATEGORY_SERVICE_NAME,
  type ChangeFoodfolioCategoryParentRequest,
  type ChangeFoodfolioCategoryParentResponse,
  type CreateFoodfolioCategoryRequest,
  type CreateFoodfolioCategoryResponse,
  type DeleteFoodfolioCategoryResponse,
  type FoodfolioCategoryServiceClient,
  type GetFoodfolioCategoryRequest,
  type GetFoodfolioCategoryResponse,
  type ListFoodfolioCategoriesRequest,
  type ListFoodfolioCategoriesResponse,
  type RestoreFoodfolioCategoryResponse,
  type UpdateFoodfolioCategoryRequest,
  type UpdateFoodfolioCategoryResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../../grpc/abstracts/index.js';
import type { RequestMetadata } from '../../grpc/services/index.js';

export class FoodfolioCategoryGateway extends GrpcGateway<FoodfolioCategoryServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, FOODFOLIO_CATEGORY_SERVICE_NAME, metadata);
  }

  create(
    request: CreateFoodfolioCategoryRequest,
  ): Observable<CreateFoodfolioCategoryResponse> {
    return this.service.createFoodfolioCategory(request, this.metadata());
  }

  update(
    request: UpdateFoodfolioCategoryRequest,
  ): Observable<UpdateFoodfolioCategoryResponse> {
    return this.service.updateFoodfolioCategory(request, this.metadata());
  }

  changeParent(
    request: ChangeFoodfolioCategoryParentRequest,
  ): Observable<ChangeFoodfolioCategoryParentResponse> {
    return this.service.changeFoodfolioCategoryParent(request, this.metadata());
  }

  delete(id: string): Observable<DeleteFoodfolioCategoryResponse> {
    return this.service.deleteFoodfolioCategory({ id }, this.metadata());
  }

  restore(id: string): Observable<RestoreFoodfolioCategoryResponse> {
    return this.service.restoreFoodfolioCategory({ id }, this.metadata());
  }

  get(
    request: GetFoodfolioCategoryRequest,
  ): Observable<GetFoodfolioCategoryResponse> {
    return this.service.getFoodfolioCategory(request, this.metadata());
  }

  list(
    request: ListFoodfolioCategoriesRequest,
  ): Observable<ListFoodfolioCategoriesResponse> {
    return this.service.listFoodfolioCategories(request, this.metadata());
  }
}
