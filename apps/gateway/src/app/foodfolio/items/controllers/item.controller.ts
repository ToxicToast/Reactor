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
  AddItemVariantResponse,
  ChangeItemCategoryResponse,
  CreateItemResponse,
  DeleteItemResponse,
  FindItemByEanResponse,
  GetItemResponse,
  ListItemsResponse,
  RemoveItemVariantResponse,
  RestoreItemResponse,
  RestoreItemVariantResponse,
  SetItemStockLimitsResponse,
  UpdateItemResponse,
  UpdateItemVariantResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import {
  IdParamDto,
  ListQueryDto,
  TitleBodyDto,
  WithDeletedQueryDto,
} from '../../../common/dtos/index.js';
import {
  CreateItemDto,
  EanParamDto,
  ItemCategoryDto,
  ItemListResponseDto,
  ItemResponseDto,
  ItemStockLimitsDto,
  ItemVariantBodyDto,
  ItemVariantParamDto,
} from '../dtos/index.js';
import { ItemGateway } from '../item.gateway.js';

@ApiTags('Foodfolio · Items')
@ApiBearerAuth()
@Controller('api/v1/foodfolio/items')
export class ItemController {
  constructor(private readonly items: ItemGateway) {}

  @Get()
  @ApiOkResponse({ type: ItemListResponseDto })
  list(@Query() query: ListQueryDto): Observable<ListItemsResponse> {
    return this.items.list(query);
  }

  @Get('ean/:ean')
  @ApiOkResponse({ type: ItemResponseDto })
  findByEan(@Param() { ean }: EanParamDto): Observable<FindItemByEanResponse> {
    return this.items.findByEan(ean);
  }

  @Get(':id')
  @ApiOkResponse({ type: ItemResponseDto })
  get(
    @Param() { id }: IdParamDto,
    @Query() { with_deleted }: WithDeletedQueryDto,
  ): Observable<GetItemResponse> {
    return this.items.get({ id, with_deleted });
  }

  @Post()
  @ApiCreatedResponse({ type: ItemResponseDto })
  create(@Body() body: CreateItemDto): Observable<CreateItemResponse> {
    return this.items.create(body);
  }

  @Patch(':id')
  @ApiOkResponse({ type: ItemResponseDto })
  update(
    @Param() { id }: IdParamDto,
    @Body() body: TitleBodyDto,
  ): Observable<UpdateItemResponse> {
    return this.items.update({ id, ...body });
  }

  @Put(':id/category')
  @ApiOkResponse({ type: ItemResponseDto })
  changeCategory(
    @Param() { id }: IdParamDto,
    @Body() { category_id }: ItemCategoryDto,
  ): Observable<ChangeItemCategoryResponse> {
    return this.items.changeCategory({ id, category_id });
  }

  @Put(':id/stock-limits')
  @ApiOkResponse({ type: ItemResponseDto })
  setStockLimits(
    @Param() { id }: IdParamDto,
    @Body() body: ItemStockLimitsDto,
  ): Observable<SetItemStockLimitsResponse> {
    return this.items.setStockLimits({ id, ...body });
  }

  @Delete(':id')
  @ApiOkResponse({ type: ItemResponseDto })
  delete(@Param() { id }: IdParamDto): Observable<DeleteItemResponse> {
    return this.items.delete(id);
  }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ItemResponseDto })
  restore(@Param() { id }: IdParamDto): Observable<RestoreItemResponse> {
    return this.items.restore(id);
  }

  @Post(':id/variants')
  @ApiCreatedResponse({ type: ItemResponseDto })
  addVariant(
    @Param() { id }: IdParamDto,
    @Body() body: ItemVariantBodyDto,
  ): Observable<AddItemVariantResponse> {
    return this.items.addVariant({ item_id: id, ...body });
  }

  @Patch(':id/variants/:variant_id')
  @ApiOkResponse({ type: ItemResponseDto })
  updateVariant(
    @Param() { id, variant_id }: ItemVariantParamDto,
    @Body() body: ItemVariantBodyDto,
  ): Observable<UpdateItemVariantResponse> {
    return this.items.updateVariant({ item_id: id, variant_id, ...body });
  }

  @Delete(':id/variants/:variant_id')
  @ApiOkResponse({ type: ItemResponseDto })
  removeVariant(
    @Param() { id, variant_id }: ItemVariantParamDto,
  ): Observable<RemoveItemVariantResponse> {
    return this.items.removeVariant({ item_id: id, variant_id });
  }

  @Post(':id/variants/:variant_id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ItemResponseDto })
  restoreVariant(
    @Param() { id, variant_id }: ItemVariantParamDto,
  ): Observable<RestoreItemVariantResponse> {
    return this.items.restoreVariant({ item_id: id, variant_id });
  }
}
