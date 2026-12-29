import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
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
  ConsumeItemDetailResponse,
  DeleteItemDetailResponse,
  DiscardItemDetailResponse,
  GetItemDetailResponse,
  GetStockOverviewResponse,
  ListItemStockResponse,
  OpenItemDetailResponse,
  PurchaseItemDetailsResponse,
  RestoreItemDetailResponse,
  TransferItemDetailResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { IdParamDto, WithDeletedQueryDto } from '../../../common/dtos/index.js';
import {
  ItemDetailListResponseDto,
  ItemDetailLocationDto,
  ItemDetailResponseDto,
  PurchaseItemDetailsDto,
  StockOverviewResponseDto,
} from '../dtos/index.js';
import { ItemDetailGateway } from '../item-detail.gateway.js';

@ApiTags('Foodfolio · Stock')
@ApiBearerAuth()
@Controller('api/v1/foodfolio/stock')
export class ItemDetailController {
  constructor(private readonly stock: ItemDetailGateway) {}

  @Post()
  @ApiCreatedResponse({ type: ItemDetailListResponseDto })
  purchase(
    @Body() body: PurchaseItemDetailsDto,
  ): Observable<PurchaseItemDetailsResponse> {
    return this.stock.purchase(body);
  }

  @Get('overview')
  @ApiOkResponse({ type: StockOverviewResponseDto })
  overview(): Observable<GetStockOverviewResponse> {
    return this.stock.overview();
  }

  @Get('items/:id')
  @ApiOkResponse({ type: ItemDetailListResponseDto })
  listStock(@Param() { id }: IdParamDto): Observable<ListItemStockResponse> {
    return this.stock.listStock(id);
  }

  @Get(':id')
  @ApiOkResponse({ type: ItemDetailResponseDto })
  get(
    @Param() { id }: IdParamDto,
    @Query() { with_deleted }: WithDeletedQueryDto,
  ): Observable<GetItemDetailResponse> {
    return this.stock.get({ id, with_deleted });
  }

  @Post(':id/open')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ItemDetailResponseDto })
  open(@Param() { id }: IdParamDto): Observable<OpenItemDetailResponse> {
    return this.stock.open(id);
  }

  @Post(':id/consume')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ItemDetailResponseDto })
  consume(@Param() { id }: IdParamDto): Observable<ConsumeItemDetailResponse> {
    return this.stock.consume(id);
  }

  @Post(':id/discard')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ItemDetailResponseDto })
  discard(@Param() { id }: IdParamDto): Observable<DiscardItemDetailResponse> {
    return this.stock.discard(id);
  }

  @Put(':id/location')
  @ApiOkResponse({ type: ItemDetailResponseDto })
  transfer(
    @Param() { id }: IdParamDto,
    @Body() { location_id }: ItemDetailLocationDto,
  ): Observable<TransferItemDetailResponse> {
    return this.stock.transfer({ id, location_id });
  }

  @Delete(':id')
  @ApiOkResponse({ type: ItemDetailResponseDto })
  delete(@Param() { id }: IdParamDto): Observable<DeleteItemDetailResponse> {
    return this.stock.delete(id);
  }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ItemDetailResponseDto })
  restore(@Param() { id }: IdParamDto): Observable<RestoreItemDetailResponse> {
    return this.stock.restore(id);
  }
}
