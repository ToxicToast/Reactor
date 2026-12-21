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
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type {
  CheckShoppingEntryResponse,
  CreateShoppingEntryResponse,
  DeleteShoppingEntryResponse,
  GetShoppingListResponse,
  RestoreShoppingEntryResponse,
  UncheckShoppingEntryResponse,
  UpdateShoppingEntryResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { IdParamDto } from '../../../common/dtos/index.js';
import {
  ShoppingEntryBodyDto,
  ShoppingEntryResponseDto,
  ShoppingListResponseDto,
} from '../dtos/index.js';
import { ShoppingGateway } from '../shopping.gateway.js';

@ApiTags('Foodfolio · Shopping')
@ApiBearerAuth()
@Controller('api/v1/foodfolio/shopping')
export class ShoppingController {
  constructor(private readonly shopping: ShoppingGateway) {}

  @Get()
  @ApiOkResponse({ type: ShoppingListResponseDto })
  list(): Observable<GetShoppingListResponse> {
    return this.shopping.list();
  }

  @Post('entries')
  @ApiCreatedResponse({ type: ShoppingEntryResponseDto })
  create(
    @Body() body: ShoppingEntryBodyDto,
  ): Observable<CreateShoppingEntryResponse> {
    return this.shopping.create(body);
  }

  @Patch('entries/:id')
  @ApiOkResponse({ type: ShoppingEntryResponseDto })
  update(
    @Param() { id }: IdParamDto,
    @Body() body: ShoppingEntryBodyDto,
  ): Observable<UpdateShoppingEntryResponse> {
    return this.shopping.update({ id, ...body });
  }

  @Post('entries/:id/check')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ShoppingEntryResponseDto })
  check(@Param() { id }: IdParamDto): Observable<CheckShoppingEntryResponse> {
    return this.shopping.check(id);
  }

  @Post('entries/:id/uncheck')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ShoppingEntryResponseDto })
  uncheck(
    @Param() { id }: IdParamDto,
  ): Observable<UncheckShoppingEntryResponse> {
    return this.shopping.uncheck(id);
  }

  @Delete('entries/:id')
  @ApiOkResponse({ type: ShoppingEntryResponseDto })
  delete(@Param() { id }: IdParamDto): Observable<DeleteShoppingEntryResponse> {
    return this.shopping.delete(id);
  }

  @Post('entries/:id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: ShoppingEntryResponseDto })
  restore(
    @Param() { id }: IdParamDto,
  ): Observable<RestoreShoppingEntryResponse> {
    return this.shopping.restore(id);
  }
}
