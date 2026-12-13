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
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type {
  CreateWarehouseResponse,
  DeleteWarehouseResponse,
  GetWarehouseResponse,
  ListWarehousesResponse,
  RestoreWarehouseResponse,
  UpdateWarehouseResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import {
  IdParamDto,
  ListQueryDto,
  TitleBodyDto,
  WithDeletedQueryDto,
} from '../../../common/dtos/index.js';
import {
  WarehouseListResponseDto,
  WarehouseResponseDto,
} from '../dtos/index.js';
import { WarehouseGateway } from '../warehouse.gateway.js';

@ApiTags('Foodfolio · Warehouses')
@ApiBearerAuth()
@Controller('api/v1/foodfolio/warehouses')
export class WarehouseController {
  constructor(private readonly warehouses: WarehouseGateway) {}

  @Get()
  @ApiOkResponse({ type: WarehouseListResponseDto })
  list(@Query() query: ListQueryDto): Observable<ListWarehousesResponse> {
    return this.warehouses.list(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: WarehouseResponseDto })
  get(
    @Param() { id }: IdParamDto,
    @Query() { with_deleted }: WithDeletedQueryDto,
  ): Observable<GetWarehouseResponse> {
    return this.warehouses.get({ id, with_deleted });
  }

  @Post()
  @ApiCreatedResponse({ type: WarehouseResponseDto })
  create(@Body() body: TitleBodyDto): Observable<CreateWarehouseResponse> {
    return this.warehouses.create(body);
  }

  @Patch(':id')
  @ApiOkResponse({ type: WarehouseResponseDto })
  update(
    @Param() { id }: IdParamDto,
    @Body() body: TitleBodyDto,
  ): Observable<UpdateWarehouseResponse> {
    return this.warehouses.update({ id, ...body });
  }

  @Delete(':id')
  @ApiOkResponse({ type: WarehouseResponseDto })
  delete(@Param() { id }: IdParamDto): Observable<DeleteWarehouseResponse> {
    return this.warehouses.delete(id);
  }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: WarehouseResponseDto })
  restore(@Param() { id }: IdParamDto): Observable<RestoreWarehouseResponse> {
    return this.warehouses.restore(id);
  }
}
