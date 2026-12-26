import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type {
  ChangeFoodfolioCategoryParentResponse,
  CreateFoodfolioCategoryResponse,
  DeleteFoodfolioCategoryResponse,
  GetFoodfolioCategoryResponse,
  ListFoodfolioCategoriesResponse,
  RestoreFoodfolioCategoryResponse,
  UpdateFoodfolioCategoryResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import {
  IdParamDto,
  ListQueryDto,
  ParentBodyDto,
  TitleBodyDto,
  TitleParentBodyDto,
  WithDeletedQueryDto,
} from '../../../common/dtos/index.js';
import {
  FoodfolioCategoryListResponseDto,
  FoodfolioCategoryResponseDto,
} from '../dtos/index.js';
import { FoodfolioCategoryGateway } from '../foodfolio-category.gateway.js';

@ApiTags('Foodfolio · Categories')
@ApiBearerAuth()
@Controller('api/v1/foodfolio/categories')
export class FoodfolioCategoryController {
  constructor(private readonly categories: FoodfolioCategoryGateway) {}

  @Get()
  @ApiOkResponse({ type: FoodfolioCategoryListResponseDto })
  list(
    @Query() query: ListQueryDto,
  ): Observable<ListFoodfolioCategoriesResponse> {
    return this.categories.list(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: FoodfolioCategoryResponseDto })
  get(
    @Param() { id }: IdParamDto,
    @Query() { with_deleted }: WithDeletedQueryDto,
  ): Observable<GetFoodfolioCategoryResponse> {
    return this.categories.get({ id, with_deleted });
  }

  @Post()
  @ApiCreatedResponse({ type: FoodfolioCategoryResponseDto })
  create(
    @Body() body: TitleParentBodyDto,
  ): Observable<CreateFoodfolioCategoryResponse> {
    return this.categories.create(body);
  }

  @Patch(':id')
  @ApiOkResponse({ type: FoodfolioCategoryResponseDto })
  update(
    @Param() { id }: IdParamDto,
    @Body() body: TitleBodyDto,
  ): Observable<UpdateFoodfolioCategoryResponse> {
    return this.categories.update({ id, ...body });
  }

  @Put(':id/parent')
  @ApiOkResponse({ type: FoodfolioCategoryResponseDto })
  changeParent(
    @Param() { id }: IdParamDto,
    @Body() { parent_id }: ParentBodyDto,
  ): Observable<ChangeFoodfolioCategoryParentResponse> {
    return this.categories.changeParent({
      id,
      parent_id: parent_id ?? undefined,
    });
  }

  @Delete(':id')
  @ApiOkResponse({ type: FoodfolioCategoryResponseDto })
  delete(
    @Param() { id }: IdParamDto,
  ): Observable<DeleteFoodfolioCategoryResponse> {
    return this.categories.delete(id);
  }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: FoodfolioCategoryResponseDto })
  restore(
    @Param() { id }: IdParamDto,
  ): Observable<RestoreFoodfolioCategoryResponse> {
    return this.categories.restore(id);
  }
}
